import React, { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { departments, institutes } from '@/data/mockData';
import { User, UserRole } from '@/types';
import {
    MoreHorizontal,
    Search,
    UserPlus,
    Pencil,
    Trash2,
    Loader2,
    FileUp,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

const API_URL = 'http://localhost:5000/api';

export default function AdminUserManagement() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const [isEditUserOpen, setIsEditUserOpen] = useState(false);
    const [isBulkLoading, setIsBulkLoading] = useState(false);
    const [currentUser, setCurrentUser] = useState<Partial<User>>({});
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/auth/users`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                if (data && Array.isArray(data.users)) {
                    const mappedUsers = data.users.map((u: any) => ({
                        user_id: u.user_id,
                        name: u.full_name,
                        email: u.email,
                        role: u.role,
                        department: u.department,
                        studentId: u.student_id,
                        mobileNumber: u.mobile_number,
                        yearlyBalance: Number(u.yearly_balance || 0),
                        mustChangePassword: u.must_change_password
                    }));
                    setUsers(mappedUsers);
                }
            } else {
                toast({
                    title: "Error",
                    description: "Failed to fetch users.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Fetch users error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = users.filter(user =>
        (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.user_id || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/auth/admin/create-user`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    full_name: currentUser.name,
                    email: currentUser.email,
                    role: currentUser.role,
                    department: currentUser.department,
                    student_id: currentUser.studentId,
                    mobile_number: currentUser.mobileNumber,
                    institute: currentUser.institute
                }),
            });

            if (response.ok) {
                toast({
                    title: "User Added",
                    description: `${currentUser.name} has been successfully added. Default password is 'temp-password123'.`,
                });
                setIsAddUserOpen(false);
                setCurrentUser({});
                fetchUsers();
            } else {
                const errorData = await response.json();
                toast({
                    title: "Error",
                    description: errorData.message || "Failed to add user.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Add user error:', error);
            toast({
                title: "Error",
                description: "An unexpected error occurred.",
                variant: "destructive",
            });
        }
    };

    const handleEditUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser.user_id) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/auth/users/${currentUser.user_id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    full_name: currentUser.name,
                    email: currentUser.email,
                    role: currentUser.role,
                    department: currentUser.department,
                    student_id: currentUser.studentId,
                    mobile_number: currentUser.mobileNumber,
                    institute: currentUser.institute
                }),
            });

            if (response.ok) {
                toast({
                    title: "User Updated",
                    description: "User information has been successfully updated.",
                });
                setIsEditUserOpen(false);
                setCurrentUser({});
                fetchUsers();
            } else {
                const errorData = await response.json();
                toast({
                    title: "Error",
                    description: errorData.message || "Failed to update user.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Update user error:', error);
            toast({
                title: "Error",
                description: "An unexpected error occurred.",
                variant: "destructive",
            });
        }
    };

    const handleDeleteUser = async (id: string) => {
        const userToDelete = users.find(u => u.user_id === id);
        if (userToDelete?.role === 'admin') {
            toast({
                title: "Action Forbidden",
                description: "Admin users cannot be deleted.",
                variant: "destructive",
            });
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/auth/users/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                toast({
                    title: "User Deleted",
                    description: "The user has been removed from the system.",
                });
                fetchUsers();
            } else {
                const errorData = await response.json();
                toast({
                    title: "Error",
                    description: errorData.message || "Failed to delete user.",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Delete user error:', error);
            toast({
                title: "Error",
                description: "An unexpected error occurred.",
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
                await handleBulkUpload(json);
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
            const response = await fetch(`${API_URL}/auth/admin/bulk-create-users`, {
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
                fetchUsers();
            } else {
                toast({
                    title: "Bulk Upload Failed",
                    description: data.message || "Failed to upload users.",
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

    const openEditDialog = (user: User) => {
        setCurrentUser(user);
        setIsEditUserOpen(true);
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">User Management</h1>
                        <p className="text-muted-foreground">Manage system users, roles, and permissions.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".json"
                            className="hidden"
                        />
                        <Button
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isBulkLoading}
                        >
                            {isBulkLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileUp className="w-4 h-4 mr-2" />}
                            Bulk Upload
                        </Button>
                        <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                            <DialogTrigger asChild>
                                <Button className="btn-gradient-primary" onClick={() => setCurrentUser({ role: 'student' })}>
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Add New User
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <form onSubmit={handleAddUser}>
                                    <DialogHeader>
                                        <DialogTitle>Add New User</DialogTitle>
                                        <DialogDescription>Create a new account in the system.</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">Full Name</Label>
                                            <Input id="name" value={currentUser.name || ''} onChange={e => setCurrentUser({ ...currentUser, name: e.target.value })} required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="email">Email Address</Label>
                                            <Input id="email" type="email" value={currentUser.email || ''} onChange={e => setCurrentUser({ ...currentUser, email: e.target.value })} required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="role">Role</Label>
                                            <Select value={currentUser.role} onValueChange={(value: UserRole) => setCurrentUser({ ...currentUser, role: value })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select role" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="student">Student</SelectItem>
                                                    <SelectItem value="counselor">Counselor</SelectItem>
                                                    <SelectItem value="receptionist">Receptionist</SelectItem>
                                                    <SelectItem value="hod">HOD</SelectItem>
                                                    <SelectItem value="admin">Admin</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="dept">Department</Label>
                                            <Select value={currentUser.department} onValueChange={value => setCurrentUser({ ...currentUser, department: value })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select department" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        {currentUser.role === 'student' && (
                                            <div className="grid gap-2">
                                                <Label htmlFor="studentId">Student ID</Label>
                                                <Input id="studentId" value={currentUser.studentId || ''} onChange={e => setCurrentUser({ ...currentUser, studentId: e.target.value })} placeholder="e.g. 23CE01" />
                                            </div>
                                        )}
                                        <div className="grid gap-2">
                                            <Label htmlFor="institute">Institute</Label>
                                            <Select value={currentUser.institute} onValueChange={value => setCurrentUser({ ...currentUser, institute: value })}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select institute" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {institutes.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit">Create User</Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <Card className="card-elevated border-none shadow-sm">
                    <CardHeader>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <CardTitle>All Users</CardTitle>
                                <CardDescription>A total of {users.length} users registered in the system.</CardDescription>
                            </div>
                            <div className="relative w-full md:w-72">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name, email or ID..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    className="pl-9 bg-muted/50 border-none"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border border-border/50">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead>User</TableHead>
                                        <TableHead>ID</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Department</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-24 text-center">
                                                <div className="flex flex-col items-center justify-center gap-2">
                                                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                                    <span className="text-sm text-muted-foreground">Loading users...</span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!isLoading && filteredUsers.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                                No users found.
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!isLoading && filteredUsers.length > 0 && filteredUsers.map((user) => (
                                        <TableRow key={user.user_id} className="hover:bg-muted/30 transition-colors">
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase">
                                                        {(user.name || 'U').split(' ').map(n => n[0]).join('')}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-foreground">{user.name}</span>
                                                        <span className="text-xs text-muted-foreground">{user.email}</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono text-xs">{user.user_id}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="capitalize">
                                                    {user.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground text-sm">{user.department}</TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => openEditDialog(user)}>
                                                            <Pencil className="w-4 h-4 mr-2" />
                                                            Edit User
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => handleDeleteUser(user.user_id)}
                                                            className="text-emergency focus:text-emergency"
                                                        >
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Delete User
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <form onSubmit={handleEditUser}>
                        <DialogHeader>
                            <DialogTitle>Edit User</DialogTitle>
                            <DialogDescription>Update user information and permissions.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="edit-name">Full Name</Label>
                                <Input id="edit-name" value={currentUser.name || ''} onChange={e => setCurrentUser({ ...currentUser, name: e.target.value })} required />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit-email">Email Address</Label>
                                <Input id="edit-email" type="email" value={currentUser.email || ''} onChange={e => setCurrentUser({ ...currentUser, email: e.target.value })} required />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit-role">Role</Label>
                                <Select value={currentUser.role} onValueChange={(value: UserRole) => setCurrentUser({ ...currentUser, role: value })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="student">Student</SelectItem>
                                        <SelectItem value="counselor">Counselor</SelectItem>
                                        <SelectItem value="receptionist">Receptionist</SelectItem>
                                        <SelectItem value="hod">HOD</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit-dept">Department</Label>
                                <Select value={currentUser.department} onValueChange={value => setCurrentUser({ ...currentUser, department: value })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select department" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            {currentUser.role === 'student' && (
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-studentId">Student ID</Label>
                                    <Input id="edit-studentId" value={currentUser.studentId || ''} onChange={e => setCurrentUser({ ...currentUser, studentId: e.target.value })} />
                                </div>
                            )}
                            <div className="grid gap-2">
                                <Label htmlFor="edit-institute">Institute</Label>
                                <Select value={currentUser.institute} onValueChange={value => setCurrentUser({ ...currentUser, institute: value })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select institute" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {institutes.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit">Save Changes</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
