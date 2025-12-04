
import React, { useState, useEffect } from 'react';
import { Project, User } from '../../../../types';
import { Button } from '../../../ui/Button';

interface EditProjectFormProps {
    project: Project;
    companyUsers: User[];
    onSave: (project: Project, assignedUserIds: string[]) => void;
    onCancel: () => void;
}

const EditProjectForm: React.FC<EditProjectFormProps> = ({ project, companyUsers, onSave, onCancel }) => {
    const [name, setName] = useState(project.name);
    const [budget, setBudget] = useState((project.estimatedBudget / 100).toString());
    const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);

    useEffect(() => {
        // Initialize assigned users based on who has this project ID
        const assigned = companyUsers.filter(u => u.projectIds.includes(project.id)).map(u => u.id);
        setAssignedUserIds(assigned);
    }, [project.id, companyUsers]);

    const handleUserToggle = (userId: string) => {
        setAssignedUserIds(prev =>
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const budgetCents = Math.round(parseFloat(budget) * 100);
        if (name.trim() && !isNaN(budgetCents) && budgetCents >= 0) {
            onSave({ ...project, name, estimatedBudget: budgetCents }, assignedUserIds);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="projectName" className="block text-sm font-medium text-text-secondary">Project Name</label>
                <input
                    type="text"
                    id="projectName"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>
            <div>
                <label htmlFor="projectBudget" className="block text-sm font-medium text-text-secondary">Estimated Budget ($)</label>
                <input
                    type="number"
                    id="projectBudget"
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    required
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>

            <div>
                 <label className="block text-sm font-medium text-text-secondary">Assign Employees</label>
                 <div className="mt-2 p-3 max-h-48 overflow-y-auto bg-background border border-border rounded-md space-y-2">
                    {companyUsers.length > 0 ? companyUsers.map(user => (
                        <div key={user.id} className="flex items-center">
                            <input
                                type="checkbox"
                                id={`user-${user.id}`}
                                checked={assignedUserIds.includes(user.id)}
                                onChange={() => handleUserToggle(user.id)}
                                className="h-4 w-4 text-primary bg-surface border-border rounded focus:ring-primary"
                            />
                            <label htmlFor={`user-${user.id}`} className="ml-3 text-sm text-text-primary">
                                {user.name} <span className="text-text-secondary">({user.email})</span>
                            </label>
                        </div>
                    )) : (
                        <p className="text-sm text-text-secondary">No employees available to assign in this company.</p>
                    )}
                 </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
            </div>
        </form>
    );
};

export default EditProjectForm;
