import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/ui/stats-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { hodDashboardStats, monthlyStats, departmentStats, formatCurrency } from '@/data/mockData';
import {
  Users,
  AlertTriangle,
  Wallet,
  TrendingUp,
  Download,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { useState } from 'react';

const COLORS = ['#0d9488', '#0284c7', '#7c3aed', '#db2777', '#ea580c', '#65a30d'];

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('6months');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Comprehensive healthcare analytics and insights</p>
          </div>
          <div className="flex gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[180px] bg-popover">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="1month">Last Month</SelectItem>
                <SelectItem value="3months">Last 3 Months</SelectItem>
                <SelectItem value="6months">Last 6 Months</SelectItem>
                <SelectItem value="1year">Last Year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Students Treated"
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
            trend={{ value: 5, isPositive: false }}
          />
          <StatsCard
            title="Total Expenses"
            value={formatCurrency(hodDashboardStats.totalExpenses)}
            icon={Wallet}
            iconColor="warning"
            trend={{ value: 8, isPositive: true }}
          />
          <StatsCard
            title="Avg. per Student"
            value={formatCurrency(Math.round(hodDashboardStats.totalExpenses / hodDashboardStats.totalStudentsTreated))}
            icon={TrendingUp}
            iconColor="info"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Monthly Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Treatment Trends</CardTitle>
              <CardDescription>Monthly students treated and emergency cases</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyStats}>
                  <defs>
                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(168, 76%, 36%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(168, 76%, 36%)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorEmergencies" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(0, 85%, 60%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(0, 85%, 60%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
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
                  <Area
                    type="monotone"
                    dataKey="studentsTreated"
                    stroke="hsl(168, 76%, 36%)"
                    fillOpacity={1}
                    fill="url(#colorStudents)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="emergencies"
                    stroke="hsl(0, 85%, 60%)"
                    fillOpacity={1}
                    fill="url(#colorEmergencies)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Expense Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Expense Trends</CardTitle>
              <CardDescription>Monthly healthcare expenditure</CardDescription>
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
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    stroke="hsl(var(--warning))"
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--warning))', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Department Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Department Distribution</CardTitle>
              <CardDescription>Students treated by department</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={departmentStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    fill="#8884d8"
                    paddingAngle={2}
                    dataKey="studentsTreated"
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
              <div className="grid grid-cols-2 gap-2 mt-4">
                {departmentStats.slice(0, 4).map((dept, index) => (
                  <div key={dept.department} className="flex items-center gap-2 text-sm">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index] }}
                    />
                    <span className="truncate">{dept.department}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Department Expenses */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Department Expenses</CardTitle>
              <CardDescription>Healthcare spending by department</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentStats} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="department"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    width={100}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Bar dataKey="totalExpenses" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Department Table */}
        <Card>
          <CardHeader>
            <CardTitle>Department Summary</CardTitle>
            <CardDescription>Detailed breakdown by department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="table-header">
                    <th className="text-left p-4">Department</th>
                    <th className="text-right p-4">Students Treated</th>
                    <th className="text-right p-4">Total Expenses</th>
                    <th className="text-right p-4">Avg. per Student</th>
                    <th className="text-right p-4">% of Total</th>
                  </tr>
                </thead>
                <tbody>
                  {departmentStats.map((dept, index) => (
                    <tr key={dept.department} className="table-row">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="font-medium">{dept.department}</span>
                        </div>
                      </td>
                      <td className="text-right p-4">{dept.studentsTreated}</td>
                      <td className="text-right p-4 font-medium">{formatCurrency(dept.totalExpenses)}</td>
                      <td className="text-right p-4">
                        {formatCurrency(Math.round(dept.totalExpenses / dept.studentsTreated))}
                      </td>
                      <td className="text-right p-4">
                        {((dept.totalExpenses / hodDashboardStats.totalExpenses) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/50 font-semibold">
                    <td className="p-4">Total</td>
                    <td className="text-right p-4">{hodDashboardStats.totalStudentsTreated}</td>
                    <td className="text-right p-4">{formatCurrency(hodDashboardStats.totalExpenses)}</td>
                    <td className="text-right p-4">
                      {formatCurrency(Math.round(hodDashboardStats.totalExpenses / hodDashboardStats.totalStudentsTreated))}
                    </td>
                    <td className="text-right p-4">100%</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
