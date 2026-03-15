
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, CheckCircle, Search, UserCheck, Mail, XCircle, Upload, FileSpreadsheet, Download } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface PendingStudent {
    user_id: string;
    full_name: string;
    email: string;
    department: string;
    student_id: string;
    mobile_number: string;
    created_at: string;
}

export default function StudentVerification() {
    const { user } = useAuth();
    const [students, setStudents] = useState<PendingStudent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchPendingStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/auth/pending-students', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (response.ok) {
                setStudents(data.students || []);
            } else {
                toast.error(data.message || 'Failed to fetch students');
            }
        } catch (error) {
            console.error('Error fetching pending students:', error);
            toast.error('Failed to load pending students');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingStudents();
    }, []);

    const handleApprove = async (studentId: string) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/auth/approve-student', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ studentId })
            });
            const data = await response.json();
            if (response.ok) {
                toast.success(data.message || 'Student approved successfully');
                fetchPendingStudents();
            } else {
                toast.error(data.message || 'Failed to approve student');
            }
        } catch (error) {
            console.error('Error approving student:', error);
            toast.error('Failed to approve student');
        }
    };

    const handleReject = async (studentId: string) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/auth/reject-student', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ studentId })
            });
            const data = await response.json();
            if (response.ok) {
                toast.success(data.message || 'Student rejected');
                fetchPendingStudents();
            } else {
                toast.error(data.message || 'Failed to reject student');
            }
        } catch (error) {
            console.error('Error rejecting student:', error);
            toast.error('Failed to reject student');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/auth/bulk-upload-students', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                toast.success(data.message);
                setIsUploadOpen(false);
                fetchPendingStudents(); // Refresh list if any pending (though bulk creates verified users usually)
            } else {
                toast.error(data.message || 'Upload failed');
                if (data.errors && data.errors.length > 0) {
                    console.error('Upload errors:', data.errors);
                    toast.error(`Failed to process ${data.errors.length} rows. Check console for details.`);
                }
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('An unexpected error occurred during upload');
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const filteredStudents = students.filter(s =>
        s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Student Verification</h1>
                        <p className="text-muted-foreground">Verify pending student registrations</p>
                    </div>

                    <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                        <DialogTrigger asChild>
                            <Button className="btn-gradient-primary">
                                <Upload className="w-4 h-4 mr-2" />
                                Bulk Upload Students
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Bulk Upload Students</DialogTitle>
                                <DialogDescription>
                                    Upload an Excel file to create multiple student accounts at once.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 py-4">
                                <div className="bg-muted/50 p-4 rounded-lg flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <FileSpreadsheet className="w-8 h-8 text-green-600" />
                                        <div>
                                            <p className="font-medium">Demo Template</p>
                                            <p className="text-xs text-muted-foreground">See required format</p>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" asChild>
                                        <a href="/demo_students.xlsx" download>
                                            <Download className="w-4 h-4 mr-2" />
                                            Download
                                        </a>
                                    </Button>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Select Excel File</label>
                                    <Input
                                        type="file"
                                        accept=".xlsx, .xls"
                                        onChange={handleFileUpload}
                                        disabled={uploading}
                                        ref={fileInputRef}
                                    />
                                </div>

                                {uploading && (
                                    <div className="flex items-center justify-center p-4">
                                        <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
                                        <span>Processing file...</span>
                                    </div>
                                )}
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, ID, or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>

                {/* ... existing Card code ... */}
                <Card>
                    <CardHeader>
                        <CardTitle>Pending Requests</CardTitle>
                        <CardDescription>
                            {filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''} awaiting verification
                        </CardDescription>
                    </CardHeader>
                    {/* ... rest of the card content ... */}
                    <CardContent>
                        {isLoading ? (
                            <div className="text-center py-12">
                                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
                                <h3 className="text-lg font-semibold">Loading students...</h3>
                            </div>
                        ) : filteredStudents.length === 0 ? (
                            <div className="text-center py-12">
                                <UserCheck className="w-12 h-12 mx-auto mb-4 text-green-500" />
                                <h3 className="text-lg font-semibold">All verified!</h3>
                                <p className="text-muted-foreground">No pending student registrations</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredStudents.map((student) => (
                                    <div key={student.user_id} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 rounded-lg border border-border hover:border-primary/30 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                                <span className="text-lg font-bold text-primary">
                                                    {student.full_name.charAt(0)}
                                                </span>
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">{student.full_name}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {student.student_id} • {student.department}
                                                </p>
                                                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                                                    <Mail className="w-3 h-3" />
                                                    {student.email}
                                                </div>
                                            </div>
                                        </div>

                                        <Button
                                            onClick={() => handleApprove(student.user_id)}
                                            className="btn-gradient-primary w-full lg:w-auto"
                                        >
                                            Approve & Verify
                                        </Button>
                                        <Button
                                            onClick={() => handleReject(student.user_id)}
                                            variant="destructive"
                                            className="w-full lg:w-auto"
                                        >
                                            <XCircle className="w-4 h-4 mr-2" />
                                            Reject
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
