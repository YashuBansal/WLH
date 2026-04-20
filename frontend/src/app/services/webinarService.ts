export interface Webinar {
  id: number;
  name: string;
  date: string;
  totalRegistrations: number;
  totalParticipants: number;
  totalAttendees: number;
  totalUnAttended: number;
  description?: string;
  status?: 'active' | 'completed' | 'archived';
  assignedEmployee?: string;
  assignedEmployees?: string[];
  assignedProducts?: string[];
}

const mockWebinars: Webinar[] = [
  { id: 1, name: '14th October 2025', date: '13/10/2025', totalRegistrations: 78, totalParticipants: 79, totalAttendees: 22, totalUnAttended: 57, description: 'Monthly webinar series focused on growth strategies', status: 'completed', assignedEmployee: 'Rahul Sharma' },
  { id: 2, name: '27th October 2025', date: '27/10/2025', totalRegistrations: 106, totalParticipants: 106, totalAttendees: 37, totalUnAttended: 69, description: 'Advanced marketing automation workshop', status: 'completed', assignedEmployee: 'Priya Singh' },
  { id: 3, name: 'Auto-Trigger Test', date: '08/11/2025', totalRegistrations: 2, totalParticipants: 0, totalAttendees: 0, totalUnAttended: 0, description: 'Internal testing webinar for automation', status: 'active', assignedEmployee: 'Amit Kumar' },
  { id: 4, name: 'How to Scale Ads', date: '05/09/2025', totalRegistrations: 450, totalParticipants: 410, totalAttendees: 210, totalUnAttended: 200, description: 'Master class on scaling Facebook and Google ads', status: 'completed', assignedEmployee: 'Neha Gupta' },
  { id: 5, name: 'Funnel Deep Dive', date: '20/08/2025', totalRegistrations: 120, totalParticipants: 115, totalAttendees: 70, totalUnAttended: 45, description: 'Complete funnel optimization strategies', status: 'completed', assignedEmployee: 'Rahul Sharma' },
  { id: 6, name: 'Lead Magnet Workshop', date: '02/11/2025', totalRegistrations: 30, totalParticipants: 28, totalAttendees: 18, totalUnAttended: 10, description: 'Create irresistible lead magnets that convert', status: 'active', assignedEmployee: 'Priya Singh' },
  { id: 7, name: 'Webinar: Creatives That Convert', date: '11/10/2025', totalRegistrations: 89, totalParticipants: 80, totalAttendees: 50, totalUnAttended: 30, description: 'Learn to create high-converting ad creatives', status: 'completed', assignedEmployee: 'Amit Kumar' },
  { id: 8, name: 'Monthly AMA', date: '01/08/2025', totalRegistrations: 15, totalParticipants: 12, totalAttendees: 6, totalUnAttended: 6, description: 'Ask me anything session with marketing experts', status: 'completed', assignedEmployee: 'Neha Gupta' },
  { id: 9, name: 'Partner Collab', date: '19/09/2025', totalRegistrations: 210, totalParticipants: 200, totalAttendees: 150, totalUnAttended: 50, description: 'Special collaboration webinar with industry partners', status: 'completed', assignedEmployee: 'Rahul Sharma' },
  { id: 10, name: 'Private Beta', date: '28/11/2025', totalRegistrations: 8, totalParticipants: 7, totalAttendees: 2, totalUnAttended: 5, description: 'Exclusive beta access webinar for early adopters', status: 'active', assignedEmployee: 'Vikram Patel' },
  { id: 11, name: 'SEO Fundamentals 101', date: '15/07/2025', totalRegistrations: 234, totalParticipants: 220, totalAttendees: 145, totalUnAttended: 75, description: 'Complete guide to search engine optimization', status: 'completed', assignedEmployee: 'Priya Singh' },
  { id: 12, name: 'Content Marketing Strategy', date: '22/07/2025', totalRegistrations: 178, totalParticipants: 165, totalAttendees: 98, totalUnAttended: 67, description: 'Build effective content marketing campaigns', status: 'completed', assignedEmployee: 'Amit Kumar' },
  { id: 13, name: 'Email Marketing Mastery', date: '29/07/2025', totalRegistrations: 145, totalParticipants: 140, totalAttendees: 87, totalUnAttended: 53, description: 'Master email automation and segmentation', status: 'completed', assignedEmployee: 'Neha Gupta' },
  { id: 14, name: 'Social Media Ads Deep Dive', date: '05/08/2025', totalRegistrations: 312, totalParticipants: 298, totalAttendees: 189, totalUnAttended: 109, description: 'Advanced social media advertising strategies', status: 'completed', assignedEmployee: 'Rahul Sharma' },
  { id: 15, name: 'Conversion Rate Optimization', date: '12/08/2025', totalRegistrations: 267, totalParticipants: 245, totalAttendees: 156, totalUnAttended: 89, description: 'Optimize your conversion funnels', status: 'completed', assignedEmployee: 'Vikram Patel' },
  { id: 16, name: 'Google Analytics Workshop', date: '19/08/2025', totalRegistrations: 198, totalParticipants: 185, totalAttendees: 112, totalUnAttended: 73, description: 'Master Google Analytics 4', status: 'completed', assignedEmployee: 'Priya Singh' },
  { id: 17, name: 'Landing Page Design', date: '26/08/2025', totalRegistrations: 156, totalParticipants: 148, totalAttendees: 94, totalUnAttended: 54, description: 'Create high-converting landing pages', status: 'completed', assignedEmployee: 'Amit Kumar' },
  { id: 18, name: 'A/B Testing Workshop', date: '02/09/2025', totalRegistrations: 189, totalParticipants: 175, totalAttendees: 108, totalUnAttended: 67, description: 'Master A/B testing strategies', status: 'completed', assignedEmployee: 'Neha Gupta' },
  { id: 19, name: 'Influencer Marketing 2025', date: '09/09/2025', totalRegistrations: 223, totalParticipants: 210, totalAttendees: 134, totalUnAttended: 76, description: 'Leverage influencer partnerships', status: 'completed', assignedEmployee: 'Rahul Sharma' },
  { id: 20, name: 'Affiliate Marketing Basics', date: '16/09/2025', totalRegistrations: 167, totalParticipants: 155, totalAttendees: 89, totalUnAttended: 66, description: 'Build profitable affiliate programs', status: 'completed', assignedEmployee: 'Vikram Patel' },
  { id: 21, name: 'Video Marketing Strategies', date: '23/09/2025', totalRegistrations: 289, totalParticipants: 270, totalAttendees: 172, totalUnAttended: 98, description: 'Create viral video content', status: 'completed', assignedEmployee: 'Priya Singh' },
  { id: 22, name: 'Podcast Marketing Workshop', date: '30/09/2025', totalRegistrations: 134, totalParticipants: 125, totalAttendees: 76, totalUnAttended: 49, description: 'Launch and grow your podcast', status: 'completed', assignedEmployee: 'Amit Kumar' },
  { id: 23, name: 'LinkedIn B2B Marketing', date: '07/10/2025', totalRegistrations: 245, totalParticipants: 230, totalAttendees: 148, totalUnAttended: 82, description: 'Master LinkedIn for B2B sales', status: 'completed', assignedEmployee: 'Neha Gupta' },
  { id: 24, name: 'Instagram Growth Hacks', date: '14/10/2025', totalRegistrations: 356, totalParticipants: 335, totalAttendees: 215, totalUnAttended: 120, description: 'Grow your Instagram organically', status: 'completed', assignedEmployee: 'Rahul Sharma' },
  { id: 25, name: 'TikTok Marketing Masterclass', date: '21/10/2025', totalRegistrations: 423, totalParticipants: 400, totalAttendees: 267, totalUnAttended: 133, description: 'Viral TikTok marketing strategies', status: 'completed', assignedEmployee: 'Vikram Patel' },
  { id: 26, name: 'Pinterest Ads Training', date: '28/10/2025', totalRegistrations: 112, totalParticipants: 105, totalAttendees: 64, totalUnAttended: 41, description: 'Master Pinterest advertising', status: 'completed', assignedEmployee: 'Priya Singh' },
  { id: 27, name: 'Twitter/X Marketing', date: '04/11/2025', totalRegistrations: 89, totalParticipants: 82, totalAttendees: 51, totalUnAttended: 31, description: 'Build your Twitter presence', status: 'active', assignedEmployee: 'Amit Kumar' },
  { id: 28, name: 'YouTube SEO Workshop', date: '11/11/2025', totalRegistrations: 198, totalParticipants: 185, totalAttendees: 118, totalUnAttended: 67, description: 'Rank your videos on YouTube', status: 'active', assignedEmployee: 'Neha Gupta' },
  { id: 29, name: 'Shopify Store Setup', date: '18/11/2025', totalRegistrations: 267, totalParticipants: 250, totalAttendees: 162, totalUnAttended: 88, description: 'Launch your e-commerce store', status: 'active', assignedEmployee: 'Rahul Sharma' },
  { id: 30, name: 'Amazon FBA Masterclass', date: '25/11/2025', totalRegistrations: 334, totalParticipants: 315, totalAttendees: 203, totalUnAttended: 112, description: 'Sell on Amazon successfully', status: 'active', assignedEmployee: 'Vikram Patel' },
  { id: 31, name: 'Dropshipping 101', date: '02/12/2025', totalRegistrations: 445, totalParticipants: 420, totalAttendees: 271, totalUnAttended: 149, description: 'Start your dropshipping business', status: 'active', assignedEmployee: 'Priya Singh' },
  { id: 32, name: 'Print on Demand Workshop', date: '09/12/2025', totalRegistrations: 178, totalParticipants: 165, totalAttendees: 106, totalUnAttended: 59, description: 'Create and sell custom products', status: 'active', assignedEmployee: 'Amit Kumar' },
  { id: 33, name: 'Etsy Shop Success', date: '16/12/2025', totalRegistrations: 145, totalParticipants: 135, totalAttendees: 87, totalUnAttended: 48, description: 'Grow your Etsy business', status: 'active', assignedEmployee: 'Neha Gupta' },
  { id: 34, name: 'Branding Workshop 2025', date: '23/12/2025', totalRegistrations: 223, totalParticipants: 210, totalAttendees: 135, totalUnAttended: 75, description: 'Build a memorable brand', status: 'active', assignedEmployee: 'Rahul Sharma' },
  { id: 35, name: 'Logo Design Fundamentals', date: '30/12/2025', totalRegistrations: 156, totalParticipants: 145, totalAttendees: 93, totalUnAttended: 52, description: 'Design professional logos', status: 'active', assignedEmployee: 'Vikram Patel' },
  { id: 36, name: 'UX/UI Design Workshop', date: '06/01/2026', totalRegistrations: 289, totalParticipants: 270, totalAttendees: 174, totalUnAttended: 96, description: 'Master user experience design', status: 'active', assignedEmployee: 'Priya Singh' },
  { id: 37, name: 'Web Development Basics', date: '13/01/2026', totalRegistrations: 367, totalParticipants: 345, totalAttendees: 223, totalUnAttended: 122, description: 'Learn HTML, CSS, JavaScript', status: 'active', assignedEmployee: 'Amit Kumar' },
  { id: 38, name: 'React.js Masterclass', date: '20/01/2026', totalRegistrations: 412, totalParticipants: 390, totalAttendees: 252, totalUnAttended: 138, description: 'Build modern web applications', status: 'active', assignedEmployee: 'Neha Gupta' },
  { id: 39, name: 'Node.js Backend Development', date: '27/01/2026', totalRegistrations: 334, totalParticipants: 315, totalAttendees: 203, totalUnAttended: 112, description: 'Create scalable backends', status: 'active', assignedEmployee: 'Rahul Sharma' },
  { id: 40, name: 'Database Design Workshop', date: '03/02/2026', totalRegistrations: 245, totalParticipants: 230, totalAttendees: 148, totalUnAttended: 82, description: 'Master SQL and NoSQL databases', status: 'active', assignedEmployee: 'Vikram Patel' },
  { id: 41, name: 'API Development Training', date: '10/02/2026', totalRegistrations: 298, totalParticipants: 280, totalAttendees: 181, totalUnAttended: 99, description: 'Build RESTful APIs', status: 'active', assignedEmployee: 'Priya Singh' },
  { id: 42, name: 'Cloud Computing AWS', date: '17/02/2026', totalRegistrations: 356, totalParticipants: 335, totalAttendees: 216, totalUnAttended: 119, description: 'Master Amazon Web Services', status: 'active', assignedEmployee: 'Amit Kumar' },
  { id: 43, name: 'DevOps Fundamentals', date: '24/02/2026', totalRegistrations: 267, totalParticipants: 250, totalAttendees: 161, totalUnAttended: 89, description: 'Learn DevOps practices', status: 'active', assignedEmployee: 'Neha Gupta' },
  { id: 44, name: 'Docker & Kubernetes', date: '03/03/2026', totalRegistrations: 389, totalParticipants: 365, totalAttendees: 236, totalUnAttended: 129, description: 'Container orchestration mastery', status: 'active', assignedEmployee: 'Rahul Sharma' },
  { id: 45, name: 'CI/CD Pipeline Setup', date: '10/03/2026', totalRegistrations: 223, totalParticipants: 210, totalAttendees: 135, totalUnAttended: 75, description: 'Automate your deployments', status: 'active', assignedEmployee: 'Vikram Patel' },
  { id: 46, name: 'Git & GitHub Workshop', date: '17/03/2026', totalRegistrations: 445, totalParticipants: 420, totalAttendees: 271, totalUnAttended: 149, description: 'Master version control', status: 'active', assignedEmployee: 'Priya Singh' },
  { id: 47, name: 'Agile & Scrum Training', date: '24/03/2026', totalRegistrations: 312, totalParticipants: 295, totalAttendees: 190, totalUnAttended: 105, description: 'Implement agile methodologies', status: 'active', assignedEmployee: 'Amit Kumar' },
  { id: 48, name: 'Project Management Essentials', date: '31/03/2026', totalRegistrations: 278, totalParticipants: 260, totalAttendees: 168, totalUnAttended: 92, description: 'Lead successful projects', status: 'active', assignedEmployee: 'Neha Gupta' },
  { id: 49, name: 'Product Management 101', date: '07/04/2026', totalRegistrations: 334, totalParticipants: 315, totalAttendees: 203, totalUnAttended: 112, description: 'Build successful products', status: 'active', assignedEmployee: 'Rahul Sharma' },
  { id: 50, name: 'Data Analytics Workshop', date: '14/04/2026', totalRegistrations: 401, totalParticipants: 380, totalAttendees: 245, totalUnAttended: 135, description: 'Analyze data effectively', status: 'active', assignedEmployee: 'Vikram Patel' },
  { id: 51, name: 'Python for Data Science', date: '21/04/2026', totalRegistrations: 489, totalParticipants: 465, totalAttendees: 301, totalUnAttended: 164, description: 'Master Python for analytics', status: 'active', assignedEmployee: 'Priya Singh' },
  { id: 52, name: 'Machine Learning Basics', date: '28/04/2026', totalRegistrations: 523, totalParticipants: 495, totalAttendees: 320, totalUnAttended: 175, description: 'Introduction to ML algorithms', status: 'active', assignedEmployee: 'Amit Kumar' },
  { id: 53, name: 'AI Prompt Engineering', date: '05/05/2026', totalRegistrations: 612, totalParticipants: 580, totalAttendees: 375, totalUnAttended: 205, description: 'Master AI tools and prompts', status: 'active', assignedEmployee: 'Neha Gupta' },
  { id: 54, name: 'ChatGPT for Business', date: '12/05/2026', totalRegistrations: 567, totalParticipants: 540, totalAttendees: 349, totalUnAttended: 191, description: 'Leverage AI in your business', status: 'active', assignedEmployee: 'Rahul Sharma' },
  { id: 55, name: 'Automation with Zapier', date: '19/05/2026', totalRegistrations: 245, totalParticipants: 230, totalAttendees: 148, totalUnAttended: 82, description: 'Automate repetitive tasks', status: 'active', assignedEmployee: 'Vikram Patel' }
];

export const fetchWebinars = async (): Promise<Webinar[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockWebinars), 800);
  });
};
