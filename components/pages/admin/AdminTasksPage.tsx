
import React, { useContext, useMemo, useState } from 'react';
import { AppContext } from '../../../App';
import { Role, Task, TaskStatus, TaskPriority, Project, User } from '../../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/Table';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import TaskForm from './forms/TaskForm';
import { Icons } from '../../ui/Icons';

const statusColors: { [key in TaskStatus]: string } = {
    [TaskStatus.TODO]: 'bg-gray-500',
    [TaskStatus.IN_PROGRESS]: 'bg-blue-500',
    [TaskStatus.BLOCKED]: 'bg-yellow-500',
    [TaskStatus.DONE]: 'bg-green-500',
};

const priorityLabels: { [key in TaskPriority]: string } = {
    [TaskPriority.LOW]: 'Low',
    [TaskPriority.MEDIUM]: 'Medium',
    [TaskPriority.HIGH]: 'High',
    [TaskPriority.URGENT]: 'Urgent',
};


const AdminTasksPage: React.FC = () => {
    const { user, appData, activeCompanyId, updateTask, addTask } = useContext(AppContext);
    const [projectFilter, setProjectFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);

    if (!user || !appData || user.role !== Role.ADMIN || !activeCompanyId) {
        return null;
    }

    const companyProjects = appData.projects.filter(p => p.companyId === activeCompanyId);
    const companyUsers = appData.users.filter(u => u.companyIds.includes(activeCompanyId));
    
    const tasks = useMemo(() => {
        let allTasks = companyProjects.flatMap(p => 
            p.tasks.map(t => ({
                ...t,
                projectName: p.name,
                assigneeName: appData.users.find(u => u.id === t.assigneeId)?.name || 'Unassigned'
            }))
        );

        if (projectFilter !== 'all') {
            allTasks = allTasks.filter(t => t.projectId === projectFilter);
        }
        if (statusFilter !== 'all') {
            allTasks = allTasks.filter(t => t.status === statusFilter);
        }

        return allTasks;
    }, [companyProjects, appData.users, projectFilter, statusFilter]);
    
    const handleSaveTask = (task: Task) => {
        if (tasks.some(t => t.id === task.id)) {
            updateTask(task);
        } else {
            addTask(task);
        }
        setEditingTask(null);
        setIsCreateModalOpen(false);
    };

    return (
        <>
            <div className="space-y-6">
                <h1 className="text-3xl font-bold">All Tasks</h1>
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle>Task Management</CardTitle>
                                <CardDescription>View and manage all tasks across your company's projects.</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="bg-surface border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                                    <option value="all">All Projects</option>
                                    {companyProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-surface border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                                    <option value="all">All Statuses</option>
                                    {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                                <Button onClick={() => setIsCreateModalOpen(true)}>
                                    <Icons.Plus className="h-4 w-4 mr-2"/>
                                    Create New Task
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Project</TableHead>
                                    <TableHead>Assignee</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tasks.map(task => (
                                    <TableRow key={task.id}>
                                        <TableCell className="font-medium">{task.title}</TableCell>
                                        <TableCell className="text-text-secondary">{task.projectName}</TableCell>
                                        <TableCell>{task.assigneeName}</TableCell>
                                        <TableCell>{priorityLabels[task.priority]}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${statusColors[task.status]}`}>
                                                {task.status}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="secondary" size="sm" onClick={() => setEditingTask(task)}>Details</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            {isCreateModalOpen && (
                <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Task">
                    <TaskForm 
                        onSave={handleSaveTask}
                        onCancel={() => setIsCreateModalOpen(false)}
                        projects={companyProjects}
                        users={companyUsers}
                    />
                </Modal>
            )}
            {editingTask && (
                 <Modal isOpen={!!editingTask} onClose={() => setEditingTask(null)} title={`Edit Task: ${editingTask.title}`}>
                    <TaskForm 
                        initialTask={editingTask}
                        onSave={handleSaveTask}
                        onCancel={() => setEditingTask(null)}
                        projects={companyProjects}
                        users={companyUsers}
                    />
                </Modal>
            )}
        </>
    );
};

export default AdminTasksPage;
