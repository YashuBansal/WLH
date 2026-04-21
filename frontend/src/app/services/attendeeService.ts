export interface Attendee {
  id: string;
  name: string;
  phones: { number: string; notesCount: number }[];
  email: string;
  totalTimeInSession: string;
  reminderAssigned: string;
  salesAssigned: string;
  reminderStatus: 'Pending' | 'Called' | 'Unreachable';
  salesStatus: 'Interested' | 'Not Interested' | 'Follow-Up Required' | 'Converted' | 'Asked to Call Later' | 'Need More Information' | 'Parent/Spouse Spoke' | 'Language Barrier' | 'Already Purchased' | 'Wants Demo' | 'Number Busy' | 'Switched Off' | 'Not Reachable / No Network' | 'No Answer' | 'Call Disconnected Immediately' | 'Phone Number Invalid' | 'Wrong Number' | 'Fake Lead' | 'Do Not Call Again' | 'Abusive/Misbehaved' | 'Technical Issue During Call' | 'Irrelevant Lead';
  registeredWebinars: number;
  attendedWebinars: number;
  location: string;
  source: string;
  profession: string;
  tags: string[];
  enrollments: number;
}

export interface AttendeeLog {
  id: string;
  attendeeId: string;
  action: string;
  details: string;
  date: string;
}

