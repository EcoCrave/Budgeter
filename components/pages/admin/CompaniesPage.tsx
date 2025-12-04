import React, { useContext, useState } from 'react';
import { AppContext } from '../../../App';
import { Company, Project, Role } from '../../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/Table';
import { Button } from '../../ui/Button';
import { Icons } from '../../ui/Icons';
import { formatCurrency } from '../../../lib/utils';
import { Modal } from '../../ui/Modal';
import CreateCompanyForm from './forms/CreateCompanyForm';
import EditCompanyForm from './forms/EditCompanyForm';
import CreateProjectForm from './forms/CreateProjectForm';
import ProjectDetailsPage from './ProjectDetailsPage';
import BulkUploadModal from '../../modals/BulkUploadModal';

const ManageCompanyView: React.FC<{ company: Company; onBack: () => void }> = ({ company, onBack }) => {
    const { appData, addProject, updateCompany } = useContext(AppContext);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
    const [viewingProjectId, setViewingProjectId] = useState<string | null>(null);

    if (viewingProjectId) {
        return <ProjectDetailsPage projectId={viewingProjectId} onBack={() => setViewingProjectId(null)} />;
    }

    const companyProjects = appData.projects.filter(p => p.companyId === company.id);
    const companyUsers = appData.users.filter(u => u.companyIds.includes(company.id));

    const totalProjectBudgets = companyProjects.reduce((sum, p) => sum + p.estimatedBudget, 0);
    const remainingCompanyBudget = company.estimatedBudgetCents - totalProjectBudgets;
    
    const handleSaveProject = (name: string, budgetCents: number, assignedUserIds: string[]) => {
        addProject({
            name,
            budgetCents,
            companyId: company.id,
            assignedUserIds,
        });
        setIsCreateModalOpen(false);
    };
    
    const handleUpdateCompany = (updatedCompany: Company) => {
        updateCompany(updatedCompany);
        setIsEditModalOpen(false);
    }

    const getProjectTeam = (projectId: string) => {
        return companyUsers.filter(u => u.projectIds.includes(projectId));
    };

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <Button onClick={onBack} variant="secondary" size="sm">
                        <Icons.ArrowLeft className="h-4 w-4 mr-2" />
                        Back to All Companies
                    </Button>
                    <div className="flex items-center gap-4">
                        <Button variant="secondary" size="sm" onClick={() => setIsEditModalOpen(true)}>
                            <Icons.Edit className="h-4 w-4 mr-2" />
                            Edit Company
                        </Button>
                        <div className="text-right">
                            <h1 className="text-3xl font-bold">{company.name}</h1>
                            <p className="text-text-secondary">Project Management</p>
                        </div>
                    </div>
                </div>

                {company.info && (
                    <Card className="bg-surface/30 border-none">
                        <CardContent className="p-4">
                            <h4 className="text-sm font-semibold text-text-primary mb-1">Company Info</h4>
                            <p className="text-sm text-text-secondary">{company.info}</p>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-text-secondary">Total Company Budget</CardTitle>
                            <Icons.Briefcase className="h-5 w-5 text-text-secondary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(company.estimatedBudgetCents)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-text-secondary">Allocated to Projects</CardTitle>
                            <Icons.PieChart className="h-5 w-5 text-text-secondary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(totalProjectBudgets)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-text-secondary">Remaining for Allocation</CardTitle>
                            <Icons.Dollar className="h-5 w-5 text-text-secondary" />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${remainingCompanyBudget < 0 ? 'text-red-500' : 'text-green-500'}`}>
                                {formatCurrency(remainingCompanyBudget)}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle>Projects</CardTitle>
                                <CardDescription>All projects within {company.name}.</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="secondary" onClick={() => setIsBulkUploadOpen(true)}>
                                    <Icons.Paperclip className="h-4 w-4 mr-2"/> Import Expenses
                                </Button>
                                <Button onClick={() => setIsCreateModalOpen(true)}>
                                    <Icons.Plus className="h-4 w-4 mr-2" />
                                    Create New Project
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Project Name</TableHead>
                                    <TableHead>Budget</TableHead>
                                    <TableHead>Team Members</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {companyProjects.map(project => (
                                    <TableRow key={project.id}>
                                        <TableCell className="font-medium">{project.name}</TableCell>
                                        <TableCell>{formatCurrency(project.estimatedBudget)}</TableCell>
                                        <TableCell>
                                            <div className="flex -space-x-2">
                                                {getProjectTeam(project.id).slice(0, 5).map(user => (
                                                    <div key={user.id} title={user.name} className="h-8 w-8 rounded-full bg-primary-hover border-2 border-surface flex items-center justify-center text-xs font-bold text-white">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                ))}
                                                {getProjectTeam(project.id).length > 5 && (
                                                    <div className="h-8 w-8 rounded-full bg-surface border-2 border-surface flex items-center justify-center text-xs font-bold text-text-secondary">
                                                        +{getProjectTeam(project.id).length - 5}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="secondary" size="sm" onClick={() => setViewingProjectId(project.id)}>Details</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {companyProjects.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-text-secondary">No projects have been created for this company.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title={`Create New Project for ${company.name}`}>
                <CreateProjectForm
                    company={company}
                    remainingBudget={remainingCompanyBudget}
                    companyUsers={companyUsers.filter(u => u.role === Role.EMPLOYEE)}
                    onSave={handleSaveProject}
                    onCancel={() => setIsCreateModalOpen(false)}
                />
            </Modal>
             <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Edit ${company.name}`}>
                <EditCompanyForm
                    company={company}
                    onSave={handleUpdateCompany}
                    onCancel={() => setIsEditModalOpen(false)}
                />
            </Modal>
             <BulkUploadModal 
                isOpen={isBulkUploadOpen} 
                onClose={() => setIsBulkUploadOpen(false)} 
                companyId={company.id}
            />
        </>
    );
};


