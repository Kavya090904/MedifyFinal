import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { BalanceCard } from '@/components/ui/balance-card';
import { StatsCard } from '@/components/ui/stats-card';
import { StatusBadge, EmergencyBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockSlips, mockBills, formatCurrency, formatDate, studentDashboardStats, hodDashboardStats, monthlyStats, departmentStats, mockStudents, mockCounselors } from '@/data/mockData';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  Users,
  AlertTriangle,
  ArrowRight,
  Activity,
  Wallet,
  Calendar,
  FileSearch,
  Receipt,
  UserPlus,
  Building2,
  TrendingDown,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Shield,
  Database,
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CounselorAssignment } from "@/components/hod/CounselorAssignment";
import React, { useState, useEffect } from 'react';

function StudentDashboard() {
  const { user } = useAuth();
  const [slips, setSlips] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const totalBudget = 10000;
  const usedAmount = totalBudget - (user?.yearlyBalance || 7500);
  const remainingAmount = user?.yearlyBalance || 7500;

  useEffect(() => {
    const fetchSlips = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/slips/my', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          // Sort by date/id descending to show newest first
          const sortedSlips = data.slips.sort((a: any, b: any) => b.slip_no - a.slip_no);
          setSlips(sortedSlips);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSlips();
  }, []);

  const pendingCount = slips.filter(s => s.approval_status === 'pending').length;
  const approvedCount = slips.filter(s => s.approval_status === 'approved').length;
  const rejectedCount = slips.filter(s => s.approval_status === 'rejected').length;
  const recentSlips = slips.slice(0, 3);

  // Chart Data: Balance Distribution
  const balanceData = [
    { name: 'Used', value: usedAmount, color: '#f59e0b' },
    { name: 'Remaining', value: remainingAmount, color: '#10b981' },
  ];

  // Chart Data: Slips Status
  const slipStatusData = [
    { name: 'Pending', value: pendingCount, color: '#f59e0b' },
    { name: 'Approved', value: approvedCount, color: '#10b981' },
    { name: 'Rejected', value: rejectedCount, color: '#ef4444' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-dark">
            Welcome back, {user?.name ? user.name.split(' ')[0] : 'User'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Your personal health dashboard. Track your benefits and requests.
          </p>
        </div>
        <Link to="/generate-slip">
          <Button className="btn-gradient-primary shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
            <FileText className="w-4 h-4 mr-2" />
            New Requisition
          </Button>
        </Link>
      </div>

      {/* Main Stats Grid */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Balance Card - Takes roughly half width on large screens */}
        <div className="md:col-span-12 lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Custom Balance Display */}
          <div className="rounded-2xl bg-gradient-to-br from-primary/90 to-primary-dark text-primary-foreground p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Wallet className="w-32 h-32" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <p className="text-primary-foreground/80 font-medium mb-1">Yearly Medical Balance</p>
                <h2 className="text-4xl font-bold tracking-tight">{formatCurrency(remainingAmount)}</h2>
                <div className="mt-4 flex items-center gap-2 text-sm bg-black/10 w-fit px-3 py-1 rounded-full backdrop-blur-sm">
                  <span className="opacity-80">Total Budget:</span>
                  <span className="font-semibold">{formatCurrency(totalBudget)}</span>
                </div>
              </div>
              {/* Mini Pie Chart for Usage */}
              <div className="bg-white/10 p-4 rounded-xl backdrop-blur-md border border-white/10 flex items-center gap-4">
                <div className="h-16 w-16 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={balanceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={20}
                        outerRadius={30}
                        dataKey="value"
                        stroke="none"
                        startAngle={90}
                        endAngle={-270}
                      >
                        {balanceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.name === 'Remaining' ? '#ffffff' : 'rgba(255,255,255,0.3)'} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Used</p>
                  <p className="text-xl font-bold">{((usedAmount / totalBudget) * 100).toFixed(0)}%</p>
                </div>
              </div>
            </div>
            {/* Progress Bar */}
            <div className="mt-8 relative h-2 bg-black/20 rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-white transition-all duration-1000 ease-out"
                style={{ width: `${(remainingAmount / totalBudget) * 100}%` }}
              />
            </div>
            <p className="text-xs mt-2 opacity-70 text-right">{((remainingAmount / totalBudget) * 100).toFixed(0)}% remaining for the year</p>
          </div>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-card p-4 rounded-xl border border-border/50 shadow-sm flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center mb-2">
                <Clock className="w-5 h-5 text-warning" />
              </div>
              <span className="text-2xl font-bold">{pendingCount}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Pending</span>
            </div>
            <div className="bg-card p-4 rounded-xl border border-border/50 shadow-sm flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center mb-2">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <span className="text-2xl font-bold">{approvedCount}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Approved</span>
            </div>
            <div className="bg-card p-4 rounded-xl border border-border/50 shadow-sm flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors col-span-2 sm:col-span-1">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <span className="text-2xl font-bold">{slips.length}</span>
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Slips</span>
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity / Status Chart */}
        <div className="md:col-span-12 lg:col-span-5 xl:col-span-4 space-y-6">
          <Card className="h-full border-none shadow-lg bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800/50">
            <CardHeader>
              <CardTitle className="text-lg">Request Status</CardTitle>
              <CardDescription>Overview of your slip statii</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center h-[300px]">
              {slipStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slipStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {slipStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
                      <tspan x="50%" dy="-10" fontSize="24" fontWeight="bold" fill="hsl(var(--foreground))">
                        {slips.length}
                      </tspan>
                      <tspan x="50%" dy="20" fontSize="12" fill="hsl(var(--muted-foreground))">
                        Total
                      </tspan>
                    </text>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center text-muted-foreground">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Activity className="w-8 h-8 opacity-50" />
                  </div>
                  <p>No activity yet</p>
                </div>
              )}
              <div className="flex gap-4 justify-center w-full mt-4">
                {slipStatusData.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Slips Section */}
      <Card className="border-none shadow-xl overflow-hidden bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 bg-gray-50/50 dark:bg-gray-800/50">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Recent Medical Slips
            </CardTitle>
            <CardDescription>Your latest medical slip requests</CardDescription>
          </div>
          <Link to="/my-slips">
            <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary">
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border/50">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-pulse space-y-4 max-w-md mx-auto">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                </div>
              </div>
            ) : recentSlips.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground bg-gray-50/30">
                <FileText className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium mb-1">No slips generated yet</h3>
                <p className="mb-4 text-sm opacity-80">Generate your first requisition slip to get started.</p>
                <Link to="/generate-slip">
                  <Button variant="outline" className="gap-2">
                    <FileText className="w-4 h-4" />
                    Create Requisition
                  </Button>
                </Link>
              </div>
            ) : (
              recentSlips.map((slip) => (
                <div
                  key={slip.slip_no}
                  className="flex items-center justify-between p-6 hover:bg-muted/30 transition-all group"
                >
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm transition-colors
                        ${slip.approval_status === 'approved' ? 'bg-success-light text-success' :
                        slip.approval_status === 'rejected' ? 'bg-destructive-light text-destructive' : 'bg-warning-light text-warning'}
                    `}>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground text-lg">SLIP-{slip.slip_no}</p>
                        {slip.emergency_case === 'yes' && <EmergencyBadge />}
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1 max-w-md">
                        {slip.description || 'No description provided'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={slip.approval_status} />
                    <span className="text-xs text-muted-foreground font-medium mt-1 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                      {formatDate(slip.date)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Footer / Quick Tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/20 flex gap-3 items-start">
          <div className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-lg text-blue-600 dark:text-blue-400">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-blue-900 dark:text-blue-300 text-sm">Save your budget</h4>
            <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">Visit OPD for minor issues to save your yearly allowance.</p>
          </div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/10 p-4 rounded-xl border border-purple-100 dark:border-purple-900/20 flex gap-3 items-start">
          <div className="bg-purple-100 dark:bg-purple-900/40 p-2 rounded-lg text-purple-600 dark:text-purple-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-purple-900 dark:text-purple-300 text-sm">Emergency Access</h4>
            <p className="text-xs text-purple-700 dark:text-purple-400 mt-1">Emergency slips are auto-approved for immediate care.</p>
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-xl border border-amber-100 dark:border-amber-900/20 flex gap-3 items-start">
          <div className="bg-amber-100 dark:bg-amber-900/40 p-2 rounded-lg text-amber-600 dark:text-amber-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-amber-900 dark:text-amber-300 text-sm">Validity</h4>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">Slips are valid for 24 hours after approval.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CounselorDashboard() {
  const [slips, setSlips] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSlips = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/slips/all', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setSlips(data.slips || []);
        }
      } catch (error) {
        console.error('Failed to fetch counselor dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSlips();
  }, []);

  const pendingSlips = slips.filter(s => s.approval_status === 'pending');
  const emergencySlips = slips.filter(s => s.emergency_case === 'yes' && s.approval_status === 'pending');
  const approvedToday = slips.filter(s => {
    const today = new Date().toISOString().split('T')[0];
    return s.approval_status === 'approved' && s.updated_at?.startsWith(today);
  });
  const rejectedCount = slips.filter(s => s.approval_status === 'rejected').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Counselor Dashboard</h1>
          <p className="text-muted-foreground">Review and approve student medical slips</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard title="Pending Approvals" value={pendingSlips.length} icon={Clock} iconColor="warning" />
        <StatsCard title="Emergency Cases" value={emergencySlips.length} icon={AlertTriangle} iconColor="emergency" />
        <StatsCard title="Approved Today" value={approvedToday.length} icon={CheckCircle} iconColor="success" />
        <StatsCard title="Rejected" value={rejectedCount} icon={XCircle} iconColor="info" />
      </div>

      {/* Pending Slips List */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals</CardTitle>
          <CardDescription>Slips waiting for your review</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : pendingSlips.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-50 text-success" />
                <p>All catch up! No pending slips.</p>
              </div>
            ) : (
              pendingSlips.map((slip) => (
                <div
                  key={slip.slip_no}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-warning-light flex items-center justify-center">
                      <Clock className="w-5 h-5 text-warning" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{slip.student_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {slip.description.slice(0, 40)}...
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {slip.emergency_case === 'yes' && <EmergencyBadge />}
                    <Link to="/pending-approvals">
                      <Button size="sm" variant="outline">Review</Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function HODDashboard({ hideHeader = false, hideAssignments = false }: { hideHeader?: boolean; hideAssignments?: boolean }) {
  const COLORS = ['#0d9488', '#0284c7', '#7c3aed', '#db2777', '#ea580c', '#65a30d'];

  return (
    <div className="space-y-6">
      {!hideHeader && (
        <div>
          <h1 className="text-2xl font-bold text-foreground">HOD Dashboard</h1>
          <p className="text-muted-foreground">Analytics and overview of student healthcare</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard
          title="Students Treated"
          value={hodDashboardStats.totalStudentsTreated}
          icon={Users}
          iconColor="primary"
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Emergency Cases"
          value={hodDashboardStats.emergencyCases}
          icon={AlertTriangle}
          iconColor="emergency"
        />
        <StatsCard
          title="Total Expenses"
          value={formatCurrency(hodDashboardStats.totalExpenses)}
          icon={Wallet}
          iconColor="warning"
        />
        <StatsCard
          title="Pending Approvals"
          value={hodDashboardStats.pendingSlips}
          icon={Clock}
          iconColor="info"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Healthcare Trend</CardTitle>
            <CardDescription>Students treated and expenses over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="studentsTreated"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))' }}
                />
                <Line
                  type="monotone"
                  dataKey="emergencies"
                  stroke="hsl(var(--emergency))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--emergency))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Department Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Department-wise Distribution</CardTitle>
            <CardDescription>Students treated by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={2}
                  dataKey="studentsTreated"
                  label={({ department, percent }) => `${department.slice(0, 10)}... ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {departmentStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Expenses by Department */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Department Expenses</CardTitle>
            <CardDescription>Total healthcare expenses by department</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departmentStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="department" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Bar dataKey="totalExpenses" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {!hideAssignments && <CounselorAssignment />}
    </div>
  );
}

function ReceptionistDashboard() {
  const { user } = useAuth();
  const approvedSlips = mockSlips.filter((s) => s.status === 'approved');
  const verifiedToday = mockSlips.filter((s) => s.status === 'used');
  const queueForCheckin = [...approvedSlips, ...verifiedToday].slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">
            Manage the front desk: verify slips, check in patients, and generate bills.
          </p>
        </div>
        <Link to="/verify-slips">
          <Button className="btn-gradient-primary">
            <FileSearch className="w-4 h-4 mr-2" />
            Verify Slips
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Slips to verify"
          value={approvedSlips.length}
          icon={FileSearch}
          iconColor="warning"
          subtitle="Approved, awaiting verification"
        />
        <StatsCard
          title="Verified today"
          value={verifiedToday.length}
          icon={CheckCircle}
          iconColor="success"
        />
        <StatsCard
          title="Ready for check-in"
          value={approvedSlips.length + verifiedToday.length}
          icon={UserPlus}
          iconColor="primary"
        />
        <StatsCard
          title="IPD bills (this month)"
          value={2}
          icon={Receipt}
          iconColor="info"
          subtitle="Provisional bills"
        />
      </div>

      {/* Today's queue + Quick actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Queue preview */}
        <div className="lg:col-span-2">
          <Card className="card-elevated">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Today&apos;s queue
                </CardTitle>
                <CardDescription>
                  Approved slips and recent verifications
                </CardDescription>
              </div>
              <Link to="/verify-slips">
                <Button variant="ghost" size="sm">
                  View all
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {queueForCheckin.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileSearch className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No slips in the queue right now</p>
                  <Link to="/patient-checkin">
                    <Button variant="link" className="mt-2">
                      Go to Patient Check-in
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {queueForCheckin.map((slip) => (
                    <div
                      key={slip.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-medium text-primary">
                            {slip.studentName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{slip.studentName}</p>
                          <p className="text-sm text-muted-foreground">
                            {slip.department} • {slip.slipNumber}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {slip.isEmergency && <EmergencyBadge />}
                        <StatusBadge status={slip.status} />
                        <div className="text-right">
                          <p className="font-medium text-foreground">
                            {formatCurrency(slip.amountRequested)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(slip.date)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick actions */}
        <div className="space-y-4">
          <Link to="/verify-slips">
            <Card className="card-elevated hover:shadow-card-hover transition-shadow cursor-pointer border-primary/20 hover:border-primary/40">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center">
                  <FileSearch className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Verify Slips</h3>
                  <p className="text-sm text-muted-foreground">
                    Scan and mark approved slips as used
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/patient-checkin">
            <Card className="card-elevated hover:shadow-card-hover transition-shadow cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-info-light flex items-center justify-center">
                  <UserPlus className="w-6 h-6 text-info" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Patient Check-in</h3>
                  <p className="text-sm text-muted-foreground">
                    Record visit and triage notes
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/generate-ipd-bill">
            <Card className="card-elevated hover:shadow-card-hover transition-shadow cursor-pointer">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-success-light flex items-center justify-center">
                  <Receipt className="w-6 h-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Generate IPD Bill</h3>
                  <p className="text-sm text-muted-foreground">
                    Create inpatient bills for students
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { user } = useAuth();

  const systemStats = [
    { title: 'Total Users', value: 1250, icon: Users, color: 'primary' },
    { title: 'Active Slips', value: 45, icon: FileText, color: 'warning' },
    { title: 'System Revenue', value: formatCurrency(2500000), icon: Wallet, color: 'success' },
    { title: 'Security Alerts', value: 0, icon: Shield, color: 'info' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Administration</h1>
          <p className="text-muted-foreground">System-wide oversight and management controls.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/users">
            <Button variant="outline">
              <Users className="w-4 h-4 mr-2" />
              Manage Users
            </Button>
          </Link>
          <Link to="/admin/records">
            <Button variant="outline">
              <Database className="w-4 h-4 mr-2" />
              System Records
            </Button>
          </Link>
        </div>
      </div>

      {/* Admin Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {systemStats.map((stat, i) => (
          <StatsCard
            key={i}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            iconColor={stat.color as any}
          />
        ))}
      </div>

      <div className="pt-6 border-t border-border/50">
        <HODDashboard hideHeader hideAssignments /> {/* Reuse HOD's analytics view without duplicate header or home assignments */}
      </div>
    </div>
  );
}

function PharmacistDashboard() {
  const { user } = useAuth();

  // Mock data for pharmacist stats
  const todaysBills = [mockBills[0]]; // Just for demo
  const totalActioned = 24;
  const lowStockItems = 3;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">
            Pharmacy operations: Dispense medicines and generate OPD bills.
          </p>
        </div>
        <Link to="/generate-opd-bill">
          <Button className="btn-gradient-primary">
            <Receipt className="w-4 h-4 mr-2" />
            Generate OPD Bill
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard
          title="Bills Generated Today"
          value={totalActioned}
          icon={Receipt}
          iconColor="primary"
          subtitle="+4 from yesterday"
        />
        <StatsCard
          title="Stock Alerts"
          value={lowStockItems}
          icon={AlertTriangle}
          iconColor="warning"
          subtitle="Items below threshold"
        />
        <StatsCard
          title="Total Collection"
          value={formatCurrency(12500)}
          icon={Wallet}
          iconColor="success"
          subtitle="Today's revenue"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Bills */}
        <div className="lg:col-span-2">
          <Card className="card-elevated">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-primary" />
                  Recent Bills
                </CardTitle>
                <CardDescription>
                  Latest generated invoices
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm">
                View all
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todaysBills.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No bills generated today</p>
                    <Link to="/generate-opd-bill">
                      <Button variant="link" className="mt-2">
                        Create first bill
                      </Button>
                    </Link>
                  </div>
                ) : (
                  todaysBills.map((bill) => (
                    <div
                      key={bill.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-medium text-primary">OPD</span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{bill.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(bill.createdAt)} • {bill.items.length} items
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-foreground">
                          {formatCurrency(bill.totalAmount)}
                        </p>
                        <p className="text-xs text-success bg-success-light px-2 py-0.5 rounded-full inline-block mt-1">
                          Paid
                        </p>
                      </div>
                    </div>
                  ))
                )}
                {/* Dummy items for fullness */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-medium text-primary">OPD</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">BILL-2024-892</p>
                      <p className="text-sm text-muted-foreground">
                        Today • 3 items
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-foreground">
                      {formatCurrency(450)}
                    </p>
                    <p className="text-xs text-success bg-success-light px-2 py-0.5 rounded-full inline-block mt-1">
                      Paid
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Link to="/generate-opd-bill">
            <Card className="card-elevated hover:shadow-card-hover transition-shadow cursor-pointer border-primary/20 hover:border-primary/40">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center">
                  <Receipt className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">New OPD Bill</h3>
                  <p className="text-sm text-muted-foreground">
                    Dispense meds & invoice
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Card className="card-glass">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Inventory Sync</span>
                <span className="text-success font-medium flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                  </span>
                  Live
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Printer</span>
                <span className="text-success font-medium">Ready</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function AccountantDashboard() {
  const { user } = useAuth();

  // Mock stats to match the specific visual requested
  const totalExpense = 452000;
  const deptExpense = 128500.20;
  const monthlySpend = 84200.00;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">
            Financial overview and audit management.
          </p>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Card 1: Total Expense */}
        <Card className="card-elevated border-none shadow-sm h-full">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <p className="text-xs font-bold text-muted-foreground tracking-wider uppercase">Total Expense</p>
              <div className="p-2 bg-primary/10 rounded-md text-primary">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h2 className="text-3xl font-extrabold text-foreground">{formatCurrency(totalExpense)}</h2>
              <p className="text-sm font-medium text-success mt-2 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                +12.4% <span className="text-muted-foreground ml-1 font-normal">from last month</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Dept Expense */}
        <Card className="card-elevated border-none shadow-sm h-full">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <p className="text-xs font-bold text-muted-foreground tracking-wider uppercase">Dept Expense</p>
              <div className="p-2 bg-primary/10 rounded-md text-primary">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h2 className="text-3xl font-extrabold text-foreground">{formatCurrency(deptExpense)}</h2>
              <p className="text-sm font-medium text-success mt-2 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                +5.2% <span className="text-muted-foreground ml-1 font-normal">avg per faculty</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Monthly Spend */}
        <Card className="card-elevated border-none shadow-sm h-full">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <p className="text-xs font-bold text-muted-foreground tracking-wider uppercase">Monthly Spend</p>
              <div className="p-2 bg-destructive/10 rounded-md text-destructive">
                <CalendarIcon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h2 className="text-3xl font-extrabold text-foreground">{formatCurrency(monthlySpend)}</h2>
              <p className="text-sm font-medium text-destructive mt-2 flex items-center">
                <TrendingDown className="w-4 h-4 mr-1" />
                -2.1% <span className="text-muted-foreground ml-1 font-normal">below projection</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart Section */}
        <Card className="lg:col-span-2 border-none shadow-sm card-elevated">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold">Spend Trends</CardTitle>
              <CardDescription>Visualization of monthly budget consumption</CardDescription>
            </div>
            <Select defaultValue="current">
              <SelectTrigger className="w-[140px] bg-muted/50 border-none">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Year</SelectItem>
                <SelectItem value="previous">Previous Year</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="pt-4">
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={monthlyStats} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSplit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  dy={10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    borderRadius: '8px',
                    border: '1px solid hsl(var(--border))',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="hsl(var(--primary))"
                  strokeWidth={4}
                  fill="url(#colorSplit)"
                  dot={{ stroke: 'hsl(var(--primary))', strokeWidth: 2, r: 4, fill: 'hsl(var(--background))' }}
                  activeDot={{ r: 6, strokeWidth: 0, fill: 'hsl(var(--primary))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Calendar Section */}
        <Card className="border-none shadow-sm flex flex-col card-elevated h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold">Audit Calendar</CardTitle>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-6 w-6"><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-6 w-6"><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-4">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold text-sm">October 2023</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
              <div className="text-muted-foreground">S</div>
              <div className="text-muted-foreground">M</div>
              <div className="text-muted-foreground">T</div>
              <div className="text-muted-foreground">W</div>
              <div className="text-muted-foreground">T</div>
              <div className="text-muted-foreground">F</div>
              <div className="text-muted-foreground">S</div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
              {/* Empty spots */}
              <div className="p-2"></div><div className="p-2"></div>
              {/* Days */}
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].map(d => (
                <div key={d} className={`p-2 rounded-md cursor-pointer hover:bg-muted ${d === 5 ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''} ${d === 25 ? 'bg-muted text-muted-foreground' : ''}`}>
                  {d}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>


    </div>
  );
}

function GenericDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Welcome, {user?.name}</h1>
        <p className="text-muted-foreground capitalize">{user?.role} Dashboard</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard title="Today's Tasks" value={12} icon={Clock} iconColor="primary" />
        <StatsCard title="Completed" value={8} icon={CheckCircle} iconColor="success" />
        <StatsCard title="Pending" value={4} icon={AlertTriangle} iconColor="warning" />
      </div>

      <Card>
        <CardContent className="p-12 text-center">
          <Activity className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mb-2">Dashboard Under Development</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            The full {user?.role} dashboard is being built. You can explore other features from the sidebar.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const getDashboardContent = () => {
    switch (user?.role) {
      case 'student':
        return <StudentDashboard />;
      case 'counselor':
        return <CounselorDashboard />;
      case 'receptionist':
        return <ReceptionistDashboard />;
      case 'hod':
        return <HODDashboard />;
      case 'admin':
        return <AdminDashboard />;
      case 'pharmacist':
        return <PharmacistDashboard />;
      case 'accountant':
        return <AccountantDashboard />;
      default:
        return <GenericDashboard />;
    }
  };

  return (
    <DashboardLayout>
      {getDashboardContent()}
    </DashboardLayout>
  );
}
