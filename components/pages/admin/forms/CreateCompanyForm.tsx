

import React, { useState } from 'react';
import { Button } from '../../../ui/Button';

interface CreateCompanyFormProps {
    onSave: (name: string, budgetCents: number, info?: string) => void;
    onCancel: () => void;
    isOnboarding?: boolean;
}

const CreateCompanyForm: React.FC<CreateCompanyFormProps> = ({ onSave, onCancel, isOnboarding = false }) => {
    const [name, setName] = useState('');
    const [budget, setBudget] = useState('');
    const [info, setInfo] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const budgetCents = Math.round(parseFloat(budget) * 100);
        if (name.trim() && !isNaN(budgetCents) && budgetCents >= 0) {
            onSave(name, budgetCents, info);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-text-secondary">Company Name</label>
                <input
                    type="text"
                    id="companyName"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    placeholder="e.g., Innovate Inc."
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>
            <div>
                <label htmlFor="companyBudget" className="block text-sm font-medium text-text-secondary">Total Estimated Budget ($)</label>
                <input
                    type="number"
                    id="companyBudget"
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    required
                    step="0.01"
                    min="0"
                    placeholder="e.g., 500000"
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>
             <div>
                <label htmlFor="companyInfo" className="block text-sm font-medium text-text-secondary">Additional Info (Optional)</label>
                <textarea
                    id="companyInfo"
                    value={info}
                    onChange={e => setInfo(e.target.value)}
                    rows={3}
                    placeholder="Company description or notes..."
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>
            <div className={`flex ${isOnboarding ? 'justify-center' : 'justify-end'} gap-2 pt-4`}>
                {!isOnboarding && (
                    <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                )}
                <Button type="submit">{isOnboarding ? 'Create Company & Continue' : 'Save Company'}</Button>
            </div>
        </form>
    );
};

export default CreateCompanyForm;