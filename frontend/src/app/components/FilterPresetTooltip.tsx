import { useTheme } from '../contexts/ThemeContext';

interface FilterPreset {
  id: string;
  name: string;
  timestamp: number;
  filterTab: 'simple' | 'advanced';
  simpleFilters: {
    email: string[];
    firstName: string[];
    lastName: string[];
    phone: string[];
    assignedTo: string[];
    status: string[];
    gender: string[];
    location: string[];
    source: string[];
    tags: string[];
    enrollments: string[];
    minRegisteredWebinars: string;
    maxRegisteredWebinars: string;
    minAttendedWebinars: string;
    maxAttendedWebinars: string;
    minPastMeetingDuration: string;
    maxPastMeetingDuration: string;
  };
  advancedFilters: {
    logic: 'AND' | 'OR';
    conditions: Array<{
      id: number;
      field: string;
      operator: string;
      value: string;
      include: boolean;
    }>;
  };
}

interface FilterPresetTooltipProps {
  preset: FilterPreset;
  position: { top?: number; bottom?: number; left?: number; right?: number };
}

export function FilterPresetTooltip({ preset, position }: FilterPresetTooltipProps) {
  const { theme } = useTheme();
  
  return (
    <div 
      className="fixed z-[10000] p-3 rounded-lg shadow-2xl" 
      style={{
        ...position, 
        backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', 
        border: `2px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, 
        minWidth: '280px', 
        width: 'min(400px, 90vw)', 
        maxWidth: '90vw', 
        pointerEvents: 'auto'
      }}
    >
      <p style={{ 
        fontFamily: 'Inter, sans-serif', 
        fontSize: '10px', 
        fontWeight: 700, 
        color: '#64748b', 
        textTransform: 'uppercase', 
        marginBottom: '8px' 
      }}>
        FILTER PREVIEW
      </p>
      <div style={{ maxHeight: '250px', overflow: 'hidden' }}>
        {preset.filterTab === 'simple' ? (
          <div>
            {preset.simpleFilters?.email?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                📧 Email: {preset.simpleFilters.email.slice(0, 2).join(', ')}{preset.simpleFilters.email.length > 2 ? ` +${preset.simpleFilters.email.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.firstName?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                👤 First Name: {preset.simpleFilters.firstName.slice(0, 2).join(', ')}{preset.simpleFilters.firstName.length > 2 ? ` +${preset.simpleFilters.firstName.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.lastName?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                👥 Last Name: {preset.simpleFilters.lastName.slice(0, 2).join(', ')}{preset.simpleFilters.lastName.length > 2 ? ` +${preset.simpleFilters.lastName.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.phone?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                📱 Phone: {preset.simpleFilters.phone.slice(0, 2).join(', ')}{preset.simpleFilters.phone.length > 2 ? ` +${preset.simpleFilters.phone.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.assignedTo?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                👔 Assigned To: {preset.simpleFilters.assignedTo.slice(0, 2).join(', ')}{preset.simpleFilters.assignedTo.length > 2 ? ` +${preset.simpleFilters.assignedTo.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.status?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                📊 Status: {preset.simpleFilters.status.slice(0, 2).join(', ')}{preset.simpleFilters.status.length > 2 ? ` +${preset.simpleFilters.status.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.gender?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                ⚧ Gender: {preset.simpleFilters.gender.slice(0, 2).join(', ')}{preset.simpleFilters.gender.length > 2 ? ` +${preset.simpleFilters.gender.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.location?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                📍 Location: {preset.simpleFilters.location.slice(0, 2).join(', ')}{preset.simpleFilters.location.length > 2 ? ` +${preset.simpleFilters.location.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.source?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                🔗 Source: {preset.simpleFilters.source.slice(0, 2).join(', ')}{preset.simpleFilters.source.length > 2 ? ` +${preset.simpleFilters.source.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.tags?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                🏷️ Tags: {preset.simpleFilters.tags.slice(0, 2).join(', ')}{preset.simpleFilters.tags.length > 2 ? ` +${preset.simpleFilters.tags.length - 2} more` : ''}
              </div>
            )}
            {preset.simpleFilters?.enrollments?.length > 0 && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                📚 Enrollments: {preset.simpleFilters.enrollments.slice(0, 2).join(', ')}{preset.simpleFilters.enrollments.length > 2 ? ` +${preset.simpleFilters.enrollments.length - 2} more` : ''}
              </div>
            )}
            {(preset.simpleFilters?.minRegisteredWebinars || preset.simpleFilters?.maxRegisteredWebinars) && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                🎯 Registered Webinars: {preset.simpleFilters.minRegisteredWebinars || '0'} - {preset.simpleFilters.maxRegisteredWebinars || '∞'}
              </div>
            )}
            {(preset.simpleFilters?.minAttendedWebinars || preset.simpleFilters?.maxAttendedWebinars) && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                ✅ Attended Webinars: {preset.simpleFilters.minAttendedWebinars || '0'} - {preset.simpleFilters.maxAttendedWebinars || '∞'}
              </div>
            )}
            {(preset.simpleFilters?.minPastMeetingDuration || preset.simpleFilters?.maxPastMeetingDuration) && (
              <div style={{ padding: '4px 0', fontSize: '11px' }}>
                ⏱️ Meeting Duration: {preset.simpleFilters.minPastMeetingDuration || '00:00'} - {preset.simpleFilters.maxPastMeetingDuration || '∞'}
              </div>
            )}
            {!preset.simpleFilters?.email?.length && 
             !preset.simpleFilters?.firstName?.length && 
             !preset.simpleFilters?.lastName?.length &&
             !preset.simpleFilters?.phone?.length &&
             !preset.simpleFilters?.assignedTo?.length &&
             !preset.simpleFilters?.status?.length &&
             !preset.simpleFilters?.gender?.length &&
             !preset.simpleFilters?.location?.length &&
             !preset.simpleFilters?.source?.length &&
             !preset.simpleFilters?.tags?.length &&
             !preset.simpleFilters?.enrollments?.length &&
             !preset.simpleFilters?.minRegisteredWebinars &&
             !preset.simpleFilters?.maxRegisteredWebinars &&
             !preset.simpleFilters?.minAttendedWebinars &&
             !preset.simpleFilters?.maxAttendedWebinars &&
             !preset.simpleFilters?.minPastMeetingDuration &&
             !preset.simpleFilters?.maxPastMeetingDuration && (
              <div style={{ fontStyle: 'italic', color: '#94a3b8', fontSize: '11px' }}>
                No filters applied
              </div>
            )}
          </div>
        ) : (
          <div>
            {preset.advancedFilters?.conditions && preset.advancedFilters.conditions.length > 0 ? (
              <>
                <div style={{ padding: '4px 0', fontSize: '11px', fontWeight: 600, color: '#8b5cf6' }}>
                  Logic: {preset.advancedFilters.logic}
                </div>
                {preset.advancedFilters.conditions.slice(0, 4).map((condition: any, i: number) => (
                  <div key={i} style={{ padding: '4px 0', fontSize: '11px' }}>
                    {i + 1}. {condition.include ? '✅' : '❌'} {condition.field} {condition.operator} "{condition.value || 'empty'}"
                  </div>
                ))}
                {preset.advancedFilters.conditions.length > 4 && (
                  <div style={{ fontStyle: 'italic', color: '#64748b', fontSize: '10px' }}>
                    +{preset.advancedFilters.conditions.length - 4} more conditions
                  </div>
                )}
              </>
            ) : (
              <div style={{ fontStyle: 'italic', color: '#94a3b8', fontSize: '11px' }}>
                No conditions set
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
