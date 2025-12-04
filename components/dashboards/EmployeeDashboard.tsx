
import React, { useContext, useState, useMemo } from 'react';
import { AppContext } from '../../App';
import { Project, Role, Expense, Category, Task, TaskStatus, Revenue } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { Icons } from '../ui/Icons';
import RevenueTrendChart from '../charts/RevenueTrendChart';


// --- SUB-COMPONENTS FOR MODALS (Forms) ---

const ExpenseForm: React.FC<{ 
    project: Project; 
    onAddExpense: (expenseData: Omit<Expense, 'id' | 'createdAt' | 'userId' | 'categoryId' | 'invoice'>, category: {id?: string, newName?: string}, invoice?: {name: string, data: string}) => void; 
    closeModal: () => void; 
}> = ({ project, onAddExpense, closeModal }) => {
    const { user } = useContext(AppContext);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [categoryInput, setCategoryInput] = useState('');
    const [invoiceFile, setInvoiceFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setInvoiceFile(e.target.files[0]);
        }
    };
    
    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !description || !amount || !categoryInput) return;

        let invoiceData;
        if (invoiceFile) {
            const base64 = await fileToBase64(invoiceFile);
            invoiceData = { name: invoiceFile.name, data: base64 };
        }

        const expenseDetails = { 
            description, 
            amount: Math.round(parseFloat(amount) * 100)
        };

        const existingCategory = project.categories.find(c => c.name.toLowerCase() === categoryInput.trim().toLowerCase());

        if (existingCategory) {
            onAddExpense(expenseDetails, { id: existingCategory.id }, invoiceData);
        } else {
            onAddExpense(expenseDetails, { newName: categoryInput.trim() }, invoiceData);
        }

        closeModal();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                <input type="text" id="description" placeholder="e.g. Site materials" value={description} onChange={e => setDescription(e.target.value)} required className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm transition-all" />
            </div>
             <div>
                <label htmlFor="amount" className="block text-sm font-medium text-text-secondary mb-1">Amount ($)</label>
                <input type="number" id="amount" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} required step="0.01" min="0" className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm transition-all" />
            </div>
            <div>
                 <label htmlFor="category" className="block text-sm font-medium text-text-secondary mb-1">Category</label>
                 <input 
                    type="text" 
                    id="category" 
                    placeholder="Select or type new..."
                    value={categoryInput} 
                    onChange={e => setCategoryInput(e.target.value)} 
                    required 
                    list="category-options"
                    className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm transition-all"
                 />
                 <datalist id="category-options">
                    {project.categories.map(cat => (
                        <option key={cat.id} value={cat.name} />
                    ))}
                 </datalist>
            </div>
             <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Invoice (Optional)</label>
                <div className="mt-1 flex items-center justify-between p-3 border border-dashed border-border rounded-lg bg-surface/30 hover:bg-surface/50 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="bg-surface p-2 rounded-md">
                             <Icons.Paperclip className="h-5 w-5 text-text-secondary" />
                        </div>
                        <div className="text-sm">
                            {invoiceFile ? (
                                <span className="text-primary font-medium">{invoiceFile.name}</span>
                            ) : (
                                <span className="text-text-secondary">No file selected</span>
                            )}
                        </div>
                    </div>
                    <label htmlFor="invoice-upload" className="cursor-pointer">
                        <span className="text-xs font-semibold bg-primary/10 text-primary px-3 py-1.5 rounded hover:bg-primary/20 transition-colors">Browse</span>
                        <input id="invoice-upload" name="invoice-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png"/>
                    </label>
                </div>
                 {invoiceFile && (
                    <button type="button" onClick={() => setInvoiceFile(null)} className="text-xs text-red-400 hover:text-red-300 mt-2 flex items-center gap-1">
                        <Icons.Close className="h-3 w-3" /> Remove file
                    </button>
                )}
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                 <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                 <Button type="submit">Submit Expense</Button>
            </div>
        </form>
    );
};