const mockAttendees: Attendee[] = [
  {
    id: '1', name: 'Aman Gupta',
    phones: [{ number: '7837420814', notesCount: 1 }, { number: '9876543210', notesCount: 3 }],
    email: 'amangupta1121@gmail.com', totalTimeInSession: '1h 45m',
    reminderAssigned: 'Rahul S.', salesAssigned: 'Priya P.',
    reminderStatus: 'Called', salesStatus: 'Interested',
    registeredWebinars: 3, attendedWebinars: 2, location: 'Mumbai, IN',
    source: 'Facebook Ads', profession: 'Marketing Manager',
    tags: ['High Intent', 'Q2 Campaign'], enrollments: 1
  },
  {
    id: '2', name: 'Riya Gupta',
    phones: [{ number: '9876543210', notesCount: 0 }],
    email: 'riya.g@company.com', totalTimeInSession: '45m',
    reminderAssigned: 'Amit K.', salesAssigned: 'Unassigned',
    reminderStatus: 'Pending', salesStatus: 'Not Interested',
    registeredWebinars: 1, attendedWebinars: 1, location: 'Delhi, IN',
    source: 'Organic Search', profession: 'Founder',
    tags: ['Cold'], enrollments: 0
  },
  {
    id: '3', name: 'Siddharth Jain',
    phones: [{ number: '8765432109', notesCount: 5 }, { number: '9988776655', notesCount: 1 }],
    email: 'sid.jain@startup.io', totalTimeInSession: '3h 15m',
    reminderAssigned: 'Rahul S.', salesAssigned: 'Priya P.',
    reminderStatus: 'Called', salesStatus: 'Converted',
    registeredWebinars: 5, attendedWebinars: 4, location: 'Bangalore, IN',
    source: 'LinkedIn Referral', profession: 'SaaS Dev',
    tags: ['VIP', 'Tech'], enrollments: 2
  },
  {
    id: '4', name: 'Ananya Singh',
    phones: [{ number: '7654321098', notesCount: 0 }],
    email: 'ananya.s@mail.com', totalTimeInSession: '0m',
    reminderAssigned: 'Neha G.', salesAssigned: 'Unassigned',
    reminderStatus: 'Unreachable', salesStatus: 'Not Interested',
    registeredWebinars: 2, attendedWebinars: 0, location: 'Pune, IN',
    source: 'Email Invite', profession: 'Freelancer',
    tags: ['No Show'], enrollments: 0
  },

  {
    id: '5', name: 'Siddharth Jain',
    phones: [{ number: '8765432109', notesCount: 5 }, { number: '9988776655', notesCount: 1 }],
    email: 'sid.jain@startup.io', totalTimeInSession: '3h 15m',
    reminderAssigned: 'Rahul S.', salesAssigned: 'Priya P.',
    reminderStatus: 'Called', salesStatus: 'Converted',
    registeredWebinars: 5, attendedWebinars: 4, location: 'Bangalore, IN',
    source: 'LinkedIn Referral', profession: 'SaaS Dev',
    tags: ['VIP', 'Tech'], enrollments: 2
  },
  {
    id: '6', name: 'Ananya Singh',
    phones: [{ number: '7654321098', notesCount: 0 }],
    email: 'ananya.s@mail.com', totalTimeInSession: '0m',
    reminderAssigned: 'Neha G.', salesAssigned: 'Unassigned',
    reminderStatus: 'Unreachable', salesStatus: 'Not Interested',
    registeredWebinars: 2, attendedWebinars: 0, location: 'Pune, IN',
    source: 'Email Invite', profession: 'Freelancer',
    tags: ['No Show'], enrollments: 0
  },

  {
    id: '7', name: 'Siddharth Jain',
    phones: [{ number: '8765432109', notesCount: 5 }, { number: '9988776655', notesCount: 1 }],
    email: 'sid.jain@startup.io', totalTimeInSession: '3h 15m',
    reminderAssigned: 'Rahul S.', salesAssigned: 'Priya P.',
    reminderStatus: 'Called', salesStatus: 'Converted',
    registeredWebinars: 5, attendedWebinars: 4, location: 'Bangalore, IN',
    source: 'LinkedIn Referral', profession: 'SaaS Dev',
    tags: ['VIP', 'Tech'], enrollments: 2
  },
  {
    id: '8', name: 'Ananya Singh',
    phones: [{ number: '7654321098', notesCount: 0 }],
    email: 'ananya.s@mail.com', totalTimeInSession: '0m',
    reminderAssigned: 'Neha G.', salesAssigned: 'Unassigned',
    reminderStatus: 'Unreachable', salesStatus: 'Not Interested',
    registeredWebinars: 2, attendedWebinars: 0, location: 'Pune, IN',
    source: 'Email Invite', profession: 'Freelancer',
    tags: ['No Show'], enrollments: 0
  },

  {
    id: '9', name: 'Siddharth Jain',
    phones: [{ number: '8765432109', notesCount: 5 }, { number: '9988776655', notesCount: 1 }],
    email: 'sid.jain@startup.io', totalTimeInSession: '3h 15m',
    reminderAssigned: 'Rahul S.', salesAssigned: 'Priya P.',
    reminderStatus: 'Called', salesStatus: 'Converted',
    registeredWebinars: 5, attendedWebinars: 4, location: 'Bangalore, IN',
    source: 'LinkedIn Referral', profession: 'SaaS Dev',
    tags: ['VIP', 'Tech'], enrollments: 2
  },
  {
    id: '10', name: 'Ananya Singh',
    phones: [{ number: '7654321098', notesCount: 0 }],
    email: 'ananya.s@mail.com', totalTimeInSession: '0m',
    reminderAssigned: 'Neha G.', salesAssigned: 'Unassigned',
    reminderStatus: 'Unreachable', salesStatus: 'Not Interested',
    registeredWebinars: 2, attendedWebinars: 0, location: 'Pune, IN',
    source: 'Email Invite', profession: 'Freelancer',
    tags: ['No Show'], enrollments: 0
  },

  {
    id: '11', name: 'Siddharth Jain',
    phones: [{ number: '8765432109', notesCount: 5 }, { number: '9988776655', notesCount: 1 }],
    email: 'sid.jain@startup.io', totalTimeInSession: '3h 15m',
    reminderAssigned: 'Rahul S.', salesAssigned: 'Priya P.',
    reminderStatus: 'Called', salesStatus: 'Converted',
    registeredWebinars: 5, attendedWebinars: 4, location: 'Bangalore, IN',
    source: 'LinkedIn Referral', profession: 'SaaS Dev',
    tags: ['VIP', 'Tech'], enrollments: 2
  },
  {
    id: '12', name: 'Ananya Singh',
    phones: [{ number: '7654321098', notesCount: 0 }],
    email: 'ananya.s@mail.com', totalTimeInSession: '0m',
    reminderAssigned: 'Neha G.', salesAssigned: 'Unassigned',
    reminderStatus: 'Unreachable', salesStatus: 'Not Interested',
    registeredWebinars: 2, attendedWebinars: 0, location: 'Pune, IN',
    source: 'Email Invite', profession: 'Freelancer',
    tags: ['No Show'], enrollments: 0
  },

  {
    id: '13', name: 'Ananya Singh',
    phones: [{ number: '7654321098', notesCount: 0 }],
    email: 'ananya.s@mail.com', totalTimeInSession: '0m',
    reminderAssigned: 'Neha G.', salesAssigned: 'Unassigned',
    reminderStatus: 'Unreachable', salesStatus: 'Not Interested',
    registeredWebinars: 2, attendedWebinars: 0, location: 'Pune, IN',
    source: 'Email Invite', profession: 'Freelancer',
    tags: ['No Show'], enrollments: 0
  },
];

