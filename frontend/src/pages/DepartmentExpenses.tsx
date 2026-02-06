import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { departmentStats, formatCurrency } from '@/data/mockData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity } from 'lucide-react';

export default function DepartmentExpenses() {
    const COLORS = ['#0d9488', '#0284c7', '#7c3aed', '#db2777', '#ea580c', '#65a30d'];

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Department Expenses</h1>
                    <p className="text-muted-foreground">Breakdown of healthcare spending by department.</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Bar Chart */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Spending by Department</CardTitle>
                            <CardDescription>Total expenses incurred per department</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                                <BarChart data={departmentStats} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `₹${value / 1000}k`} />
                                    <YAxis dataKey="department" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={100} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--popover))',
                                            border: '1px solid hsl(var(--border))',
                                            borderRadius: '8px',
                                        }}
                                        formatter={(value: number) => formatCurrency(value)}
                                    />
                                    <Bar dataKey="totalExpenses" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={32} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Pie Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Expense Distribution</CardTitle>
                            <CardDescription>Proportional spending</CardDescription>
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
                                        dataKey="totalExpenses"
                                        label={({ department, percent }) => `${(percent * 100).toFixed(0)}%`}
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
                                        formatter={(value: number) => formatCurrency(value)}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Summary Cards */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Highest Spenders</CardTitle>
                            <CardDescription>Departments with most expenses</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {[...departmentStats].sort((a, b) => b.totalExpenses - a.totalExpenses).slice(0, 3).map((dept, i) => (
                                    <div key={dept.department} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${i === 0 ? 'bg-emergency-light text-emergency' : 'bg-muted text-muted-foreground'}`}>
                                                {i + 1}
                                            </div>
                                            <p className="font-medium">{dept.department}</p>
                                        </div>
                                        <p className="font-medium">{formatCurrency(dept.totalExpenses)}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
