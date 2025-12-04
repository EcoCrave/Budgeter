
import React, { useContext } from 'react';
import { AppContext } from '../../../App';
import { Role, Task, TaskStatus, TaskPriority } from '../../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/Table';

const priorityColors: { [key in TaskPriority]: string } = {
    [TaskPriority.LOW]: 'border-gray-500',
    [TaskPriority.MEDIUM]: 'border-blue-500',
    [TaskPriority.HIGH]: 'border-yellow-500',
    [TaskPriority.URGENT]: 'border-red-500',
};

const MyTasksPage: React.FC = () => {
    const { user, appData, updateTask } = useContext(AppContext);

    if (!user || !appData || user.role !== Role.EMPLOYEE) {
        return null;
    }

    const assignedProjects = appData.projects.filter(p => user.projectIds.includes(p.id));
    const myTasks = assignedProjects
        .flatMap(p => p.tasks.map(t => ({...t, projectName: p.name})))
        .filter(t => t.assigneeId === user.id);
        
    const handleStatusChange = (task: Task, newStatus: TaskStatus) => {
        updateTask({ ...task, status: newStatus });
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">My Tasks</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Assigned Tasks</CardTitle>
                    <CardDescription>All tasks assigned to you across all projects.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {myTasks.map(task => (
                                <TableRow key={task.id} className={`border-l-4 ${priorityColors[task.priority]}`}>
                                    <TableCell className="font-medium">{task.title}</TableCell>
                                    <TableCell className="text-text-secondary">{task.projectName}</TableCell>
                                    <TableCell>
                                        <select 
                                            value={task.status} 
                                            onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                                            className="bg-surface border border-border rounded-md shadow-sm py-1 px-2 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                                        >
                                            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default MyTasksPage;
