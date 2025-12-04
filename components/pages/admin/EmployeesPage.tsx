
import React, { useContext, useState } from 'react';
import { AppContext } from '../../../App';
import { Company, Project, Role, User } from '../../../types';
import { Button } from '../../ui/Button';
import { Icons } from '../../ui/Icons';
import { Modal } from '../../ui/Modal';
import EmployeeCard from './EmployeeCard';
import EmployeeForm from './forms/EmployeeForm';

const EmployeesPage: React.FC = () => {
    const { user, appData, activeCompanyId, addEmployee, updateEmployee, deleteEmployee } = useContext(AppContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<User | null>(null);

    if (!user || user.role !== Role.ADMIN || !activeCompanyId) {
        return <p>Access Denied.</p>;
    }

    const companyUsers = appData.users.filter(u => u.companyIds.includes(activeCompanyId));
    const activeCompany = appData.companies.find(c => c.id === activeCompanyId);

    const handleOpenCreateModal = () => {
        setEditingEmployee(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (employee: User) => {
        setEditingEmployee(employee);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingEmployee(null);
    };
    
    const handleSaveEmployee = (data: Omit<User, 'id' | 'companyIds' | 'projectIds'>) => {
        let result;
        if (editingEmployee) {
            result = updateEmployee({ ...editingEmployee, ...data });
        } else {
            result = addEmployee(data);
        }

        if (result.success) {
            handleCloseModal();
        } else {
            alert(result.message);
        }
    };
    
    const handleDeleteEmployee = (userId: string) => {
        if (window.confirm("Are you sure you want to delete this employee? This action cannot be undone.")) {
            const result = deleteEmployee(userId);
            if (!result.success) {
                alert(result.message);
            }
        }
    };

    const getEmployeeProjects = (employee: User): Project[] => {
        return appData.projects.filter(p => employee.projectIds.includes(p.id));
    }
    
    const getEmployeeCompany = (employee: User): Company | undefined => {
        return appData.companies.find(c => employee.companyIds.includes(c.id));
    }

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold">Employees</h1>
                        <p className="text-text-secondary">Manage all employees in {activeCompany?.name || 'your company'}</p>
                    </div>
                    <Button onClick={handleOpenCreateModal}>
                        <Icons.Plus className="h-4 w-4 mr-2" /> Add New Employee
                    </Button>
                </div>
                
                {companyUsers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {companyUsers.map(employee => (
                            <EmployeeCard 
                                key={employee.id}
                                employee={employee}
                                company={getEmployeeCompany(employee)}
                                projects={getEmployeeProjects(employee)}
                                onEdit={() => handleOpenEditModal(employee)}
                                onDelete={() => handleDeleteEmployee(employee.id)}
                                onRoleChange={(role) => updateEmployee({...employee, role})}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 border-2 border-dashed border-border rounded-lg">
                        <Icons.Users className="mx-auto h-12 w-12 text-text-secondary" />
                        <h3 className="mt-2 text-sm font-medium text-text-primary">No employees found</h3>
                        <p className="mt-1 text-sm text-text-secondary">Get started by adding your first employee.</p>
                        <div className="mt-6">
                            <Button onClick={handleOpenCreateModal}>
                                <Icons.Plus className="h-4 w-4 mr-2" />
                                Add New Employee
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <Modal 
                isOpen={isModalOpen} 
                onClose={handleCloseModal} 
                title={editingEmployee ? 'Edit Employee' : 'Add New Employee'}
            >
                <EmployeeForm 
                    onSave={handleSaveEmployee}
                    onCancel={handleCloseModal}
                    initialEmployee={editingEmployee}
                />
            </Modal>
        </>
    );
};

export default EmployeesPage;
