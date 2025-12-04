import React, { useState } from 'react';
import { Company, User } from '../../../../types';
import { Button } from '../../../ui/Button';
import { formatCurrency } from '../../../../lib/utils';

interface CreateProjectFormProps {
    company: Company;
    remainingBudget: number;
    companyUsers: User[];
    onSave: (name: string, budgetCents: number, assignedUserIds: string[]) => void;
    onCancel: () => void;
}

const CreateProjectForm: React.FC<CreateProjectFormProps> = ({ company, remainingBudget, companyUsers, onSave, onCancel }) => {
    const [name, setName] = useState('');
    const [budget, setBudget] = useState('');
    const [assignedUserIds, setAssignedUserIds] = useState<string[]>([]);
    const [error, setError] = useState('');

    const handleUserToggle = (userId: string) => {
        setAssignedUserIds(prev =>
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const budgetCents = Math.round(parseFloat(budget) * 100);

        if (!name.trim()) {
            setError('Project name is required.');
            return;
        }

        if (isNaN(budgetCents) || budgetCents <= 0) {
            setError('Please enter a valid, positive budget.');
            return;
        }

        if (budgetCents > remainingBudget) {
            setError(`Budget cannot exceed remaining company budget of ${formatCurrency(remainingBudget)}.`);
            return;
        }
        setError('');
        onSave(name, budgetCents, assignedUserIds);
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
                <label htmlFor="projectBudget" className="block text-sm font-medium text-text-secondary">Project Budget ($)</label>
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
                <p className="mt-1 text-xs text-text-secondary">
                    Remaining budget for allocation: <span className="font-medium">{formatCurrency(remainingBudget)}</span>
                </p>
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

            {error && <p className="text-red-500 text-sm">{error}</p>}
            
            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Create Project</Button>
            </div>
        </form>
    );
};

export default CreateProjectForm;
