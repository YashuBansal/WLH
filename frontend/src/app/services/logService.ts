export interface LogEntry {
  id: string;
  action: string;
  details: string;
  date: string;
}

const mockLogs: LogEntry[] = [
  { id: '1', action: 'Login/Refresh', details: 'User logged in or refreshed successfully', date: '16/04/2026 10:32:48 PM' },
  { id: '2', action: 'Navigate', details: 'User navigated to the page: /webinars?page=1', date: '16/04/2026 10:31:40 PM' },
  { id: '3', action: 'Navigate', details: 'User navigated to the page: /dashboard', date: '16/04/2026 10:31:32 PM' },
  { id: '4', action: 'Navigate', details: 'User navigated to the page: /webinars?page=1', date: '16/04/2026 10:31:31 PM' },
  { id: '5', action: 'Navigate', details: 'User navigated to the page: /settings', date: '16/04/2026 10:31:28 PM' },
  { id: '6', action: 'Navigate', details: 'User navigated to the page: /notice-board', date: '16/04/2026 10:31:26 PM' },
  { id: '7', action: 'Navigate', details: 'User navigated to the page: /calendar', date: '16/04/2026 10:30:12 PM' },
  { id: '8', action: 'Navigate', details: 'User navigated to the page: /calendar', date: '16/04/2026 10:30:12 PM' },
  { id: '9', action: 'Navigate', details: 'User navigated to the page: /calendar', date: '16/04/2026 10:30:12 PM' },
  { id: '10', action: 'Login/Refresh', details: 'User logged in or refreshed successfully', date: '16/04/2026 10:30:11 PM' },
  { id: '11', action: 'Login/Refresh', details: 'User logged in or refreshed successfully', date: '16/04/2026 10:30:11 PM' },
];

export const fetchLogs = async (): Promise<LogEntry[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockLogs), 800);
  });
};
