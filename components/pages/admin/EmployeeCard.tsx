import React from 'react';
import { User, Role, Project, Company } from '../../../types';
import { Card, CardContent } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Icons } from '../../ui/Icons';

interface EmployeeCardProps {
    employee: User;
    company?: Company;
    projects: Project[];
    onEdit: () => void;
    onDelete: () => void;
    onRoleChange: (role: Role) => void;
}

const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee, company, projects, onEdit, onDelete, onRoleChange }) => {
    return (
        <Card className="flex flex-col bg-card-gradient border-border overflow-hidden">
            <div className="p-6 pb-2 flex justify-between items-start gap-4">
                 <div>
                    <h3 className="text-xl font-bold text-text-primary tracking-tight">{employee.name}</h3>
                    <p className="text-sm text-text-secondary">{employee.email}</p>
                </div>
                 <div className="flex items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={onEdit} className="h-8 w-8 p-0 flex items-center justify-center bg-surface border-border hover:bg-surface-hover text-text-primary">
                        <Icons.Edit className="h-4 w-4"/>
                    </Button>
                     <Button variant="secondary" size="sm" onClick={onDelete} className="h-8 w-8 p-0 flex items-center justify-center bg-surface border-border hover:bg-red-500/20 hover:border-red-500/50 hover:text-red-500 text-text-primary">
                        <Icons.Trash className="h-4 w-4"/>
                    </Button>
                </div>
            </div>
            
            <CardContent className="space-y-5 flex-grow pt-4">
                {/* Role Section */}
                <div className="flex items-center justify-between p-3 bg-surface/50 rounded-xl border border-border">
                    <span className="text-sm font-medium text-text-primary">Role</span>
                     <div className="relative">
                        <select 
                            value={employee.role} 
                            onChange={(e) => onRoleChange(e.target.value as Role)}
                            className="appearance-none bg-background text-text-primary text-xs font-bold uppercase px-4 py-1.5 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer text-center min-w-[80px]"
                        >
                            <option value={Role.EMPLOYEE} className="bg-background text-text-primary">Employee</option>
                            <option value={Role.ADMIN} className="bg-background text-text-primary">Admin</option>
                        </select>
                     </div>
                </div>

                {/* Additional Info / Phone if exists */}
                {(employee.phone || employee.additionalInfo) && (
                     <div className="text-sm space-y-2 px-1">
                        {employee.phone && (
                            <div className="flex justify-between items-center">
                                <span className="text-text-secondary">Phone</span>
                                <span className="text-text-primary font-medium">{employee.phone}</span>
                            </div>
                        )}
                        {employee.additionalInfo && (
                            <div>
                                <span className="text-text-secondary block mb-1">Info</span>
                                <p className="text-text-primary text-xs bg-surface/50 p-2 rounded">{employee.additionalInfo}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Assignments Section */}
                <div>
                    <h4 className="font-medium text-sm mb-2 text-text-primary px-1">Assignments</h4>
                    <div className="bg-surface/20 rounded-xl p-4 border border-border space-y-3 backdrop-blur-sm">
                        {company ? (
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/20 rounded-lg">
                                    <Icons.Briefcase className="h-4 w-4 text-primary" />
                                </div>
                                <span className="text-sm font-bold text-text-primary tracking-wide">{company.name}</span>
                            </div>
                        ) : (
                             <p className="text-sm text-text-secondary italic">No company assigned</p>
                        )}
                        
                        {projects.length > 0 && (
                             <div className="space-y-2 pt-3 border-t border-border mt-2">
                                {projects.map(p => (
                                    <div key={p.id} className="flex items-center gap-2 text-xs pl-1">
                                         <Icons.CheckSquare className="h-3 w-3 text-text-secondary" />
                                         <span className="text-text-primary font-medium">{p.name}</span>
                                    </div>
                                ))}
                             </div>
                        )}
                        
                        {projects.length === 0 && company && (
                            <p className="text-[10px] text-text-secondary mt-1 pl-1">Not assigned to any projects.</p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default EmployeeCard;