import { useMemo, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { mockBills, mockSlips, formatCurrency, formatDate } from '@/data/mockData';
import type { Bill, MedicalSlip } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StatsCard } from '@/components/ui/stats-card';
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  Download,
  Eye,
  Filter,
  Printer,
  Receipt,
  Search,
  Wallet,
} from 'lucide-react';

type BillTypeFilter = 'all' | Bill['type'];
type SortOrder = 'newest' | 'oldest';

type BillRow = {
  bill: Bill;
  slip?: MedicalSlip;
};

function getBillTitle(type: Bill['type']) {
  return type === 'ipd' ? 'IPD Bill' : 'OPD Bill';
}

function getBillTypeBadgeClass(type: Bill['type']) {
  return type === 'ipd'
    ? 'bg-info-light text-info border-info/20'
    : 'bg-primary-light text-primary border-primary/20';
}

export default function Bills() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<BillTypeFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [selectedBill, setSelectedBill] = useState<BillRow | null>(null);

  const billsForUser = useMemo(() => {
    const rows: BillRow[] = mockBills.map((bill) => ({
      bill,
      slip: mockSlips.find((s) => s.id === bill.slipId),
    }));

    // Student portal shows only bills linked to their slips.
    if (user?.role === 'student' && user.studentId) {
      return rows.filter((r) => r.slip?.studentId === user.studentId);
    }

    // Other roles can see all bills (until role-specific rules are added).
    return rows;
  }, [user]);

  const filteredBills = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const matchesSearch = (row: BillRow) => {
      if (!term) return true;
      const slipNumber = row.slip?.slipNumber ?? '';
      const itemText = row.bill.items.map((i) => i.description).join(' ');
      return (
        row.bill.id.toLowerCase().includes(term) ||
        slipNumber.toLowerCase().includes(term) ||
        itemText.toLowerCase().includes(term)
      );
    };

    const matchesType = (row: BillRow) => typeFilter === 'all' || row.bill.type === typeFilter;

    const sorted = billsForUser
      .filter((row) => matchesSearch(row) && matchesType(row))
      .sort((a, b) => {
        const ta = Date.parse(a.bill.createdAt);
        const tb = Date.parse(b.bill.createdAt);
        return sortOrder === 'newest' ? tb - ta : ta - tb;
      });

    return sorted;
  }, [billsForUser, searchTerm, typeFilter, sortOrder]);

  const stats = useMemo(() => {
    const totalBills = billsForUser.length;
    const totalAmount = billsForUser.reduce((sum, r) => sum + r.bill.totalAmount, 0);
    const opdCount = billsForUser.filter((r) => r.bill.type === 'opd').length;
    const ipdCount = billsForUser.filter((r) => r.bill.type === 'ipd').length;
    return { totalBills, totalAmount, opdCount, ipdCount };
  }, [billsForUser]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bills & Receipts</h1>
            <p className="text-muted-foreground">
              View invoices generated from your medical slips and download receipts.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Download Statement
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <StatsCard title="Total Bills" value={stats.totalBills} icon={Receipt} iconColor="primary" />
          <StatsCard
            title="Total Billed"
            value={formatCurrency(stats.totalAmount)}
            subtitle="This academic year"
            icon={Wallet}
            iconColor="success"
          />
          <StatsCard title="OPD Bills" value={stats.opdCount} icon={Receipt} iconColor="info" />
          <StatsCard title="IPD Bills" value={stats.ipdCount} icon={Receipt} iconColor="warning" />
        </div>

        {/* Search & filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by bill ID, slip number, or item…"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as BillTypeFilter)}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-popover">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="opd">OPD</SelectItem>
                    <SelectItem value="ipd">IPD</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as SortOrder)}>
                  <SelectTrigger className="w-full sm:w-[180px] bg-popover">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="newest">Newest first</SelectItem>
                    <SelectItem value="oldest">Oldest first</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bills table */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary" />
              Your Bills
            </CardTitle>
            <CardDescription>Invoices linked to slips and pharmacy/clinic charges</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredBills.length === 0 ? (
              <div className="py-12 text-center">
                <Receipt className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No bills found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || typeFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Bills will appear here once a slip is processed and charges are generated.'}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="table-header">
                    <TableHead>Bill</TableHead>
                    <TableHead>Slip</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBills.map((row) => {
                    const slip = row.slip;
                    return (
                      <TableRow key={row.bill.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-primary-light flex items-center justify-center">
                              <Receipt className="w-4 h-4 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-foreground">{row.bill.id}</p>
                              <p className="text-xs text-muted-foreground">{getBillTitle(row.bill.type)}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {slip ? (
                            <div className="min-w-0">
                              <p className="font-medium text-foreground">{slip.slipNumber}</p>
                              <p className="text-xs text-muted-foreground line-clamp-1">{slip.purpose}</p>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border capitalize',
                              getBillTypeBadgeClass(row.bill.type)
                            )}
                          >
                            {row.bill.type}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 flex-wrap">
                            {slip ? <StatusBadge status={slip.status} /> : <span className="text-muted-foreground">—</span>}
                            {slip?.isEmergency ? <EmergencyBadge /> : null}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(row.bill.createdAt)}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(row.bill.totalAmount)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setSelectedBill(row)}
                              aria-label="View bill"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="icon" aria-label="Download bill">
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => window.print()}
                              aria-label="Print bill"
                            >
                              <Printer className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Bill detail modal */}
        <Dialog open={!!selectedBill} onOpenChange={() => setSelectedBill(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card">
            <DialogHeader>
              <DialogTitle>Invoice Details</DialogTitle>
              <DialogDescription>
                {selectedBill ? `${selectedBill.bill.id} • ${formatDate(selectedBill.bill.createdAt)}` : ''}
              </DialogDescription>
            </DialogHeader>

            {selectedBill && (
              <div className="space-y-4">
                {/* Invoice hero */}
                <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-background to-info-light p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Invoice</p>
                      <h2 className="text-xl font-bold text-foreground">{selectedBill.bill.id}</h2>
                      <p className="text-sm text-muted-foreground mt-1">
                        {getBillTitle(selectedBill.bill.type)} • Created {formatDate(selectedBill.bill.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedBill.slip ? <StatusBadge status={selectedBill.slip.status} /> : null}
                      {selectedBill.slip?.isEmergency ? <EmergencyBadge /> : null}
                    </div>
                  </div>
                </div>

                {/* Meta */}
                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="card-glass">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Patient</CardTitle>
                      <CardDescription>Beneficiary information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Name</span>
                        <span className="font-medium text-foreground">{user?.name ?? '—'}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Student ID</span>
                        <span className="font-medium text-foreground">{user?.studentId ?? '—'}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Department</span>
                        <span className="font-medium text-foreground">{user?.department ?? '—'}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="card-glass">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Linked Slip</CardTitle>
                      <CardDescription>Source medical request</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Slip</span>
                        <span className="font-medium text-foreground">{selectedBill.slip?.slipNumber ?? '—'}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Purpose</span>
                        <span className="font-medium text-foreground text-right">
                          {selectedBill.slip?.purpose ?? '—'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Requested</span>
                        <span className="font-medium text-foreground">
                          {selectedBill.slip ? formatCurrency(selectedBill.slip.amountRequested) : '—'}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Line items */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Line Items</CardTitle>
                    <CardDescription>Breakdown of charges</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow className="table-header">
                          <TableHead>Description</TableHead>
                          <TableHead className="text-right">Qty</TableHead>
                          <TableHead className="text-right">Unit</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedBill.bill.items.map((item, idx) => (
                          <TableRow key={`${selectedBill.bill.id}-${idx}`}>
                            <TableCell className="font-medium">{item.description}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{item.quantity}</TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {formatCurrency(item.unitPrice)}
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                              {formatCurrency(item.amount)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/40 border border-border p-4">
                      <div className="text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-2">
                          <Receipt className="w-4 h-4" />
                          Total
                        </span>
                      </div>
                      <div className="text-xl font-bold text-foreground">
                        {formatCurrency(selectedBill.bill.totalAmount)}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex flex-col sm:flex-row gap-2 justify-end">
                  <Button variant="outline" className="gap-2" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" />
                    Print
                  </Button>
                  <Button className="btn-gradient-primary gap-2">
                    <Download className="w-4 h-4" />
                    Download PDF
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

