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
  TrendingUp,
  PieChart as PieChartIcon,
} from 'lucide-react';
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
  Cell,
  Legend,
} from 'recharts';

type BillTypeFilter = 'all' | Bill['type'];
type SortOrder = 'newest' | 'oldest';

type BillRow = {
  bill: Bill;
  slip?: MedicalSlip;
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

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

  // Chart Data Preparation
  const chartData = useMemo(() => {
    // Monthly Spending
    const monthlyData: Record<string, number> = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Initialize months
    months.forEach(m => monthlyData[m] = 0);

    billsForUser.forEach(row => {
      const date = new Date(row.bill.createdAt);
      const monthIndex = date.getMonth();
      monthlyData[months[monthIndex]] += row.bill.totalAmount;
    });

    // Convert to array for Recharts, filter out empty trailing months if needed or keep all
    // For demo, let's keep all to show the timeline
    const barData = months.map(name => ({
      name,
      amount: monthlyData[name],
    }));

    // Distribution Data (Pie Chart)
    const pieData = [
      { name: 'OPD', value: stats.opdCount },
      { name: 'IPD', value: stats.ipdCount },
    ].filter(d => d.value > 0);

    return { barData, pieData };
  }, [billsForUser, stats]);


  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-dark">
              Bills & Receipts
            </h1>
            <p className="text-muted-foreground mt-1">
              Track your medical expenses and download invoices.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="default" className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
              <Download className="w-4 h-4" />
              Download Statement
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-4">
          <StatsCard
            title="Total Bills"
            value={stats.totalBills}
            icon={Receipt}
            iconColor="primary"
            className="border-none shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800"
          />
          <StatsCard
            title="Total Billed"
            value={formatCurrency(stats.totalAmount)}
            subtitle="This academic year"
            icon={Wallet}
            iconColor="success"
            className="border-none shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800"
          />
          <StatsCard
            title="OPD Bills"
            value={stats.opdCount}
            icon={Receipt}
            iconColor="info"
            className="border-none shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800"
          />
          <StatsCard
            title="IPD Bills"
            value={stats.ipdCount}
            icon={Receipt}
            iconColor="warning"
            className="border-none shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800"
          />
        </div>

        {/* Graphs Section */}
        <div className="grid gap-6 md:grid-cols-7">
          {/* Bar Chart: Monthly Spending */}
          <Card className="md:col-span-4 border-none shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800/50 pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-success" />
                    Monthly Spending
                  </CardTitle>
                  <CardDescription>Your medical expenses over time</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData.barData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      tickFormatter={(value) => `₹${value}`}
                    />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted)/0.4)' }}
                      contentStyle={{
                        borderRadius: '8px',
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        backgroundColor: 'hsl(var(--popover))',
                        color: 'hsl(var(--popover-foreground))'
                      }}
                      formatter={(value: number) => [`₹${value}`, 'Amount']}
                    />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Pie Chart: Bill Distribution */}
          <Card className="md:col-span-3 border-none shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800/50 pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-indigo-500" />
                Bill Distribution
              </CardTitle>
              <CardDescription>OPD vs IPD breakdown</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 flex flex-col items-center justify-center">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {chartData.pieData.length > 0 ? (
                    <PieChart>
                      <Pie
                        data={chartData.pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                      No data available
                    </div>
                  )}
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex gap-4 text-center">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold">{stats.opdCount}</span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">OPD</span>
                </div>
                <div className="w-px h-10 bg-border"></div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold">{stats.ipdCount}</span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">IPD</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & filters */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm pb-4 pt-2">
          <Card className="border-none shadow-md bg-white/50 dark:bg-gray-900/50">
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by bill ID, slip number, or item…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800 transition-all focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as BillTypeFilter)}>
                    <SelectTrigger className="w-full sm:w-[180px] bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      <SelectItem value="opd">OPD</SelectItem>
                      <SelectItem value="ipd">IPD</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as SortOrder)}>
                    <SelectTrigger className="w-full sm:w-[180px] bg-white dark:bg-gray-950 border-gray-200 dark:border-gray-800">
                      <SelectValue placeholder="Sort" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest first</SelectItem>
                      <SelectItem value="oldest">Oldest first</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bills table */}
        <Card className="border-none shadow-xl overflow-hidden bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Receipt className="w-5 h-5 text-primary" />
                  </div>
                  Your Bills
                </CardTitle>
                <CardDescription>Invoices linked to slips and pharmacy/clinic charges</CardDescription>
              </div>
              <div className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filteredBills.length}</span> results
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredBills.length === 0 ? (
              <div className="py-20 text-center bg-gray-50/50 dark:bg-gray-900/50">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <Receipt className="w-8 h-8 text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No bills found</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  {searchTerm || typeFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria to find what you are looking for.'
                    : 'Bills will appear here once a slip is processed and charges are generated.'}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/50 dark:bg-gray-900/50 hover:bg-gray-50/50 dark:hover:bg-gray-900/50">
                    <TableHead className="w-[200px] pl-6">Bill Details</TableHead>
                    <TableHead>Slip Info</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Total Amount</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBills.map((row) => {
                    const slip = row.slip;
                    return (
                      <TableRow key={row.bill.id} className="group hover:bg-muted/50 transition-colors">
                        <TableCell className="font-medium pl-6">
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="font-bold text-foreground group-hover:text-primary transition-colors">{row.bill.id}</p>
                              <p className="text-xs text-muted-foreground">{getBillTitle(row.bill.type)}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {slip ? (
                            <div className="min-w-0">
                              <p className="font-medium text-foreground">{slip.slipNumber}</p>
                              <p className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]">{slip.purpose}</p>
                            </div>
                          ) : (
                            <span className="text-muted-foreground italic text-sm">No linked slip</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border capitalize shadow-sm',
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
                        <TableCell className="text-muted-foreground font-medium text-sm">
                          {formatDate(row.bill.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-bold text-base text-foreground bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                            {formatCurrency(row.bill.totalAmount)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="inline-flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                              onClick={() => setSelectedBill(row)}
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                              title="Download PDF"
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                              onClick={() => window.print()}
                              title="Print"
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

        {/* Bill detail modal - Optimized for better look */}
        <Dialog open={!!selectedBill} onOpenChange={() => setSelectedBill(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card border-none shadow-2xl p-0 gap-0">
            <div className="p-6 bg-gradient-to-br from-primary/10 via-background to-background">
              <DialogHeader className="mb-4">
                <DialogTitle className="text-2xl font-bold flex items-center justify-between">
                  <span>Invoice Details</span>
                  {selectedBill && <span className="text-lg font-normal text-muted-foreground opacity-60">#{selectedBill.bill.id}</span>}
                </DialogTitle>
                <DialogDescription>
                  {selectedBill ? `Generated on ${formatDate(selectedBill.bill.createdAt)}` : ''}
                </DialogDescription>
              </DialogHeader>
            </div>

            {selectedBill && (
              <div className="p-6 space-y-6">
                {/* Meta */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-border/50 bg-background/50 p-4 shadow-sm hover:shadow-md transition-shadow">
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Patient Details</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-secondary-foreground">Name</span>
                        <span className="font-medium">{user?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary-foreground">Student ID</span>
                        <span className="font-medium">{user?.studentId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary-foreground">Department</span>
                        <span className="font-medium">{user?.department}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border/50 bg-background/50 p-4 shadow-sm hover:shadow-md transition-shadow">
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Slip Information</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-secondary-foreground">Slip Number</span>
                        <span className="font-medium font-mono bg-muted px-1.5 rounded text-sm">{selectedBill.slip?.slipNumber ?? 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary-foreground">Purpose</span>
                        <span className="font-medium truncate max-w-[150px]">{selectedBill.slip?.purpose ?? '—'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-secondary-foreground">Type</span>
                        <div className="flex items-center gap-2">
                          {selectedBill.slip ? <StatusBadge status={selectedBill.slip.status} /> : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Line items */}
                <div className="rounded-xl border border-border/50 overflow-hidden shadow-sm">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="w-[50%]">Item Description</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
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
                      <TableRow className="bg-muted/20 border-t-2 border-border/50">
                        <TableCell colSpan={3} className="text-right font-bold text-lg">Total Amount</TableCell>
                        <TableCell className="text-right font-bold text-lg text-primary">
                          {formatCurrency(selectedBill.bill.totalAmount)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t">
                  <Button variant="outline" className="gap-2" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" />
                    Print Invoice
                  </Button>
                  <Button className="btn-gradient-primary gap-2 shadow-lg shadow-primary/20">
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