const RevenueForm: React.FC<{
    project: Project;
    onAddRevenue: (revenueData: Omit<Revenue, 'id' | 'userId'>) => void;
    closeModal: () => void;
}> = ({ project, onAddRevenue, closeModal }) => {
    const { user } = useContext(AppContext);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !description || !amount || !date) return;

        const revenueDetails = {
            description,
            amount: Math.round(parseFloat(amount) * 100),
            createdAt: new Date(date).toISOString()
        };

        onAddRevenue(revenueDetails);
        closeModal();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label htmlFor="rev-description" className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                <input type="text" id="rev-description" value={description} onChange={e => setDescription(e.target.value)} required className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm" />
            </div>
            <div>
                <label htmlFor="rev-amount" className="block text-sm font-medium text-text-secondary mb-1">Amount ($)</label>
                <input type="number" id="rev-amount" value={amount} onChange={e => setAmount(e.target.value)} required step="0.01" min="0" className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm" />
            </div>
            <div>
                <label htmlFor="rev-date" className="block text-sm font-medium text-text-secondary mb-1">Date</label>
                <input type="date" id="rev-date" value={date} onChange={e => setDate(e.target.value)} required className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm" />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                <Button type="submit">Record Revenue</Button>
            </div>
        </form>
    );
};

const FundRequestForm: React.FC<{
    project: Project;
    closeModal: () => void;
}> = ({ project, closeModal }) => {
    const { addFundRequest } = useContext(AppContext);
    const [reason, setReason] = useState('');
    const [amount, setAmount] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason || !amount) return;

        const result = addFundRequest({
            projectId: project.id,
            reason,
            amount: Math.round(parseFloat(amount) * 100)
        });

        if (result.success) {
            closeModal();
        } else {
            alert(result.message);
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-5">
             <div>
                <label htmlFor="amount" className="block text-sm font-medium text-text-secondary mb-1">Requested Amount ($)</label>
                <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)} required step="0.01" min="0" className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm" />
            </div>
            <div>
                <label htmlFor="reason" className="block text-sm font-medium text-text-secondary mb-1">Reason for Request</label>
                <textarea id="reason" value={reason} onChange={e => setReason(e.target.value)} required rows={3} className="block w-full bg-background border border-border rounded-lg shadow-sm py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:text-sm" placeholder="e.g. Unexpected increase in material costs..." />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                 <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                 <Button type="submit">Submit Request</Button>
            </div>
        </form>
    );
};