export const availableTags = ['High Intent', 'Cold', 'VIP', 'Tech', 'Q2 Campaign', 'No Show', 'Follow Up Needed'];
export const assignedToOptions = ['Any User', 'Rahul S.', 'Priya P.', 'Amit K.', 'Neha G.'];
export const reminderStatusOptions = ['All Statuses', 'Pending', 'Called', 'Unreachable'];
export const salesStatusOptions = [
  'All Statuses',
  'Interested',
  'Not Interested',
  'Follow-Up Required',
  'Converted',
  'Asked to Call Later',
  'Need More Information',
  'Parent/Spouse Spoke',
  'Language Barrier',
  'Already Purchased',
  'Wants Demo',
  'Number Busy',
  'Switched Off',
  'Not Reachable / No Network',
  'No Answer',
  'Call Disconnected Immediately',
  'Phone Number Invalid',
  'Wrong Number',
  'Fake Lead',
  'Do Not Call Again',
  'Abusive/Misbehaved',
  'Technical Issue During Call',
  'Irrelevant Lead'
];

export const fetchAttendees = async (): Promise<Attendee[]> => {
  // Simulate network delay
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockAttendees);
    }, 800);
  });
};

const mockAttendeeLogs: AttendeeLog[] = [
  { id: '1', attendeeId: '1', action: 'Tag Applied', details: 'Tag paid97 has been applied by WLH DEMO AC to this attendee.', date: '18/04/2026 12:28:20 AM' },
  { id: '2', attendeeId: '1', action: 'Tag Applied', details: 'Tag paid97 has been applied by WLH DEMO AC to this attendee.', date: '17/04/2026 04:10:23 PM' },
  { id: '3', attendeeId: '1', action: 'Tag Applied', details: 'Tag whatsappjoined has been applied by WLH DEMO AC to this attendee.', date: '17/04/2026 04:09:40 PM' },
  { id: '4', attendeeId: '1', action: 'Note', details: 'Note created by WLH DEMO AC with status: Alarm Acknowledgement.', date: '18/10/2025 03:11:20 PM' },
  { id: '5', attendeeId: '1', action: 'Alarm', details: 'Alarm created by WLH DEMO AC for Date/Time : 2025-10-18 03:06:00 PM.', date: '18/10/2025 03:05:03 PM' },
  { id: '6', attendeeId: '1', action: 'Note', details: 'Note created by WLH DEMO AC with status: Alarm Acknowledgement.', date: '28/09/2025 12:55:13 AM' },
  { id: '7', attendeeId: '2', action: 'Login/Refresh', details: 'User logged in or refreshed successfully', date: '16/04/2026 10:32:48 PM' },
];

export const fetchAttendeeLogs = async (attendeeId: string): Promise<AttendeeLog[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockAttendeeLogs.filter(log => log.attendeeId === attendeeId));
    }, 500);
  });
};
