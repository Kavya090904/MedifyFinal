import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { UserCheck, Check, Search, FileUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { User } from '@/types';

export function CounselorAssignment() {
    const [students, setStudents] = useState<any[]>([]);
    const [counselors, setCounselors] = useState<any[]>([]);
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [selectedCounselor, setSelectedCounselor] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isBulkLoading, setIsBulkLoading] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const headers = { 'Authorization': `Bearer ${token}` };

            // Fetch students
            const studentsRes = await fetch('http://localhost:5000/api/auth/students', { headers });
            const studentsData = await studentsRes.json();

            // Fetch counselors
            const counselorsRes = await fetch('http://localhost:5000/api/auth/counselors', { headers });
            const counselorsData = await counselorsRes.json();

            if (studentsRes.ok) setStudents(studentsData.students);
            if (counselorsRes.ok) setCounselors(counselorsData.counselors);

        } catch (error) {
            console.error("Failed to fetch data:", error);
            toast({
                title: "Error",
                description: "Failed to load students or counselors.",
                variant: "destructive"
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredStudents = students.filter(student =>
        student.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (student.student_id && student.student_id.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (student.department && student.department.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const toggleStudent = (studentId: string) => {
        setSelectedStudents(prev =>
            prev.includes(studentId)
                ? prev.filter(id => id !== studentId)
                : [...prev, studentId]
        );
    };

    const handleAssign = async () => {
        if (selectedStudents.length === 0) {
            toast({
                title: "No students selected",
                description: "Please select at least one student to assign.",
                variant: "destructive",
            });
            return;
        }
        if (!selectedCounselor) {
            toast({
                title: "No counselor selected",
                description: "Please select a counselor for assignment.",
                variant: "destructive",
            });
            return;
        }

        const counselor = counselors.find(c => c.user_id === selectedCounselor);

        try {
            const token = localStorage.getItem('token');
            const assignments = selectedStudents.map(studentId =>
                fetch('http://localhost:5000/api/auth/assign-counselor', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ studentId, counselorId: selectedCounselor })
                })
            );

            await Promise.all(assignments);

            // Update local state
            setStudents(prev => prev.map(s =>
                selectedStudents.includes(s.user_id)
                    ? { ...s, assigned_counsellor_id: selectedCounselor }
                    : s
            ));

            toast({
                title: "Assignment Successful",
                description: `Assigned ${selectedStudents.length} student(s) to ${counselor?.full_name}.`,
            });

            setSelectedStudents([]);
            setSelectedCounselor("");

        } catch (error) {
            console.error("Assignment failed:", error);
            toast({
                title: "Assignment Failed",
                description: "There was an error assigning the counselor.",
                variant: "destructive",
            });
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                if (!Array.isArray(json)) {
                    throw new Error("JSON must be an array");
                }

                // Smart mapping for the uploaded data
                const processedData = json.map(item => {
                    const studentId = item.student_id || item.studentId || "";
                    const fullName = item.full_name || item.name || "";
                    const role = studentId ? 'student' : 'counselor';

                    // Generate email if missing
                    let email = item.email;
                    if (!email) {
                        if (studentId) {
                            email = `${studentId}@medify.com`.toLowerCase();
                        } else {
                            email = `${fullName.replace(/\s+/g, '.')}@medify.com`.toLowerCase();
                        }
                    }

                    // Map counselor name for assignment
                    const counselorName = item.counselor_name || item["current counselor"] || item.counselor;

                    return {
                        ...item,
                        full_name: fullName,
                        email: email,
                        role: role,
                        student_id: studentId,
                        counselor_name: counselorName,
                        department: item.department || "CE" // Default to CE if missing
                    };
                });

                await handleBulkUpload(processedData);
            } catch (error) {
                console.error("JSON parsing error:", error);
                toast({
                    title: "Invalid File",
                    description: `Please upload a valid JSON file. (Error: ${error instanceof Error ? error.message : "Unknown error"})`,
                    variant: "destructive",
                });
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    const handleBulkUpload = async (usersData: any[]) => {
        setIsBulkLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/auth/admin/bulk-create-users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ users: usersData }),
            });

            const data = await response.json();
            if (response.ok) {
                toast({
                    title: "Bulk Upload Processed",
                    description: data.message,
                });
                fetchData(); // Refresh both lists
            } else {
                toast({
                    title: "Bulk Upload Failed",
                    description: data.message || "Failed to upload counselors.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Bulk upload error:', error);
            toast({
                title: "Error",
                description: "An unexpected error occurred during bulk upload.",
                variant: "destructive",
            });
        } finally {
            setIsBulkLoading(false);
        }
    };

    if (isLoading) {
        return <div className="p-8 text-center text-muted-foreground">Loading assignment data...</div>;
    }

    return (
        <Card className="shadow-sm border-none card-elevated">
            <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                            <UserCheck className="w-5 h-5 text-primary" />
                            Assign Counselor
                        </CardTitle>
                        <CardDescription>Select students and assign them to a specific counselor</CardDescription>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".json"
                            className="hidden"
                        />
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isBulkLoading}
                        >
                            {isBulkLoading ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                    Uploading...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <FileUp className="w-4 h-4" />
                                    Bulk Upload Data
                                </span>
                            )}
                        </Button>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Search students..."
                                className="pl-9 w-full sm:w-[250px] bg-muted/50 border-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Select value={selectedCounselor} onValueChange={setSelectedCounselor}>
                            <SelectTrigger className="w-full sm:w-[200px] bg-muted/50 border-none">
                                <SelectValue placeholder="Select Counselor" />
                            </SelectTrigger>
                            <SelectContent>
                                {counselors.map(counselor => (
                                    <SelectItem key={counselor.user_id} value={counselor.user_id}>
                                        {counselor.full_name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button
                            className="btn-gradient-primary whitespace-nowrap"
                            onClick={handleAssign}
                            disabled={selectedStudents.length === 0 || !selectedCounselor}
                        >
                            Assign Counselor
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-xl overflow-x-auto border-border/50">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-muted/50 border-b border-border/50">
                                <th className="p-4 text-left w-12">
                                    <Checkbox
                                        checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                                        onCheckedChange={(checked) => {
                                            if (checked) {
                                                setSelectedStudents(filteredStudents.map(s => s.user_id));
                                            } else {
                                                setSelectedStudents([]);
                                            }
                                        }}
                                    />
                                </th>
                                <th className="p-4 text-left font-semibold text-muted-foreground uppercase tracking-wider text-xs">Student</th>
                                <th className="p-4 text-left font-semibold text-muted-foreground uppercase tracking-wider text-xs">ID Number</th>
                                <th className="p-4 text-left font-semibold text-muted-foreground uppercase tracking-wider text-xs">Department</th>
                                <th className="p-4 text-left font-semibold text-muted-foreground uppercase tracking-wider text-xs">Current Counselor</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        No students found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((student) => {
                                    const currentCounselor = counselors.find(c => c.user_id === student.assigned_counsellor_id);
                                    return (
                                        <tr key={student.user_id} className="hover:bg-muted/30 transition-colors group">
                                            <td className="p-4">
                                                <Checkbox
                                                    checked={selectedStudents.includes(student.user_id)}
                                                    onCheckedChange={() => toggleStudent(student.user_id)}
                                                />
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase">
                                                        {student.full_name.split(' ').map((n: string) => n[0]).join('')}
                                                    </div>
                                                    <span className="font-medium text-foreground">{student.full_name}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 font-mono text-muted-foreground">{student.student_id || '-'}</td>
                                            <td className="p-4 text-muted-foreground">{student.department || '-'}</td>
                                            <td className="p-4">
                                                <span className={cn(
                                                    "px-2 py-1 rounded-full text-xs font-medium",
                                                    currentCounselor ? "bg-success-light text-success" : "bg-muted text-muted-foreground"
                                                )}>
                                                    {currentCounselor ? currentCounselor.full_name : "Unassigned"}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
                {selectedStudents.length > 0 && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-primary font-medium animate-in fade-in slide-in-from-top-2">
                        <Check className="w-4 h-4" />
                        {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} selected
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
