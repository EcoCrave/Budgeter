
import React, { useContext, useState, useMemo } from 'react';
import { AppContext } from '../../../App';
import { Project, Category, Expense, Role } from '../../../types';
import { Button } from '../../ui/Button';
import { Icons } from '../../ui/Icons';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/Table';
import { formatCurrency } from '../../../lib/utils';
import { Modal } from '../../ui/Modal';
import EditProjectForm from './forms/EditProjectForm';
import CategoryForm from './forms/CategoryForm';
import BulkUploadModal from '../../modals/BulkUploadModal';

const KpiCard: React.FC<{ title: string; value: string; icon: keyof typeof Icons, isNegative?: boolean }> = ({ title, value, icon, isNegative = false }) => {
    const Icon = Icons[icon];
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-white">{title}</CardTitle>
                <Icon className="h-5 w-5 text-white" />
            </CardHeader>
            <CardContent>
                <div className={`text-2xl font-bold ${isNegative ? 'text-red-500' : 'text-text-primary'}`}>{value}</div>
            </CardContent>
        </Card>
    );
};

interface ProjectDetailsPageProps {
    projectId: string;
    onBack: () => void;
}

const ProjectDetailsPage: React.FC<ProjectDetailsPageProps> = ({ projectId, onBack }) => {
    const { appData, updateProject, updateEmployee, addCategoryToProject, updateCategoryInProject, deleteCategoryFromProject } = useContext(AppContext);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    // Sorting and Filtering State
    const [expenseSort, setExpenseSort] = useState<{ key: 'date' | 'description' | 'submitter' | 'amount'; direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });
    const [expenseFilter, setExpenseFilter] = useState('');
    
    // Advanced Filters
    const [dateFilter, setDateFilter] = useState<{ start: string; end: string }>({ start: '', end: '' });
    const [amountFilter, setAmountFilter] = useState<{ min: string; max: string }>({ min: '', max: '' });
    const [submitterFilter, setSubmitterFilter] = useState<string>('ALL');

    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

    const project = appData?.projects.find(p => p.id === projectId);
    const users = appData?.users || [];

    if (!project) {
        return (
            <div className="text-center">
                <p>Project not found.</p>
                <Button onClick={onBack} className="mt-4">Go Back</Button>
            </div>
        );
    }

    const companyUsers = useMemo(() => {
        return users.filter(u => u.companyIds.includes(project.companyId) && u.role === Role.EMPLOYEE);
    }, [users, project.companyId]);

    const spent = project.expenses.reduce((sum, e) => sum + e.amount, 0);
    const remaining = project.estimatedBudget - spent;
    const revenue = project.revenues.reduce((sum, r) => sum + r.amount, 0);
    const net = revenue - spent;

    const handleSaveProject = (updatedProject: Project, assignedUserIds: string[]) => {
        updateProject(updatedProject);

        // Calculate changes in user assignments
        const oldAssignedUsers = companyUsers.filter(u => u.projectIds.includes(updatedProject.id));
        const oldAssignedIds = oldAssignedUsers.map(u => u.id);

        const toAdd = assignedUserIds.filter(id => !oldAssignedIds.includes(id));
        const toRemove = oldAssignedIds.filter(id => !assignedUserIds.includes(id));

        // Update users who were added
        toAdd.forEach(uid => {
            const user = users.find(u => u.id === uid);
            if (user) {
                updateEmployee({ ...user, projectIds: [...user.projectIds, updatedProject.id] });
            }
        });

        // Update users who were removed
        toRemove.forEach(uid => {
            const user = users.find(u => u.id === uid);
            if (user) {
                updateEmployee({ ...user, projectIds: user.projectIds.filter(pid => pid !== updatedProject.id) });
            }
        });

        setIsEditModalOpen(false);
    };
    
    const getUserName = (userId: string) => users.find(u => u.id === userId)?.name || 'Unknown User';
    
    const handleOpenCategoryModal = (category: Category | null) => {
        setEditingCategory(category);
        setIsCategoryModalOpen(true);
    };

    const handleSaveCategory = (categoryData: Omit<Category, 'id' | 'spent'>) => {
        let result;
        if (editingCategory) {
            result = updateCategoryInProject(projectId, { ...editingCategory, ...categoryData, spent: editingCategory.spent });
        } else {
            result = addCategoryToProject(projectId, categoryData);
        }

        if (result.success) {
            setIsCategoryModalOpen(false);
            setEditingCategory(null);
        } else {
            alert(result.message);
        }
    };

    const handleDeleteCategory = (categoryId: string) => {
        if(window.confirm('Are you sure you want to delete this category? This can only be done if no expenses are logged against it.')) {
            const result = deleteCategoryFromProject(projectId, categoryId);
            if (!result.success) {
                alert(result.message);
            }
        }
    };

    const toggleCategory = (categoryId: string) => {
        setExpandedCategories(prev => {
            const newSet = new Set(prev);
            if (newSet.has(categoryId)) {
                newSet.delete(categoryId);
            } else {
                newSet.add(categoryId);
            }
            return newSet;
        });
    };

    const uniqueSubmitterIds = useMemo(() => Array.from(new Set(project.expenses.map(e => e.userId))), [project.expenses]);

    // Sorting and filtering logic
    const filteredAndSortedExpenses = useMemo(() => {
        let data = [...project.expenses];

        // Text Search (Description)
        if (expenseFilter.trim()) {
            const lowerFilter = expenseFilter.toLowerCase();
            data = data.filter(exp => 
                exp.description.toLowerCase().includes(lowerFilter)
            );
        }

        // Date Filter
        if (dateFilter.start) {
            data = data.filter(exp => new Date(exp.createdAt) >= new Date(dateFilter.start));
        }
        if (dateFilter.end) {
             const endDate = new Date(dateFilter.end);
             // Set to end of day
             endDate.setHours(23, 59, 59, 999);
             data = data.filter(exp => new Date(exp.createdAt) <= endDate);
        }

        // Amount Filter
        if (amountFilter.min) {
            const minCents = Math.round(parseFloat(amountFilter.min) * 100);
            data = data.filter(exp => exp.amount >= minCents);
        }
        if (amountFilter.max) {
             const maxCents = Math.round(parseFloat(amountFilter.max) * 100);
            data = data.filter(exp => exp.amount <= maxCents);
        }

        // Submitter Filter
        if (submitterFilter !== 'ALL') {
            data = data.filter(exp => exp.userId === submitterFilter);
        }

        data.sort((a, b) => {
            const modifier = expenseSort.direction === 'asc' ? 1 : -1;
            
            switch (expenseSort.key) {
                case 'date':
                    return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * modifier;
                case 'amount':
                    return (a.amount - b.amount) * modifier;
                case 'description':
                    return a.description.localeCompare(b.description) * modifier;
                case 'submitter':
                    const nameA = getUserName(a.userId);
                    const nameB = getUserName(b.userId);
                    return nameA.localeCompare(nameB) * modifier;
                default:
                    return 0;
            }
        });

        return data;
    }, [project.expenses, expenseFilter, expenseSort, users, dateFilter, amountFilter, submitterFilter]);

    const handleSort = (key: 'date' | 'description' | 'submitter' | 'amount') => {
        setExpenseSort(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const SortIcon = ({ column }: { column: string }) => {
        if (expenseSort.key !== column) return <div className="w-4 h-4 ml-1" />; // Placeholder
        return <Icons.ChevronDown className={`h-4 w-4 ml-1 transition-transform ${expenseSort.direction === 'asc' ? 'rotate-180' : ''}`} />;
    };

    const allocatedBudget = project.categories.reduce((sum, c) => sum + c.budget, 0);
    const unallocatedBudget = project.estimatedBudget - allocatedBudget;

    const expensesWithInvoices = project.expenses.filter(e => !!e.invoice);

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <Button onClick={onBack} variant="secondary" size="sm">
                        <Icons.ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Company Hub
                    </Button>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setIsBulkUploadOpen(true)}>
                            <Icons.Paperclip className="h-4 w-4 mr-2"/> Import Expenses
                        </Button>
                         <Button variant="secondary" onClick={() => setIsEditModalOpen(true)}>
                            <Icons.Edit className="h-4 w-4 mr-2" /> Edit Project
                        </Button>
                    </div>
                </div>

                <div>
                    <h1 className="text-3xl font-bold">{project.name}</h1>
                    <p className="text-text-secondary">Detailed project overview</p>
                </div>

                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <KpiCard title="Project Budget" value={formatCurrency(project.estimatedBudget)} icon="Dollar" />
                    <KpiCard title="Total Spent" value={formatCurrency(spent)} icon="TrendingDown" />
                    <KpiCard title="Remaining Budget" value={formatCurrency(remaining)} icon="PieChart" isNegative={remaining < 0} />
                    <KpiCard title="Net (Revenue - Spent)" value={formatCurrency(net)} icon="Briefcase" isNegative={net < 0}/>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle>Budget Categories</CardTitle>
                                    <CardDescription>
                                        {formatCurrency(unallocatedBudget)} remaining to be allocated. Click row to see details.
                                    </CardDescription>
                                </div>
                                <Button size="sm" onClick={() => handleOpenCategoryModal(null)}>
                                    <Icons.Plus className="h-4 w-4 mr-2" />
                                    Add Category
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[40px]"></TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead className="text-right">Budget</TableHead>
                                        <TableHead className="text-right">Spent</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {project.categories.map(cat => (
                                        <React.Fragment key={cat.id}>
                                            <TableRow 
                                                className="cursor-pointer hover:bg-surface/10 transition-colors"
                                                onClick={() => toggleCategory(cat.id)}
                                            >
                                                <TableCell className="p-2 text-center">
                                                     {expandedCategories.has(cat.id) ? (
                                                         <Icons.ChevronDown className="h-4 w-4 text-text-secondary inline-block"/>
                                                     ) : (
                                                         <Icons.ChevronRight className="h-4 w-4 text-text-secondary inline-block"/>
                                                     )}
                                                </TableCell>
                                                <TableCell className="font-medium">{cat.name}</TableCell>
                                                <TableCell className="text-right">{formatCurrency(cat.budget)}</TableCell>
                                                <TableCell className="text-right">{formatCurrency(cat.spent)}</TableCell>
                                                <TableCell className="text-right space-x-2">
                                                    <div onClick={(e) => e.stopPropagation()} className="inline-block">
                                                        <Button variant="secondary" size="sm" className="px-2 mr-1" onClick={() => handleOpenCategoryModal(cat)}>
                                                            <Icons.Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="secondary" size="sm" className="px-2 hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-500" onClick={() => handleDeleteCategory(cat.id)}>
                                                            <Icons.Trash className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                            {expandedCategories.has(cat.id) && (
                                                <TableRow className="bg-surface/30">
                                                    <TableCell colSpan={5} className="p-0 border-b border-border">
                                                        <div className="px-4 py-3 bg-background/30 shadow-inner">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <Icons.CheckSquare className="h-3 w-3 text-primary" />
                                                                <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Expenses in {cat.name}</span>
                                                            </div>
                                                            <Table className="bg-transparent">
                                                                <TableHeader>
                                                                    <TableRow className="border-b border-border/50">
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary">Type</TableHead>
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary">Date</TableHead>
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary">Project</TableHead>
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary">Desc</TableHead>
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary text-right">Qty</TableHead>
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary text-right">Unit Price</TableHead>
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary text-right">Total</TableHead>
                                                                        <TableHead className="h-8 text-xs font-semibold text-text-secondary">Status</TableHead>
                                                                    </TableRow>
                                                                </TableHeader>
                                                                <TableBody>
                                                                    {project.expenses.filter(e => e.categoryId === cat.id).length > 0 ? (
                                                                        project.expenses.filter(e => e.categoryId === cat.id).map(exp => (
                                                                            <TableRow key={exp.id} className="border-b border-border/30 hover:bg-transparent">
                                                                                <TableCell className="py-2 text-xs">
                                                                                    <span className="bg-red-500/10 text-red-500 text-[10px] font-bold px-1.5 py-0.5 rounded">EXPENSE</span>
                                                                                </TableCell>
                                                                                <TableCell className="py-2 text-xs text-text-secondary whitespace-nowrap">{new Date(exp.createdAt).toLocaleDateString()}</TableCell>
                                                                                <TableCell className="py-2 text-xs text-text-secondary">{project.name}</TableCell>
                                                                                <TableCell className="py-2 text-xs font-medium text-text-primary">{exp.description}</TableCell>
                                                                                <TableCell className="py-2 text-xs text-right text-text-secondary">{exp.quantity || '-'}</TableCell>
                                                                                <TableCell className="py-2 text-xs text-right text-text-secondary">{exp.unitPrice ? formatCurrency(exp.unitPrice) : '-'}</TableCell>
                                                                                <TableCell className="py-2 text-xs text-right font-mono text-text-primary">{formatCurrency(exp.amount)}</TableCell>
                                                                                <TableCell className="py-2 text-xs">
                                                                                    <span className="text-green-500 font-bold">Posted</span>
                                                                                </TableCell>
                                                                            </TableRow>
                                                                        ))
                                                                    ) : (
                                                                        <TableRow className="border-none">
                                                                            <TableCell colSpan={8} className="py-4 text-center text-xs text-text-secondary italic">
                                                                                No expenses found for this category.
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    )}
                                                                </TableBody>
                                                            </Table>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </React.Fragment>
                                    ))}
                                    {project.categories.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center text-text-secondary h-24">No categories created yet.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Invoices Folder</CardTitle>
                            <CardDescription>Repository of all uploaded invoices</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                                {expensesWithInvoices.length > 0 ? expensesWithInvoices.map(exp => (
                                    <div key={exp.id} className="flex items-center justify-between p-3 bg-surface/50 rounded-md border border-border hover:bg-surface transition-colors">
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="bg-primary/10 p-2 rounded-full text-primary shrink-0">
                                                <Icons.Paperclip className="h-4 w-4" />
                                            </div>
                                            <div className="flex flex-col overflow-hidden">
                                                <span className="text-sm font-medium truncate text-text-primary" title={exp.invoice?.name}>{exp.invoice?.name}</span>
                                                <span className="text-xs text-text-secondary">
                                                    {new Date(exp.createdAt).toLocaleDateString()} • {getUserName(exp.userId)}
                                                </span>
                                            </div>
                                        </div>
                                        <a 
                                            href={exp.invoice?.data} 
                                            download={exp.invoice?.name}
                                            className="text-primary hover:text-primary-hover text-xs font-medium border border-border rounded px-2 py-1 shrink-0"
                                        >
                                            Download
                                        </a>
                                    </div>
                                )) : (
                                    <div className="flex flex-col items-center justify-center py-12 text-text-secondary">
                                        <Icons.Briefcase className="h-8 w-8 mb-2 opacity-50" />
                                        <p className="text-sm">No invoices uploaded yet.</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Revenue History</CardTitle>
                        <CardDescription>Track all income generated by this project</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Submitter</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {project.revenues.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(rev => (
                                    <TableRow key={rev.id}>
                                        <TableCell className="text-text-secondary text-sm">{new Date(rev.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell className="font-medium">{rev.description}</TableCell>
                                        <TableCell className="text-text-secondary">{getUserName(rev.userId)}</TableCell>
                                        <TableCell className="text-right text-green-500 font-medium">+{formatCurrency(rev.amount)}</TableCell>
                                    </TableRow>
                                ))}
                                {project.revenues.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-text-secondary">No revenue recorded for this project.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <CardTitle>All Expenses</CardTitle>
                            <div className="relative w-full md:w-64">
                                <input
                                    type="text"
                                    placeholder="Search description..."
                                    value={expenseFilter}
                                    onChange={(e) => setExpenseFilter(e.target.value)}
                                    className="w-full bg-surface border border-border rounded-md py-1.5 pl-3 pr-8 text-sm focus:outline-none focus:ring-primary focus:border-primary placeholder-text-secondary text-text-primary"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-6 p-4 bg-surface/30 rounded-md border border-border">
                            <div>
                                <label className="block text-xs font-medium text-text-secondary mb-1">Start Date</label>
                                <input type="date" value={dateFilter.start} onChange={e => setDateFilter({...dateFilter, start: e.target.value})} className="w-full bg-background border border-border rounded px-2 py-1 text-sm text-text-primary" />
                            </div>
                             <div>
                                <label className="block text-xs font-medium text-text-secondary mb-1">End Date</label>
                                <input type="date" value={dateFilter.end} onChange={e => setDateFilter({...dateFilter, end: e.target.value})} className="w-full bg-background border border-border rounded px-2 py-1 text-sm text-text-primary" />
                            </div>
                             <div>
                                <label className="block text-xs font-medium text-text-secondary mb-1">Min Amount ($)</label>
                                <input type="number" placeholder="0.00" value={amountFilter.min} onChange={e => setAmountFilter({...amountFilter, min: e.target.value})} className="w-full bg-background border border-border rounded px-2 py-1 text-sm text-text-primary" />
                            </div>
                             <div>
                                <label className="block text-xs font-medium text-text-secondary mb-1">Max Amount ($)</label>
                                 <input type="number" placeholder="0.00" value={amountFilter.max} onChange={e => setAmountFilter({...amountFilter, max: e.target.value})} className="w-full bg-background border border-border rounded px-2 py-1 text-sm text-text-primary" />
                            </div>
                             <div>
                                <label className="block text-xs font-medium text-text-secondary mb-1">Submitter</label>
                                <select value={submitterFilter} onChange={e => setSubmitterFilter(e.target.value)} className="w-full bg-background border border-border rounded px-2 py-1 text-sm text-text-primary">
                                    <option value="ALL">All Users</option>
                                    {uniqueSubmitterIds.map(uid => (
                                        <option key={uid} value={uid}>{getUserName(uid)}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="whitespace-nowrap">Type</TableHead>
                                    <TableHead 
                                        className="cursor-pointer hover:text-text-primary transition-colors whitespace-nowrap" 
                                        onClick={() => handleSort('date')}
                                    >
                                        <div className="flex items-center">Date <SortIcon column="date"/></div>
                                    </TableHead>
                                    <TableHead className="whitespace-nowrap">Project</TableHead>
                                    <TableHead 
                                        className="cursor-pointer hover:text-text-primary transition-colors"
                                        onClick={() => handleSort('description')}
                                    >
                                        <div className="flex items-center">Desc <SortIcon column="description"/></div>
                                    </TableHead>
                                    <TableHead className="text-right whitespace-nowrap">Qty</TableHead>
                                    <TableHead className="text-right whitespace-nowrap">Unit Price</TableHead>
                                    <TableHead 
                                        className="text-right cursor-pointer hover:text-text-primary transition-colors whitespace-nowrap"
                                        onClick={() => handleSort('amount')}
                                    >
                                        <div className="flex items-center justify-end">Total <SortIcon column="amount"/></div>
                                    </TableHead>
                                    <TableHead className="whitespace-nowrap">Status</TableHead>
                                    <TableHead 
                                        className="cursor-pointer hover:text-text-primary transition-colors whitespace-nowrap"
                                        onClick={() => handleSort('submitter')}
                                    >
                                        <div className="flex items-center">Submitter <SortIcon column="submitter"/></div>
                                    </TableHead>
                                    <TableHead className="whitespace-nowrap">Invoice</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredAndSortedExpenses.map(exp => (
                                    <TableRow key={exp.id}>
                                        <TableCell>
                                            <span className="bg-red-500/10 text-red-500 text-xs font-bold px-2 py-1 rounded">EXPENSE</span>
                                        </TableCell>
                                        <TableCell className="text-text-secondary text-sm whitespace-nowrap">{new Date(exp.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-text-secondary text-sm">{project.name}</TableCell>
                                        <TableCell className="font-medium">{exp.description}</TableCell>
                                        <TableCell className="text-right text-text-secondary">{exp.quantity || '-'}</TableCell>
                                        <TableCell className="text-right text-text-secondary">{exp.unitPrice ? formatCurrency(exp.unitPrice) : '-'}</TableCell>
                                        <TableCell className="text-right font-mono">{formatCurrency(exp.amount)}</TableCell>
                                        <TableCell>
                                            <span className="text-green-500 text-xs font-bold">Posted</span>
                                        </TableCell>
                                        <TableCell className="text-text-secondary text-sm whitespace-nowrap">{getUserName(exp.userId)}</TableCell>
                                        <TableCell>
                                            {exp.invoice ? (
                                                <a 
                                                    href={exp.invoice.data} 
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-primary hover:underline text-sm"
                                                >
                                                    <Icons.Paperclip className="h-3 w-3" />
                                                    <span>View</span>
                                                </a>
                                            ) : <span className="text-text-secondary text-xs italic">None</span>}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {filteredAndSortedExpenses.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={10} className="text-center text-text-secondary py-8">
                                            {(expenseFilter || dateFilter.start || dateFilter.end || amountFilter.min || amountFilter.max || submitterFilter !== 'ALL') 
                                                ? 'No expenses found matching your search.' 
                                                : 'No expenses logged for this project.'}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

            </div>
             <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Edit ${project.name}`}>
                <EditProjectForm
                    project={project}
                    companyUsers={companyUsers}
                    onSave={handleSaveProject}
                    onCancel={() => setIsEditModalOpen(false)}
                />
            </Modal>
            <Modal 
                isOpen={isCategoryModalOpen} 
                onClose={() => setIsCategoryModalOpen(false)} 
                title={editingCategory ? `Edit ${editingCategory.name}` : 'Add New Category'}
            >
                <CategoryForm
                    project={project}
                    initialCategory={editingCategory}
                    onSave={handleSaveCategory}
                    onCancel={() => { setIsCategoryModalOpen(false); setEditingCategory(null); }}
                />
            </Modal>
             <BulkUploadModal 
                isOpen={isBulkUploadOpen} 
                onClose={() => setIsBulkUploadOpen(false)} 
                projectId={projectId}
            />
        </>
    );
};

export default ProjectDetailsPage;
