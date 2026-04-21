import { ArrowUpDown, ChevronUp, ChevronDown, Eye, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface ColumnConfig {
  key: string;
  label: string;
  dataKey: string;
  widthKey: string;
  sortable: boolean;
  locked: boolean;
}

interface DynamicLeadsTableProps {
  columns: ColumnConfig[];
  attendees: any[];
  columnWidths: { [key: string]: number };
  columnVisibility: { [key: string]: boolean };
  sortColumn: string | null;
  sortDirection: 'asc' | 'desc';
  resizingColumn: string | number | null;
  theme: string;
  indexOfFirstItem: number;
  sortedAttendees: any[];
  onSort: (column: string) => void;
  onResizeStart: (e: React.MouseEvent, columnKey: any) => void;
  onResizeDoubleClick: (columnKey: any) => void;
  onDeleteClick: (id: number, code: string) => void;
}

export function DynamicLeadsTable({
  columns,
  attendees,
  columnWidths,
  columnVisibility,
  sortColumn,
  sortDirection,
  resizingColumn,
  theme,
  indexOfFirstItem,
  sortedAttendees,
  onSort,
  onResizeStart,
  onResizeDoubleClick,
  onDeleteClick
}: DynamicLeadsTableProps) {

  const renderTableCell = (column: ColumnConfig, attendee: any, serialNumber: number) => {
    const baseStyle = {
      fontFamily: 'Inter, sans-serif',
      fontSize: '13px',
      fontWeight: 500,
      color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
    };

    switch (column.key) {
      case 'serialNo':
        return <span style={baseStyle}>{serialNumber}</span>;

      case 'email':
        return <span style={baseStyle}>{attendee.email}</span>;

      case 'phone':
        return <span style={baseStyle}>{attendee.phone}</span>;

      case 'assignedTo':
        return <span style={baseStyle}>{attendee.assignedTo}</span>;

      case 'firstName':
        return <span style={baseStyle}>{attendee.firstName}</span>;

      case 'lastName':
        return <span style={baseStyle}>{attendee.lastName}</span>;

      case 'status':
        let statusColor = '#64748b'; // Default gray
        switch (attendee.status) {
          case 'Converted':
          case 'Active':
            statusColor = '#22B573'; // Green
            break;
          case 'Interested':
          case 'Wants Demo':
          case 'Need More Information':
            statusColor = '#3b82f6'; // Blue
            break;
          case 'Follow-Up Required':
          case 'Asked to Call Later':
          case 'Parent/Spouse Spoke':
          case 'Pending':
            statusColor = '#f97316'; // Orange
            break;
          case 'Not Interested':
          case 'Already Purchased':
          case 'Do Not Call Again':
          case 'Irrelevant Lead':
          case 'Fake Lead':
          case 'Wrong Number':
          case 'Phone Number Invalid':
          case 'Lost':
            statusColor = '#ef4444'; // Red
            break;
          case 'Language Barrier':
            statusColor = '#8b5cf6'; // Purple
            break;
          case 'Abusive/Misbehaved':
            statusColor = '#000000'; // Black
            break;
          default:
            statusColor = '#64748b'; // Gray
        }
        return (
          <span
            className="px-3 py-1 rounded-full inline-block"
            style={{
              backgroundColor: `${statusColor}20`,
              color: statusColor,
              fontFamily: 'Inter, sans-serif',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            {attendee.status}
          </span>
        );

      case 'gender':
        return <span style={baseStyle}>{attendee.gender}</span>;

      case 'location':
        return <span style={baseStyle}>{attendee.location}</span>;

      case 'source':
        return <span style={baseStyle}>{attendee.source}</span>;

      case 'dateTime':
        return (
          <span style={baseStyle}>
            {attendee.date} {attendee.time}
          </span>
        );

      case 'tags':
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            {attendee.tags && attendee.tags.length > 0 ? (
              <>
                {attendee.tags.slice(0, 3).map((tag: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '11px',
                      fontWeight: 600
                    }}
                  >
                    {tag}
                  </span>
                ))}
                {attendee.tags.length > 3 && (
                  <span
                    className="px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '11px',
                      fontWeight: 600
                    }}
                  >
                    +{attendee.tags.length - 3}
                  </span>
                )}
              </>
            ) : (
              <span style={{ ...baseStyle, color: '#9ca3af' }}>—</span>
            )}
          </div>
        );

      case 'enrollments':
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            {attendee.enrollments && attendee.enrollments.length > 0 ? (
              <>
                {attendee.enrollments.slice(0, 3).map((product: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-2 py-1 rounded"
                    style={{
                      backgroundColor: '#22B57320',
                      color: '#22B573',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '11px',
                      fontWeight: 600,
                      border: '1px solid #22B57340'
                    }}
                  >
                    {product}
                  </span>
                ))}
                {attendee.enrollments.length > 3 && (
                  <span
                    className="px-2 py-1 rounded"
                    style={{
                      backgroundColor: '#3b82f620',
                      color: '#3b82f6',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '11px',
                      fontWeight: 600,
                      border: '1px solid #3b82f640'
                    }}
                  >
                    +{attendee.enrollments.length - 3}
                  </span>
                )}
              </>
            ) : (
              <span style={{ ...baseStyle, color: '#9ca3af' }}>—</span>
            )}
          </div>
        );

      case 'registeredWebinars':
        return <span style={baseStyle}>{attendee.registeredWebinars}</span>;

      case 'attendedWebinars':
        return <span style={baseStyle}>{attendee.attendedWebinars}</span>;

      case 'pastWebinarDuration':
        return <span style={baseStyle}>{attendee.pastWebinarDuration}</span>;

      case 'actions':
        return (
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toast.success('View details feature coming soon!');
              }}
              className="p-1.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              style={{ color: '#3b82f6' }}
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toast.success('Edit feature coming soon!');
              }}
              className="p-1.5 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
              style={{ color: '#22B573' }}
              title="Edit"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                const code = Math.random().toString(36).substring(2, 8).toUpperCase();
                onDeleteClick(attendee.id, code);
              }}
              className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              style={{ color: '#ef4444' }}
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );

      default:
        return <span style={baseStyle}>—</span>;
    }
  };

  return (
    <>
      <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
        <tr
          style={{
            backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
            borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`
          }}
        >
          {columns.map((column) => {
            const isSortable = column.sortable;
            const isSorted = sortColumn === column.dataKey;
            const isHidden = !columnVisibility[column.key];
            const isActions = column.key === 'actions';
            const textColor = theme === 'dark' ? '#f1f5f9' : '#1e293b';

            return (
              <th
                key={column.key}
                className="px-3 py-3 text-left"
                style={{
                  width: `${columnWidths[column.widthKey]}px`,
                  ...(isActions && {
                    position: 'sticky',
                    right: 0,
                    backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
                    zIndex: 11,
                    borderLeft: `2px solid ${theme === 'dark' ? '#374151' : '#d1d5db'}`
                  })
                }}
              >
                {!isHidden && (
                  <>
                    {isSortable ? (
                      <div
                        className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                        onClick={() => onSort(column.dataKey)}
                      >
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: textColor, whiteSpace: 'nowrap' }}>
                          {column.label}
                        </span>
                        {isSorted ? (
                          sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ArrowUpDown className="w-4 h-4 opacity-40" />
                        )}
                      </div>
                    ) : (
                      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: textColor }}>
                        {column.label}
                      </span>
                    )}
                    {!isActions && (
                      <div
                        className={`resize-handle ${resizingColumn === column.widthKey ? 'resizing' : ''}`}
                        onMouseDown={(e) => onResizeStart(e, column.widthKey)}
                        onDoubleClick={() => onResizeDoubleClick(column.widthKey)}
                        title="Drag to resize | Double-click to auto-fit"
                      />
                    )}
                  </>
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {attendees.map((attendee, index) => {
          const serialNumber = sortDirection === 'desc'
            ? sortedAttendees.length - (indexOfFirstItem + index)
            : indexOfFirstItem + index + 1;

          return (
            <tr
              key={attendee.id}
              style={{
                borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                backgroundColor: theme === 'dark' ? '#1f2937' : 'white'
              }}
              className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              {columns.map((column) => {
                const isHidden = !columnVisibility[column.key];

                return (
                  <td
                    key={`${attendee.id}-${column.key}`}
                    className="px-3 py-3"
                    style={{
                      ...(column.key === 'actions' ? {
                        position: 'sticky',
                        right: 0,
                        backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                        zIndex: 10,
                        borderLeft: `2px solid ${theme === 'dark' ? '#374151' : '#d1d5db'}`
                      } : {})
                    }}
                  >
                    {!isHidden ? renderTableCell(column, attendee, serialNumber) : null}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </>
  );
}