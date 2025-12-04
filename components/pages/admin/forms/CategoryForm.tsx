import React, { useState } from 'react';
import { Project, Category } from '../../../../types';
import { Button } from '../../../ui/Button';
import { formatCurrency } from '../../../../lib/utils';

interface CategoryFormProps {
    project: Project;
    initialCategory: Category | null;
    onSave: (categoryData: Omit<Category, 'id' | 'spent'>) => void;
    onCancel: () => void;
}

const CategoryForm: React.FC<CategoryFormProps> = ({ project, initialCategory, onSave, onCancel }) => {
    const [name, setName] = useState(initialCategory?.name || '');
    const [budget, setBudget] = useState(initialCategory ? (initialCategory.budget / 100).toString() : '');
    const [error, setError] = useState('');

    const allocatedBudget = project.categories
        .filter(c => c.id !== initialCategory?.id)
        .reduce((sum, c) => sum + c.budget, 0);

    const remainingForAllocation = project.estimatedBudget - allocatedBudget;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const budgetCents = Math.round(parseFloat(budget) * 100);

        if (!name.trim()) {
            setError('Category name is required.');
            return;
        }
        if (isNaN(budgetCents) || budgetCents < 0) {
            setError('Please enter a valid budget.');
            return;
        }
        if (budgetCents > remainingForAllocation) {
            setError(`Budget cannot exceed remaining project allocation of ${formatCurrency(remainingForAllocation)}.`);
            return;
        }

        setError('');
        onSave({ name, budget: budgetCents });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="categoryName" className="block text-sm font-medium text-text-secondary">Category Name</label>
                <input
                    type="text"
                    id="categoryName"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
            </div>
            <div>
                <label htmlFor="categoryBudget" className="block text-sm font-medium text-text-secondary">Budget ($)</label>
                <input
                    type="number"
                    id="categoryBudget"
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    required
                    step="0.01"
                    min="0"
                    className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
                <p className="mt-1 text-xs text-text-secondary">
                    Remaining for allocation: <span className="font-medium">{formatCurrency(remainingForAllocation)}</span>
                </p>
            </div>

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Category</Button>
            </div>
        </form>
    );
};

export default CategoryForm;
