

import React, { useState } from 'react';
import { Company } from '../../../../types';
import { Button } from '../../../ui/Button';

interface EditCompanyFormProps {
    company: Company;
    onSave: (company: Company) => void;
    onCancel: () => void;
}

const EditCompanyForm: React.FC<EditCompanyFormProps> = ({ company, onSave, onCancel }) => {
    const [name, setName] = useState(company.name);
    const [budget, setBudget] = useState((company.estimatedBudgetCents / 100).toString());
    const [info, setInfo] = useState(company.info || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const budgetCents = Math.round(parseFloat(budget) * 100);
        if (name.trim() && !isNaN(budgetCents) && budgetCents >= 0) {
            onSave({ ...company, name, estimatedBudgetCents: budgetCents, info });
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
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
            </div>
        </form>
    );
};

export default EditCompanyForm;