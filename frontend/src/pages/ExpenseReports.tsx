import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { mockBills, mockSlips, formatCurrency, formatDate } from '@/data/mockData';
import { FileText, Download, Search, Filter } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';

export default function ExpenseReports() {
    const [searchTerm, setSearchTerm] = useState('');

    // Enhance bills with student info
    const enrichedBills = mockBills.map((bill) => {
        const slip = mockSlips.find((s) => s.id === bill.slipId);
        return {
            ...bill,
            studentId: slip?.studentId || 'Unknown',
            studentName: slip?.studentName || 'Unknown'
        };
    });

    const filteredBills = enrichedBills.filter(bill =>
        bill.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bill.studentId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Expense Reports</h1>
                        <p className="text-muted-foreground">Detailed record of all generated bills and expenses.</p>
                    </div>
                    <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by Bill ID or Student ID..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" size="icon">
                        <Filter className="w-4 h-4" />
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>All Transactions</CardTitle>
                        <CardDescription>List of all medical bills generated</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {filteredBills.map((bill) => (
                                <div
                                    key={bill.id}
                                    className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center">
                                            <FileText className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-foreground">{bill.id}</p>
                                            <p className="text-sm text-muted-foreground">{bill.studentId} • {formatDate(bill.createdAt)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="font-medium">{formatCurrency(bill.totalAmount)}</p>
                                            <p className="text-xs text-muted-foreground">{bill.items.length} items</p>
                                        </div>
                                        <StatusBadge status={'approved'} />
                                    </div>
                                </div>
                            ))}
                            {filteredBills.length === 0 && (
                                <div className="text-center py-8 text-muted-foreground">
                                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                    <p>No bills found matching your search</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
