import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';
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
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import { MedicalSlip, Bill, User, UserRole, SlipStatus } from '@/types';
import { mockSlips, mockBills, formatCurrency, formatDate } from '@/data/mockData';
import {
    MoreHorizontal,
    Search,
    FileText,
    Receipt,
    Trash2,
    Pencil,
    AlertTriangle,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function AdminDataManagement() {
    const [slips, setSlips] = useState(mockSlips);
    const [bills, setBills] = useState(mockBills);
    const [slipSearch, setSlipSearch] = useState('');
    const [billSearch, setBillSearch] = useState('');
    const [isEditSlipOpen, setIsEditSlipOpen] = useState(false);
    const [currentSlip, setCurrentSlip] = useState<MedicalSlip | null>(null);

    const filteredSlips = slips.filter(slip =>
        slip.slipNumber.toLowerCase().includes(slipSearch.toLowerCase()) ||
        slip.studentName.toLowerCase().includes(slipSearch.toLowerCase())
    );

    const filteredBills = bills.filter(bill =>
        bill.id.toLowerCase().includes(billSearch.toLowerCase()) ||
        bill.slipId.toLowerCase().includes(billSearch.toLowerCase())
    );

    const handleDeleteSlip = (id: string) => {
        setSlips(slips.filter(s => s.id !== id));
        toast({
            title: "Slip Deleted",
            description: `Medical slip ${id} has been removed from the system.`,
        });
    };

    const handleDeleteBill = (id: string) => {
        setBills(bills.filter(b => b.id !== id));
        toast({
            title: "Bill Deleted",
            description: `Billing record ${id} has been removed from the system.`,
        });
    };

    const handleEditSlip = (e: React.FormEvent) => {
        e.preventDefault();
        setSlips(slips.map(s => s.id === currentSlip.id ? { ...s, ...currentSlip } : s));
        setIsEditSlipOpen(false);
        toast({
            title: "Slip Updated",
            description: `Medical slip ${currentSlip.slipNumber} has been successfully updated.`,
        });
    };

    const openEditSlip = (slip: MedicalSlip) => {
        setCurrentSlip(slip);
        setIsEditSlipOpen(true);
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">System Records Management</h1>
                    <p className="text-muted-foreground">Modify or delete system-wide medical and financial records.</p>
                </div>

                <Tabs defaultValue="slips" className="space-y-6">
                    <TabsList className="bg-muted/50 p-1">
                        <TabsTrigger value="slips" className="gap-2">
                            <FileText className="w-4 h-4" />
                            Medical Slips
                        </TabsTrigger>
                        <TabsTrigger value="bills" className="gap-2">
                            <Receipt className="w-4 h-4" />
                            Billing Records
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="slips">
                        <Card className="card-elevated border-none shadow-sm">
                            <CardHeader>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <CardTitle>Medical Requisition Slips</CardTitle>
                                        <CardDescription>Manage all student medical requests.</CardDescription>
                                    </div>
                                    <div className="relative w-full md:w-72">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search slips..."
                                            value={slipSearch}
                                            onChange={e => setSlipSearch(e.target.value)}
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
                                                <TableHead>Slip #</TableHead>
                                                <TableHead>Student</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Amount</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredSlips.map((slip) => (
                                                <TableRow key={slip.id} className="hover:bg-muted/30 transition-colors">
                                                    <TableCell className="font-medium">{slip.slipNumber}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col">
                                                            <span>{slip.studentName}</span>
                                                            <span className="text-xs text-muted-foreground">{slip.department}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-sm">{formatDate(slip.date)}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <StatusBadge status={slip.status} />
                                                            {slip.isEmergency && <EmergencyBadge />}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{formatCurrency(slip.amountRequested)}</TableCell>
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
                                                                <DropdownMenuItem onClick={() => openEditSlip(slip)}>
                                                                    <Pencil className="w-4 h-4 mr-2" />
                                                                    Edit Record
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    onClick={() => handleDeleteSlip(slip.id)}
                                                                    className="text-emergency focus:text-emergency"
                                                                >
                                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                                    Delete Record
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
                    </TabsContent>

                    <TabsContent value="bills">
                        <Card className="card-elevated border-none shadow-sm">
                            <CardHeader>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <CardTitle>Billing Records</CardTitle>
                                        <CardDescription>System-wide financial transactions.</CardDescription>
                                    </div>
                                    <div className="relative w-full md:w-72">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search bills..."
                                            value={billSearch}
                                            onChange={e => setBillSearch(e.target.value)}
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
                                                <TableHead>Bill ID</TableHead>
                                                <TableHead>Slip Ref</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Total Amount</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredBills.map((bill) => (
                                                <TableRow key={bill.id} className="hover:bg-muted/30 transition-colors">
                                                    <TableCell className="font-medium">{bill.id}</TableCell>
                                                    <TableCell className="text-sm font-mono">{bill.slipId}</TableCell>
                                                    <TableCell className="text-sm">{formatDate(bill.createdAt)}</TableCell>
                                                    <TableCell className="capitalize">{bill.type}</TableCell>
                                                    <TableCell className="font-semibold text-primary">{formatCurrency(bill.totalAmount)}</TableCell>
                                                    <TableCell className="text-right">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon">
                                                                    <MoreHorizontal className="w-4 h-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem onClick={() => toast({ title: "Edit mode", description: "Edit functionality coming soon" })}>
                                                                    <Pencil className="w-4 h-4 mr-2" />
                                                                    Edit Record
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    onClick={() => handleDeleteBill(bill.id)}
                                                                    className="text-emergency focus:text-emergency"
                                                                >
                                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                                    Delete Record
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
                    </TabsContent>
                </Tabs>
            </div>

            {/* Edit Slip Dialog */}
            <Dialog open={isEditSlipOpen} onOpenChange={setIsEditSlipOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    {currentSlip && (
                        <form onSubmit={handleEditSlip}>
                            <DialogHeader>
                                <DialogTitle>Edit Medical Slip</DialogTitle>
                                <DialogDescription>Modify record for {currentSlip.slipNumber}</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-student">Student Name</Label>
                                    <Input
                                        id="edit-student"
                                        value={currentSlip.studentName}
                                        onChange={e => setCurrentSlip({ ...currentSlip, studentName: e.target.value })}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-amount">Amount Requested</Label>
                                    <Input
                                        id="edit-amount"
                                        type="number"
                                        value={currentSlip.amountRequested}
                                        onChange={e => setCurrentSlip({ ...currentSlip, amountRequested: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-status">Status</Label>
                                    <Select
                                        value={currentSlip.status}
                                        onValueChange={(value: SlipStatus) => setCurrentSlip({ ...currentSlip, status: value })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="approved">Approved</SelectItem>
                                            <SelectItem value="rejected">Rejected</SelectItem>
                                            <SelectItem value="used">Used</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Save Changes</Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
