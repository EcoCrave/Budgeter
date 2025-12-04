
export enum Role {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  BLOCKED = 'BLOCKED',
  DONE = 'DONE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  companyIds: string[];
  projectIds: string[];
  phone?: string;
  additionalInfo?: string;
}

export interface Company {
  id: string;
  name: string;
  estimatedBudgetCents: number;
  info?: string;
  logo?: string; // Base64 string for the logo
}

export interface Category {
  id: string;
  name: string;
  budget: number; // in cents
  spent: number; // in cents
}

export interface Expense {
  id: string;
  description: string;
  amount: number; // in cents
  quantity?: number;
  unitPrice?: number; // in cents
  categoryId: string;
  userId: string;
  createdAt: string;
  invoice?: {
    name: string;
    data: string; // base64 encoded file
  };
}

export interface Revenue {
  id: string;
  description: string;
  amount: number; // in cents
  userId: string;
  createdAt: string;
}

export interface FundRequest {
    id: string;
    reason: string;
    amount: number; // in cents
    status: 'PENDING' | 'APPROVED' | 'DENIED';
    userId: string;
    projectId: string;
    companyId: string;
    createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId: string;
  createdAt: string;
}

export interface Project {
  id:string;
  name: string;
  companyId: string;
  estimatedBudget: number; // in cents
  categories: Category[];
  expenses: Expense[];
  revenues: Revenue[];
  fundRequests: FundRequest[];
  tasks: Task[];
}

export interface EmailAllowlist {
  id: string;
  email: string;
  role: Role;
  companyId: string;
  createdAt: string;
}

export interface AppData {
  companies: Company[];
  users: User[];
  projects: Project[];
  emailAllowlist: EmailAllowlist[];
}
