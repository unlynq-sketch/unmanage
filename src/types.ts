export type AuthUser = {
  id: string;
  email: string;
  name: string;
  photoURL?: string;
  accountType?: 'freelancer' | 'agency' | 'team';
  teamRole?: 'cofounder' | 'finance' | 'standard';
  onboarded?: boolean;
};

export type Project = {
  id: string;
  name: string;
  client: string;
  status: 'active' | 'completed' | 'on-hold';
  progress: number;
  dueDate: string;
  budget: number;
};

export type Client = {
  id: string;
  name: string;
  company: string;
  email: string;
  status: 'active' | 'inactive';
  revenue: number;
};

export type AgencyProfile = {
  name: string;
  email: string;
  bio: string;
  address: string;
  logo?: string;
};

export type InvoiceItem = {
  id: string;
  description: string;
  amount: number;
};

export type Invoice = {
  id: string;
  clientId: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  date: string;
  transactionId?: string;
  items?: InvoiceItem[];
};

export type Transaction = {
  id: string;
  date: string;
  description: string;
  type: 'income' | 'expense';
  amount: number;
  status: string;
  clientId?: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  assigneeId?: string;
  clientId?: string;
  dueDate: string;
  archived?: boolean;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
  availability: number; // percentage
  hourlyRate?: number;
  skills?: string[];
  status?: 'active' | 'on-leave' | 'inactive';
};

export type ChatMessage = {
  id: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  receiverId: string;
  content: string;
  timestamp: string;
  displayTime?: string;
  attachment?: {
    type: 'image' | 'file' | 'video' | 'audio';
    url: string;
    name: string;
  };
};