// --- DASHBOARD WIDGETS ---

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
    const { addExpense, addRevenue } = useContext(AppContext);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isRevenueModalOpen, setIsRevenueModalOpen] = useState(false);
    const [isFundRequestModalOpen, setIsFundRequestModalOpen] = useState(false);

    const totalSpent = project.categories.reduce((sum, cat) => sum + cat.spent, 0);
    const remainingBudget = project.estimatedBudget - totalSpent;
    const utilization = project.estimatedBudget > 0 ? (totalSpent / project.estimatedBudget) * 100 : 0;
    
    // Determine bar color
    let progressColor = 'bg-primary';
    if (utilization > 90) progressColor = 'bg-red-500';
    else if (utilization > 75) progressColor = 'bg-yellow-500';
    else if (utilization < 50) progressColor = 'bg-green-500';

    const handleAddExpense = (expenseData: Omit<Expense, 'id' | 'createdAt' | 'userId' | 'categoryId' | 'invoice'>, category: {id?: string, newName?: string}, invoice?: {name: string, data: string}) => {
        addExpense(project.id, expenseData, category, invoice);
    };

    const handleAddRevenue = (revenueData: Omit<Revenue, 'id' | 'userId'>) => {
        addRevenue(project.id, revenueData);
    }

    return (
        <>
            <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <CardTitle className="text-lg">{project.name}</CardTitle>
                            <CardDescription>Budget Overview</CardDescription>
                        </div>
                        <div className="h-10 w-10 bg-surface/50 rounded-full flex items-center justify-center border border-border">
                            <Icons.Briefcase className="h-5 w-5 text-text-secondary" />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col gap-6">
                    {/* Budget Progress */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-text-secondary">Utilization</span>
                            <span className="font-semibold text-text-primary">{utilization.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-surface/50 rounded-full h-2 overflow-hidden border border-border/50">
                            <div 
                                className={`h-full rounded-full transition-all duration-500 ${progressColor}`} 
                                style={{ width: `${Math.min(utilization, 100)}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between items-center pt-1">
                             <div className="flex flex-col">
                                <span className="text-[10px] text-text-secondary uppercase tracking-wider">Spent</span>
                                <span className="text-sm font-medium text-text-primary">{formatCurrency(totalSpent)}</span>
                             </div>
                             <div className="flex flex-col items-end">
                                <span className="text-[10px] text-text-secondary uppercase tracking-wider">Remaining</span>
                                <span className={`text-sm font-bold ${remainingBudget < 0 ? 'text-red-500' : 'text-text-primary'}`}>
                                    {formatCurrency(remainingBudget)}
                                </span>
                             </div>
                        </div>
                    </div>

                    {/* Action Grid */}
                    <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-border">
                         <Button 
                            size="sm" 
                            className="w-full"
                            onClick={() => setIsExpenseModalOpen(true)} 
                        >
                            <Icons.Plus className="h-4 w-4 mr-1.5" />
                            Expense
                        </Button>
                        <Button size="sm" variant="secondary" className="w-full" onClick={() => setIsFundRequestModalOpen(true)}>
                            <Icons.Dollar className="h-4 w-4 mr-1.5" />
                            Request
                        </Button>
                        <Button 
                            size="sm" 
                            variant="secondary"
                            className="col-span-2 w-full text-xs"
                            onClick={() => setIsRevenueModalOpen(true)} 
                        >
                            <Icons.TrendingUp className="h-3 w-3 mr-1.5" />
                            Record Revenue
                        </Button>
                    </div>
                </CardContent>
            </Card>
            <Modal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} title={`Add Expense: ${project.name}`}>
                <ExpenseForm project={project} onAddExpense={handleAddExpense} closeModal={() => setIsExpenseModalOpen(false)} />
            </Modal>
            <Modal isOpen={isRevenueModalOpen} onClose={() => setIsRevenueModalOpen(false)} title={`Add Revenue: ${project.name}`}>
                <RevenueForm project={project} onAddRevenue={handleAddRevenue} closeModal={() => setIsRevenueModalOpen(false)} />
            </Modal>
             <Modal isOpen={isFundRequestModalOpen} onClose={() => setIsFundRequestModalOpen(false)} title={`Request Funds: ${project.name}`}>
                <FundRequestForm project={project} closeModal={() => setIsFundRequestModalOpen(false)} />
            </Modal>
        </>
    );
};

const MyTasksSummary: React.FC<{ tasks: Task[], projects: Project[] }> = ({ tasks, projects }) => {
    const getProjectName = (projectId: string) => projects.find(p => p.id === projectId)?.name || 'Unknown';
    
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Icons.CheckSquare className="h-5 w-5 text-primary" />
                    Pending Tasks
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {tasks.slice(0, 5).map(task => (
                        <div key={task.id} className="flex items-start gap-3 p-3 rounded-xl bg-surface/30 border border-border/50 hover:bg-surface/50 transition-colors">
                             <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                                task.priority === 'URGENT' ? 'bg-red-500' : 
                                task.priority === 'HIGH' ? 'bg-orange-500' : 'bg-green-500'
                             }`} />
                             <div className="overflow-hidden">
                                <p className="text-sm font-medium text-text-primary truncate">{task.title}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[10px] text-text-secondary bg-surface px-1.5 py-0.5 rounded border border-border">
                                        {getProjectName(task.projectId)}
                                    </span>
                                    <span className="text-[10px] text-text-secondary capitalize">{task.status.replace('_', ' ').toLowerCase()}</span>
                                </div>
                             </div>
                        </div>
                    ))}
                    {tasks.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-sm text-text-secondary">No pending tasks. You're all caught up!</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

const RecentActivityFeed: React.FC<{ expenses: Expense[], projects: Project[] }> = ({ expenses, projects }) => {
    const getProjectName = (projectId: string) => projects.find(p => p.id === projectId)?.name || 'Unknown';

    return (
        <Card className="h-full">
            <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                    <Icons.TrendingUp className="h-5 w-5 text-secondary" />
                    Recent Activity
                </CardTitle>
            </CardHeader>
            <CardContent>
                 <div className="space-y-0">
                    {expenses.slice(0, 5).map((exp, i) => (
                        <div key={exp.id} className={`flex justify-between items-center py-3 ${i !== 4 ? 'border-b border-border/50' : ''}`}>
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-surface flex items-center justify-center text-text-secondary">
                                    <Icons.Dollar className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-text-primary">{exp.description}</p>
                                    <p className="text-xs text-text-secondary">
                                        {getProjectName(projects.find(p => p.expenses.some(e => e.id === exp.id))?.id || '')} • {new Date(exp.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <span className="font-mono font-medium text-text-primary">{formatCurrency(exp.amount)}</span>
                        </div>
                    ))}
                    {expenses.length === 0 && (
                         <div className="text-center py-8">
                            <p className="text-sm text-text-secondary">No recent activity recorded.</p>
                        </div>
                    )}
                 </div>
            </CardContent>
        </Card>
    )
}

const RevenueReviewDashboard: React.FC<{ revenues: (Revenue & { projectName: string })[] }> = ({ revenues }) => {
    // 1. Prepare data for the chart (aggregate by date)
    const chartData = useMemo(() => {
        const aggregated: Record<string, number> = {};
        revenues.forEach(rev => {
            const date = new Date(rev.createdAt).toLocaleDateString();
            aggregated[date] = (aggregated[date] || 0) + rev.amount;
        });
        
        // Sort by date key logic (simplified) or just use the sorted array approach if standard ISO
        // Since revenue array is already sorted descending, let's process it carefully or re-sort asc for chart
        const sortedDates = Object.keys(aggregated).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
        return sortedDates.map(date => ({ date, amount: aggregated[date] }));
    }, [revenues]);

    const totalRevenue = revenues.reduce((sum, r) => sum + r.amount, 0);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Icons.TrendingUp className="h-5 w-5 text-green-500" />
                        Revenue Trend
                    </CardTitle>
                    <CardDescription>
                        Total Contribution: <span className="font-bold text-green-400">{formatCurrency(totalRevenue)}</span>
                    </CardDescription>
                </CardHeader>
                <CardContent className="h-64">
                    {chartData.length > 0 ? (
                        <RevenueTrendChart data={chartData} />
                    ) : (
                        <div className="h-full flex items-center justify-center text-text-secondary">
                            No revenue data to display.
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Recent Revenue Entries</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow overflow-auto max-h-[300px] pr-2">
                     <div className="space-y-3">
                        {revenues.slice(0, 10).map((rev) => (
                            <div key={rev.id} className="flex justify-between items-center p-3 bg-surface/30 rounded-lg border border-border/50">
                                <div>
                                    <p className="text-sm font-medium text-text-primary">{rev.description}</p>
                                    <p className="text-xs text-text-secondary">
                                        {rev.projectName} • {new Date(rev.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <span className="font-mono font-bold text-green-400">+{formatCurrency(rev.amount)}</span>
                            </div>
                        ))}
                        {revenues.length === 0 && (
                            <div className="text-center py-8 text-text-secondary">
                                No revenue records found.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// --- MAIN PAGE ---

const EmployeeDashboard: React.FC = () => {
    const { user, appData } = useContext(AppContext);

    if (!user || !appData || user.role !== Role.EMPLOYEE) {
        return null;
    }

    // 1. Get Projects assigned to this user
    const assignedProjects = useMemo(() => 
        appData.projects.filter(p => user.projectIds.includes(p.id) && user.companyIds.includes(p.companyId)),
    [appData.projects, user]);

    // 2. Get Tasks assigned to this user
    const myTasks = useMemo(() => 
        assignedProjects
            .flatMap(p => p.tasks)
            .filter(t => t.assigneeId === user.id && t.status !== TaskStatus.DONE),
    [assignedProjects, user.id]);

    // 3. Get Recent Expenses submitted by this user (across all assigned projects)
    const myRecentExpenses = useMemo(() => {
        const allExpenses = assignedProjects.flatMap(p => p.expenses);
        return allExpenses
            .filter(e => e.userId === user.id)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [assignedProjects, user.id]);

    // 4. Get Revenues added by this user
    const myRevenues = useMemo(() => {
        return assignedProjects
            .flatMap(p => p.revenues.map(r => ({ ...r, projectName: p.name })))
            .filter(r => r.userId === user.id)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [assignedProjects, user.id]);

    // 5. Calculate Stats
    const totalPendingTasks = myTasks.length;
    
    return (
        <div className="space-y-8 pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name.split(' ')[0]}</h1>
                    <p className="text-text-secondary mt-1">Here's what's happening across your projects today.</p>
                </div>
                <div className="flex gap-3">
                     <div className="bg-surface/50 backdrop-blur-md border border-border rounded-xl px-4 py-2 flex items-center gap-3">
                        <div className="bg-red-500/20 p-2 rounded-lg">
                            <Icons.Briefcase className="h-4 w-4 text-red-500" />
                        </div>
                        <div>
                            <p className="text-[10px] text-text-secondary uppercase font-bold">Projects</p>
                            <p className="text-lg font-bold leading-none">{assignedProjects.length}</p>
                        </div>
                     </div>
                     <div className="bg-surface/50 backdrop-blur-md border border-border rounded-xl px-4 py-2 flex items-center gap-3">
                        <div className="bg-red-500/20 p-2 rounded-lg">
                            <Icons.CheckSquare className="h-4 w-4 text-red-500" />
                        </div>
                        <div>
                            <p className="text-[10px] text-text-secondary uppercase font-bold">Tasks</p>
                            <p className="text-lg font-bold leading-none">{totalPendingTasks}</p>
                        </div>
                     </div>
                </div>
            </div>

            {assignedProjects.length > 0 ? (
                <div className="space-y-8">
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Column: Active Projects */}
                        <div className="lg:col-span-2 space-y-6">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Icons.Briefcase className="h-5 w-5 text-text-secondary" />
                                Active Projects
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {assignedProjects.map(project => (
                                    <ProjectCard key={project.id} project={project} />
                                ))}
                            </div>
                        </div>

                        {/* Side Column: Tasks & Activity */}
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <Icons.TrendingUp className="h-5 w-5 text-text-secondary" />
                                Priorities & Feed
                            </h2>
                            <div className="space-y-6">
                                <MyTasksSummary tasks={myTasks} projects={assignedProjects} />
                                <RecentActivityFeed expenses={myRecentExpenses} projects={assignedProjects} />
                            </div>
                        </div>
                    </div>

                    {/* New Revenue Review Section */}
                    <div className="space-y-6 pt-4 border-t border-border">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                             <Icons.TrendingUp className="h-5 w-5 text-text-secondary" />
                             My Revenue Contribution
                        </h2>
                        <RevenueReviewDashboard revenues={myRevenues} />
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-surface/20 border border-dashed border-border rounded-3xl">
                    <div className="bg-surface p-4 rounded-full mb-4">
                        <Icons.Briefcase className="h-8 w-8 text-text-secondary" />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary">No Projects Assigned</h3>
                    <p className="text-text-secondary mt-2 max-w-md text-center">
                        You haven't been assigned to any projects yet. Contact your administrator to get started.
                    </p>
                </div>
            )}
        </div>
    );
};

export default EmployeeDashboard;
