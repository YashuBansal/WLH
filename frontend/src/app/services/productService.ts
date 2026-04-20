export interface Product {
    id: string;
    sNo: number;
    name: string;
    price: number;
    level: string;
    tag: string;
    description: string;
}

export interface FilterCondition {
    id: number;
    field: string;
    operator: string;
    value: string;
    include: boolean;
}

export const mockProducts: Product[] = [
    {
        id: 'prod_1', sNo: 1, name: 'Webinar Pro Mastery', price: 4999, level: 'Advanced',
        tag: 'Bestseller', description: 'Complete A-Z guide for hosting highly converting webinars.'
    },
    {
        id: 'prod_2', sNo: 2, name: 'Lead Generation Blueprint', price: 1999, level: 'Beginner',
        tag: 'New', description: 'Step-by-step strategies to generate organic and paid leads.'
    },
    {
        id: 'prod_3', sNo: 3, name: 'Sales Closer Script', price: 999, level: 'Intermediate',
        tag: 'Essential', description: 'The exact script used to close high-ticket clients.'
    },
    {
        id: 'prod_4', sNo: 4, name: 'Automated CRM Setup', price: 14999, level: 'Expert',
        tag: 'Premium', description: 'Done-for-you CRM integration and follow-up sequences.'
    },
];

export const availableTags = ['Bestseller', 'New', 'Essential', 'Premium', 'Discounted'];
export const levelOptions = ['All Levels', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const defaultFilters = {
    name: '', description: '',
    minPrice: '', maxPrice: '',
    level: 'All Levels',
    tag: 'Select Tags...',
    sortBy: 'Name', order: 'A - Z'
};

export interface Preset {
    id: string;
    name: string;
    filters: typeof defaultFilters;
    filterTab: 'simple' | 'advanced';
    filterLogic: 'AND' | 'OR';
    filterConditions: FilterCondition[];
}

export interface RevenueByLevel {
    level: string;
    revenue: string;
    sales: number;
}

export interface WebinarPerformance {
    name: string;
    revenue: string;
    enrollments: number;
}

export interface TopProduct {
    name: string;
    revenue: string;
    sales: number;
}

export interface TopCustomer {
    email: string;
    spent: string;
    purchases: number;
}

export const demoRevenueByLevel: RevenueByLevel[] = [
    { level: 'Level 1', revenue: '₹5,39,922.00', sales: 78 }
];

export const demoWebinarPerformance: WebinarPerformance[] = [
    { name: '30-04-2025', revenue: '₹3,20,577.00', enrollments: 823 }
];

export const demoTopProducts: TopProduct[] = [
    { name: 'Love Manganate Formula', revenue: '₹4,79,952.00', sales: 48 }
];

export const demoTopCustomers: TopCustomer[] = [
    { email: 'vikassharma4632@yahoo.com', spent: '₹11,998.00', purchases: 3 }
];

export const fetchProducts = async (): Promise<Product[]> => {
    return new Promise((resolve) => {
        setTimeout(() => resolve(mockProducts), 800);
    });
};
