
import React, { useState, useEffect, useCallback } from 'react';
import { AppData, User, Role, Expense, Project, Task, Company, EmailAllowlist, Category, FundRequest, Revenue } from './types';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import { OnboardingPage } from './components/pages/admin/OnboardingPage';
import { Spinner } from './components/ui/Spinner';

const INITIAL_ADMIN_EMAIL = 'washif7vii@gmail.com';
const LOCAL_STORAGE_KEY = 'projectBudgetData';
const SESSION_STORAGE_KEY = 'projectBudgetSession';


type EmployeeData = Omit<User, 'id' | 'companyIds' | 'projectIds'>;

export const AppContext = React.createContext<{
  user: User | null;
  appData: AppData;
  activeCompanyId: string | null;
  login: (email: string) => { success: boolean, message: string };
  logout: () => void;
  addExpense: (projectId: string, expenseData: Omit<Expense, 'id' | 'createdAt' | 'userId' | 'categoryId' | 'invoice'>, category: {id?: string, newName?: string}, invoice?: { name: string; data: string; }) => void;
  bulkImport: (transactions: { type: 'EXPENSE' | 'REVENUE', projectId?: string, projectName?: string, companyId?: string, categoryName?: string, description: string, amount: number, date: string, quantity?: number, unitPrice?: number }[]) => { success: boolean, message: string, count: number };
  addRevenue: (projectId: string, revenueData: Omit<Revenue, 'id' | 'userId'>) => void;
  updateCompany: (company: Company) => void;
  updateProject: (project: Project) => void;
  updateTask: (task: Task) => void;
  addTask: (task: Task) => void;
  addProject: (data: { name: string; budgetCents: number; companyId: string; assignedUserIds: string[] }) => void;
  addCompany: (name: string, budget: number, info?: string) => void;
  switchCompany: (companyId: string) => void;
  addEmployee: (employeeData: EmployeeData) => { success: boolean; message: string };
  updateEmployee: (employee: User) => { success: boolean; message: string };
  deleteEmployee: (userId: string) => { success: boolean; message: string };
  addCategoryToProject: (projectId: string, category: Omit<Category, 'id' | 'spent'>) => { success: boolean, message: string };
  updateCategoryInProject: (projectId: string, category: Category) => { success: boolean, message: string };
  deleteCategoryFromProject: (projectId: string, categoryId: string) => { success: boolean, message: string };
  addFundRequest: (request: Omit<FundRequest, 'id' | 'createdAt' | 'status' | 'userId' | 'companyId'>) => { success: boolean; message: string };
  updateFundRequestStatus: (requestId: string, projectId: string, status: 'APPROVED' | 'DENIED') => { success: boolean; message: string };
  resetAllData: () => void;
}>({
  user: null,
  appData: { companies: [], users: [], projects: [], emailAllowlist: [] },
  activeCompanyId: null,
  login: () => ({ success: false, message: 'Context not ready' }),
  logout: () => {},
  addExpense: () => {},
  bulkImport: () => ({ success: false, message: 'Context not ready', count: 0 }),
  addRevenue: () => {},
  updateCompany: () => {},
  updateProject: () => {},
  updateTask: () => {},
  addTask: () => {},
  addProject: () => {},
  addCompany: () => {},
  switchCompany: () => {},
  addEmployee: () => ({ success: false, message: 'Context not ready' }),
  updateEmployee: () => ({ success: false, message: 'Context not ready' }),
  deleteEmployee: () => ({ success: false, message: 'Context not ready' }),
  addCategoryToProject: () => ({ success: false, message: 'Context not ready' }),
  updateCategoryInProject: () => ({ success: false, message: 'Context not ready' }),
  deleteCategoryFromProject: () => ({ success: false, message: 'Context not ready' }),
  addFundRequest: () => ({ success: false, message: 'Context not ready' }),
  updateFundRequestStatus: () => ({ success: false, message: 'Context not ready' }),
  resetAllData: () => {},
});

