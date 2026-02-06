import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { monthlyStats, formatCurrency } from '@/data/mockData';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';
import { StatsCard } from '@/components/ui/stats-card';

export default function MonthlySummary() {
    const currentMonth = monthlyStats[monthlyStats.length - 1];
    const previousMonth = monthlyStats[monthlyStats.length - 2];
    const expenseGrowth = ((currentMonth.expenses - previousMonth.expenses) / previousMonth.expenses) * 100;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Monthly Summary</h1>
                    <p className="text-muted-foreground">Financial performance review for the current month.</p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <StatsCard
                        title="Total Expenses"
                        value={formatCurrency(currentMonth.expenses)}
                        icon={TrendingUp}
                        iconColor={expenseGrowth > 0 ? "warning" : "success"}
                        subtitle={`${Math.abs(expenseGrowth).toFixed(1)}% vs last month`}
                    />
                    <StatsCard
                        title="Students Treated"
                        value={currentMonth.studentsTreated}
                        icon={Calendar}
                        iconColor="primary"
                    />
                    <StatsCard
                        title="Cost Per Student"
                        value={formatCurrency(currentMonth.expenses / currentMonth.studentsTreated)}
                        icon={TrendingDown}
                        iconColor="info"
                        subtitle="Average"
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Expense Trend</CardTitle>
                        <CardDescription>Monthly expense progression</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={350}>
                            <AreaChart data={monthlyStats}>
                                <defs>
                                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(val) => `₹${val / 1000}k`} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--popover))',
                                        border: '1px solid hsl(var(--border))',
                                        borderRadius: '8px',
                                    }}
                                    formatter={(value: number) => formatCurrency(value)}
                                />
                                <Area type="monotone" dataKey="expenses" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorExpenses)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Key Observations</CardTitle>
                            <CardDescription>Auto-generated insights</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3">
                                <li className="flex gap-3 text-sm">
                                    <div className="mt-0.5 p-1 bg-warning-light rounded-full h-fit">
                                        <ArrowUpRight className="w-3 h-3 text-warning" />
                                    </div>
                                    <span>Expenses in Computer Science dept have increased by 15% due to higher OPD visits.</span>
                                </li>
                                <li className="flex gap-3 text-sm">
                                    <div className="mt-0.5 p-1 bg-success-light rounded-full h-fit">
                                        <TrendingDown className="w-3 h-3 text-success" />
                                    </div>
                                    <span>Pharmacy procurement costs stabilized this month.</span>
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
