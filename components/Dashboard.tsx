
import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../App';
import { Role } from '../types';
import AdminDashboard from './dashboards/AdminDashboard';
import EmployeeDashboard from './dashboards/EmployeeDashboard';
import CompaniesPage from './pages/admin/CompaniesPage';
import AdminTasksPage from './pages/admin/AdminTasksPage';
import EmployeesPage from './pages/admin/EmployeesPage';
import MyTasksPage from './pages/employee/MyTasksPage';
import { Icons } from './ui/Icons';
import { Button } from './ui/Button';
import ApprovalsPage from './pages/admin/ApprovalsPage';
import SettingsPage from './pages/admin/SettingsPage';

const NavItem: React.FC<{
    icon: keyof typeof Icons;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
    const Icon = Icons[icon];
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ease-out group ${
                isActive
                    ? 'bg-surface/10 text-text-primary shadow-glass-sm backdrop-blur-md border border-border'
                    : 'text-text-secondary hover:bg-surface/5 hover:text-text-primary hover:translate-x-1'
            }`}
        >
            <Icon className={`h-5 w-5 mr-3 transition-colors duration-300 ${isActive ? 'text-text-primary' : 'text-text-secondary group-hover:text-text-primary'}`} />
            <span>{label}</span>
        </button>
    );
};

const Sidebar: React.FC<{ 
    userRole: Role;
    currentView: string;
    setView: (view: string) => void;
}> = ({ userRole, currentView, setView }) => {
    const adminNav = [
        { id: 'dashboard', label: 'Dashboard', icon: 'PieChart' as const },
        { id: 'companies', label: 'Company Hub', icon: 'Briefcase' as const },
        { id: 'tasks', label: 'All Tasks', icon: 'CheckSquare' as const },
        { id: 'employees', label: 'Employees', icon: 'Users' as const },
        { id: 'approvals', label: 'Approvals', icon: 'Stamp' as const },
        { id: 'settings', label: 'Settings', icon: 'Settings' as const },
    ];
    const employeeNav = [
        { id: 'dashboard', label: 'Dashboard', icon: 'PieChart' as const },
        { id: 'my-tasks', label: 'My Tasks', icon: 'CheckSquare' as const },
        { id: 'settings', label: 'Settings', icon: 'Settings' as const },
    ];
    const navItems = userRole === Role.ADMIN ? adminNav : employeeNav;

    return (
        <aside className="w-72 bg-glass-gradient backdrop-blur-3xl backdrop-saturate-150 border-r border-border p-6 flex-col hidden md:flex sticky top-0 h-screen z-20 shadow-2xl">
             <div className="flex-shrink-0 flex items-center gap-3 px-2 pb-10">
                <div className="p-2.5 bg-primary-gradient rounded-xl shadow-glow">
                    <Icons.Logo className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight text-text-primary">
                    Budgeter
                </span>
            </div>
            <nav className="flex flex-col gap-2 space-y-1">
                {navItems.map(item => (
                    <NavItem
                        key={item.id}
                        icon={item.icon}
                        label={item.label}
                        isActive={currentView === item.id}
                        onClick={() => setView(item.id)}
                    />
                ))}
            </nav>
        </aside>
    );
};

const CompanySwitcher: React.FC = () => {
    const { user, appData, activeCompanyId, switchCompany } = useContext(AppContext);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const activeCompany = appData.companies.find(c => c.id === activeCompanyId);
    const otherCompanies = appData.companies.filter(c => user?.companyIds.includes(c.id) && c.id !== activeCompanyId);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);
    
    if (!user || user.role !== Role.ADMIN || user.companyIds.length <= 1) {
        return (
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-surface/5 border border-border backdrop-blur-md">
                {activeCompany?.logo ? (
                     <img src={activeCompany.logo} alt="" className="h-5 w-5 rounded-full object-cover" />
                ) : (
                    <Icons.Briefcase className="h-4 w-4 text-primary" />
                )}
                <span className="text-sm font-medium text-text-primary hidden sm:block">{activeCompany?.name}</span>
            </div>
        );
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <Button variant="secondary" size="sm" onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 !bg-surface/5 !border-border hover:!bg-surface/10 !rounded-full !px-4 !py-2">
                 {activeCompany?.logo ? (
                     <img src={activeCompany.logo} alt="" className="h-5 w-5 rounded-full object-cover" />
                ) : (
                    <Icons.Briefcase className="h-4 w-4 text-primary" />
                )}
                {activeCompany?.name}
                <Icons.ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </Button>
            {isOpen && (
                <div className="absolute right-0 mt-3 w-60 origin-top-right bg-surface backdrop-blur-2xl backdrop-saturate-150 rounded-2xl shadow-glass border border-border focus:outline-none z-50 overflow-hidden animation-fade-in">
                    <div className="py-2">
                        <div className="px-5 py-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">Switch Company</div>
                        {otherCompanies.map(company => (
                             <button
                                key={company.id}
                                onClick={() => {
                                    switchCompany(company.id);
                                    setIsOpen(false);
                                }}
                                className="w-full text-left flex items-center gap-3 px-5 py-3 text-sm text-text-primary hover:bg-primary/20 hover:text-text-primary transition-colors"
                            >
                                {company.logo && <img src={company.logo} alt="" className="h-5 w-5 rounded-full object-cover" />}
                                <span>{company.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

const Dashboard: React.FC = () => {
    const { user, appData, activeCompanyId, logout } = useContext(AppContext);
    const [view, setView] = useState('dashboard');

    if (!user || !appData) {
        return null;
    }

    const company = appData.companies.find(c => c.id === (user.role === Role.ADMIN ? activeCompanyId : user.companyIds[0]));

    const renderContent = () => {
        if (view === 'settings') return <SettingsPage />;

        if (user.role === Role.ADMIN) {
             if (!activeCompanyId && view !== 'settings') {
                return <div className="text-center p-8"><p className="text-text-secondary">Please select a company to begin.</p></div>;
            }
            switch (view) {
                case 'dashboard': return <AdminDashboard />;
                case 'companies': return <CompaniesPage />;
                case 'tasks': return <AdminTasksPage />;
                case 'employees': return <EmployeesPage />;
                case 'approvals': return <ApprovalsPage />;
                default: return <AdminDashboard />;
            }
        } else {
            switch (view) {
                case 'dashboard': return <EmployeeDashboard />;
                case 'my-tasks': return <MyTasksPage />;
                default: return <EmployeeDashboard />;
            }
        }
    };

    return (
        <div className="flex h-screen overflow-hidden">
            <Sidebar userRole={user.role} currentView={view} setView={setView} />
            <div className="flex-1 flex flex-col overflow-hidden relative">
                {/* Header */}
                <header className="bg-glass-gradient backdrop-blur-3xl backdrop-saturate-150 sticky top-0 z-30 border-b border-border">
                    <div className="container mx-auto px-8 py-4">
                        <div className="flex items-center justify-between h-14">
                             <div className="flex items-center gap-3 md:hidden">
                                <Icons.Logo className="h-8 w-8 text-primary" />
                                <span className="text-xl font-bold text-text-primary">ProjectBudgeter</span>
                            </div>
                            <div className="flex items-center gap-4 ml-auto">
                               {user.role === Role.ADMIN ? <CompanySwitcher /> : (
                                   <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-surface/5 border border-border backdrop-blur-md">
                                        {company?.logo ? (
                                             <img src={company.logo} alt="" className="h-5 w-5 rounded-full object-cover" />
                                        ) : (
                                            <Icons.Briefcase className="h-4 w-4 text-primary" />
                                        )}
                                        <span className="text-sm font-medium text-text-primary hidden sm:block">{company?.name}</span>
                                    </div>
                               )}
                                <div className="h-8 w-[1px] bg-border mx-2 hidden sm:block"></div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right hidden sm:block">
                                        <p className="text-sm font-semibold text-text-primary leading-none">{user.name}</p>
                                        <p className="text-[10px] font-medium text-text-secondary mt-1 uppercase tracking-wider">{user.role}</p>
                                    </div>
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold shadow-glow border border-border">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <Button onClick={logout} variant="secondary" size="sm" title="Logout" className="ml-2 !p-2.5 rounded-full !bg-surface/5 hover:!bg-surface/10 !border-border">
                                        <Icons.Logout className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>
                
                {/* Main Content Area */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto scroll-smooth">
                   <div className="container mx-auto max-w-7xl p-8 space-y-8">
                     {renderContent()}
                   </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
