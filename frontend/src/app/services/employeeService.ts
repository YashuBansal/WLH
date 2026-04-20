export interface Employee {
  id: string;
  name: string;
  role: string;
  status: 'online' | 'offline' | 'busy';
  lastActive: string;
  avatar: string;
  metrics: {
    totalWorked: number;
    callsMade: number;
    salesClosed: number;
    conversionRate: number;
    tasksCompleted: number;
  };
}

const mockEmployees: Employee[] = [
  {
    id: '1',
    name: 'Rahul Sharma',
    role: 'Senior Sales Exec',
    status: 'online',
    lastActive: 'Active now',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=256',
    metrics: { totalWorked: 29, callsMade: 145, salesClosed: 12, conversionRate: 8.2, tasksCompleted: 45 }
  },
  {
    id: '2',
    name: 'Priya Singh',
    role: 'Lead Qualifier',
    status: 'online',
    lastActive: 'Active now',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256',
    metrics: { totalWorked: 32, callsMade: 189, salesClosed: 15, conversionRate: 7.9, tasksCompleted: 52 }
  },
  {
    id: '3',
    name: 'Amit Kumar',
    role: 'Sales Representative',
    status: 'offline',
    lastActive: '10:45 AM, Today',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=256',
    metrics: { totalWorked: 24, callsMade: 85, salesClosed: 5, conversionRate: 5.8, tasksCompleted: 28 }
  },
  {
    id: '4',
    name: 'Neha Gupta',
    role: 'Account Executive',
    status: 'busy',
    lastActive: 'On a call (04:12)',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=256',
    metrics: { totalWorked: 29, callsMade: 110, salesClosed: 9, conversionRate: 8.1, tasksCompleted: 35 }
  },
  {
    id: '5',
    name: 'Vikram Patel',
    role: 'Sales Representative',
    status: 'offline',
    lastActive: '05:30 PM, Yesterday',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
    metrics: { totalWorked: 18, callsMade: 70, salesClosed: 4, conversionRate: 5.7, tasksCompleted: 20 }
  },
  {
    id: '6',
    name: 'Sneha Verma',
    role: 'Sales Manager',
    status: 'online',
    lastActive: 'Active now',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=256',
    metrics: { totalWorked: 45, callsMade: 90, salesClosed: 22, conversionRate: 24.4, tasksCompleted: 60 }
  }
];

export const fetchEmployees = async (): Promise<Employee[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockEmployees), 800);
  });
};
