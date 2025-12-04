
import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, TaskPriority, Project, User } from '../../../../types';
import { Button } from '../../../ui/Button';

interface TaskFormProps {
    initialTask?: Task;
    onSave: (task: Task) => void;
    onCancel: () => void;
    projects: Project[];
    users: User[];
}

const TaskForm: React.FC<TaskFormProps> = ({ initialTask, onSave, onCancel, projects, users }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [projectId, setProjectId] = useState('');
    const [assigneeId, setAssigneeId] = useState('');
    const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
    const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO);

    useEffect(() => {
        if (initialTask) {
            setTitle(initialTask.title);
            setDescription(initialTask.description);
            setProjectId(initialTask.projectId);
            setAssigneeId(initialTask.assigneeId);
            setPriority(initialTask.priority);
            setStatus(initialTask.status);
        } else {
            // Set default project and assignee if available
            if (projects.length > 0) setProjectId(projects[0].id);
            if (users.length > 0) setAssigneeId(users[0].id);
        }
    }, [initialTask, projects, users]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !projectId || !assigneeId) {
            // Basic validation
            return;
        }

        const taskData: Task = {
            id: initialTask?.id || `task-${Date.now()}`,
            title,
            description,
            projectId,
            assigneeId,
            priority,
            status,
            createdAt: initialTask?.createdAt || new Date().toISOString(),
        };
        onSave(taskData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-text-secondary">Title</label>
                <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            </div>
             <div>
                <label htmlFor="description" className="block text-sm font-medium text-text-secondary">Description</label>
                <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"></textarea>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="project" className="block text-sm font-medium text-text-secondary">Project</label>
                    <select id="project" value={projectId} onChange={e => setProjectId(e.target.value)} required disabled={!!initialTask} className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:opacity-50">
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="assignee" className="block text-sm font-medium text-text-secondary">Assignee</label>
                    <select id="assignee" value={assigneeId} onChange={e => setAssigneeId(e.target.value)} required className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                </div>
            </div>
             <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-text-secondary">Priority</label>
                    <select id="priority" value={priority} onChange={e => setPriority(e.target.value as TaskPriority)} required className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                       {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
                {initialTask && (
                     <div>
                        <label htmlFor="status" className="block text-sm font-medium text-text-secondary">Status</label>
                        <select id="status" value={status} onChange={e => setStatus(e.target.value as TaskStatus)} required className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                           {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                )}
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Task</Button>
            </div>
        </form>
    );
};

export default TaskForm;
