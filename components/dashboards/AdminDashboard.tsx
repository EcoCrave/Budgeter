

import React, { useContext } from 'react';
import { AppContext } from '../../App';
import { Project, Role } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import BudgetChart from '../charts/BudgetChart';
import { Icons } from '../ui/Icons';
import { formatCurrency } from '../../lib/utils';


const KpiCard: React.FC<{ title: string; value: string; icon: keyof typeof Icons, isNegative?: boolean }> = ({ title, value, icon, isNegative = false }) => {
    const Icon = Icons[icon];
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white">{title}</CardTitle>
                <Icon className="h-5 w-5 text-white" />
            </CardHeader>
            <CardContent>
                <div className={`text-2xl font-bold ${isNegative ? 'text-red-500' : ''}`}>{value}</div>
            </CardContent>
        </Card>
    );
};


const AdminDashboard: React.FC = () => {
    const { user, appData, activeCompanyId } = useContext(AppContext);

    if (!user || !appData || user.role !== Role.ADMIN || !activeCompanyId) {
        return null;
    }
    
    const company = appData.companies.find(c => c.id === activeCompanyId);
    if (!company) return <div>Company data not found.</div>;

    const companyProjects = appData.projects.filter(p => p.companyId === activeCompanyId);
    
    // Project-level stats
    const totalSpent = companyProjects.reduce((sum, p) => sum + p.expenses.reduce((expSum, exp) => expSum + exp.amount, 0), 0);
    const totalRevenue = companyProjects.reduce((sum, p) => sum + p.revenues.reduce((revSum, rev) => revSum + rev.amount, 0), 0);
    
    // Company-level stats
    const companyActualRemaining = company.estimatedBudgetCents - totalSpent;

    const pendingRequests = companyProjects.flatMap(p => p.fundRequests).filter(fr => fr.status === 'PENDING');
    const pendingRequestCount = pendingRequests.length;
    const pendingRequestAmount = pendingRequests.reduce((sum, req) => sum + req.amount, 0);

    const projectBudgetData = companyProjects.map(p => ({
        name: p.name,
        budget: p.estimatedBudget,
        spent: p.expenses.reduce((sum, exp) => sum + exp.amount, 0),
        revenue: p.revenues.reduce((sum, rev) => sum + rev.amount, 0),
    }));

    // Aggregate expenses by category
    const categoryStats: { [key: string]: number } = {};
    companyProjects.forEach(p => {
        p.expenses.forEach(e => {
            const category = p.categories.find(c => c.id === e.categoryId);
            const categoryName = category ? category.name : 'Uncategorized';
            categoryStats[categoryName] = (categoryStats[categoryName] || 0) + e.amount;
        });
    });

    const categoryBreakdown = Object.entries(categoryStats)
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">{company.name} Dashboard</h1>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KpiCard title="Company Budget" value={formatCurrency(company.estimatedBudgetCents)} icon="Briefcase" />
                <KpiCard title="Actual Remaining" value={formatCurrency(companyActualRemaining)} icon="TrendingDown" isNegative={companyActualRemaining < 0} />
                <KpiCard title="Pending Approvals" value={`${pendingRequestCount} (${formatCurrency(pendingRequestAmount)})`} icon="Stamp" />
                <KpiCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon="TrendingUp" />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
                <Card className="lg:col-span-3">
                     <CardHeader>
                        <CardTitle>Projects Overview</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Project</TableHead>
                                    <TableHead className="text-right">Budget</TableHead>
                                    <TableHead className="text-right">Spent</TableHead>
                                    <TableHead className="text-right">Remaining</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {companyProjects.map(project => {
                                    const spent = project.expenses.reduce((sum, e) => sum + e.amount, 0);
                                    const remaining = project.estimatedBudget - spent;
                                    const overspent = remaining < 0;
                                    return (
                                        <TableRow key={project.id}>
                                            <TableCell className="font-medium">{project.name}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(project.estimatedBudget)}</TableCell>
                                            <TableCell className="text-right">{formatCurrency(spent)}</TableCell>
                                            <TableCell className={`text-right font-semibold ${overspent ? 'text-red-500' : 'text-green-500'}`}>
                                                {formatCurrency(remaining)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Budget vs Spent by Project</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full">
                            <BudgetChart data={projectBudgetData} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-2 border-primary shadow-[0_0_20px_rgba(10,132,255,0.15)]">
                <CardHeader>
                    <CardTitle>Expense Breakdown by Category</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {categoryBreakdown.map((cat, index) => (
                            <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors duration-200">
                                <div className="flex justify-between items-end mb-3">
                                    <span className="font-medium text-white text-base truncate pr-2" title={cat.name}>{cat.name}</span>
                                    <span className="font-mono font-bold text-red-500 text-sm">{formatCurrency(cat.amount)}</span>
                                </div>
                                <div className="w-full bg-black/40 rounded-full h-2.5">
                                    <div 
                                        className="bg-primary h-2.5 rounded-full shadow-[0_0_10px_rgba(10,132,255,0.4)] transition-all duration-500" 
                                        style={{ width: `${totalSpent > 0 ? (cat.amount / totalSpent) * 100 : 0}%` }}
                                    />
                                </div>
                                <p className="text-[10px] text-text-secondary mt-2 text-right font-medium">
                                    {totalSpent > 0 ? ((cat.amount / totalSpent) * 100).toFixed(2) : 0}% of total
                                </p>
                            </div>
                        ))}
                        {categoryBreakdown.length === 0 && (
                            <p className="text-text-secondary col-span-full text-center py-4">No expenses recorded yet.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminDashboard;