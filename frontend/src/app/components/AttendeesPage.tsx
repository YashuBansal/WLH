import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search, Filter, Download, MoreVertical,
  Mail, MapPin, Briefcase, Tag, Clock, PhoneCall, CheckCircle2,
  Bookmark, Maximize, Minimize, X, Save, Copy, RotateCcw, Plus, Trash2,
  Eye, MessageCircle, ExternalLink, Circle, Edit, Bell,
  ChevronLeft, ChevronRight, Calendar, ListFilter, FileText, ChevronDown,
  ArrowUpDown, ArrowUp, ArrowDown
} from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '../contexts/ThemeContext';
import { useAlarm } from '../contexts/AlarmContext';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { DeleteConfirmationModal } from './ui/DeleteConfirmationModal';

const WhatsappIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
    <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

import { Attendee, fetchAttendees, availableTags, assignedToOptions, reminderStatusOptions, salesStatusOptions, AttendeeLog, fetchAttendeeLogs } from '../services/attendeeService';

// --- DEFAULT FILTERS ---
const defaultFilters = {
  email: '', locations: '', professions: '', sources: '',
  leadType: 'All Types', enrollments: 'Any',
  startDate: '', endDate: '',
  minTime: '', maxTime: '',
  minReg: '', maxReg: '',
  minAtt: '', maxAtt: '',
  reminderAssigned: 'Any User', salesAssigned: 'Any User',
  reminderStatus: 'All Statuses', salesStatus: 'All Statuses',
  tags: 'Select Tags...',
  sortBy: 'Email', order: 'A - Z'
};

const countryCodes = [
  { code: '+91', name: 'India' },
  { code: '+1', name: 'USA/Canada' },
  { code: '+44', name: 'UK' },
  { code: '+971', name: 'UAE' },
  { code: '+966', name: 'Saudi Arabia' },
  { code: '+65', name: 'Singapore' },
  { code: '+61', name: 'Australia' },
  { code: '+64', name: 'New Zealand' },
  { code: '+49', name: 'Germany' },
  { code: '+33', name: 'France' },
  { code: '+34', name: 'Spain' },
  { code: '+39', name: 'Italy' },
  { code: '+31', name: 'Netherlands' },
  { code: '+41', name: 'Switzerland' },
  { code: '+46', name: 'Sweden' },
  { code: '+47', name: 'Norway' },
  { code: '+45', name: 'Denmark' },
  { code: '+32', name: 'Belgium' },
  { code: '+353', name: 'Ireland' },
  { code: '+351', name: 'Portugal' },
  { code: '+30', name: 'Greece' },
  { code: '+90', name: 'Turkey' },
  { code: '+7', name: 'Russia' },
  { code: '+86', name: 'China' },
  { code: '+81', name: 'Japan' },
  { code: '+82', name: 'South Korea' },
  { code: '+60', name: 'Malaysia' },
  { code: '+62', name: 'Indonesia' },
  { code: '+66', name: 'Thailand' },
  { code: '+84', name: 'Vietnam' },
  { code: '+63', name: 'Philippines' },
  { code: '+92', name: 'Pakistan' },
  { code: '+880', name: 'Bangladesh' },
  { code: '+94', name: 'Sri Lanka' },
  { code: '+977', name: 'Nepal' },
  { code: '+20', name: 'Egypt' },
  { code: '+27', name: 'South Africa' },
  { code: '+234', name: 'Nigeria' },
  { code: '+55', name: 'Brazil' },
  { code: '+52', name: 'Mexico' },
];

interface FilterCondition {
  id: number;
  field: string;
  operator: string;
  value: string;
  include: boolean;
  dateFrom?: string;
  dateTo?: string;
}

interface Preset {
  id: string;
  name: string;
  filters: typeof defaultFilters;
  filterTab: 'simple' | 'advanced';
  filterLogic: 'AND' | 'OR';
  filterConditions: FilterCondition[];
}

type SortField = 'email' | 'name' | 'totalTime' | 'remAssigned' | 'salesAssigned' | 'remStatus' | 'salesStatus' | 'regWebinars' | 'attWebinars' | 'location' | 'source' | 'profession' | 'enrollments' | 'serial';
type SortDirection = 'asc' | 'desc' | null;


// Helper to get time X mins ahead
const getFutureTime = (minsAhead: number) => {
  const now = new Date();
  const future = new Date(now.getTime() + minsAhead * 60000);
  let h = future.getHours();
  const m = String(future.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  return {
    date: future.toISOString().split('T')[0],
    hour: String(h).padStart(2, '0'),
    minute: m,
    ampm: ampm
  };
};

export function AttendeesPage({ isSidebarCollapsed }: { isSidebarCollapsed: boolean }) {
  const { theme } = useTheme();

  // Data State
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await fetchAttendees();
        setAttendees(data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch attendees');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Modals State
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [selectedTagToApply, setSelectedTagToApply] = useState('');
  const [isLoadPresetModalOpen, setIsLoadPresetModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // View Details & Actions Modal State
  const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false);
  const [selectedAttendee, setSelectedAttendee] = useState<Attendee | null>(null);
  const [isSetAlarmModalOpen, setIsSetAlarmModalOpen] = useState(false);
  const [isViewAlarmOpen, setIsViewAlarmOpen] = useState(false);
  const { alarms, addAlarm, removeAlarm, removeAlarmByAttendee } = useAlarm();
  const [alarmForm, setAlarmForm] = useState({
    ...getFutureTime(2),
    note: '',
    secondaryNumber: ''
  });

  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
  const [logs, setLogs] = useState<AttendeeLog[]>([]);
  const [isLogsLoading, setIsLogsLoading] = useState(false);
  const [logFilters, setLogFilters] = useState({
    startDate: '',
    endDate: '',
    actionType: 'All Actions'
  });
  const [appliedLogFilters, setAppliedLogFilters] = useState(logFilters);
  const [logPage, setLogPage] = useState(1);

  const [isWhatsappModalOpen, setIsWhatsappModalOpen] = useState(false);
  const [whatsappValue, setWhatsappValue] = useState<string | undefined>('');

  // Delete Confirmation State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [attendeeToDelete, setAttendeeToDelete] = useState<Attendee | null>(null);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // Action Type Filter
      if (appliedLogFilters.actionType !== 'All Actions' && log.action !== appliedLogFilters.actionType) return false;

      // Date Filter
      if (appliedLogFilters.startDate || appliedLogFilters.endDate) {
        // Log date format: "DD/MM/YYYY HH:MM:SS AM/PM"
        const [datePart] = log.date.split(' ');
        const [day, month, year] = datePart.split('/').map(Number);
        const logDate = new Date(year, month - 1, day);

        if (appliedLogFilters.startDate) {
          const start = new Date(appliedLogFilters.startDate);
          start.setHours(0, 0, 0, 0);
          if (logDate < start) return false;
        }
        if (appliedLogFilters.endDate) {
          const end = new Date(appliedLogFilters.endDate);
          end.setHours(23, 59, 59, 999);
          if (logDate > end) return false;
        }
      }

      return true;
    });
  }, [logs, appliedLogFilters]);

  // Edit History Row Modal State
  const [isEditHistoryOpen, setIsEditHistoryOpen] = useState(false);
  const [editHistoryForm, setEditHistoryForm] = useState({
    firstName: '', lastName: '', phone: '', gender: 'Male', location: '', profession: ''
  });

  // Form State for Filters
  const [filterTab, setFilterTab] = useState<'simple' | 'advanced'>('simple');
  const [filters, setFilters] = useState(defaultFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Sorting State (Matching WebinarPage)
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Add Note Form State
  const [addNoteForm, setAddNoteForm] = useState({
    phoneNumber: '',
    status: 'Interested',
    note: '',
    durationMin: '00',
    durationSec: '20'
  });
  const [isAddNoteStatusOpen, setIsAddNoteStatusOpen] = useState(false);
  const [isAddNotePhoneOpen, setIsAddNotePhoneOpen] = useState(false);
  const [statusSearch, setStatusSearch] = useState('');
  const [statusDropPosition, setStatusDropPosition] = useState(true); // true = down, false = up
  const [phoneDropPosition, setPhoneDropPosition] = useState(true);
  const addNoteStatusRef = React.useRef<HTMLDivElement>(null);
  const addNotePhoneRef = React.useRef<HTMLDivElement>(null);

  const calculateDropPosition = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return true;
    const rect = ref.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    return spaceBelow > 350 || spaceBelow > spaceAbove;
  };

  useEffect(() => {
    if (isAddNoteStatusOpen) setStatusDropPosition(calculateDropPosition(addNoteStatusRef));
    if (isAddNotePhoneOpen) setPhoneDropPosition(calculateDropPosition(addNotePhoneRef));
  }, [isAddNoteStatusOpen, isAddNotePhoneOpen]);

  useEffect(() => {
    if (selectedAttendee) {
      setAddNoteForm(prev => ({
        ...prev,
        phoneNumber: selectedAttendee.phones[0]?.number || '',
        status: selectedAttendee.salesStatus
      }));
    }
  }, [selectedAttendee]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (addNoteStatusRef.current && !addNoteStatusRef.current.contains(event.target as Node)) {
        setIsAddNoteStatusOpen(false);
      }
      if (addNotePhoneRef.current && !addNotePhoneRef.current.contains(event.target as Node)) {
        setIsAddNotePhoneOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Advanced Filter Logic
  const [filterLogic, setFilterLogic] = useState<'AND' | 'OR'>('AND');
  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>([
    { id: 1, field: 'email', operator: 'contains', value: '', include: true }
  ]);

  // Fetch logs when View Details or Logs modal opens
  useEffect(() => {
    if ((isViewDetailsOpen || isLogsModalOpen) && selectedAttendee) {
      const loadLogs = async () => {
        setIsLogsLoading(true);
        try {
          const data = await fetchAttendeeLogs(selectedAttendee.id);
          setLogs(data);
        } catch (err) {
          toast.error("Failed to load interaction history");
        } finally {
          setIsLogsLoading(false);
        }
      };
      loadLogs();
    } else if (!isViewDetailsOpen && !isLogsModalOpen) {
      setLogs([]);
    }
  }, [isViewDetailsOpen, isLogsModalOpen, selectedAttendee]);

  // Preset State
  const [savedPresets, setSavedPresets] = useState<Preset[]>([
    { id: '1', name: 'High Intent Leads', filters: { ...defaultFilters, tags: 'High Intent' }, filterTab: 'simple', filterLogic: 'AND', filterConditions: [] },
    { id: '2', name: 'Converted Customers', filters: { ...defaultFilters, salesStatus: 'Converted' }, filterTab: 'simple', filterLogic: 'AND', filterConditions: [] }
  ]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');
  const [isEditingPresetName, setIsEditingPresetName] = useState(false);
  const [editingPresetNameValue, setEditingPresetNameValue] = useState('');
  const [isSavePresetModalOpen, setIsSavePresetModalOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');

  // Handle Hydration and Body Scroll Locking
  useEffect(() => { setPortalTarget(document.body); }, []);

  useEffect(() => {
    if (showFilters || isLoadPresetModalOpen || isSavePresetModalOpen || isTagModalOpen || isViewDetailsOpen || isEditHistoryOpen || isSetAlarmModalOpen || isViewAlarmOpen || isFullscreen || isDeleteModalOpen || isWhatsappModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [showFilters, isLoadPresetModalOpen, isSavePresetModalOpen, isTagModalOpen, isViewDetailsOpen, isEditHistoryOpen, isSetAlarmModalOpen, isViewAlarmOpen, isFullscreen, isDeleteModalOpen, isWhatsappModalOpen]);

  // Handlers
  const isFilterApplied = (() => {
    const isSimpleNotDefault = Object.keys(defaultFilters).some(
      (key) => filters[key as keyof typeof defaultFilters] !== defaultFilters[key as keyof typeof defaultFilters]
    );
    const isAdvancedNotDefault = filterConditions.length > 1 || (filterConditions.length === 1 && filterConditions[0].value !== '');
    return isSimpleNotDefault || isAdvancedNotDefault;
  })();

  const handleAddCondition = () => {
    const newId = filterConditions.length > 0 ? Math.max(...filterConditions.map(c => c.id)) + 1 : 1;
    setFilterConditions([...filterConditions, { id: newId, field: 'email', operator: 'contains', value: '', include: true }]);
  };

  const handleRemoveCondition = (id: number) => {
    setFilterConditions(filterConditions.filter(c => c.id !== id));
  };

  const handleUpdateCondition = (id: number, key: string, value: any) => {
    setFilterConditions(filterConditions.map(c => c.id === id ? { ...c, [key]: value } : c));
  };

  const handleSavePreset = () => {
    if (!newPresetName.trim()) return;

    const existingIdx = savedPresets.findIndex(p => p.name.toLowerCase() === newPresetName.trim().toLowerCase());
    const newPreset: Preset = {
      id: existingIdx >= 0 ? savedPresets[existingIdx].id : Date.now().toString(),
      name: newPresetName.trim(),
      filters: { ...filters },
      filterTab,
      filterLogic,
      filterConditions: [...filterConditions]
    };

    if (existingIdx >= 0) {
      const updated = [...savedPresets];
      updated[existingIdx] = newPreset;
      setSavedPresets(updated);
      toast.success(`Preset "${newPreset.name}" updated successfully`);
    } else {
      setSavedPresets([...savedPresets, newPreset]);
      toast.success(`Preset "${newPreset.name}" saved successfully`);
    }

    setIsSavePresetModalOpen(false);
    setNewPresetName('');
  };

  const handleSaveEditedPresetName = () => {
    if (!editingPresetNameValue.trim() || !selectedPresetId) return;
    setSavedPresets(savedPresets.map(p =>
      p.id === selectedPresetId ? { ...p, name: editingPresetNameValue.trim() } : p
    ));
    setIsEditingPresetName(false);
    toast.success('Preset renamed successfully');
  };

  const handleLoadPreset = () => {
    const preset = savedPresets.find(p => p.id === selectedPresetId);
    if (preset) {
      setFilters(preset.filters);
      setFilterTab(preset.filterTab);
      setFilterLogic(preset.filterLogic);
      setFilterConditions(preset.filterConditions);
      toast.success(`Loaded preset "${preset.name}"`);
    }
    setIsLoadPresetModalOpen(false);
  };

  const handleDeletePreset = () => {
    if (!selectedPresetId) return;
    const preset = savedPresets.find(p => p.id === selectedPresetId);
    if (!preset) return;
    setSavedPresets(savedPresets.filter(p => p.id !== selectedPresetId));
    setSelectedPresetId('');
    toast.success(`Deleted preset "${preset.name}"`);
  };

  const getOperatorsForField = (field: string) => {
    const textFields = ['email', 'location', 'source', 'profession'];
    const selectFields = ['reminderStatus', 'salesStatus', 'reminderAssigned', 'salesAssigned', 'tags'];
    const numberFields = ['registeredWebinars', 'attendedWebinars', 'enrollments'];
    const dateFields = ['date'];

    if (textFields.includes(field)) return [
      { value: 'contains', label: 'Contains' }, { value: 'equals', label: 'Equals' },
      { value: 'startsWith', label: 'Starts with' }, { value: 'endsWith', label: 'Ends with' }
    ];
    if (selectFields.includes(field)) return [
      { value: 'equals', label: 'Is exactly' }, { value: 'notEquals', label: 'Is not exactly' }
    ];
    if (numberFields.includes(field)) return [
      { value: 'equals', label: 'Equals' }, { value: 'greaterThan', label: 'Greater than' },
      { value: 'lessThan', label: 'Less than' }, { value: 'between', label: 'Between' }
    ];
    if (dateFields.includes(field)) return [
      { value: 'equals', label: 'On date' }, { value: 'before', label: 'Before date' },
      { value: 'after', label: 'After date' }, { value: 'between', label: 'Between dates' }
    ];
    return [{ value: 'equals', label: 'Equals' }];
  };

  const filteredAttendees = attendees.filter(a => {
    const searchTerms = searchQuery.toLowerCase().trim().split(' ');
    const matchesSearch = searchQuery.trim() === '' || searchTerms.every(term =>
      a.email.toLowerCase().includes(term) ||
      a.location.toLowerCase().includes(term) ||
      a.source.toLowerCase().includes(term) ||
      a.name.toLowerCase().includes(term)
    );
    if (!matchesSearch) return false;

    if (filterTab === 'simple') {
      if (filters.email && !a.email.toLowerCase().includes(filters.email.toLowerCase())) return false;
      if (filters.locations && !a.location.toLowerCase().includes(filters.locations.toLowerCase())) return false;
      if (filters.professions && !a.profession.toLowerCase().includes(filters.professions.toLowerCase())) return false;
      if (filters.sources && !a.source.toLowerCase().includes(filters.sources.toLowerCase())) return false;

      if (filters.reminderAssigned !== 'Any User' && a.reminderAssigned !== filters.reminderAssigned) return false;
      if (filters.salesAssigned !== 'Any User' && a.salesAssigned !== filters.salesAssigned) return false;
      if (filters.reminderStatus !== 'All Statuses' && a.reminderStatus !== filters.reminderStatus) return false;
      if (filters.salesStatus !== 'All Statuses' && a.salesStatus !== filters.salesStatus) return false;

      if (filters.tags !== 'Select Tags...' && !a.tags.includes(filters.tags)) return false;

      if (filters.enrollments !== 'Any') {
        if (filters.enrollments === '0' && a.enrollments !== 0) return false;
        if (filters.enrollments === '1+' && a.enrollments < 1) return false;
        if (filters.enrollments === '3+' && a.enrollments < 3) return false;
      }

      if (filters.minReg && a.registeredWebinars < parseInt(filters.minReg)) return false;
      if (filters.maxReg && a.registeredWebinars > parseInt(filters.maxReg)) return false;
      if (filters.minAtt && a.attendedWebinars < parseInt(filters.minAtt)) return false;
      if (filters.maxAtt && a.attendedWebinars > parseInt(filters.maxAtt)) return false;
    } else {
      if (filterConditions.length > 0 && filterConditions[0].value) {
        const results = filterConditions.map(cond => {
          let val: any = '';
          if (cond.field === 'email') val = a.email;
          else if (cond.field === 'firstName') val = a.name.split(' ')[0] || '';
          else if (cond.field === 'lastName') val = a.name.split(' ').slice(1).join(' ') || '';
          else if (cond.field === 'phone') val = a.phones.map(p => p.number).join(', ');
          else if (cond.field === 'assignedTo') val = a.salesAssigned;
          else if (cond.field === 'status') val = a.salesStatus;
          else if (cond.field === 'location') val = a.location;
          else if (cond.field === 'source') val = a.source;
          else if (cond.field === 'tags') val = a.tags.join(', ');
          else if (cond.field === 'enrollments') val = a.enrollments;
          else if (cond.field === 'registeredWebinars') val = a.registeredWebinars;
          else if (cond.field === 'attendedWebinars') val = a.attendedWebinars;

          let isMatch = false;
          const vStr = String(val).toLowerCase();
          const targetStr = String(cond.value).toLowerCase();

          if (cond.operator === 'contains') isMatch = vStr.includes(targetStr);
          else if (cond.operator === 'equals') isMatch = vStr === targetStr;
          else if (cond.operator === 'startsWith') isMatch = vStr.startsWith(targetStr);
          else if (cond.operator === 'endsWith') isMatch = vStr.endsWith(targetStr);
          else if (cond.operator === 'notEquals') isMatch = vStr !== targetStr;
          else if (cond.operator === 'greaterThan') isMatch = Number(val) > Number(cond.value);
          else if (cond.operator === 'lessThan') isMatch = Number(val) < Number(cond.value);
          else if (cond.operator === 'between') {
            const min = Number(cond.dateFrom || 0);
            const max = Number(cond.dateTo || Infinity);
            isMatch = Number(val) >= min && Number(val) <= max;
          }

          return cond.include ? isMatch : !isMatch;
        });

        if (filterLogic === 'AND') {
          if (!results.every(r => r)) return false;
        } else {
          if (!results.some(r => r)) return false;
        }
      }
    }
    return true;
  });

  const sortedAttendees = useMemo(() => {
    if (!sortField || !sortDirection) return filteredAttendees;

    return [...filteredAttendees].sort((a, b) => {
      let valA: any;
      let valB: any;

      switch (sortField) {
        case 'serial': return 0; // Handled by reverse if desc
        case 'email': valA = a.email; valB = b.email; break;
        case 'name': valA = a.name; valB = b.name; break;
        case 'totalTime': valA = a.totalTimeInSession; valB = b.totalTimeInSession; break;
        case 'remAssigned': valA = a.reminderAssigned; valB = b.reminderAssigned; break;
        case 'salesAssigned': valA = a.salesAssigned; valB = b.salesAssigned; break;
        case 'remStatus': valA = a.reminderStatus; valB = b.reminderStatus; break;
        case 'salesStatus': valA = a.salesStatus; valB = b.salesStatus; break;
        case 'regWebinars': valA = a.registeredWebinars; valB = b.registeredWebinars; break;
        case 'attWebinars': valA = a.attendedWebinars; valB = b.attendedWebinars; break;
        case 'location': valA = a.location; valB = b.location; break;
        case 'source': valA = a.source; valB = b.source; break;
        case 'profession': valA = a.profession; valB = b.profession; break;
        case 'enrollments': valA = a.enrollments; valB = b.enrollments; break;
        default: valA = a.email; valB = b.email;
      }

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredAttendees, sortField, sortDirection]);

  const finalAttendees = useMemo(() => {
    if (sortField === 'serial' && sortDirection === 'desc') {
      return [...sortedAttendees].reverse();
    }
    return sortedAttendees;
  }, [sortedAttendees, sortField, sortDirection]);

  const totalPages = Math.ceil(finalAttendees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedAttendees = finalAttendees.slice(startIndex, startIndex + itemsPerPage);

  const toggleSelectAll = () => {
    if (selectedIds.size === paginatedAttendees.length && paginatedAttendees.length > 0) setSelectedIds(new Set());
    else setSelectedIds(new Set(paginatedAttendees.map(a => a.id)));
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else if (sortDirection === 'desc') setSortDirection(null);
      else setSortDirection('asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    if (sortDirection === 'asc') return <ArrowUp className="w-3 h-3 text-blue-500" />;
    if (sortDirection === 'desc') return <ArrowDown className="w-3 h-3 text-blue-500" />;
    return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
  };

  const handleApplyTag = () => {
    if (!selectedTagToApply) return;
    setIsTagModalOpen(false);
    setSelectedTagToApply('');
  };

  const openDeleteModal = (attendee: Attendee) => {
    setAttendeeToDelete(attendee);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteAttendee = () => {
    if (!attendeeToDelete) return;
    setAttendees(attendees.filter(a => a.id !== attendeeToDelete.id));
    toast.success(`Attendee "${attendeeToDelete.email}" deleted successfully`);
    setIsDeleteModalOpen(false);
    setAttendeeToDelete(null);
  };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
    setSearchQuery('');
    setCurrentPage(1);
    setFilterLogic('AND');
    setFilterConditions([{ id: 1, field: 'email', operator: 'contains', value: '', include: true }]);
    setSelectedPresetId('');
    toast.success('Filters reset successfully');
  };

  const openViewDetails = (attendee: Attendee) => {
    setSelectedAttendee(attendee);
    setIsViewDetailsOpen(true);
  };

  const openEditHistoryModal = (attendee: Attendee) => {
    const nameParts = attendee.name.split(' ');
    setEditHistoryForm({
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      phone: attendee.phones[0].number || '',
      gender: 'Male', // Mock default
      location: attendee.location || '',
      profession: attendee.profession || ''
    });
    setIsEditHistoryOpen(true);
  };

  const getBadgeColor = (status: string) => {
    switch (status) {
      case 'Converted': 
      case 'Called':
        return { bg: 'rgba(34, 181, 115, 0.15)', text: '#22B573', border: 'rgba(34, 181, 115, 0.3)' };
      case 'Interested':
      case 'Wants Demo':
      case 'Need More Information':
        return { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6', border: 'rgba(59, 130, 246, 0.3)' };
      case 'Follow-Up Required':
      case 'Asked to Call Later':
      case 'Parent/Spouse Spoke':
        return { bg: 'rgba(249, 115, 22, 0.15)', text: '#f97316', border: 'rgba(249, 115, 22, 0.3)' };
      case 'Not Interested':
      case 'Already Purchased':
      case 'Do Not Call Again':
      case 'Irrelevant Lead':
      case 'Fake Lead':
      case 'Wrong Number':
      case 'Phone Number Invalid':
        return { bg: 'rgba(239, 68, 68, 0.15)', text: '#ef4444', border: 'rgba(239, 68, 68, 0.3)' };
      case 'Number Busy':
      case 'Switched Off':
      case 'Not Reachable / No Network':
      case 'No Answer':
      case 'Call Disconnected Immediately':
      case 'Technical Issue During Call':
        return { bg: 'rgba(100, 116, 139, 0.15)', text: '#64748b', border: 'rgba(100, 116, 139, 0.3)' };
      case 'Language Barrier':
        return { bg: 'rgba(139, 92, 246, 0.15)', text: '#8b5cf6', border: 'rgba(139, 92, 246, 0.3)' };
      case 'Abusive/Misbehaved':
        return { bg: 'rgba(0, 0, 0, 0.15)', text: '#000000', border: 'rgba(0, 0, 0, 0.3)' };
      default:
        return { bg: 'rgba(100, 116, 139, 0.15)', text: '#64748b', border: 'rgba(100, 116, 139, 0.3)' };
    }
  };

  const inputStyle = {
    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
    border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
    color: theme === 'dark' ? '#f8fafc' : '#0f172a',
    fontFamily: 'Inter, sans-serif'
  };

  const labelStyle = {
    color: theme === 'dark' ? '#cbd5e1' : '#475569', fontSize: '11px',
    fontWeight: 600, marginBottom: '2px', display: 'block',
    textTransform: 'uppercase' as const, letterSpacing: '0.5px'
  };

  // --- THE TABLE UI COMPONENT ---
  const TableUI = (
    <>
      <div
        className={`rounded-2xl overflow-hidden border flex flex-col transition-all duration-300 ${isFullscreen ? 'flex-1 h-full shadow-2xl' : ''}`}
      style={{
        background: theme === 'dark' ? (isFullscreen ? '#1e293b' : 'rgba(30, 41, 59, 0.7)') : (isFullscreen ? '#ffffff' : 'rgba(255, 255, 255, 0.7)'),
        backdropFilter: isFullscreen ? 'none' : 'blur(16px)',
        borderColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.4)',
        boxShadow: theme === 'light' && !isFullscreen ? '0 10px 40px rgba(7, 16, 40, 0.04)' : 'none'
      }}
    >
      <div className="p-4 border-b flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)' }}>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text" placeholder="Search email, location, source..."
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 w-full rounded-xl text-sm focus:outline-none focus:ring-2 transition-all"
            style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
          {isFilterApplied && (
            <Button onClick={handleResetFilters} className="rounded-xl flex items-center gap-2 px-4 flex-1 sm:flex-none hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors" style={{ backgroundColor: 'transparent', color: '#ef4444', border: `1px solid rgba(239, 68, 68, 0.3)` }}>
              <RotateCcw className="w-4 h-4" /> <span className="hidden sm:inline">Reset</span>
            </Button>
          )}
          <Button onClick={() => setIsLoadPresetModalOpen(true)} className="rounded-xl flex items-center gap-2 px-4 flex-1 sm:flex-none hover:bg-black/5 dark:hover:bg-white/5" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, }}>
            <Bookmark className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Presets</span>
          </Button>
          <Button onClick={() => setShowFilters(true)} className="rounded-xl flex items-center gap-2 px-4 flex-1 sm:flex-none hover:bg-black/5 dark:hover:bg-white/5" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, }}>
            <Filter className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Filters</span>
          </Button>
          <Button onClick={() => setIsFullscreen(!isFullscreen)} className="rounded-xl flex items-center justify-center p-2.5 flex-shrink-0 hover:bg-black/5 dark:hover:bg-white/5" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#94a3b8' : '#64748b', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, }} title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className={`overflow-x-auto custom-scrollbar ${isFullscreen ? 'flex-1 overflow-y-auto' : ''}`}>
        <table className="w-full text-left border-collapse min-w-[2000px]">
          <thead className={isFullscreen ? "sticky top-0 z-20" : ""}>
            <tr style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.95)' : '#F9FAFB', backdropFilter: isFullscreen ? 'blur(8px)' : 'none' }}>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider sticky left-0 z-30" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#F9FAFB', color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                <Checkbox checked={selectedIds.size === paginatedAttendees.length && paginatedAttendees.length > 0} onCheckedChange={toggleSelectAll} style={{ borderColor: theme === 'dark' ? '#64748b' : '#cbd5e1' }} />
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('serial')}>
                <div className="flex items-center gap-2">S.No <SortIcon field="serial" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('email')}>
                <div className="flex items-center gap-2">Email <SortIcon field="email" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('totalTime')}>
                <div className="flex items-center gap-2">Total Time <SortIcon field="totalTime" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('remAssigned')}>
                <div className="flex items-center gap-2">Reminder Assigned <SortIcon field="remAssigned" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('salesAssigned')}>
                <div className="flex items-center gap-2">Sales Assigned <SortIcon field="salesAssigned" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('remStatus')}>
                <div className="flex items-center gap-2">Reminder Status <SortIcon field="remStatus" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('salesStatus')}>
                <div className="flex items-center gap-2">Sales Status <SortIcon field="salesStatus" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('regWebinars')}>
                <div className="flex items-center justify-center gap-2">Reg. Webinars <SortIcon field="regWebinars" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('attWebinars')}>
                <div className="flex items-center justify-center gap-2">Att. Webinars <SortIcon field="attWebinars" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('location')}>
                <div className="flex items-center gap-2">Locations <SortIcon field="location" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('source')}>
                <div className="flex items-center gap-2">Sources <SortIcon field="source" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('profession')}>
                <div className="flex items-center gap-2">Professions <SortIcon field="profession" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Tags</th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap text-center cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('enrollments')}>
                <div className="flex items-center justify-center gap-2">Enrollments <SortIcon field="enrollments" /></div>
              </th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap text-right sticky right-0 z-30" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#F9FAFB', color: theme === 'dark' ? '#94a3b8' : '#64748b', boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={15} className="p-8 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-8 h-8 border-4 border-[#22B573] border-t-transparent rounded-full animate-spin"></div>
                    <p>Loading attendees...</p>
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={15} className="p-8 text-center text-red-500">
                  {error}
                </td>
              </tr>
            ) : paginatedAttendees.length === 0 ? (
              <tr>
                <td colSpan={15} className="p-8 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Search className="w-8 h-8 mb-2 opacity-20" />
                    <p>No attendees found matching your criteria.</p>
                  </div>
                </td>
              </tr>
            ) : paginatedAttendees.map((attendee, index) => {
              const isSelected = selectedIds.has(attendee.id);
              const remStyles = getBadgeColor(attendee.reminderStatus);
              const salesStyles = getBadgeColor(attendee.salesStatus);

              return (
                <motion.tr
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                  key={attendee.id}
                  className="border-b transition-colors group"
                  style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', backgroundColor: isSelected ? (theme === 'dark' ? 'rgba(34, 181, 115, 0.1)' : 'rgba(34, 181, 115, 0.05)') : 'transparent' }}
                >
                  <td className="p-4 sticky left-0 z-10 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ backgroundColor: theme === 'dark' ? (isSelected ? '#1e293b' : '#0f172a') : (isSelected ? '#f0fdf4' : '#ffffff') }}>
                    <Checkbox checked={isSelected} onCheckedChange={() => toggleSelect(attendee.id)} style={{ borderColor: theme === 'dark' ? '#64748b' : '#cbd5e1' }} />
                  </td>
                  <td className="p-4 text-sm font-medium group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#cbd5e1' : '#64748b' }}>
                    {sortField === 'serial' && sortDirection === 'desc'
                      ? finalAttendees.length - (startIndex + index)
                      : startIndex + index + 1}
                  </td>
                  <td className="p-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
                      <Mail className="w-4 h-4 text-gray-400" />{attendee.email}
                    </div>
                  </td>
                  <td className="p-4 whitespace-nowrap text-sm group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#e2e8f0' : '#334155' }}>
                    <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-gray-400" />{attendee.totalTimeInSession}</div>
                  </td>
                  <td className="p-4 whitespace-nowrap text-sm font-medium group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#e2e8f0' : '#334155' }}>{attendee.reminderAssigned}</td>
                  <td className="p-4 whitespace-nowrap text-sm font-medium group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#e2e8f0' : '#334155' }}>{attendee.salesAssigned}</td>
                  <td className="p-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border" style={{ backgroundColor: remStyles.bg, color: remStyles.text, borderColor: remStyles.border }}>{attendee.reminderStatus}</span>
                  </td>
                  <td className="p-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border" style={{ backgroundColor: salesStyles.bg, color: salesStyles.text, borderColor: salesStyles.border }}>{attendee.salesStatus}</span>
                  </td>
                  <td className="p-4 text-center text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>{attendee.registeredWebinars}</td>
                  <td className="p-4 text-center text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: '#22B573' }}>{attendee.attendedWebinars}</td>
                  <td className="p-4 whitespace-nowrap text-sm group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                    <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-gray-400" />{attendee.location}</div>
                  </td>
                  <td className="p-4 whitespace-nowrap text-sm group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>{attendee.source}</td>
                  <td className="p-4 whitespace-nowrap text-sm group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                    <div className="flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5 text-gray-400" />{attendee.profession}</div>
                  </td>
                  <td className="p-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                    <div className="flex gap-1.5">
                      {attendee.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600 flex items-center gap-1">
                          <Tag className="w-2.5 h-2.5" /> {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 text-center text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ color: '#8b5cf6' }}>{attendee.enrollments}</td>

                  {/* Sticky Actions Column */}
                  <td className="p-4 text-right sticky right-0 z-10 transition-colors" style={{ backgroundColor: theme === 'dark' ? (isSelected ? '#1e293b' : '#0f172a') : (isSelected ? '#f0fdf4' : '#ffffff'), boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}>
                    <div className="flex justify-end gap-1">
                      <Button onClick={() => openViewDetails(attendee)} variant="ghost" size="icon" className="w-8 h-8 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10">
                        <Eye className="w-4 h-4 text-blue-500" />
                      </Button>
                      <Button onClick={() => openDeleteModal(attendee)} variant="ghost" size="icon" className="w-8 h-8 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.4)' : '#F9FAFB' }}>
        <div className="text-sm" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
          Showing {finalAttendees.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, finalAttendees.length)} of {finalAttendees.length} entries
        </div>
        <div className="flex gap-2">
          <Button disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, textAlign: 'center' }}>
            Previous
          </Button>
          <Button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, textAlign: 'center' }}>
            Next
          </Button>
        </div>
        </div>
      </div>
      <DeleteConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteAttendee}
        itemName={attendeeToDelete?.email || ''}
      />
    </>
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 transition-all duration-300">

      {/* Top Main Page Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
            Attendees Directory
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : '#eff6ff', color: theme === 'dark' ? '#60a5fa' : '#2563eb', border: `1px solid ${theme === 'dark' ? 'rgba(59, 130, 246, 0.3)' : '#bfdbfe'}` }}>
              Total Records: {finalAttendees.length}
            </span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage your webinar attendees, track engagement, and export data.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button className="rounded-xl flex items-center gap-2 px-4 transition-transform hover:scale-105" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <Download className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Export CSV</span>
          </Button>
          <Button onClick={() => setIsTagModalOpen(true)} className="rounded-xl flex items-center gap-2 px-4 shadow-sm transition-transform hover:scale-105" style={{ backgroundColor: '#FF6B35', color: 'white', border: 'none', boxShadow: '0 4px 10px rgba(255, 107, 53, 0.2)' }}>
            <Tag className="w-4 h-4" /> <span className="hidden sm:inline">Apply Tags</span>
          </Button>
        </div>
      </div>

      {/* Render Table Container */}
      {isFullscreen ? (
        portalTarget ? createPortal(
          <div className={`fixed inset-0 z-[100] p-4 sm:p-6 flex flex-col ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-[#F2F4F6]'}`}>
            {TableUI}
          </div>,
          portalTarget
        ) : null
      ) : (
        TableUI
      )}

      {/* PAGE SPECIFIC MODALS DIRECTLY PORTALED */}
      {portalTarget && createPortal(
        <AnimatePresence>

          {/* SET ALARM MODAL (Z-[300]) */}
          {isSetAlarmModalOpen && (
            <motion.div key="set-alarm-modal-container" className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsSetAlarmModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl flex flex-col z-10 overflow-hidden"
                style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                <div className="flex items-center justify-between mb-5 border-b pb-3" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Set Alarm</h3>
                  <button onClick={() => setIsSetAlarmModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Date Picker */}
                  <div>
                    <label style={labelStyle}>Date</label>
                    <input
                      type="date"
                      value={alarmForm.date}
                      onChange={(e) => setAlarmForm({ ...alarmForm, date: e.target.value })}
                      className="w-full p-2.5 rounded-xl focus:outline-none focus:ring-2"
                      style={inputStyle}
                    />
                  </div>

                  {/* Time Selectors */}
                  <div>
                    <label style={labelStyle}>Time</label>
                    <div className="flex gap-2">
                      <select value={alarmForm.hour} onChange={(e) => setAlarmForm({ ...alarmForm, hour: e.target.value })} className="flex-1 p-2.5 rounded-xl focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                        {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(h => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                      <select value={alarmForm.minute} onChange={(e) => setAlarmForm({ ...alarmForm, minute: e.target.value })} className="flex-1 p-2.5 rounded-xl focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                        {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <select value={alarmForm.ampm} onChange={(e) => setAlarmForm({ ...alarmForm, ampm: e.target.value })} className="flex-1 p-2.5 rounded-xl focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                        <option>AM</option>
                        <option>PM</option>
                      </select>
                    </div>
                  </div>

                  {/* Note Area */}
                  <div>
                    <label style={labelStyle}>Note</label>
                    <textarea
                      placeholder="Write a note (Max. 600 chars)"
                      maxLength={600}
                      rows={3}
                      value={alarmForm.note}
                      onChange={(e) => setAlarmForm({ ...alarmForm, note: e.target.value })}
                      className="w-full p-2.5 rounded-xl focus:outline-none focus:ring-2 resize-none custom-scrollbar"
                      style={inputStyle}
                    />
                  </div>

                  {/* Secondary Number */}
                  <div>
                    <label style={labelStyle}>Secondary Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="+91XXXXXXXXXX"
                      value={alarmForm.secondaryNumber}
                      onChange={(e) => setAlarmForm({ ...alarmForm, secondaryNumber: e.target.value })}
                      className="w-full p-2.5 rounded-xl focus:outline-none focus:ring-2"
                      style={inputStyle}
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    className="w-full py-6 rounded-xl font-bold text-white mt-2 transition-transform hover:scale-[1.02] active:scale-95"
                    style={{ backgroundColor: '#1877F2', border: 'none', boxShadow: '0 4px 14px rgba(24, 119, 242, 0.3)' }}
                    onClick={() => {
                      if (!selectedAttendee) return;

                      // Validate future time
                      const [year, month, day] = alarmForm.date.split('-').map(Number);
                      let h = parseInt(alarmForm.hour);
                      if (alarmForm.ampm === 'PM' && h < 12) h += 12;
                      if (alarmForm.ampm === 'AM' && h === 12) h = 0;
                      const alarmDate = new Date(year, month - 1, day, h, parseInt(alarmForm.minute));

                      if (alarmDate <= new Date()) {
                        toast.error("Alarm time must be in the future!");
                        return;
                      }

                      addAlarm({
                        attendeeId: String(selectedAttendee.id),
                        attendeeName: selectedAttendee.name,
                        attendeeEmail: selectedAttendee.email,
                        date: alarmForm.date,
                        time: `${alarmForm.hour}:${alarmForm.minute} ${alarmForm.ampm}`,
                        note: alarmForm.note,
                        secondaryNumber: alarmForm.secondaryNumber
                      });

                      toast.success("Alarm set successfully!");
                      setIsSetAlarmModalOpen(false);
                      // Reset form
                      setAlarmForm({
                        ...getFutureTime(2),
                        note: '',
                        secondaryNumber: ''
                      });
                    }}
                  >
                    Set Alarm
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* VIEW ALARM MODAL */}
          {isViewAlarmOpen && selectedAttendee && (() => {
            const attendeeAlarms = alarms.filter(a => a.attendeeId === String(selectedAttendee.id) && !a.triggered);
            if (attendeeAlarms.length === 0) return null;

            return (
              <motion.div key="view-alarm-modal-container" className="fixed inset-0 z-[350] flex items-center justify-center p-4 sm:p-6">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsViewAlarmOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                  className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl flex flex-col z-10 overflow-hidden"
                  style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
                >
                  <div className="flex items-center justify-between mb-5 border-b pb-3" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-orange-500" />
                      <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>
                        Alarms ({attendeeAlarms.length})
                      </h3>
                    </div>
                    <button onClick={() => setIsViewAlarmOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {attendeeAlarms.sort((a, b) => new Date(`${a.date} ${a.time}`).getTime() - new Date(`${b.date} ${b.time}`).getTime()).map((alarm) => (
                      <div key={alarm.id} className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800 group relative">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="text-xs text-gray-500 mb-0.5 uppercase tracking-wider font-bold">Scheduled For</div>
                            <div className="text-sm font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                              {new Date(alarm.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} at {alarm.time}
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              removeAlarm(alarm.id);
                              toast.success("Alarm removed!");
                              if (attendeeAlarms.length <= 1) setIsViewAlarmOpen(false);
                            }}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                            title="Remove Alarm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {alarm.note && (
                          <div className="text-xs italic mt-1" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                            "{alarm.note}"
                          </div>
                        )}

                        {alarm.triggered && (
                          <div className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Already Triggered
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <Button
                    className="w-full py-4 rounded-xl font-bold text-white mt-5 transition-transform hover:scale-[1.02] active:scale-95"
                    style={{ backgroundColor: '#1877F2', border: 'none', boxShadow: '0 4px 14px rgba(24, 119, 242, 0.3)' }}
                    onClick={() => setIsViewAlarmOpen(false)}
                  >
                    Close
                  </Button>
                </motion.div>
              </motion.div>
            );
          })()}

          {/* ATTENDEE LOGS MODAL */}
          {isLogsModalOpen && (
            <motion.div key="attendee-logs-modal" className="fixed inset-0 z-[400] flex items-center justify-center p-4 sm:p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsLogsModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                className="relative w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col z-10 overflow-hidden"
                style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <h3 className="text-2xl font-black tracking-tight" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Attendee Logs</h3>
                  <button onClick={() => setIsLogsModalOpen(false)} className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                    <X className="w-6 h-6 text-gray-500" />
                  </button>
                </div>

                {/* Filters Row */}
                <div className="p-6 bg-gray-50/50 dark:bg-slate-900/50 border-b space-y-4" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <div className="flex flex-wrap items-end gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Date Range</label>
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <input
                            type="date"
                            className="bg-white dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-40"
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}
                            value={logFilters.startDate}
                            onChange={(e) => setLogFilters({ ...logFilters, startDate: e.target.value })}
                          />
                        </div>
                        <span className="text-gray-400">to</span>
                        <div className="relative">
                          <input
                            type="date"
                            className="bg-white dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-40"
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}
                            value={logFilters.endDate}
                            onChange={(e) => setLogFilters({ ...logFilters, endDate: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 min-w-[200px]">
                      <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Action Type</label>
                      <select
                        className="w-full bg-white dark:bg-slate-800 border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer"
                        style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}
                        value={logFilters.actionType}
                        onChange={(e) => setLogFilters({ ...logFilters, actionType: e.target.value })}
                      >
                        <option>All Actions</option>
                        <option>Tag Applied</option>
                        <option>Note</option>
                        <option>Alarm</option>
                      </select>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        className="bg-[#1877F2] hover:bg-[#1877F2]/90 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-blue-500/20"
                        onClick={() => {
                          setAppliedLogFilters(logFilters);
                          setLogPage(1);
                        }}
                      >
                        Apply Filters
                      </Button>
                      <Button
                        variant="outline"
                        className="font-bold px-6 py-2.5 rounded-xl"
                        onClick={() => {
                          const reset = { startDate: '', endDate: '', actionType: 'All Actions' };
                          setLogFilters(reset);
                          setAppliedLogFilters(reset);
                          setLogPage(1);
                        }}
                      >
                        Clear Filters
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Table Area */}
                <div className="flex-1 overflow-hidden flex flex-col">
                  <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                      <thead className="sticky top-0 z-20">
                        <tr style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.95)' : '#F9FAFB', backdropFilter: 'blur(8px)' }}>
                          <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Action</th>
                          <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Details</th>
                          <th className="px-6 py-4 font-semibold text-xs uppercase tracking-wider text-right" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Date/Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: theme === 'dark' ? '#1e293b' : '#f1f5f9' }}>
                        {isLogsLoading ? (
                          <tr>
                            <td colSpan={3} className="px-6 py-20 text-center">
                              <div className="flex flex-col items-center justify-center gap-3">
                                <div className="w-10 h-10 border-4 border-[#22B573] border-t-transparent rounded-full animate-spin"></div>
                                <p className="text-sm font-medium text-gray-500">Loading logs...</p>
                              </div>
                            </td>
                          </tr>
                        ) : filteredLogs.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-6 py-20 text-center">
                              <div className="flex flex-col items-center justify-center gap-3 opacity-30">
                                <FileText className="w-12 h-12" />
                                <p className="text-sm font-medium">No logs found matching your filters.</p>
                              </div>
                            </td>
                          </tr>
                        ) : filteredLogs.slice((logPage - 1) * 10, logPage * 10).map((log, index) => (
                          <motion.tr
                            initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}
                            key={log.id}
                            className="border-b transition-colors group"
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                          >
                            <td className="px-6 py-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                              <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border ${log.action === 'Tag Applied' ? 'bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800' :
                                log.action === 'Note' ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800' :
                                  'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800'
                                }`}>
                                {log.action}
                              </span>
                            </td>
                            <td className="px-6 py-4 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                              <p className="text-sm font-medium leading-relaxed" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>
                                {log.details}
                              </p>
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                              <span className="text-sm font-medium" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                                {log.date}
                              </span>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.4)' : '#F9FAFB' }}>
                    <div className="text-sm" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                      Showing {filteredLogs.length > 0 ? (logPage - 1) * 10 + 1 : 0} to {Math.min(logPage * 10, filteredLogs.length)} of {filteredLogs.length} entries
                    </div>
                    <div className="flex gap-2">
                      <Button
                        disabled={logPage === 1}
                        onClick={() => setLogPage(p => Math.max(1, p - 1))}
                        className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50"
                        style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, textAlign: 'center' }}
                      >
                        Previous
                      </Button>
                      <Button
                        disabled={logPage === Math.ceil(filteredLogs.length / 10) || filteredLogs.length === 0}
                        onClick={() => setLogPage(p => Math.min(Math.ceil(filteredLogs.length / 10), p + 1))}
                        className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50"
                        style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, textAlign: 'center' }}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* WHATSAPP MODAL */}
          {isWhatsappModalOpen && selectedAttendee && (
            <motion.div key="whatsapp-modal" className="fixed inset-0 z-[450] flex items-center justify-center p-4 sm:p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsWhatsappModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                className="relative w-full max-w-sm rounded-2xl shadow-2xl flex flex-col z-10 overflow-hidden"
                style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <div className="flex items-center gap-2">
                    <WhatsappIcon className="w-5 h-5 text-green-500" />
                    <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Select Whatsapp Number</h3>
                  </div>
                  <button onClick={() => setIsWhatsappModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Phone Input with Flags */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Enter or Select Number</label>
                    <div className="phone-input-container">
                      <PhoneInput
                        placeholder="Enter phone number"
                        value={whatsappValue}
                        onChange={setWhatsappValue}
                        defaultCountry="IN"
                        className="custom-phone-input"
                      />
                    </div>
                  </div>

                  {/* Quick Select from Attendee Numbers */}
                  {selectedAttendee.phones.length > 1 && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Quick Select</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedAttendee.phones.map((p, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              let num = p.number;
                              if (!num.startsWith('+')) num = '+91' + num.replace(/\D/g, '');
                              setWhatsappValue(num);
                            }}
                            className="px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors hover:bg-green-50 dark:hover:bg-green-900/20"
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#cbd5e1' : '#475569' }}
                          >
                            {p.number}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    className="w-full py-6 rounded-xl font-bold text-white transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5c] shadow-lg shadow-green-500/20"
                    onClick={() => {
                      if (!whatsappValue) {
                        toast.error("Please enter a valid phone number");
                        return;
                      }
                      const cleanNumber = whatsappValue.replace('+', '');
                      window.open(`https://wa.me/${cleanNumber}`, '_blank');
                      setIsWhatsappModalOpen(false);
                    }}
                  >
                    <WhatsappIcon className="w-5 h-5 fill-white" />
                    Message on Whatsapp
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
          {/* EDIT HISTORY ROW MODAL (HIGHEST Z-INDEX) */}
          {isEditHistoryOpen && (
            <motion.div key="edit-history-modal-container" className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsEditHistoryOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                className="relative w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col z-10 overflow-hidden"
                style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                <div className="flex items-center justify-between p-5 border-b bg-gray-50 dark:bg-slate-800/50" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontFamily: 'Inter, sans-serif' }}>Edit Attendee Record</h3>
                  <button onClick={() => setIsEditHistoryOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>First Name</label>
                      <textarea rows={1} value={editHistoryForm.firstName} onChange={(e) => setEditHistoryForm({ ...editHistoryForm, firstName: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 resize-none custom-scrollbar" style={inputStyle} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Last Name</label>
                      <textarea rows={1} value={editHistoryForm.lastName} onChange={(e) => setEditHistoryForm({ ...editHistoryForm, lastName: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 resize-none custom-scrollbar" style={inputStyle} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Phone Number</label>
                      <textarea rows={1} value={editHistoryForm.phone} onChange={(e) => setEditHistoryForm({ ...editHistoryForm, phone: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 resize-none custom-scrollbar" style={inputStyle} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Gender</label>
                      <select value={editHistoryForm.gender} onChange={(e) => setEditHistoryForm({ ...editHistoryForm, gender: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none" style={inputStyle}>
                        <option>Male</option><option>Female</option><option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Location</label>
                      <textarea rows={1} value={editHistoryForm.location} onChange={(e) => setEditHistoryForm({ ...editHistoryForm, location: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 resize-none custom-scrollbar" style={inputStyle} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Profession</label>
                      <textarea rows={1} value={editHistoryForm.profession} onChange={(e) => setEditHistoryForm({ ...editHistoryForm, profession: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 resize-none custom-scrollbar" style={inputStyle} />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 p-5 border-t bg-gray-50 dark:bg-slate-800/50" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <Button onClick={() => setIsEditHistoryOpen(false)} className="px-5 py-2 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</Button>
                  <Button onClick={() => setIsEditHistoryOpen(false)} className="px-6 py-2 rounded-xl font-semibold hover:scale-105" style={{ backgroundColor: '#3b82f6', color: '#ffffff' }}>Submit Updates</Button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* VIEW DETAILS MODAL */}
          {isViewDetailsOpen && selectedAttendee && (
            <motion.div
              key="view-details-modal-container"
              className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6"
            >
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsViewDetailsOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                className="relative w-full max-w-6xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col z-10 overflow-hidden"
                style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <div className="flex items-center gap-4">
                    <h3 className="text-xl font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontFamily: 'Inter, sans-serif' }}>Attendee Contact Details</h3>
                    {selectedAttendee && (() => {
                      const attendeeAlarms = alarms.filter(a => a.attendeeId === String(selectedAttendee.id) && !a.triggered);
                      if (attendeeAlarms.length === 0) return null;

                      // Find next alarm
                      const nextAlarm = [...attendeeAlarms].sort((a, b) => {
                        const timeA = new Date(`${a.date} ${a.time}`).getTime();
                        const timeB = new Date(`${b.date} ${b.time}`).getTime();
                        return timeA - timeB;
                      })[0];

                      return (
                        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800">
                          <Clock className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                          <span className="text-xs font-bold text-orange-700 dark:text-orange-300">
                            Next Alarm: {nextAlarm.time} ({new Date(nextAlarm.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })})
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                  <button onClick={() => setIsViewDetailsOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                {/* Body - Main Scrollable Area */}
                <div className="flex-1 overflow-y-auto p-5 custom-scrollbar space-y-6">

                  {/* Top 2 Columns: Contact Info & Add Note */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* LEFT COLUMN: Contact Info & Notes */}
                    <div className="space-y-4">
                      {/* Email Field */}
                      <div className="flex items-center border rounded-lg p-1.5 bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        <span className="w-20 px-3 text-sm font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Email :</span>
                        <div className="flex-1 px-3 py-2 rounded bg-gray-50 dark:bg-slate-900 border border-transparent text-sm" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                          {selectedAttendee.email}
                        </div>
                      </div>

                      {/* Name Field */}
                      <div className="flex items-center border rounded-lg p-1.5 bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        <span className="w-20 px-3 text-sm font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Name :</span>
                        <div className="flex-1 px-3 py-2 rounded bg-gray-50 dark:bg-slate-900 border border-transparent text-sm" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                          {selectedAttendee.name}
                        </div>
                      </div>

                      {/* Phones Field (Supports Multiple) */}
                      <div className="flex flex-wrap items-center border rounded-lg p-1.5 bg-white dark:bg-slate-800 relative gap-3" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        <span className="w-20 px-3 py-2 text-sm font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Phones :</span>
                        <div className="flex-1 flex flex-wrap gap-4 py-1">
                          {selectedAttendee.phones.map((phoneObj, idx) => (
                            <div key={idx} className="relative px-3 py-1.5 rounded bg-gray-50 dark:bg-slate-900 border text-sm" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                              {phoneObj.number}
                              {phoneObj.notesCount > 0 && (
                                <div className="absolute -top-2 -right-2 w-[18px] h-[18px] bg-blue-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold shadow-sm">
                                  {phoneObj.notesCount}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Notes Section */}
                      <div className="border rounded-lg bg-white dark:bg-slate-800 overflow-hidden mt-6" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        <div className="flex items-center justify-between p-4 border-b bg-gray-50 dark:bg-slate-900" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                          <h4 className="font-bold text-sm" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>Notes</h4>
                          <ExternalLink className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700" />
                        </div>

                        <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                          {isLogsLoading ? (
                            <div className="flex flex-col items-center justify-center py-10 space-y-3">
                              <RotateCcw className="w-8 h-8 text-blue-500 animate-spin" />
                              <p className="text-sm font-medium text-gray-500">Loading notes...</p>
                            </div>
                          ) : logs.filter(l => l.action === 'Note').length === 0 ? (
                            <div className="text-center py-10 border-2 border-dashed rounded-xl" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                              <p className="text-sm font-medium text-gray-500">No notes found for this lead</p>
                              <p className="text-xs text-gray-400 mt-1">Add your first interaction note on the right</p>
                            </div>
                          ) : (
                            logs.filter(l => l.action === 'Note').map((noteLog, index) => {
                              // Details format: "Note added with status: Converted. Phone: +91 9876543210. Call duration: 00:20. Description: My Note"
                              const statusMatch = noteLog.details.match(/status: ([^.]+)/);
                              const phoneMatch = noteLog.details.match(/Phone: ([^.]+)/);
                              const durationMatch = noteLog.details.match(/duration: ([^.]+)/);
                              const descMatch = noteLog.details.match(/Description: (.*)/);
                              
                              const status = statusMatch ? statusMatch[1] : 'Unknown';
                              const phone = phoneMatch ? phoneMatch[1] : 'N/A';
                              const duration = durationMatch ? durationMatch[1] : 'N/A';
                              const description = descMatch ? descMatch[1] : noteLog.details;

                              return (
                                <div key={noteLog.id} className="border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                                  <div className="p-3 bg-blue-50/30 dark:bg-blue-900/10 flex flex-wrap justify-between gap-y-2 text-[11px] border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                                    <div className="space-y-1.5">
                                      <div className="font-bold flex items-center gap-2" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                        Note {logs.filter(l => l.action === 'Note').length - index}
                                      </div>
                                      <div className="flex flex-col gap-1.5">
                                        <div className="flex gap-2"><span className="text-gray-500 font-semibold w-12">Status:</span><span className="font-bold px-1.5 rounded" style={{ backgroundColor: getBadgeColor(status).bg, color: getBadgeColor(status).text }}>{status}</span></div>
                                        <div className="flex gap-2"><span className="text-gray-500 font-semibold w-12">Phone:</span><span className="text-blue-600 dark:text-blue-400 font-bold">{phone}</span></div>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5 text-right">
                                      <div className="flex justify-end gap-2"><span className="text-gray-500 font-semibold">Date:</span><span className="text-slate-600 dark:text-slate-400 font-bold">{noteLog.date}</span></div>
                                      <div className="flex justify-end gap-2"><span className="text-gray-500 font-semibold">Duration:</span><span className="text-green-600 font-bold bg-green-100/50 dark:bg-green-900/20 px-1.5 rounded">{duration}</span></div>
                                    </div>
                                  </div>
                                  <div className="p-3 bg-white dark:bg-slate-800">
                                    <div className="bg-gray-50 dark:bg-slate-900/50 p-3 rounded-lg text-[13px] leading-relaxed border italic" style={{ borderColor: theme === 'dark' ? '#334155' : '#f1f5f9', color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                                      "{description}"
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: Actions & Add Note */}
                    <div className="space-y-4">
                      {/* Top Action Bar */}
                      <div className="flex flex-wrap items-center gap-3 p-4 border rounded-lg bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        {/* --- THE BUTTON THAT TRIGGERS THE SET ALARM MODAL --- */}
                        <div className="flex items-center gap-2">
                          <Button
                            className="bg-[#1877F2] hover:bg-[#1877F2]/90 text-white font-bold px-4 py-2 rounded shadow-sm"
                            onClick={() => {
                              const future = getFutureTime(2);
                              setAlarmForm(prev => ({ ...prev, ...future }));
                              setIsSetAlarmModalOpen(true);
                            }}
                          >
                            SET ALARM
                          </Button>
                          {selectedAttendee && alarms.some(a => a.attendeeId === String(selectedAttendee.id) && !a.triggered) && (
                            <button
                              onClick={() => setIsViewAlarmOpen(true)}
                              className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 hover:scale-110 transition-transform shadow-sm flex items-center justify-center border border-orange-200 dark:border-orange-800"
                              title="View Alarm Details"
                            >
                              <Bell className="w-5 h-5 fill-current animate-pulse" />
                            </button>
                          )}
                        </div>
                        <Button
                          className="bg-[#1877F2] hover:bg-[#1877F2]/90 text-white font-bold px-4 py-2 rounded shadow-sm"
                          onClick={() => setIsLogsModalOpen(true)}
                        >
                          LOGS
                        </Button>
                        <button
                          className="p-2 rounded-full hover:bg-green-50 dark:hover:bg-green-900/20 transition-all hover:scale-110 active:scale-95"
                          onClick={() => {
                            if (selectedAttendee) {
                              // Ensure number starts with + if it's not already
                              let initialNum = selectedAttendee.phones[0]?.number || '';
                              if (initialNum && !initialNum.startsWith('+')) {
                                initialNum = '+91' + initialNum.replace(/\D/g, ''); // Default to India if no +
                              }
                              setWhatsappValue(initialNum);
                              setIsWhatsappModalOpen(true);
                            }
                          }}
                        >
                          <WhatsappIcon className="w-6 h-6 text-green-500" />
                        </button>
                        <div className="ml-auto">
                          <div className="relative">
                            <Circle className="absolute left-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 fill-red-500 text-red-500" />
                            <select className="pl-8 pr-8 py-2 rounded border focus:ring-2 focus:ring-blue-500 appearance-none bg-white dark:bg-slate-900 text-sm font-medium" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                              <option>Hot</option>
                              <option>Warm</option>
                              <option>Cold</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Add Note Form */}
                      <div className="border rounded-xl bg-white dark:bg-slate-800 shadow-sm" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        <div className="p-4 border-b font-bold bg-gray-50 dark:bg-slate-900 rounded-t-xl text-sm" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                          Add Note
                        </div>
                        <div className="p-5 space-y-5">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Phone Number Dropdown */}
                            <div className="relative" ref={addNotePhoneRef}>
                              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Phone Number</label>
                              <button
                                onClick={() => setIsAddNotePhoneOpen(!isAddNotePhoneOpen)}
                                className="w-full flex items-center justify-between p-2.5 rounded-lg border text-sm transition-all hover:border-blue-400 bg-white dark:bg-slate-900"
                                style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}
                              >
                                <span>{addNoteForm.phoneNumber}</span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isAddNotePhoneOpen ? 'rotate-180' : ''}`} />
                              </button>
                              
                              <AnimatePresence>
                                {isAddNotePhoneOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, y: phoneDropPosition ? -10 : 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: phoneDropPosition ? -10 : 10 }}
                                    className={`absolute left-0 right-0 mt-2 rounded-xl border bg-white dark:bg-slate-900 shadow-2xl z-[60] overflow-hidden ${phoneDropPosition ? 'top-full' : 'bottom-full mb-4'}`}
                                    style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}
                                  >
                                    <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
                                      {selectedAttendee.phones.map((p, idx) => (
                                        <button
                                          key={idx}
                                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                                          style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}
                                          onClick={() => {
                                            setAddNoteForm({ ...addNoteForm, phoneNumber: p.number });
                                            setIsAddNotePhoneOpen(false);
                                          }}
                                        >
                                          {p.number}
                                        </button>
                                      ))}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>

                            {/* Status Dropdown */}
                            <div className="relative" ref={addNoteStatusRef}>
                              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Status</label>
                              <button
                                onClick={() => setIsAddNoteStatusOpen(!isAddNoteStatusOpen)}
                                className="w-full flex items-center justify-between p-2.5 rounded-lg border text-sm transition-all hover:border-blue-400 bg-white dark:bg-slate-900"
                                style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}
                              >
                                <span className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getBadgeColor(addNoteForm.status).text }}></div>
                                  {addNoteForm.status}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isAddNoteStatusOpen ? 'rotate-180' : ''}`} />
                              </button>

                              <AnimatePresence>
                                {isAddNoteStatusOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, y: statusDropPosition ? -10 : 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: statusDropPosition ? -10 : 10 }}
                                    className={`absolute left-0 right-0 mt-2 rounded-xl border bg-white dark:bg-slate-900 shadow-2xl z-[60] overflow-hidden flex flex-col ${statusDropPosition ? 'top-full' : 'bottom-full mb-4'}`}
                                    style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', maxHeight: '300px' }}
                                  >
                                    <div className="p-2 border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#f1f5f9' }}>
                                      <div className="relative">
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                                        <input
                                          type="text"
                                          placeholder="Search status..."
                                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border outline-none focus:ring-1 focus:ring-blue-500"
                                          style={{
                                            backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
                                            borderColor: theme === 'dark' ? '#334155' : '#e5e7eb',
                                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                                          }}
                                          value={statusSearch}
                                          onChange={(e) => setStatusSearch(e.target.value)}
                                          onClick={(e) => e.stopPropagation()}
                                        />
                                      </div>
                                    </div>
                                    <div className="overflow-y-auto custom-scrollbar flex-1">
                                      {salesStatusOptions
                                        .filter(opt => opt !== 'All Statuses' && opt.toLowerCase().includes(statusSearch.toLowerCase()))
                                        .map((opt) => (
                                          <button
                                            key={opt}
                                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-3"
                                            style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}
                                            onClick={() => {
                                              setAddNoteForm({ ...addNoteForm, status: opt as any });
                                              setIsAddNoteStatusOpen(false);
                                              setStatusSearch('');
                                            }}
                                          >
                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getBadgeColor(opt).text }}></div>
                                            {opt}
                                          </button>
                                        ))}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Call Duration <span className="text-[10px] font-normal lowercase">(min : sec)</span></label>
                              <div className="flex items-center gap-3">
                                <input 
                                  type="text" 
                                  value={addNoteForm.durationMin} 
                                  onChange={(e) => setAddNoteForm({...addNoteForm, durationMin: e.target.value})}
                                  className="w-24 p-2.5 text-center rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" 
                                  style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }} 
                                />
                                <span className="font-bold text-gray-400">:</span>
                                <input 
                                  type="text" 
                                  value={addNoteForm.durationSec} 
                                  onChange={(e) => setAddNoteForm({...addNoteForm, durationSec: e.target.value})}
                                  className="w-24 p-2.5 text-center rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" 
                                  style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }} 
                                />
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">Note Description</label>
                            <textarea 
                              rows={3} 
                              value={addNoteForm.note}
                              onChange={(e) => setAddNoteForm({...addNoteForm, note: e.target.value})}
                              placeholder="Write lead interaction details here..."
                              className="w-full p-3 rounded-xl border text-sm focus:ring-2 focus:ring-blue-500 resize-none bg-white dark:bg-slate-900" 
                              style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}
                            ></textarea>
                          </div>

                          <div className="pt-2">
                            <Button 
                              className="w-full py-6 rounded-xl font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg flex items-center justify-center gap-2" 
                              style={{ backgroundColor: '#4f46e5' }}
                              onClick={() => {
                                if (!addNoteForm.note.trim()) {
                                  toast.error("Please add a note description");
                                  return;
                                }
                                // Simulate saving
                                toast.success("Note saved successfully!");
                                // Add to history locally
                                const newLog: AttendeeLog = {
                                  id: `log-${Date.now()}`,
                                  attendeeId: selectedAttendee?.id || '',
                                  action: 'Note',
                                  details: `Note added with status: ${addNoteForm.status}. Phone: ${addNoteForm.phoneNumber}. Call duration: ${addNoteForm.durationMin}:${addNoteForm.durationSec}. Description: ${addNoteForm.note}`,
                                  date: new Date().toLocaleString()
                                };
                                setLogs([newLog, ...logs]);
                                // Reset note but keep status/phone
                                setAddNoteForm({ ...addNoteForm, note: '' });
                              }}
                            >
                              <Save className="w-5 h-5" />
                              SAVE INTERACTION NOTE
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BOTTOM SECTIONS: Attendee History, Enrollments, Tags */}
                  <div className="space-y-6 pt-2">

                    {/* 1. ATTENDEE HISTORY TABLE */}
                    <div className="border rounded-lg bg-white dark:bg-slate-800 overflow-hidden" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                      <div className="flex items-center justify-between p-4 border-b bg-gray-50 dark:bg-slate-900" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        <h4 className="font-bold text-sm" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>Attendee History</h4>
                        <div className="flex items-center gap-4 text-sm">
                          <span style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Registered: <span className="text-blue-500 font-bold">{selectedAttendee.registeredWebinars}</span></span>
                          <span style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Attended: <span className="text-blue-500 font-bold">{selectedAttendee.attendedWebinars}</span></span>
                          <ExternalLink className="w-4 h-4 text-gray-500 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300" />
                        </div>
                      </div>
                      <div className="overflow-x-auto custom-scrollbar p-0">
                        <table className="w-full text-left text-sm whitespace-nowrap min-w-[1000px]">
                          <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-gray-400 border-b font-semibold" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                            <tr>
                              <th className="p-4">S No.</th>
                              <th className="p-4">Webinar</th>
                              <th className="p-4">Reminder</th>
                              <th className="p-4">Sales</th>
                              <th className="p-4">Type</th>
                              <th className="p-4">Phone</th>
                              <th className="p-4">Full Name</th>
                              <th className="p-4">Gender</th>
                              <th className="p-4">Webinar Minutes</th>
                              <th className="p-4">Location</th>
                              <th className="p-4">Profession</th>
                              {/* STICKY ACTION COLUMN */}
                              <th className="p-4 text-center sticky right-0 z-10 bg-gray-50 dark:bg-slate-900/50" style={{ boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors group" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                              <td className="p-4 text-gray-500">1</td>
                              <td className="p-4 text-gray-500">19-02-2025</td>
                              <td className="p-4 text-gray-500">N/A</td>
                              <td className="p-4 text-gray-500">N/A</td>
                              <td className="p-4">Sales</td>
                              <td className="p-4 text-gray-500">{selectedAttendee.phones[0].number}</td>
                              <td className="p-4">{selectedAttendee.name}</td>
                              <td className="p-4 text-gray-500">male</td>
                              <td className="p-4 text-gray-500 text-center">0</td>
                              <td className="p-4 text-gray-500">{selectedAttendee.location || 'N/A'}</td>
                              <td className="p-4 text-gray-500">{selectedAttendee.profession || 'N/A'}</td>
                              {/* STICKY ACTION COLUMN */}
                              <td className="p-4 text-center sticky right-0 z-10 bg-white dark:bg-slate-800 group-hover:bg-gray-50 dark:group-hover:bg-slate-800/50 transition-colors" style={{ boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}>
                                <button onClick={() => openEditHistoryModal(selectedAttendee)} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                                  <Edit className="w-4 h-4 text-gray-500" />
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* 2. ENROLLMENTS HISTORY */}
                    <div className="border rounded-lg bg-white dark:bg-slate-800 overflow-hidden" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                      <div className="flex items-center justify-between p-4 border-b bg-gray-50 dark:bg-slate-900" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                        <h4 className="font-bold text-sm" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>Enrollments History</h4>
                        <button className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                          <Plus className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                      <div className="p-8 text-center text-sm" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                        No enrollments found.
                      </div>
                    </div>

                    {/* 3. TAGS SECTION */}
                    <div className="border rounded-lg bg-white dark:bg-slate-800 overflow-hidden" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                      <div className="flex items-center justify-between p-4 border-b bg-gray-50 dark:bg-slate-900 font-bold text-sm" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                        Tags
                      </div>
                      <div className="p-4 space-y-4">
                        <select className="w-full p-2.5 rounded-md border text-sm focus:ring-2 focus:ring-blue-500 appearance-none" style={inputStyle}>
                          <option>Select a tag to add</option>
                          {availableTags.map(t => <option key={t}>{t}</option>)}
                        </select>
                        <div className="flex flex-wrap gap-2">
                          {selectedAttendee.tags.map((tag, idx) => (
                            <span key={idx} className="inline-flex items-center gap-1.5 border px-2.5 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                              {tag}
                              <MoreVertical className="w-3.5 h-3.5 text-gray-400 cursor-pointer hover:text-gray-600" />
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Tag Modal */}
          {isTagModalOpen && (
            <motion.div
              key="tag-modal-container"
              className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsTagModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl flex flex-col z-10"
                style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Apply Tag to Filtered Attendees</h3>
                  <button onClick={() => setIsTagModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5"><X className="w-5 h-5 text-gray-500" /></button>
                </div>
                <div className="mb-8">
                  <label className="block text-sm font-medium mb-2" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Select Tag</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                      value={selectedTagToApply} onChange={(e) => setSelectedTagToApply(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm appearance-none cursor-pointer"
                      style={inputStyle}
                    >
                      <option value="" disabled hidden>Select a tag...</option>
                      {availableTags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-auto">
                  <Button onClick={() => setIsTagModalOpen(false)} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</Button>
                  <Button onClick={handleApplyTag} disabled={!selectedTagToApply} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105 disabled:opacity-50" style={{ backgroundColor: '#FF6B35', color: '#ffffff' }}>Apply Tag</Button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Load Preset Modal */}
          {isLoadPresetModalOpen && (
            <motion.div
              key="preset-modal-container"
              className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsLoadPresetModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-sm rounded-2xl p-6 shadow-2xl flex flex-col z-10"
                style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Load Filter Preset</h3>
                  <button onClick={() => setIsLoadPresetModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5"><X className="w-5 h-5 text-gray-500" /></button>
                </div>
                <div className="mb-8">
                  <label className="block text-sm font-medium mb-2" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>
                    {isEditingPresetName ? 'Rename Preset' : 'Select Preset'}
                  </label>
                  <div className="relative">
                    {isEditingPresetName ? (
                      <>
                        <Edit className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input autoFocus type="text" value={editingPresetNameValue} onChange={e => setEditingPresetNameValue(e.target.value)} className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                      </>
                    ) : (
                      <>
                        <Bookmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <select value={selectedPresetId} onChange={e => setSelectedPresetId(e.target.value)} className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm appearance-none cursor-pointer" style={inputStyle}>
                          <option value="" disabled>Select a preset...</option>
                          {savedPresets.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </>
                    )}
                  </div>
                </div>
                {isEditingPresetName ? (
                  <div className="flex justify-end gap-3 mt-auto w-full">
                    <Button onClick={() => setIsEditingPresetName(false)} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</Button>
                    <Button onClick={handleSaveEditedPresetName} disabled={!editingPresetNameValue.trim()} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105 disabled:opacity-50" style={{ backgroundColor: '#3b82f6', color: '#ffffff' }}>Save Name</Button>
                  </div>
                ) : (
                  <div className="flex justify-between items-center mt-auto w-full">
                    <div className="flex gap-1">
                      <Button
                        onClick={() => {
                          const p = savedPresets.find(preset => preset.id === selectedPresetId);
                          if (p) {
                            setEditingPresetNameValue(p.name);
                            setIsEditingPresetName(true);
                          }
                        }}
                        disabled={!selectedPresetId}
                        className="p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10 disabled:opacity-50 transition-colors group"
                        style={{ backgroundColor: 'transparent', border: 'none' }}
                        title="Rename Preset"
                      >
                        <Edit className="w-4 h-4 text-blue-500 group-disabled:text-gray-400" />
                      </Button>
                      <Button
                        onClick={handleDeletePreset}
                        disabled={!selectedPresetId}
                        className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 disabled:opacity-50 transition-colors group"
                        style={{ backgroundColor: 'transparent', border: 'none' }}
                        title="Delete Preset"
                      >
                        <Trash2 className="w-4 h-4 text-red-500 group-disabled:text-gray-400" />
                      </Button>
                    </div>
                    <div className="flex gap-3">
                      <Button onClick={() => { setIsLoadPresetModalOpen(false); setIsEditingPresetName(false); }} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</Button>
                      <Button onClick={handleLoadPreset} disabled={!selectedPresetId} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105 disabled:opacity-50" style={{ backgroundColor: '#22B573', color: '#ffffff' }}>Load Preset</Button>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}

          {/* Save Preset Modal */}
          {isSavePresetModalOpen && (
            <motion.div
              key="save-preset-modal-container"
              className="fixed inset-0 z-[300] flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsSavePresetModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-sm rounded-2xl p-6 shadow-2xl flex flex-col z-10"
                style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Save Filter Preset</h3>
                  <button onClick={() => setIsSavePresetModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5"><X className="w-5 h-5 text-gray-500" /></button>
                </div>
                <div className="mb-8">
                  <label className="block text-sm font-medium mb-2" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Preset Name</label>
                  <div className="relative">
                    <Save className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input autoFocus type="text" value={newPresetName} onChange={e => setNewPresetName(e.target.value)} placeholder="e.g. VIP Attendees" className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-auto">
                  <Button onClick={() => setIsSavePresetModalOpen(false)} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</Button>
                  <Button onClick={handleSavePreset} disabled={!newPresetName.trim()} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105 disabled:opacity-50" style={{ backgroundColor: '#22B573', color: '#ffffff' }}>Save Preset</Button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* ADVANCED FILTER MODAL WITH TABS */}
          {showFilters && (
            <motion.div
              key="filter-modal-container"
              className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setShowFilters(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                className="relative w-full max-w-[1200px] max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden z-10"
                style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between p-4 border-b flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                  <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a', fontFamily: 'Inter, sans-serif' }}>
                    <Filter className="w-5 h-5 text-gray-500" /> Attendee Filters
                  </h3>
                  <button onClick={() => setShowFilters(false)} className="p-1.5 rounded-lg hover:bg-black/5">
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                {/* TABS */}
                <div className="flex gap-2 px-4 pt-2 border-b flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                  <button
                    onClick={() => setFilterTab('simple')}
                    className="px-4 py-2 transition-all duration-300 relative"
                    style={{
                      fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 600,
                      color: filterTab === 'simple' ? '#22B573' : theme === 'dark' ? '#94a3b8' : '#64748b',
                      backgroundColor: 'transparent',
                    }}
                  >
                    Simple Filters
                    {filterTab === 'simple' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#22B573] rounded-t-full" />}
                  </button>
                  <button
                    onClick={() => setFilterTab('advanced')}
                    className="px-4 py-2 transition-all duration-300 relative"
                    style={{
                      fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 600,
                      color: filterTab === 'advanced' ? '#22B573' : theme === 'dark' ? '#94a3b8' : '#64748b',
                      backgroundColor: 'transparent',
                    }}
                  >
                    Conditional Logic
                    {filterTab === 'advanced' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#22B573] rounded-t-full" />}
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-4 overflow-y-auto max-h-[60vh] custom-scrollbar flex-1">
                  {filterTab === 'simple' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3">
                      <div>
                        <span style={labelStyle}>Email</span>
                        <textarea value={filters.email || ''} onChange={(e) => setFilters({ ...filters, email: e.target.value })} rows={1} placeholder="example@mail.com" className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 resize-none" style={inputStyle} />
                      </div>
                      <div>
                        <span style={labelStyle}>Locations</span>
                        <textarea value={filters.locations || ''} onChange={(e) => setFilters({ ...filters, locations: e.target.value })} rows={1} placeholder="Mumbai, Delhi..." className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 resize-none" style={inputStyle} />
                      </div>
                      <div>
                        <span style={labelStyle}>Professions</span>
                        <textarea value={filters.professions || ''} onChange={(e) => setFilters({ ...filters, professions: e.target.value })} rows={1} placeholder="Developer..." className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 resize-none" style={inputStyle} />
                      </div>
                      <div>
                        <span style={labelStyle}>Sources</span>
                        <textarea value={filters.sources || ''} onChange={(e) => setFilters({ ...filters, sources: e.target.value })} rows={1} placeholder="Facebook Ads..." className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 resize-none" style={inputStyle} />
                      </div>

                      <div>
                        <span style={labelStyle}>Lead Type</span>
                        <select value={filters.leadType} onChange={(e) => setFilters({ ...filters, leadType: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          <option>All Types</option><option>Hot</option><option>Warm</option><option>Cold</option>
                        </select>
                      </div>
                      <div>
                        <span style={labelStyle}>Enrollments</span>
                        <select value={filters.enrollments} onChange={(e) => setFilters({ ...filters, enrollments: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          <option>Any</option><option>0</option><option>1+</option><option>3+</option>
                        </select>
                      </div>
                      <div>
                        <span style={labelStyle}>Start Date</span>
                        <input type="date" value={filters.startDate || ''} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                      </div>
                      <div>
                        <span style={labelStyle}>End Date</span>
                        <input type="date" value={filters.endDate || ''} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                      </div>

                      <div>
                        <span style={labelStyle}>Time In Session (Mins)</span>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" value={filters.minTime || ''} onChange={(e) => setFilters({ ...filters, minTime: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                          <input type="number" placeholder="Max" value={filters.maxTime || ''} onChange={(e) => setFilters({ ...filters, maxTime: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span style={labelStyle}>Webinar Reg.</span>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" value={filters.minReg || ''} onChange={(e) => setFilters({ ...filters, minReg: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                          <input type="number" placeholder="Max" value={filters.maxReg || ''} onChange={(e) => setFilters({ ...filters, maxReg: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span style={labelStyle}>Webinar Att.</span>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" value={filters.minAtt || ''} onChange={(e) => setFilters({ ...filters, minAtt: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                          <input type="number" placeholder="Max" value={filters.maxAtt || ''} onChange={(e) => setFilters({ ...filters, maxAtt: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span style={labelStyle}>Tags</span>
                        <select value={filters.tags} onChange={(e) => setFilters({ ...filters, tags: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          <option>Select Tags...</option>
                          {availableTags.map(tag => <option key={tag}>{tag}</option>)}
                        </select>
                      </div>

                      <div>
                        <span style={labelStyle}>Reminder Assigned To</span>
                        <select value={filters.reminderAssigned} onChange={(e) => setFilters({ ...filters, reminderAssigned: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          {assignedToOptions.map(opt => <option key={opt}>{opt}</option>)}
                        </select>
                      </div>
                      <div>
                        <span style={labelStyle}>Sales Assigned To</span>
                        <select value={filters.salesAssigned} onChange={(e) => setFilters({ ...filters, salesAssigned: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          {assignedToOptions.map(opt => <option key={opt}>{opt}</option>)}
                        </select>
                      </div>
                      <div>
                        <span style={labelStyle}>Reminder Last Status</span>
                        <select value={filters.reminderStatus} onChange={(e) => setFilters({ ...filters, reminderStatus: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          {reminderStatusOptions.map(opt => <option key={opt}>{opt}</option>)}
                        </select>
                      </div>
                      <div>
                        <span style={labelStyle}>Sales Last Status</span>
                        <select value={filters.salesStatus} onChange={(e) => setFilters({ ...filters, salesStatus: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          {salesStatusOptions.map(opt => <option key={opt}>{opt}</option>)}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* ADVANCED TAB */}
                  {filterTab === 'advanced' && (
                    <div className="space-y-3 max-w-4xl mx-auto">
                      <div className="mb-4 p-3 rounded-xl border" style={{ backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : '#eff6ff', borderColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : '#bfdbfe' }}>
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: 500, color: theme === 'dark' ? '#93c5fd' : '#1e40af', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="p-1 rounded bg-blue-500/20"><Filter className="w-3.5 h-3.5" /></div>
                          Use AND/OR toggles in each condition to control precise filtering logic.
                        </span>
                      </div>

                      {filterConditions.map((condition, index) => (
                        <div key={condition.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-xl border transition-all" style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                          <div className="flex items-center justify-center w-7 h-7 rounded-full shadow-sm flex-shrink-0" style={{ backgroundColor: '#22B573', color: 'white', fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: 700 }}>
                            {index + 1}
                          </div>
                          <div className="flex-1 flex flex-wrap items-center gap-2 w-full">
                            <div className="flex rounded-lg p-1 border" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#f8fafc', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                              <button onClick={() => handleUpdateCondition(condition.id, 'include', true)} className="px-2.5 py-1 rounded-md transition-all duration-300" style={{ backgroundColor: condition.include ? '#22B573' : 'transparent', color: condition.include ? 'white' : theme === 'dark' ? '#94a3b8' : '#64748b', fontFamily: 'Inter, sans-serif', fontSize: '11px', fontWeight: 600 }}>Include</button>
                              <button onClick={() => handleUpdateCondition(condition.id, 'include', false)} className="px-2.5 py-1 rounded-md transition-all duration-300" style={{ backgroundColor: !condition.include ? '#ef4444' : 'transparent', color: !condition.include ? 'white' : theme === 'dark' ? '#94a3b8' : '#64748b', fontFamily: 'Inter, sans-serif', fontSize: '11px', fontWeight: 600 }}>Exclude</button>
                            </div>
                            {index > 0 && (
                              <div className="flex rounded-lg p-1 border" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#f8fafc', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                                <button onClick={() => setFilterLogic('AND')} className="px-2.5 py-1 rounded-md transition-all duration-300" style={{ backgroundColor: filterLogic === 'AND' ? '#3b82f6' : 'transparent', color: filterLogic === 'AND' ? 'white' : theme === 'dark' ? '#94a3b8' : '#64748b', fontFamily: 'Inter, sans-serif', fontSize: '11px', fontWeight: 600 }}>AND</button>
                                <button onClick={() => setFilterLogic('OR')} className="px-2.5 py-1 rounded-md transition-all duration-300" style={{ backgroundColor: filterLogic === 'OR' ? '#3b82f6' : 'transparent', color: filterLogic === 'OR' ? 'white' : theme === 'dark' ? '#94a3b8' : '#64748b', fontFamily: 'Inter, sans-serif', fontSize: '11px', fontWeight: 600 }}>OR</button>
                              </div>
                            )}

                            <select value={condition.field} onChange={(e) => handleUpdateCondition(condition.id, 'field', e.target.value)} className="px-2 py-2 rounded-xl border focus:outline-none focus:ring-2 flex-1 min-w-[130px] cursor-pointer" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: 500 }}>
                              <option value="email">Email</option><option value="firstName">First Name</option><option value="lastName">Last Name</option>
                              <option value="phone">Phone</option><option value="assignedTo">Assigned To</option><option value="status">Status</option>
                              <option value="gender">Gender</option><option value="location">Location</option><option value="source">Source</option>
                              <option value="tags">Tags</option><option value="enrollments">Enrollments</option><option value="registeredWebinars">Reg. Webinars</option>
                              <option value="attendedWebinars">Att. Webinars</option><option value="date">Date</option>
                            </select>

                            <select value={condition.operator} onChange={(e) => handleUpdateCondition(condition.id, 'operator', e.target.value)} className="px-2 py-2 rounded-xl border focus:outline-none focus:ring-2 flex-1 min-w-[120px] cursor-pointer" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: 500 }}>
                              {getOperatorsForField(condition.field).map(op => <option key={op.value} value={op.value}>{op.label}</option>)}
                            </select>

                            <div className="flex-1 min-w-[160px]">
                              {condition.field === 'date' ? (
                                condition.operator === 'between' ? (
                                  <div className="flex items-center gap-2">
                                    <input type="date" value={condition.dateFrom || ''} onChange={(e) => handleUpdateCondition(condition.id, 'dateFrom', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
                                    <span style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: '12px' }}>to</span>
                                    <input type="date" value={condition.dateTo || ''} onChange={(e) => handleUpdateCondition(condition.id, 'dateTo', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
                                  </div>
                                ) : (
                                  <input type="date" value={condition.value || ''} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
                                )
                              ) : condition.field === 'status' ? (
                                <select value={condition.value} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2 cursor-pointer" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }}>
                                  <option value="">Select Status...</option>{reminderStatusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                              ) : condition.field === 'assignedTo' ? (
                                <select value={condition.value} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2 cursor-pointer" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }}>
                                  <option value="">Select Assignee...</option>{assignedToOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                              ) : condition.field === 'registeredWebinars' || condition.field === 'attendedWebinars' ? (
                                condition.operator === 'between' ? (
                                  <div className="flex items-center gap-2">
                                    <input type="number" placeholder="Min" value={condition.dateFrom || ''} onChange={(e) => handleUpdateCondition(condition.id, 'dateFrom', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
                                    <span style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: '12px' }}>to</span>
                                    <input type="number" placeholder="Max" value={condition.dateTo || ''} onChange={(e) => handleUpdateCondition(condition.id, 'dateTo', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
                                  </div>
                                ) : (
                                  <input type="number" placeholder="Enter number..." value={condition.value} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
                                )
                              ) : (
                                <input type="text" placeholder="Enter value..." value={condition.value} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
                              )}
                            </div>
                          </div>

                          {filterConditions.length > 1 && (
                            <button onClick={() => handleRemoveCondition(condition.id)} className="p-2 rounded-xl transition-all hover:scale-105" style={{ backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : '#fee2e2', color: '#ef4444' }}>
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}

                      <button onClick={handleAddCondition} className="mt-3 flex items-center gap-2 px-4 py-2 rounded-xl transition-all hover:shadow-md hover:scale-105" style={{ backgroundColor: '#3b82f6', color: 'white', fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 600 }}>
                        <Plus className="w-4 h-4" /> Add Condition
                      </button>
                    </div>
                  )}
                </div>

                {/* Modal Footer (Sorting & Buttons) */}
                <div className="p-4 border-t flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.5)' : '#F9FAFB' }}>
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">

                    {/* INLINE SORTING CONTROLS */}
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span style={{ ...labelStyle, marginBottom: 0 }}>Sort By:</span>
                        <select value={filters.sortBy} onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })} className="px-2 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-2 cursor-pointer" style={inputStyle}>
                          <option>Email</option><option>Name</option><option>Date Joined</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <span style={{ ...labelStyle, marginBottom: 0 }}>Order:</span>
                        <select value={filters.order} onChange={(e) => setFilters({ ...filters, order: e.target.value })} className="px-2 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-2 cursor-pointer" style={inputStyle}>
                          <option>A - Z</option><option>Z - A</option><option>Newest First</option><option>Oldest First</option>
                        </select>
                      </div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      <Button onClick={(e) => { e.preventDefault(); handleResetFilters(); }} className="px-3 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </Button>
                      <Button onClick={(e) => { e.preventDefault(); setIsSavePresetModalOpen(true); }} className="px-3 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                        <Save className="w-3.5 h-3.5" /> Save as Preset
                      </Button>
                      <Button className="px-3 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                        <Copy className="w-3.5 h-3.5" /> Copy API
                      </Button>
                      <Button onClick={() => setShowFilters(false)} className="px-4 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5" style={{ backgroundColor: 'transparent', border: 'none', color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                        Cancel
                      </Button>
                      <Button onClick={() => setShowFilters(false)} className="px-5 py-1.5 rounded-xl font-semibold transition-all hover:scale-105" style={{ backgroundColor: '#22B573', color: '#ffffff', border: 'none', boxShadow: '0 4px 10px rgba(34, 181, 115, 0.25)' }}>
                        Apply Filters
                      </Button>
                    </div>

                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        portalTarget
      )}

    </div>
  );
}