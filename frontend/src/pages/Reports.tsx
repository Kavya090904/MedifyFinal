import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Loader2, Search, FileText, Download, Filter } from 'lucide-react';
import { format } from 'date-fns';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { departmentStats, formatCurrency, departments } from '@/data/mockData';

const COLORS = ['#0d9488', '#0284c7', '#7c3aed', '#db2777', '#ea580c', '#65a30d'];

interface Student {
    user_id: string;
    full_name: string;
    student_id: string;
    email: string;
}

interface Slip {
    slip_no: string;
    created_at: string;
    student_name: string;
    institute_id: string;
    department_name: string;
    counsellor_name: string;
    approval_status: string;
    emergency_case: string;
    service_type: string;
}

export default function Reports() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('student-wise');

    // Student Report State
    const [students, setStudents] = useState<Student[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudentId, setSelectedStudentId] = useState<string>('');
    const [studentSlips, setStudentSlips] = useState<Slip[]>([]);
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [loadingSlips, setLoadingSlips] = useState(false);

    // Department Report State
    const [selectedDept, setSelectedDept] = useState<string>('');
    const [deptSlips, setDeptSlips] = useState<Slip[]>([]);
    const [loadingDeptSlips, setLoadingDeptSlips] = useState(false);

    useEffect(() => {
        fetchStudents();
    }, []);

    useEffect(() => {
        if (selectedStudentId) {
            fetchStudentSlips(selectedStudentId);
        } else {
            setStudentSlips([]);
        }
    }, [selectedStudentId]);

    useEffect(() => {
        if (selectedDept) {
            fetchDeptSlips(selectedDept);
        } else {
            setDeptSlips([]);
        }
    }, [selectedDept]);

    const fetchStudents = async () => {
        try {
            setLoadingStudents(true);
            const data = await api.get('/auth/students');
            setStudents(data.students);
        } catch (error) {
            console.error('Failed to fetch students:', error);
        } finally {
            setLoadingStudents(false);
        }
    };

    const fetchStudentSlips = async (studentId: string) => {
        try {
            setLoadingSlips(true);
            const data = await api.get(`/slips/student/${studentId}`);
            setStudentSlips(data.slips);
        } catch (error) {
            console.error('Failed to fetch student slips:', error);
        } finally {
            setLoadingSlips(false);
        }
    };

    const fetchDeptSlips = async (deptName: string) => {
        try {
            setLoadingDeptSlips(true);
            const data = await api.get(`/slips/department/${deptName}`);
            setDeptSlips(data.slips);
        } catch (error) {
            console.error('Failed to fetch department slips:', error);
        } finally {
            setLoadingDeptSlips(false);
        }
    };

    const exportToCSV = (data: Slip[], filename: string) => {
        if (data.length === 0) return;

        const headers = ['Date', 'Slip No', 'Student Name', 'Student ID', 'Department', 'Emergency', 'Status', 'Counselor'];
        const csvRows = [
            headers.join(','),
            ...data.map(slip => [
                format(new Date(slip.created_at), 'yyyy-MM-dd'),
                slip.slip_no,
                `"${slip.student_name}"`,
                `"${slip.institute_id || '-'}"`,
                `"${slip.department_name}"`,
                slip.emergency_case,
                slip.approval_status,
                `"${slip.counsellor_name || '-'}"`
            ].join(','))
        ];

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${filename}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved': return 'text-green-600 bg-green-50';
            case 'rejected': return 'text-red-600 bg-red-50';
            default: return 'text-yellow-600 bg-yellow-50';
        }
    };

    const filteredStudents = students.filter(s =>
        s.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.student_id?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Auto-select student if there's an exact ID match or unique search result
    useEffect(() => {
        if (searchQuery.trim().length >= 1) {
            // Check for exact ID match first
            const exactIdMatch = students.find(s => s.student_id?.toLowerCase() === searchQuery.toLowerCase());
            if (exactIdMatch) {
                setSelectedStudentId(exactIdMatch.user_id);
                return;
            }

            // Check for exact Name match
            const exactNameMatch = students.find(s => s.full_name?.toLowerCase() === searchQuery.toLowerCase());
            if (exactNameMatch) {
                setSelectedStudentId(exactNameMatch.user_id);
                return;
            }

            // If only one student remains in filtered list, auto-select
            if (filteredStudents.length === 1) {
                setSelectedStudentId(filteredStudents[0].user_id);
            }
        } else if (searchQuery.trim().length === 0) {
            setSelectedStudentId('');
        }
    }, [searchQuery, students, filteredStudents.length]);

    // Filter departments available based on HOD role
    const availableDepartments = user?.role === 'hod' && user?.department
        ? departments.filter(d => d === user.department)
        : departments;

    // Auto-select department if HOD has only one
    useEffect(() => {
        if (user?.role === 'hod' && user?.department && !selectedDept) {
            setSelectedDept(user.department);
        }
    }, [user, selectedDept]);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Reports</h1>
                        <p className="text-muted-foreground">Generate and export healthcare reports</p>
                    </div>
                </div>

                <Tabs defaultValue="student-wise" value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                        <TabsTrigger value="student-wise">Student-wise Report</TabsTrigger>
                        <TabsTrigger value="department-wise">Department-wise Report</TabsTrigger>
                    </TabsList>

                    <TabsContent value="student-wise" className="mt-6 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Student Report</CardTitle>
                                <CardDescription>Search by Name or ID to view history</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col md:flex-row gap-4 mb-6">
                                    <div className="relative w-full md:w-[300px]">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search Name or ID..."
                                            className="pl-9"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <div className="w-full md:w-[300px]">
                                        <Select value={selectedStudentId} onValueChange={setSelectedStudentId} disabled={loadingStudents}>
                                            <SelectTrigger>
                                                <SelectValue placeholder={loadingStudents ? "Loading..." : "Select Student"} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {filteredStudents.length > 0 ? (
                                                    filteredStudents.map((student) => (
                                                        <SelectItem key={student.user_id} value={student.user_id}>
                                                            {student.full_name} ({student.student_id})
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <div className="p-2 text-sm text-center text-muted-foreground">No students found</div>
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {selectedStudentId && studentSlips.length > 0 && (
                                        <Button
                                            variant="outline"
                                            className="gap-2"
                                            onClick={() => exportToCSV(studentSlips, `Student_Report_${selectedStudentId}`)}
                                        >
                                            <Download className="w-4 h-4" />
                                            Export to Excel
                                        </Button>
                                    )}
                                </div>

                                {loadingSlips ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                    </div>
                                ) : selectedStudentId && studentSlips.length > 0 ? (
                                    <div className="border rounded-lg overflow-x-auto">
                                        <table className="w-full min-w-[800px]">
                                            <thead className="bg-muted/50 border-b">
                                                <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                                    <th className="p-4 text-center">Date</th>
                                                    <th className="p-4 text-center">Student Name</th>
                                                    <th className="p-4 text-center">Student ID</th>
                                                    <th className="p-4 text-center">Slip No</th>
                                                    <th className="p-4 text-center">Department</th>
                                                    <th className="p-4 text-center">Emergency</th>
                                                    <th className="p-4 text-center">Status</th>
                                                    <th className="p-4 text-center">Counselor</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border">
                                                {studentSlips.map((slip) => (
                                                    <tr key={slip.slip_no} className="hover:bg-muted/50 transition-colors">
                                                        <td className="p-4 font-medium text-center">{format(new Date(slip.created_at), 'MMM d, yyyy')}</td>
                                                        <td className="p-4 text-center">{slip.student_name}</td>
                                                        <td className="p-4 text-center font-mono text-xs">{slip.institute_id || '-'}</td>
                                                        <td className="p-4 text-muted-foreground text-center">{slip.slip_no}</td>
                                                        <td className="p-4 text-center">{slip.department_name}</td>
                                                        <td className="p-4 text-center">
                                                            {slip.emergency_case === 'yes' ? (
                                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                                                    Yes
                                                                </span>
                                                            ) : (
                                                                <span className="text-muted-foreground">No</span>
                                                            )}
                                                        </td>
                                                        <td className="p-4 text-center">
                                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(slip.approval_status)}`}>
                                                                {slip.approval_status.charAt(0).toUpperCase() + slip.approval_status.slice(1)}
                                                            </span>
                                                        </td>
                                                        <td className="p-4 text-muted-foreground text-center">{slip.counsellor_name || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : selectedStudentId ? (
                                    <div className="text-center py-12 text-muted-foreground border rounded-lg border-dashed">
                                        <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                        <p>No records found for this student</p>
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground border rounded-lg border-dashed">
                                        <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                        <p>Select a student to view records</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="department-wise" className="mt-6 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Department Records</CardTitle>
                                <CardDescription>View and export slips by department</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col md:flex-row gap-4 mb-6">
                                    <div className="w-full md:w-[300px]">
                                        {user?.role === 'hod' ? (
                                            <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-md border">
                                                <Filter className="w-4 h-4 text-muted-foreground" />
                                                <span className="text-sm font-medium">Department: {user.department}</span>
                                            </div>
                                        ) : (
                                            <Select value={selectedDept} onValueChange={setSelectedDept}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Department" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {availableDepartments.map((dept) => (
                                                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    </div>
                                    {selectedDept && deptSlips.length > 0 && (
                                        <Button
                                            variant="outline"
                                            className="gap-2"
                                            onClick={() => exportToCSV(deptSlips, `Department_Report_${selectedDept}`)}
                                        >
                                            <Download className="w-4 h-4" />
                                            Export to Excel
                                        </Button>
                                    )}
                                </div>

                                {loadingDeptSlips ? (
                                    <div className="flex justify-center py-12">
                                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                    </div>
                                ) : selectedDept && deptSlips.length > 0 ? (
                                    <div className="border rounded-lg overflow-x-auto">
                                        <table className="w-full min-w-[800px]">
                                            <thead className="bg-muted/50 border-b">
                                                <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                                    <th className="p-4">Date</th>
                                                    <th className="p-4">Student</th>
                                                    <th className="p-4">Slip No</th>
                                                    <th className="p-4">Emergency</th>
                                                    <th className="p-4">Status</th>
                                                    <th className="p-4">Counselor</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border">
                                                {deptSlips.map((slip) => (
                                                    <tr key={slip.slip_no} className="hover:bg-muted/50 transition-colors">
                                                        <td className="p-4 font-medium">{format(new Date(slip.created_at), 'MMM d, yyyy')}</td>
                                                        <td className="p-4">{slip.student_name}</td>
                                                        <td className="p-4 text-muted-foreground">{slip.slip_no}</td>
                                                        <td className="p-4">
                                                            {slip.emergency_case === 'yes' ? (
                                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                                                    Yes
                                                                </span>
                                                            ) : (
                                                                <span className="text-muted-foreground">No</span>
                                                            )}
                                                        </td>
                                                        <td className="p-4">
                                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(slip.approval_status)}`}>
                                                                {slip.approval_status.charAt(0).toUpperCase() + slip.approval_status.slice(1)}
                                                            </span>
                                                        </td>
                                                        <td className="p-4 text-muted-foreground">{slip.counsellor_name || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : selectedDept ? (
                                    <div className="text-center py-12 text-muted-foreground border rounded-lg border-dashed">
                                        <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                        <p>No records found for this department</p>
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground border rounded-lg border-dashed">
                                        <Filter className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                        <p>Select a department to view records</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
