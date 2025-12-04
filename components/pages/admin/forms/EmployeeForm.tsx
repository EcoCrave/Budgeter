
import React, { useState, useEffect } from 'react';
import { User, Role } from '../../../../types';
import { Button } from '../../../ui/Button';

interface EmployeeFormProps {
    onSave: (data: Omit<User, 'id' | 'companyIds' | 'projectIds'>) => void;
    onCancel: () => void;
    initialEmployee?: User | null;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ onSave, onCancel, initialEmployee }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState<Role>(Role.EMPLOYEE);
    const [additionalInfo, setAdditionalInfo] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (initialEmployee) {
            setName(initialEmployee.name);
            setEmail(initialEmployee.email);
            setPhone(initialEmployee.phone || '');
            setRole(initialEmployee.role);
            setAdditionalInfo(initialEmployee.additionalInfo || '');
        }
    }, [initialEmployee]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim()) {
            setError('Name and Email are required.');
            return;
        }
        setError('');
        onSave({ name, email, phone, role, additionalInfo });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-text-secondary">Full Name</label>
                    <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email Address</label>
                    <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={!!initialEmployee} className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:opacity-50" />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-text-secondary">Phone Number (Optional)</label>
                    <input type="tel" id="phone" value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
                </div>
                 <div>
                    <label htmlFor="role" className="block text-sm font-medium text-text-secondary">Role</label>
                    <select id="role" value={role} onChange={e => setRole(e.target.value as Role)} required className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                        <option value={Role.EMPLOYEE}>EMPLOYEE</option>
                        <option value={Role.ADMIN}>ADMIN</option>
                    </select>
                </div>
            </div>
             <div>
                <label htmlFor="additionalInfo" className="block text-sm font-medium text-text-secondary">Additional Information (Optional)</label>
                <textarea id="additionalInfo" value={additionalInfo} onChange={e => setAdditionalInfo(e.target.value)} rows={3} className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"></textarea>
            </div>
            
            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Employee</Button>
            </div>
        </form>
    );
};

export default EmployeeForm;
