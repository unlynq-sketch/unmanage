import { Project, Invoice, TeamMember, Client, Task } from '../types';

export const clientsData: Client[] = [
  { id: 'CLI-01', name: 'Alice Freeman', company: 'Acme Corp', email: 'alice@acmecorp.com', status: 'active', revenue: 145000 },
  { id: 'CLI-02', name: 'Robert Stark', company: 'Stark Ind.', email: 'rstark@stark.com', status: 'active', revenue: 320000 },
  { id: 'CLI-03', name: 'Diana Prince', company: 'Nova Inc', email: 'diana@novainc.io', status: 'inactive', revenue: 45000 },
  { id: 'CLI-04', name: 'Bruce Wayne', company: 'Wayne Ent.', email: 'bruce@wayne.com', status: 'active', revenue: 850000 },
  { id: 'CLI-05', name: 'Lex Luthor', company: 'Globex', email: 'lex@globex.corp', status: 'active', revenue: 250000 },
];

export const projectsData: Project[] = [
  { id: 'PRJ-001', name: 'Acme Corp Rebrand', client: 'Acme Corp', status: 'active', progress: 65, dueDate: '2026-06-15', budget: 45000 },
  { id: 'PRJ-002', name: 'Nova App Development', client: 'Nova Inc', status: 'active', progress: 32, dueDate: '2026-08-01', budget: 85000 },
  { id: 'PRJ-003', name: 'Global Marketing Campaign', client: 'Stark Ind.', status: 'completed', progress: 100, dueDate: '2026-04-10', budget: 120000 },
  { id: 'PRJ-004', name: 'Website Redesign', client: 'Wayne Ent.', status: 'on-hold', progress: 45, dueDate: '2026-07-20', budget: 35000 },
  { id: 'PRJ-005', name: 'E-commerce Platform', client: 'Globex', status: 'active', progress: 88, dueDate: '2026-05-30', budget: 150000 },
];

export const invoicesData: Invoice[] = [
  { id: 'INV-1042', clientId: 'CLI-01', amount: 15000, status: 'paid', date: '2026-05-01' },
  { id: 'INV-1043', clientId: 'CLI-03', amount: 25000, status: 'pending', date: '2026-05-10' },
  { id: 'INV-1044', clientId: 'CLI-02', amount: 40000, status: 'paid', date: '2026-04-15' },
  { id: 'INV-1045', clientId: 'CLI-04', amount: 12500, status: 'overdue', date: '2026-04-28' },
  { id: 'INV-1046', clientId: 'CLI-05', amount: 50000, status: 'pending', date: '2026-05-12' },
];

export const teamData: TeamMember[] = [
  { id: 'TM-01', name: 'Eleanor Shellstrop', role: 'Lead Designer', email: 'eleanor@agency.com', avatar: 'https://i.pravatar.cc/150?u=eleanor', availability: 80, hourlyRate: 120, skills: ['Figma', 'UI/UX', 'Illustration'], status: 'active' },
  { id: 'TM-02', name: 'Chidi Anagonye', role: 'Senior Developer', email: 'chidi@agency.com', avatar: 'https://i.pravatar.cc/150?u=chidi', availability: 40, hourlyRate: 140, skills: ['React', 'Node.js', 'PostgreSQL'], status: 'active' },
  { id: 'TM-03', name: 'Tahani Al-Jamil', role: 'Project Manager', email: 'tahani@agency.com', avatar: 'https://i.pravatar.cc/150?u=tahani', availability: 100, hourlyRate: 150, skills: ['Agile', 'Scrum', 'Client Relations'], status: 'on-leave' },
  { id: 'TM-04', name: 'Jason Mendoza', role: 'UX Researcher', email: 'jason@agency.com', avatar: 'https://i.pravatar.cc/150?u=jason', availability: 60, hourlyRate: 90, skills: ['User Testing', 'Wireframing', 'Prototyping'], status: 'active' },
];

export const revenueData = [
  { name: 'Jan', revenue: 45000, expenses: 20000 },
  { name: 'Feb', revenue: 52000, expenses: 22000 },
  { name: 'Mar', revenue: 68000, expenses: 25000 },
  { name: 'Apr', revenue: 74000, expenses: 28000 },
  { name: 'May', revenue: 85000, expenses: 30000 },
  { name: 'Jun', revenue: 92000, expenses: 32000 },
];

export const tasksData: Task[] = [
  { id: 'TSK-001', title: 'Design landing page mockup', description: 'Create high-fidelity mockups for Acme Corp new landing page covering mobile and desktop views.', status: 'in-progress', priority: 'high', assigneeId: 'TM-01', clientId: 'CLI-01', dueDate: '2026-05-18' },
  { id: 'TSK-002', title: 'Setup Stripe integration', description: 'Configure Stripe payments for Nova App.', status: 'todo', priority: 'high', assigneeId: 'TM-02', clientId: 'CLI-03', dueDate: '2026-05-20' },
  { id: 'TSK-003', title: 'Review marketing copy', description: 'Review the copy provided by the client for the ad campaign.', status: 'review', priority: 'medium', assigneeId: 'TM-03', clientId: 'CLI-02', dueDate: '2026-05-15' },
  { id: 'TSK-004', title: 'Usability testing', description: 'Conduct usability testing on the new checkout flow.', status: 'todo', priority: 'medium', assigneeId: 'TM-04', clientId: 'CLI-04', dueDate: '2026-05-22' },
  { id: 'TSK-005', title: 'Fix navigation bug', description: 'Mobile menu doesn\'t close on navigation.', status: 'done', priority: 'low', assigneeId: 'TM-02', clientId: 'CLI-05', dueDate: '2026-05-10' },
];