const App: React.FC = () => {
    const [appData, setAppData] = useState<AppData>(() => {
        try {
            const savedData = localStorage.getItem(LOCAL_STORAGE_KEY);
            return savedData ? JSON.parse(savedData) : { companies: [], users: [], projects: [], emailAllowlist: [] };
        } catch (error) {
            console.error("Error loading data from localStorage", error);
            return { companies: [], users: [], projects: [], emailAllowlist: [] };
        }
    });

    const [user, setUser] = useState<User | null>(null);
    const [activeCompanyId, setActiveCompanyId] = useState<string | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load session on initial render
    useEffect(() => {
        try {
            const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
            if (savedSession) {
                const { userId, companyId } = JSON.parse(savedSession);
                const sessionUser = appData.users.find(u => u.id === userId);
                if (sessionUser) {
                    setUser(sessionUser);
                    if (companyId && sessionUser.companyIds.includes(companyId)) {
                        setActiveCompanyId(companyId);
                    } else if (sessionUser.companyIds.length > 0) {
                        setActiveCompanyId(sessionUser.companyIds[0]);
                    } else {
                        setActiveCompanyId(null);
                    }
                }
            }
        } catch (error) {
            console.error("Error loading session from localStorage", error);
        }
        setIsLoaded(true);
    }, []);

    // Save appData whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(appData));
        } catch (error) {
            console.error("Error saving data to localStorage", error);
        }
    }, [appData]);

    // Save session whenever user or activeCompany changes
    useEffect(() => {
        if (!isLoaded) return;
        try {
            if (user) {
                localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId: user.id, companyId: activeCompanyId }));
            } else {
                localStorage.removeItem(SESSION_STORAGE_KEY);
            }
        } catch (error) {
            console.error("Error saving session to localStorage", error);
        }
    }, [user, activeCompanyId, isLoaded]);

  const login = useCallback((email: string): { success: boolean, message: string } => {
    const lowerCaseEmail = email.toLowerCase();
    
    const hasAdmins = appData.users.some(u => u.role === Role.ADMIN);
    if (!hasAdmins && INITIAL_ADMIN_EMAIL && lowerCaseEmail === INITIAL_ADMIN_EMAIL.toLowerCase()) {
        const newAdmin: User = {
            id: `user-${Date.now()}`,
            name: 'Admin',
            email: lowerCaseEmail,
            role: Role.ADMIN,
            companyIds: [],
            projectIds: [],
        };
        
        setAppData(prev => ({ ...prev, users: [newAdmin] }));
        setUser(newAdmin);
        setActiveCompanyId(null);
        return { success: true, message: 'Admin account created successfully!' };
    }

    const foundUser = appData.users.find(u => u.email.toLowerCase() === lowerCaseEmail);
    if (foundUser) {
        setUser(foundUser);
        if (foundUser.companyIds.length > 0) {
            setActiveCompanyId(foundUser.companyIds[0]);
        }
        return { success: true, message: 'Logged in successfully!' };
    }

    const allowlistEntry = appData.emailAllowlist.find(e => e.email.toLowerCase() === lowerCaseEmail);
    if (allowlistEntry) {
        const companyExists = appData.companies.find(c => c.id === allowlistEntry.companyId);
        if (!companyExists) {
            return { success: false, message: 'Company for this user does not exist.' };
        }

        const newUser: User = {
            id: `user-${Date.now()}`,
            email: lowerCaseEmail,
            name: lowerCaseEmail.split('@')[0],
            role: allowlistEntry.role,
            companyIds: [allowlistEntry.companyId],
            projectIds: [],
        };
        
        setAppData(prev => ({ ...prev, users: [...prev.users, newUser] }));
        setUser(newUser);
        setActiveCompanyId(allowlistEntry.companyId);
        return { success: true, message: 'Account created and logged in successfully!' };
    }
    
    return { success: false, message: 'This email is not whitelisted. Please ask an admin to add you.' };
  }, [appData]);

  const logout = useCallback(() => {
    setUser(null);
    setActiveCompanyId(null);
  }, []);

  const switchCompany = useCallback((companyId: string) => {
    if (user?.companyIds.includes(companyId)) {
      setActiveCompanyId(companyId);
    }
  }, [user]);

  const addCompany = useCallback((name: string, budgetCents: number, info?: string) => {
    if (!user || user.role !== Role.ADMIN) return;

    const newCompany: Company = {
      id: `comp-${Date.now()}`,
      name,
      estimatedBudgetCents: budgetCents,
      info,
    };

    setAppData(prev => ({
      ...prev,
      companies: [...prev.companies, newCompany],
      users: prev.users.map(u => 
        u.id === user.id 
          ? { ...u, companyIds: [...u.companyIds, newCompany.id] }
          : u
      ),
    }));

    setUser(prevUser => prevUser ? { ...prevUser, companyIds: [...prevUser.companyIds, newCompany.id] } : null);
    setActiveCompanyId(newCompany.id);

  }, [user]);

  const addProject = useCallback((data: { name: string; budgetCents: number; companyId: string; assignedUserIds: string[] }) => {
    const newProject: Project = {
        id: `proj-${crypto.randomUUID()}`,
        name: data.name,
        companyId: data.companyId,
        estimatedBudget: data.budgetCents,
        categories: [],
        expenses: [],
        revenues: [],
        fundRequests: [],
        tasks: [],
    };

    setAppData(prev => {
        const newProjects = [...prev.projects, newProject];
        
        const newUsers = prev.users.map(user => {
            if (data.assignedUserIds.includes(user.id)) {
                return { ...user, projectIds: [...user.projectIds, newProject.id] };
            }
            return user;
        });

        return { ...prev, users: newUsers, projects: newProjects };
    });
  }, []);
  
    const addExpense = useCallback((projectId: string, expenseData: Omit<Expense, 'id' | 'createdAt' | 'userId' | 'categoryId' | 'invoice'>, category: { id?: string; newName?: string }, invoice?: { name: string; data: string; }) => {
        if (!user) return;

        setAppData(prevData => {
            const newProjects = prevData.projects.map(p => {
                if (p.id === projectId) {
                    let finalCategoryId = category.id;
                    const updatedCategories = [...p.categories];

                    if (category.newName && category.newName.trim() !== '') {
                        const newNameTrimmed = category.newName.trim();
                        const existingCategory = p.categories.find(c => c.name.toLowerCase() === newNameTrimmed.toLowerCase());
                        
                        if (existingCategory) {
                            finalCategoryId = existingCategory.id;
                        } else {
                            const newCategory: Category = {
                                id: `cat-${crypto.randomUUID()}`,
                                name: newNameTrimmed,
                                budget: 0, 
                                spent: 0, 
                            };
                            updatedCategories.push(newCategory);
                            finalCategoryId = newCategory.id;
                        }
                    }

                    if (!finalCategoryId) {
                        console.error("Category ID is missing and no new category name was provided.");
                        return p;
                    }

                    const newExpense: Expense = {
                        ...expenseData,
                        id: `exp-${crypto.randomUUID()}`,
                        userId: user.id,
                        createdAt: new Date().toISOString(),
                        categoryId: finalCategoryId,
                        ...(invoice && { invoice }),
                    };
                    
                    const finalCategories = updatedCategories.map(c => {
                        if (c.id === finalCategoryId) {
                            return { ...c, spent: c.spent + newExpense.amount };
                        }
                        return c;
                    });

                    const updatedExpenses = [...p.expenses, newExpense];
                    
                    return { ...p, expenses: updatedExpenses, categories: finalCategories };
                }
                return p;
            });
            return { ...prevData, projects: newProjects };
        });
    }, [user]);

    const bulkImport = useCallback((transactions: { type: 'EXPENSE' | 'REVENUE', projectId?: string, projectName?: string, companyId?: string, categoryName?: string, description: string, amount: number, date: string, quantity?: number, unitPrice?: number }[]) => {
        if (!user) return { success: false, message: "User not logged in", count: 0 };

        let count = 0;
        setAppData(prevData => {
            const newProjects = [...prevData.projects];
            let newUsers = [...prevData.users];
            
            // Map to track created projects in this batch to avoid duplicates
            // Key: companyId + projectName (lowercase)
            const createdProjects = new Map<string, Project>();

            transactions.forEach(trx => {
                let project: Project | undefined;
                
                // 1. Try to find by ID if provided
                if (trx.projectId) {
                    const idx = newProjects.findIndex(p => p.id === trx.projectId);
                    if (idx !== -1) project = newProjects[idx];
                }

                // 2. If no project found yet, but we have name and companyId, try to find by name or create
                if (!project && trx.projectName && trx.companyId) {
                     const nameLower = trx.projectName.trim().toLowerCase();
                     const key = `${trx.companyId}-${nameLower}`;

                     // Check if we already created it in this batch
                     if (createdProjects.has(key)) {
                         project = createdProjects.get(key);
                     } else {
                         // Check if it exists in the main list
                         const existingIdx = newProjects.findIndex(p => p.companyId === trx.companyId && p.name.toLowerCase() === nameLower);
                         if (existingIdx !== -1) {
                             project = newProjects[existingIdx];
                         } else {
                             // Create new project
                             const newProj: Project = {
                                 id: `proj-${crypto.randomUUID()}`,
                                 name: trx.projectName.trim(),
                                 companyId: trx.companyId,
                                 estimatedBudget: 0, 
                                 categories: [],
                                 expenses: [],
                                 revenues: [],
                                 fundRequests: [],
                                 tasks: [],
                             };
                             newProjects.push(newProj);
                             createdProjects.set(key, newProj);
                             project = newProj;

                             // Auto-assign current user to this new project
                             const userIndex = newUsers.findIndex(u => u.id === user.id);
                             if (userIndex > -1) {
                                 const currentUser = newUsers[userIndex];
                                 if (!currentUser.projectIds.includes(newProj.id)) {
                                     newUsers[userIndex] = { ...currentUser, projectIds: [...currentUser.projectIds, newProj.id] };
                                 }
                             }
                         }
                     }
                }

                if (!project) return; // Cannot process this transaction without a project context

                // We need to update the project object in newProjects array
                const projectIndex = newProjects.findIndex(p => p.id === project!.id);
                if (projectIndex === -1) return;

                const projectToUpdate = { ...newProjects[projectIndex] };
                
                if (trx.type === 'EXPENSE') {
                     // Ensure category exists for Expense
                     if (!trx.categoryName) return; 

                     const updatedCategories = [...projectToUpdate.categories];
                     let categoryId = '';
                     const categoryNameLower = trx.categoryName.trim().toLowerCase();
                     const existingCategory = projectToUpdate.categories.find(c => c.name.toLowerCase() === categoryNameLower);

                     if (existingCategory) {
                         categoryId = existingCategory.id;
                     } else {
                         const newCategory: Category = {
                             id: `cat-${crypto.randomUUID()}`,
                             name: trx.categoryName.trim(),
                             budget: 0, 
                             spent: 0
                         };
                         updatedCategories.push(newCategory);
                         categoryId = newCategory.id;
                     }

                     const newExpense: Expense = {
                         id: `exp-${crypto.randomUUID()}`,
                         description: trx.description,
                         amount: trx.amount,
                         quantity: trx.quantity,
                         unitPrice: trx.unitPrice,
                         categoryId: categoryId,
                         userId: user.id,
                         createdAt: trx.date,
                     };

                     const finalCategories = updatedCategories.map(c => {
                         if (c.id === categoryId) {
                             return { ...c, spent: c.spent + newExpense.amount };
                         }
                         return c;
                     });

                     newProjects[projectIndex] = {
                         ...projectToUpdate,
                         categories: finalCategories,
                         expenses: [...projectToUpdate.expenses, newExpense]
                     };

                } else if (trx.type === 'REVENUE') {
                     const newRevenue: Revenue = {
                        id: `rev-${crypto.randomUUID()}`,
                        description: trx.description,
                        amount: trx.amount,
                        userId: user.id,
                        createdAt: trx.date,
                    };
                    
                    newProjects[projectIndex] = {
                        ...projectToUpdate,
                        revenues: [...projectToUpdate.revenues, newRevenue]
                    };
                }

                // Update map reference if it was a newly created one, so future lookups get the updated object
                const nameLower = projectToUpdate.name.toLowerCase();
                const key = `${projectToUpdate.companyId}-${nameLower}`;
                if (createdProjects.has(key)) {
                    createdProjects.set(key, newProjects[projectIndex]);
                }
                
                count++;
            });

            return { ...prevData, projects: newProjects, users: newUsers };
        });

        return { success: true, message: "Bulk import complete.", count };
    }, [user]);

    const addRevenue = useCallback((projectId: string, revenueData: Omit<Revenue, 'id' | 'userId'>) => {
        if (!user) return;

        setAppData(prevData => {
            const newProjects = prevData.projects.map(p => {
                if (p.id === projectId) {
                    const newRevenue: Revenue = {
                        ...revenueData,
                        id: `rev-${crypto.randomUUID()}`,
                        userId: user.id,
                    };
                    return { ...p, revenues: [...p.revenues, newRevenue] };
                }
                return p;
            });
            return { ...prevData, projects: newProjects };
        });
    }, [user]);

  const updateCompany = useCallback((company: Company) => {
      setAppData(prev => ({ ...prev, companies: prev.companies.map(c => c.id === company.id ? company : c) }));
  }, []);

  const updateProject = useCallback((project: Project) => {
      setAppData(prev => ({ ...prev, projects: prev.projects.map(p => p.id === project.id ? project : p) }));
  }, []);

  const updateTask = useCallback((task: Task) => {
      setAppData(prev => ({
          ...prev,
          projects: prev.projects.map(p => {
              if (p.id === task.projectId) {
                  return { ...p, tasks: p.tasks.map(t => t.id === task.id ? task : t) };
              }
              return p;
          })
      }));
  }, []);

  const addTask = useCallback((task: Task) => {
    setAppData(prev => ({
        ...prev,
        projects: prev.projects.map(p => {
            if (p.id === task.projectId) {
                return { ...p, tasks: [...p.tasks, task] };
            }
            return p;
        })
    }));
  }, []);

  const addEmployee = useCallback((employeeData: EmployeeData): { success: boolean; message: string } => {
      if (!user || !activeCompanyId) return { success: false, message: "No active company context." };
      
      const emailLower = employeeData.email.toLowerCase();
      
      if (appData.users.some(u => u.email.toLowerCase() === emailLower) || appData.emailAllowlist.some(e => e.email.toLowerCase() === emailLower)) {
          return { success: false, message: "An employee with this email already exists." };
      }

      const newUserId = `user-${Date.now()}`;
      const newUser: User = {
          id: newUserId,
          ...employeeData,
          companyIds: [activeCompanyId],
          projectIds: [],
      };

      const newAllowlistEntry: EmailAllowlist = {
          id: `al-${Date.now()}`,
          email: emailLower,
          role: employeeData.role,
          companyId: activeCompanyId,
          createdAt: new Date().toISOString(),
      };

      setAppData(prev => ({
          ...prev,
          users: [...prev.users, newUser],
          emailAllowlist: [...prev.emailAllowlist, newAllowlistEntry],
      }));
      
      return { success: true, message: "Employee added successfully." };
  }, [user, activeCompanyId, appData]);

  const updateEmployee = useCallback((employee: User): { success: boolean; message: string } => {
      setAppData(prev => {
          const userToUpdate = prev.users.find(u => u.id === employee.id);
          if (!userToUpdate) return prev;

          // Prevent removing the last admin
          if (userToUpdate.role === Role.ADMIN && employee.role !== Role.ADMIN) {
              const adminCount = prev.users.filter(u => u.role === Role.ADMIN && u.companyIds.includes(userToUpdate.companyIds[0])).length;
              if (adminCount <= 1) {
                  alert("Cannot remove the last administrator for this company.");
                  return prev;
              }
          }

          const newUsers = prev.users.map(u => u.id === employee.id ? employee : u);
          
          const newAllowlist = prev.emailAllowlist.map(e => 
              e.email.toLowerCase() === employee.email.toLowerCase()
                  ? { ...e, role: employee.role }
                  : e
          );
          
          return { ...prev, users: newUsers, emailAllowlist: newAllowlist };
      });
      return { success: true, message: "Employee updated." };
  }, []);
  
  const deleteEmployee = useCallback((userId: string): { success: boolean; message: string } => {
    let success = false;
    let message = "Employee not found.";

    setAppData(prev => {
        const userToDelete = prev.users.find(u => u.id === userId);
        if (!userToDelete) return prev;

        if (userToDelete.role === Role.ADMIN) {
            const adminCount = prev.users.filter(u => u.role === Role.ADMIN && u.companyIds.some(cid => userToDelete.companyIds.includes(cid))).length;
            if (adminCount <= 1) {
                message = "Cannot delete the last administrator.";
                return prev;
            }
        }

        const newUsers = prev.users.filter(u => u.id !== userId);
        const newAllowlist = prev.emailAllowlist.filter(e => e.email.toLowerCase() !== userToDelete.email.toLowerCase());
        
        success = true;
        message = "Employee deleted successfully.";

        return { ...prev, users: newUsers, emailAllowlist: newAllowlist };
    });

    return { success, message };
  }, []);
  
  const addCategoryToProject = useCallback((projectId: string, categoryData: Omit<Category, 'id' | 'spent'>): { success: boolean, message: string } => {
    let result = { success: false, message: "Project not found." };
    setAppData(prev => {
        const newProjects = [...prev.projects];
        const projectIndex = newProjects.findIndex(p => p.id === projectId);
        if (projectIndex === -1) return prev;

        const project = newProjects[projectIndex];
        const currentCategoryBudget = project.categories.reduce((sum, c) => sum + c.budget, 0);
        const remainingBudget = project.estimatedBudget - currentCategoryBudget;

        if(categoryData.budget > remainingBudget) {
            result = { success: false, message: "Category budget exceeds remaining project budget." };
            return prev;
        }

        const newCategory: Category = {
            ...categoryData,
            id: `cat-${crypto.randomUUID()}`,
            spent: 0,
        };

        const updatedProject = { ...project, categories: [...project.categories, newCategory] };
        newProjects[projectIndex] = updatedProject;
        result = { success: true, message: "Category added." };
        return { ...prev, projects: newProjects };
    });
    return result;
  }, []);

    const updateCategoryInProject = useCallback((projectId: string, updatedCategory: Category): { success: boolean, message: string } => {
        let result = { success: false, message: "Project not found." };
        setAppData(prev => {
            const newProjects = [...prev.projects];
            const projectIndex = newProjects.findIndex(p => p.id === projectId);
            if (projectIndex === -1) return prev;

            const project = newProjects[projectIndex];
            const otherCategoriesBudget = project.categories.filter(c => c.id !== updatedCategory.id).reduce((sum, c) => sum + c.budget, 0);
            const remainingBudget = project.estimatedBudget - otherCategoriesBudget;

            if(updatedCategory.budget > remainingBudget) {
                result = { success: false, message: "Category budget exceeds remaining project budget." };
                return prev;
            }

            const updatedCategories = project.categories.map(c => c.id === updatedCategory.id ? updatedCategory : c);
            const updatedProject = { ...project, categories: updatedCategories };
            newProjects[projectIndex] = updatedProject;
            result = { success: true, message: "Category updated." };
            return { ...prev, projects: newProjects };
        });
        return result;
    }, []);

    const deleteCategoryFromProject = useCallback((projectId: string, categoryId: string): { success: boolean, message: string } => {
        let result = { success: false, message: "Project not found." };
        setAppData(prev => {
            const newProjects = [...prev.projects];
            const projectIndex = newProjects.findIndex(p => p.id === projectId);
            if (projectIndex === -1) return prev;
            
            const project = newProjects[projectIndex];
            const categoryToDelete = project.categories.find(c => c.id === categoryId);

            if (categoryToDelete && categoryToDelete.spent > 0) {
                result = { success: false, message: "Cannot delete a category with logged expenses." };
                return prev;
            }

            const updatedCategories = project.categories.filter(c => c.id !== categoryId);
            const updatedProject = { ...project, categories: updatedCategories };
            newProjects[projectIndex] = updatedProject;
            result = { success: true, message: "Category deleted." };
            return { ...prev, projects: newProjects };
        });
        return result;
    }, []);

    const addFundRequest = useCallback((requestData: Omit<FundRequest, 'id' | 'createdAt' | 'status' | 'userId' | 'companyId'>): { success: boolean, message: string } => {
        if (!user) return { success: false, message: 'User not logged in.' };

        const { projectId, reason, amount } = requestData;

        setAppData(prev => {
            const project = prev.projects.find(p => p.id === projectId);
            if (!project) return prev;

            const newRequest: FundRequest = {
                id: `fr-${crypto.randomUUID()}`,
                reason,
                amount,
                status: 'PENDING',
                userId: user.id,
                projectId,
                companyId: project.companyId,
                createdAt: new Date().toISOString(),
            };

            const updatedProjects = prev.projects.map(p => 
                p.id === projectId
                    ? { ...p, fundRequests: [...p.fundRequests, newRequest] }
                    : p
            );

            return { ...prev, projects: updatedProjects };
        });

        return { success: true, message: 'Fund request submitted successfully.' };
    }, [user]);

    const updateFundRequestStatus = useCallback((requestId: string, projectId: string, status: 'APPROVED' | 'DENIED'): { success: boolean; message: string } => {
        let result = { success: false, message: 'Failed to update request.' };
    
        setAppData(prev => {
            const projectIndex = prev.projects.findIndex(p => p.id === projectId);
            if (projectIndex === -1) {
                result.message = 'Project not found.';
                return prev;
            }
    
            const project = prev.projects[projectIndex];
            const request = project.fundRequests.find(fr => fr.id === requestId);
            if (!request) {
                result.message = 'Fund request not found.';
                return prev;
            }
            
            let newCompanies = [...prev.companies];
            let newProjects = [...prev.projects];
            let updatedProject = { ...project };
    
            if (status === 'APPROVED' && request.status !== 'APPROVED') {
                const companyIndex = prev.companies.findIndex(c => c.id === project.companyId);
                if (companyIndex > -1) {
                    const company = prev.companies[companyIndex];
                    
                    // Subtract from company, add to project
                    const updatedCompany = { ...company, estimatedBudgetCents: company.estimatedBudgetCents - request.amount };
                    newCompanies[companyIndex] = updatedCompany;
    
                    updatedProject = { ...updatedProject, estimatedBudget: updatedProject.estimatedBudget + request.amount };
                } else {
                    result.message = "Company associated with the request not found.";
                    return prev;
                }
            }
    
            const updatedFundRequests = updatedProject.fundRequests.map(fr => 
                fr.id === requestId ? { ...fr, status } : fr
            );
            updatedProject = { ...updatedProject, fundRequests: updatedFundRequests };
    
            newProjects[projectIndex] = updatedProject;
    
            result = { success: true, message: `Request status updated to ${status}.` };
            
            return { ...prev, projects: newProjects, companies: newCompanies };
        });
    
        return result;
    }, []);

  const resetAllData = useCallback(() => {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setAppData({ companies: [], users: [], projects: [], emailAllowlist: [] });
      setUser(null);
      setActiveCompanyId(null);
      window.location.reload();
  }, []);

  const showOnboarding = user && user.role === Role.ADMIN && user.companyIds.length === 0;

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <AppContext.Provider value={{ 
        user, appData, activeCompanyId, login, logout, addExpense, bulkImport, addRevenue, updateCompany, updateProject, updateTask, addTask,
        addProject, addCompany, switchCompany, addEmployee, updateEmployee, deleteEmployee,
        addCategoryToProject, updateCategoryInProject, deleteCategoryFromProject,
        addFundRequest, updateFundRequestStatus, resetAllData
     }}>
      <div className="min-h-screen bg-background text-text-primary">
        {user ? (
            showOnboarding ? <OnboardingPage /> : <Dashboard />
        ) : <LoginPage />}
      </div>
    </AppContext.Provider>
  );
};

export default App;
