import { fetchWebinars } from './webinarService';

export interface StatusBreakdownItem {
  label: string;
  count: number;
  color: string;
}

export interface OverallSummary {
  assignments: number;
  worked: number;
  validCalls: number;
  pending: number;
}

export interface DashboardEmployee {
  email: string;
  status: string;
  timestamp: string;
  overallSummary: OverallSummary;
  statusBreakdown: StatusBreakdownItem[];
}

export interface DashboardApiData {
  totalWorked: number;
  myActivityBreakdown: StatusBreakdownItem[];
  employees: DashboardEmployee[];
  webinars: string[];
}

const mockBackendData: Omit<DashboardApiData, 'webinars'> = {
  totalWorked: 29,
  myActivityBreakdown: [
    { label: "Follow-Up Required", count: 3, color: "#FF6B35" },
    { label: "Interested", count: 15, color: "#22B573" },
    { label: "Alarm Acknowledgement", count: 16, color: "#3b82f6" },
    { label: "Already Purchased", count: 1, color: "#8b5cf6" },
    { label: "Wrong Number", count: 1, color: "#ef4444" },
    { label: "Not Interested", count: 2, color: "#64748b" },
    { label: "Phone Number Invalid", count: 1, color: "#f59e0b" },
  ],
  employees: [
    {
      email: "sales_employee@gmail.com",
      status: "Offline",
      timestamp: "02/01/2026 02:14:48 PM",
      overallSummary: { assignments: 61, worked: 12, validCalls: 6, pending: 49 },
      statusBreakdown: [
        { label: "Alarm Acknowledgement", count: 1, color: "#3b82f6" },
        { label: "Asked to Call Later", count: 3, color: "#f59e0b" },
        { label: "Converted", count: 3, color: "#22B573" },
        { label: "Follow-Up Required", count: 2, color: "#FF6B35" },
        { label: "Interested", count: 2, color: "#22B573" },
        { label: "Not Interested", count: 1, color: "#64748b" },
      ],
    },
    {
      email: "rem_employee1@gmail.com",
      status: "Offline",
      timestamp: "11/10/2025 02:49:15 PM",
      overallSummary: { assignments: 45, worked: 17, validCalls: 9, pending: 28 },
      statusBreakdown: [
        { label: "Alarm Acknowledgement", count: 15, color: "#3b82f6" },
        { label: "Already Purchased", count: 1, color: "#8b5cf6" },
        { label: "Interested", count: 13, color: "#22B573" },
        { label: "Phone Number Invalid", count: 1, color: "#f59e0b" },
        { label: "Wrong Number", count: 1, color: "#ef4444" },
        { label: "Follow-Up Required", count: 1, color: "#FF6B35" },
        { label: "Not Interested", count: 1, color: "#64748b" },
      ],
    },
  ],
};

export const fetchDashboardDataApi = async (): Promise<DashboardApiData> => {
  const webinars = await fetchWebinars();
  // Create a list of "Name (Date)" for the dashboard dropdown, starting with "All"
  const webinarOptions = ["All", ...webinars.map(w => `${w.name} (${w.date})`)];

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ...mockBackendData,
        webinars: webinarOptions
      });
    }, 1000);
  });
};
