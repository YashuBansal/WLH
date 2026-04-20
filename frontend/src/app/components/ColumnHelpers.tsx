// Helper functions for rendering table cells and headers dynamically
// This file is imported by WebinarDetailPage.tsx for column customization

export const renderTableCellContent = (columnKey: string, attendee: any, serialNumber: number, theme: string, onDeleteClick: (id: number) => void) => {
  const baseStyle = {
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    fontWeight: 500,
    color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
  };

  switch (columnKey) {
    case 'serialNo':
      return serialNumber;
    
    case 'email':
      return attendee.email;
    
    case 'phone':
      return attendee.phone;
    
    case 'assignedTo':
      return attendee.assignedTo;
    
    case 'firstName':
      return attendee.firstName;
    
    case 'lastName':
      return attendee.lastName;
    
    case 'status':
      return attendee.status;
    
    case 'gender':
      return attendee.gender;
    
    case 'location':
      return attendee.location;
    
    case 'source':
      return attendee.source;
    
    case 'dateTime':
      return `${attendee.date} ${attendee.time}`;
    
    case 'tags':
      return attendee.tags;
    
    case 'enrollments':
      return attendee.enrollments;
    
    case 'registeredWebinars':
      return attendee.registeredWebinars;
    
    case 'attendedWebinars':
      return attendee.attendedWebinars;
    
    case 'pastWebinarDuration':
      return attendee.pastWebinarDuration;
    
    case 'actions':
      return 'actions';
    
    default:
      return '—';
  }
};