const CompaniesPage: React.FC = () => {
    const { user, appData, addCompany, switchCompany } = useContext(AppContext);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [view, setView] = useState<'list' | 'manage'>('list');
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

    if (!user || user.role !== Role.ADMIN) {
        return null;
    }
    
    const handleManageClick = (company: Company) => {
        setSelectedCompany(company);
        switchCompany(company.id);
        setView('manage');
    };

    const myCompanies = appData.companies.filter(c => user.companyIds.includes(c.id));

    const handleCreateCompany = (name: string, budget: number, info?: string) => {
        addCompany(name, budget, info);
        setIsCreateModalOpen(false);
    };

    if (view === 'manage' && selectedCompany) {
        // Ensure we pass the updated company object from appData to reflect changes immediately
        const updatedCompany = appData.companies.find(c => c.id === selectedCompany.id) || selectedCompany;
        return <ManageCompanyView company={updatedCompany} onBack={() => setView('list')} />;
    }

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold">Company Hub</h1>
                        <p className="text-text-secondary">Manage all of your companies</p>
                    </div>
                    <Button onClick={() => setIsCreateModalOpen(true)}>
                        <Icons.Plus className="h-4 w-4 mr-2" /> Create New Company
                    </Button>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle>My Companies</CardTitle>
                        <CardDescription>All companies you are a member of.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Total Budget</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {myCompanies.map(company => (
                                    <TableRow key={company.id}>
                                        <TableCell className="font-medium">{company.name}</TableCell>
                                        <TableCell>{formatCurrency(company.estimatedBudgetCents)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="secondary" size="sm" onClick={() => handleManageClick(company)}>
                                                Manage
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {myCompanies.length === 0 && (
                                     <TableRow>
                                        <TableCell colSpan={3} className="text-center text-text-secondary">You haven't created or joined any companies yet.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

            </div>
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create a New Company">
                <CreateCompanyForm
                    onSave={handleCreateCompany}
                    onCancel={() => setIsCreateModalOpen(false)}
                />
            </Modal>
        </>
    );
};

export default CompaniesPage;