import { useState, useEffect, useRef, useMemo } from 'react';
import { Calendar, Copy, Search, ArrowLeft, Plus, Edit2, Trash2, Users, DollarSign, TrendingUp, Mail, Phone, MapPin, Clock, Eye, Upload, ArrowUpDown, ChevronUp, ChevronDown, Settings2, GripVertical, X, Save, RotateCcw, Star, } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';
import { AutoAssignmentRulesModal } from './AutoAssignmentRulesModal';
import { DynamicLeadsTable } from './DynamicLeadsTable';
import { FilterModal } from './FilterModal';
import { FilterPresetTooltip } from './FilterPresetTooltip';
import { ImportAttendeesModal } from './ImportAttendeesModal';

interface WebinarDetailPageProps {
  webinarId: number;
  webinarName: string;
  webinarDate: string;
  isSidebarCollapsed: boolean;
  onBack: () => void;
}

// Column Configuration Interface
interface ColumnConfig {
  key: string;
  label: string;
  dataKey: string;
  widthKey: string;
  sortable: boolean;
  locked: boolean; // Cannot be hidden
}

// Preset Interface
interface ColumnPreset {
  id: string;
  name: string;
  columnOrder: string[];
  columnVisibility: { [key: string]: boolean };
}

// All available columns
const ALL_COLUMNS: ColumnConfig[] = [
  { key: 'serialNo', label: 'Serial No', dataKey: 'id', widthKey: 'serialNo', sortable: true, locked: true },
  { key: 'email', label: 'Email', dataKey: 'email', widthKey: 'email', sortable: true, locked: true },
  { key: 'phone', label: 'Phone', dataKey: 'phone', widthKey: 'phone', sortable: true, locked: false },
  { key: 'assignedTo', label: 'Assigned To', dataKey: 'assignedTo', widthKey: 'assignedTo', sortable: true, locked: false },
  { key: 'firstName', label: 'First Name', dataKey: 'firstName', widthKey: 'name', sortable: true, locked: false },
  { key: 'lastName', label: 'Last Name', dataKey: 'lastName', widthKey: 'name', sortable: true, locked: false },
  { key: 'status', label: 'Status', dataKey: 'status', widthKey: 'leadStatus', sortable: true, locked: false },
  { key: 'gender', label: 'Gender', dataKey: 'gender', widthKey: 'state', sortable: true, locked: false },
  { key: 'location', label: 'Location', dataKey: 'location', widthKey: 'city', sortable: true, locked: false },
  { key: 'source', label: 'Source', dataKey: 'source', widthKey: 'leadSource', sortable: true, locked: false },
  { key: 'dateTime', label: 'Date & Time', dataKey: 'date', widthKey: 'dateAdded', sortable: true, locked: false },
  { key: 'tags', label: 'Tags', dataKey: 'tags', widthKey: 'tags', sortable: false, locked: false },
  { key: 'enrollments', label: 'Enrollments', dataKey: 'enrollments', widthKey: 'company', sortable: true, locked: false },
  { key: 'registeredWebinars', label: 'Registered Webinars', dataKey: 'registeredWebinars', widthKey: 'designation', sortable: true, locked: false },
  { key: 'attendedWebinars', label: 'Attended Webinars', dataKey: 'attendedWebinars', widthKey: 'country', sortable: true, locked: false },
  { key: 'pastWebinarDuration', label: 'Past Webinar Duration', dataKey: 'pastWebinarDuration', widthKey: 'lastActivity', sortable: true, locked: false },
  { key: 'actions', label: 'Actions', dataKey: 'actions', widthKey: 'actions', sortable: false, locked: true }
];

// Default Presets
const DEFAULT_PRESETS: ColumnPreset[] = [
  {
    id: 'all-columns',
    name: 'All Columns',
    columnOrder: ['serialNo', 'email', 'phone', 'assignedTo', 'firstName', 'lastName', 'status', 'gender', 'location', 'source', 'dateTime', 'tags', 'enrollments', 'registeredWebinars', 'attendedWebinars', 'pastWebinarDuration', 'actions'],
    columnVisibility: ALL_COLUMNS.reduce((acc, col) => ({ ...acc, [col.key]: true }), {})
  }
];

export function WebinarDetailPage({
  webinarId,
  webinarName,
  webinarDate,
  isSidebarCollapsed,
  onBack
}: WebinarDetailPageProps) {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<'REMINDER' | 'SALES' | 'ENROLLMENTS' | null>(null);
  const [showReminderDialog, setShowReminderDialog] = useState(false);
  const [editingReminder, setEditingReminder] = useState<number | null>(null);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [showAutoAssignmentModal, setShowAutoAssignmentModal] = useState(false);

  // Delete Attendee States
  const [showDeleteAttendeeDialog, setShowDeleteAttendeeDialog] = useState(false);
  const [deleteAttendeeId, setDeleteAttendeeId] = useState<number | null>(null);
  const [deleteAttendeeCode, setDeleteAttendeeCode] = useState('');
  const [deleteAttendeeInput, setDeleteAttendeeInput] = useState('');

  // Delete Filter Preset States
  const [showDeletePresetDialog, setShowDeletePresetDialog] = useState(false);
  const [deletePresetId, setDeletePresetId] = useState<string | null>(null);
  const [deletePresetCode, setDeletePresetCode] = useState('');
  const [deletePresetInput, setDeletePresetInput] = useState('');

  // Swap Fields Modal States
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swapField1, setSwapField1] = useState('');
  const [swapField2, setSwapField2] = useState('');

  // Import Attendees Modal State
  const [showImportModal, setShowImportModal] = useState(false);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Fullscreen State
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Sorting States - Default: Date & Time column, Latest first (descending) but serial #1 = oldest entry
  const [sortColumn, setSortColumn] = useState<string | null>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Excel-style Column Resize States
  const [columnWidths, setColumnWidths] = useState<{ [key: string]: number }>({
    serialNo: 80,
    name: 200,
    email: 280,
    phone: 180,
    company: 450,
    designation: 180,
    city: 150,
    state: 150,
    country: 150,
    leadSource: 180,
    assignedTo: 180,
    tags: 200,
    lastActivity: 200,
    leadStatus: 150,
    notes: 250,
    dateAdded: 200,
    whatsappStatus: 180,
    emailStatus: 180,
    actions: 150
  });
  const [resizingColumn, setResizingColumn] = useState<string | number | null>(null);
  const [resizeStartX, setResizeStartX] = useState<number>(0);
  const [resizeStartWidth, setResizeStartWidth] = useState<number>(0);

  // Column Customization States
  const [showColumnCustomizer, setShowColumnCustomizer] = useState(false);
  const [columnOrder, setColumnOrder] = useState<string[]>(['serialNo', 'email', 'phone', 'assignedTo', 'firstName', 'lastName', 'status', 'gender', 'location', 'source', 'dateTime', 'tags', 'enrollments', 'registeredWebinars', 'attendedWebinars', 'pastWebinarDuration', 'actions']);
  const [columnVisibility, setColumnVisibility] = useState<{ [key: string]: boolean }>(
    ALL_COLUMNS.reduce((acc, col) => ({ ...acc, [col.key]: true }), {})
  );
  const [savedPresets, setSavedPresets] = useState<ColumnPreset[]>(DEFAULT_PRESETS);
  const [newPresetName, setNewPresetName] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string>('all-columns');
  const [defaultPresetId, setDefaultPresetId] = useState<string>('all-columns');
  const [draggedColumn, setDraggedColumn] = useState<string | null>(null);
  const [tempColumnOrder, setTempColumnOrder] = useState<string[]>(columnOrder);
  const [tempColumnVisibility, setTempColumnVisibility] = useState<{ [key: string]: boolean }>(columnVisibility);
  const [isPresetDropdownOpen, setIsPresetDropdownOpen] = useState(false);
  const presetDropdownRef = useRef<HTMLDivElement>(null);
  const [hoveredPresetId, setHoveredPresetId] = useState<string | null>(null);
  const [clickedPresetId, setClickedPresetId] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ top?: number; bottom?: number; left?: number; right?: number }>({});
  const eyeButtonRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [filterTab, setFilterTab] = useState<'simple' | 'advanced'>('simple');

  // Filter Preset States
  const [filterPresets, setFilterPresets] = useState<Array<{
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
  }>>([]);
  // Simple Filter States - Now all are string[] for multi-value tags
  const [filterEmail, setFilterEmail] = useState<string[]>([]);
  const [filterFirstName, setFilterFirstName] = useState<string[]>([]);
  const [filterLastName, setFilterLastName] = useState<string[]>([]);
  const [filterPhone, setFilterPhone] = useState<string[]>([]);
  const [filterAssignedTo, setFilterAssignedTo] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [filterGender, setFilterGender] = useState<string[]>([]);
  const [filterLocation, setFilterLocation] = useState<string[]>([]);
  const [filterSource, setFilterSource] = useState<string[]>([]);
  const [filterTags, setFilterTags] = useState<string[]>([]);
  const [filterEnrollments, setFilterEnrollments] = useState<string[]>([]);
  const [filterMinRegisteredWebinars, setFilterMinRegisteredWebinars] = useState('');
  const [filterMaxRegisteredWebinars, setFilterMaxRegisteredWebinars] = useState('');
  const [filterMinAttendedWebinars, setFilterMinAttendedWebinars] = useState('');
  const [filterMaxAttendedWebinars, setFilterMaxAttendedWebinars] = useState('');
  const [filterMinPastMeetingDuration, setFilterMinPastMeetingDuration] = useState('');
  const [filterMaxPastMeetingDuration, setFilterMaxPastMeetingDuration] = useState('');

  // Advanced Filter States
  const [filterLogic, setFilterLogic] = useState<'AND' | 'OR'>('AND');
  const [filterConditions, setFilterConditions] = useState<Array<{
    id: number;
    field: string;
    operator: string;
    value: string;
    include: boolean;
    dateFrom?: string;
    dateTo?: string;
  }>>([
    { id: 1, field: 'email', operator: 'contains', value: '', include: true }
  ]);

  // Advanced Filter Functions - Add/Update/Remove conditions
  const handleAddCondition = () => {
    const newId = Math.max(...filterConditions.map(c => c.id), 0) + 1;
    setFilterConditions([
      ...filterConditions,
      { id: newId, field: 'email', operator: 'contains', value: '', dateFrom: '', dateTo: '', include: true }
    ]);
  };

  const handleRemoveCondition = (id: number) => {
    if (filterConditions.length > 1) {
      setFilterConditions(filterConditions.filter(c => c.id !== id));
    }
  };

  const handleUpdateCondition = (id: number, key: string, value: any) => {
    setFilterConditions(filterConditions.map(c => {
      if (c.id === id) {
        if (key === 'field') {
          const defaultOperator = getOperatorsForField(value)[0].value;
          return { ...c, [key]: value, operator: defaultOperator, value: '', dateFrom: '', dateTo: '' };
        }
        return { ...c, [key]: value };
      }
      return c;
    }));
  };

  const getOperatorsForField = (field: string) => {
    if (field === 'email' || field === 'firstName' || field === 'lastName' || field === 'phone' || field === 'location' || field === 'source' || field === 'tags' || field === 'enrollments') {
      return [
        { value: 'contains', label: 'Contains' },
        { value: 'equals', label: 'Equals' },
        { value: 'startsWith', label: 'Starts With' },
        { value: 'endsWith', label: 'Ends With' }
      ];
    } else if (field === 'status' || field === 'gender' || field === 'assignedTo') {
      return [{ value: 'equals', label: 'Equals' }];
    } else if (field === 'registeredWebinars' || field === 'attendedWebinars') {
      return [
        { value: 'equals', label: 'Equals' },
        { value: 'greaterThan', label: 'Greater Than' },
        { value: 'lessThan', label: 'Less Than' },
        { value: 'between', label: 'Between' }
      ];
    } else if (field === 'date') {
      return [
        { value: 'equals', label: 'On' },
        { value: 'before', label: 'Before' },
        { value: 'after', label: 'After' },
        { value: 'between', label: 'Between' }
      ];
    }
    return [{ value: 'contains', label: 'Contains' }];
  };

  // Load Filter Presets from LocalStorage on mount
  useEffect(() => {
    const savedFilterPresets = localStorage.getItem('webinar-filter-presets');
    if (savedFilterPresets) {
      try {
        setFilterPresets(JSON.parse(savedFilterPresets));
      } catch (error) {
        console.error('Error loading filter presets:', error);
      }
    }
  }, []);

  // Save Filter Presets to LocalStorage whenever they change
  useEffect(() => {
    if (filterPresets.length > 0) {
      localStorage.setItem('webinar-filter-presets', JSON.stringify(filterPresets));
    }
  }, [filterPresets]);

  // Close Preset Dropdown on Click Outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (presetDropdownRef.current && !presetDropdownRef.current.contains(event.target as Node)) {
        setIsPresetDropdownOpen(false);
      }
    };

    if (isPresetDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPresetDropdownOpen]);

  // Close Tooltip on Click Outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const isEyeButton = Object.values(eyeButtonRefs.current).some(ref => ref && ref.contains(target));

      if (tooltipRef.current && !tooltipRef.current.contains(target) && !isEyeButton) {
        setClickedPresetId(null);
      }
    };

    if (clickedPresetId) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [clickedPresetId]);

  // Save Current Filters as Preset
  const handleSaveFilterPreset = (name: string) => {
    if (!name.trim()) {
      toast.error('Please enter a preset name');
      return;
    }

    const newPreset = {
      id: `preset-${Date.now()}`,
      name: name.trim(),
      timestamp: Date.now(),
      filterTab,
      simpleFilters: {
        email: filterEmail,
        firstName: filterFirstName,
        lastName: filterLastName,
        phone: filterPhone,
        assignedTo: filterAssignedTo,
        status: filterStatus,
        gender: filterGender,
        location: filterLocation,
        source: filterSource,
        tags: filterTags,
        enrollments: filterEnrollments,
        minRegisteredWebinars: filterMinRegisteredWebinars,
        maxRegisteredWebinars: filterMaxRegisteredWebinars,
        minAttendedWebinars: filterMinAttendedWebinars,
        maxAttendedWebinars: filterMaxAttendedWebinars,
        minPastMeetingDuration: filterMinPastMeetingDuration,
        maxPastMeetingDuration: filterMaxPastMeetingDuration
      },
      advancedFilters: {
        logic: filterLogic,
        conditions: filterConditions
      }
    };

    setFilterPresets([...filterPresets, newPreset]);
    setShowFilters(false); // Close filter modal after saving
    toast.success(`Preset "${newPreset.name}" saved successfully!`);
  };

  // Apply Filter Preset
  const handleApplyFilterPreset = (preset: any) => {
    // Set filter tab
    setFilterTab(preset.filterTab);

    // Apply simple filters
    setFilterEmail(preset.simpleFilters.email);
    setFilterFirstName(preset.simpleFilters.firstName);
    setFilterLastName(preset.simpleFilters.lastName);
    setFilterPhone(preset.simpleFilters.phone);
    setFilterAssignedTo(preset.simpleFilters.assignedTo);
    setFilterStatus(preset.simpleFilters.status);
    setFilterGender(preset.simpleFilters.gender);
    setFilterLocation(preset.simpleFilters.location);
    setFilterSource(preset.simpleFilters.source);
    setFilterTags(preset.simpleFilters.tags);
    setFilterEnrollments(preset.simpleFilters.enrollments);
    setFilterMinRegisteredWebinars(preset.simpleFilters.minRegisteredWebinars);
    setFilterMaxRegisteredWebinars(preset.simpleFilters.maxRegisteredWebinars);
    setFilterMinAttendedWebinars(preset.simpleFilters.minAttendedWebinars);
    setFilterMaxAttendedWebinars(preset.simpleFilters.maxAttendedWebinars);
    setFilterMinPastMeetingDuration(preset.simpleFilters.minPastMeetingDuration);
    setFilterMaxPastMeetingDuration(preset.simpleFilters.maxPastMeetingDuration);

    // Apply advanced filters
    setFilterLogic(preset.advancedFilters.logic);
    setFilterConditions(preset.advancedFilters.conditions);

    setIsPresetDropdownOpen(false);
    toast.success(`Preset "${preset.name}" applied successfully!`);
  };

  // Delete Filter Preset - Show Confirmation Dialog
  const handleDeleteFilterPreset = (presetId: string) => {
    // Generate random 6-digit code
    const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
    setDeletePresetCode(randomCode);
    setDeletePresetId(presetId);
    setDeletePresetInput('');
    setShowDeletePresetDialog(true);
  };

  // Confirm Delete Filter Preset
  const confirmDeleteFilterPreset = () => {
    if (deletePresetInput === deletePresetCode && deletePresetId) {
      const preset = filterPresets.find(p => p.id === deletePresetId);
      setFilterPresets(filterPresets.filter(p => p.id !== deletePresetId));
      toast.success(`Preset "${preset?.name}" deleted successfully!`);
      setShowDeletePresetDialog(false);
      setDeletePresetId(null);
      setDeletePresetCode('');
      setDeletePresetInput('');
      // Close Filter Presets dialog after successful deletion
      setIsPresetDropdownOpen(false);
    }
  };

  // Calculate tooltip position based on available space
  const calculateTooltipPosition = (buttonElement: HTMLButtonElement) => {
    const buttonRect = buttonElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const tooltipWidth = Math.min(400, viewportWidth * 0.9);
    const tooltipHeight = 250; // Approximate tooltip height
    const margin = 16; // Margin from edges

    const position: { top?: number; bottom?: number; left?: number; right?: number } = {};

    // Calculate space available on all sides
    const spaceBelow = viewportHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;
    const spaceRight = viewportWidth - buttonRect.right;
    const spaceLeft = buttonRect.left;

    // Vertical positioning: prefer below, then above
    if (spaceBelow >= tooltipHeight + margin) {
      position.top = buttonRect.bottom + 8;
    } else if (spaceAbove >= tooltipHeight + margin) {
      position.bottom = viewportHeight - buttonRect.top + 8;
    } else {
      // Not enough space, center vertically
      position.top = Math.max(margin, (viewportHeight - tooltipHeight) / 2);
    }

    // Horizontal positioning: prefer right-aligned, then left-aligned, then centered
    if (spaceRight >= tooltipWidth + margin) {
      position.right = viewportWidth - buttonRect.right;
    } else if (spaceLeft >= tooltipWidth + margin) {
      position.left = buttonRect.left;
    } else {
      // Not enough space, center horizontally
      position.left = Math.max(margin, (viewportWidth - tooltipWidth) / 2);
    }

    return position;
  };

  // Handle tooltip hover
  const handleTooltipHover = (presetId: string, buttonElement: HTMLButtonElement | null) => {
    if (buttonElement) {
      const position = calculateTooltipPosition(buttonElement);
      setTooltipPosition(position);
      setHoveredPresetId(presetId);
    }
  };

  // Handle tooltip click
  const handleTooltipClick = (presetId: string, buttonElement: HTMLButtonElement | null) => {
    if (clickedPresetId === presetId) {
      // If already open, close it
      setClickedPresetId(null);
    } else if (buttonElement) {
      // Open new tooltip
      const position = calculateTooltipPosition(buttonElement);
      setTooltipPosition(position);
      setClickedPresetId(presetId);
    }
  };

  // Generate 300 dummy attendees data
  const generateAttendeesData = () => {
    const firstNames = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Anjali', 'Rajesh', 'Kavita', 'Suresh', 'Neha', 'Manoj', 'Pooja', 'Ravi', 'Divya', 'Karan', 'Shreya', 'Sandeep', 'Ritu', 'Anil', 'Meera', 'Vishal', 'Swati', 'Deepak', 'Anita', 'Gaurav', 'Nisha', 'Sanjay', 'Preeti', 'Arjun', 'Simran'];
    const lastNames = ['Sharma', 'Singh', 'Patel', 'Gupta', 'Kumar', 'Verma', 'Reddy', 'Nair', 'Desai', 'Yadav', 'Kapoor', 'Chopra', 'Mehta', 'Joshi', 'Mishra', 'Agarwal', 'Shah', 'Malhotra', 'Saxena', 'Pillai', 'Bhatt', 'Jain', 'Iyer', 'Rao', 'Pandey', 'Sinha', 'Bansal', 'Chauhan', 'Kulkarni', 'Ghosh'];
    const statuses = ['Interested', 'Not Interested', 'Follow-Up Required', 'Converted', 'Asked to Call Later', 'Need More Information', 'Parent/Spouse Spoke', 'Language Barrier', 'Already Purchased', 'Wants Demo', 'Number Busy', 'Switched Off', 'Not Reachable / No Network', 'No Answer', 'Call Disconnected Immediately', 'Phone Number Invalid', 'Wrong Number', 'Fake Lead', 'Do Not Call Again', 'Abusive/Misbehaved', 'Technical Issue During Call', 'Irrelevant Lead'];
    const genders = ['Male', 'Female', 'Other'];
    const sources = ['WhatsApp', 'Email', 'Website', 'Referral', 'LinkedIn', 'Facebook', 'Instagram', 'Direct'];
    const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Patna', 'Vadodara', 'Ghaziabad'];
    const assignees = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Anjali', 'Unassigned'];
    const productsList = [
      ['Digital Marketing Pro', 'SEO Mastery', 'Email Marketing 101'],
      ['Web Development', 'React Advanced'],
      ['Python Bootcamp', 'Data Science Pro', 'ML Fundamentals', 'AI Workshop'],
      ['Business Analytics'],
      ['Graphic Design Pro', 'UI/UX Mastery'],
      ['Content Writing', 'Copywriting Pro', 'Blog Writing'],
      ['Social Media Marketing'],
      ['Excel Advanced', 'Power BI Pro', 'Data Visualization', 'SQL Mastery', 'Tableau Workshop'],
      ['Photography Basics', 'Video Editing Pro'],
      ['Finance Fundamentals', 'Investment Strategy', 'Stock Trading', 'Crypto Basics'],
      []
    ];
    const tagsList = [
      ['VIP', 'Hot'],
      ['New', 'Priority'],
      ['Follow-up'],
      ['Cold'],
      ['Interested'],
      ['VIP'],
      ['Hot', 'Priority'],
      ['New'],
      [],
      ['VIP', 'Hot', 'Priority', 'Urgent', 'High-Value'], // 5 tags
      ['New', 'Follow-up', 'Interested', 'Active', 'Premium'], // 5 tags
      ['Cold', 'Low-Priority', 'Pending', 'Review', 'Callback'], // 5 tags
      ['Converted', 'VIP', 'Hot', 'Exclusive', 'Gold', 'Platinum'] // 6 tags
    ];

    const attendees = [];
    for (let i = 0; i < 300; i++) {
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i + 1}@example.com`;
      const phone = `+91 ${9000000000 + i}`;
      const assignedTo = assignees[i % assignees.length];
      const status = statuses[i % statuses.length];
      const gender = genders[i % genders.length];
      const location = locations[i % locations.length];
      const source = sources[i % sources.length];
      const day = String((i % 28) + 1).padStart(2, '0');
      const month = String(((i % 12) + 1)).padStart(2, '0');
      const year = 2025;
      const date = `${day}-${month}-${year}`;

      // Generate random time
      const hour = Math.floor(Math.random() * 12) + 1; // 1-12
      const minute = Math.floor(Math.random() * 60);
      const ampm = Math.random() > 0.5 ? 'AM' : 'PM';
      const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${ampm}`;

      const tags = tagsList[i % tagsList.length];
      const enrollments = productsList[i % productsList.length];
      const registeredWebinars = Math.floor(Math.random() * 10) + 1;
      const attendedWebinars = Math.floor(Math.random() * registeredWebinars);
      const totalMinutes = Math.floor(Math.random() * 600) + 30; // 30-630 minutes
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      const pastWebinarDuration = `${hours}h ${minutes}m`;

      // Generate past meeting duration in hh:mm format
      const meetingTotalMinutes = Math.floor(Math.random() * 180) + 15; // 15-195 minutes
      const meetingHours = Math.floor(meetingTotalMinutes / 60);
      const meetingMinutes = meetingTotalMinutes % 60;
      const pastMeetingDuration = `${String(meetingHours).padStart(2, '0')}:${String(meetingMinutes).padStart(2, '0')}`;

      attendees.push({
        id: i + 1,
        email,
        phone,
        assignedTo,
        firstName,
        lastName,
        status,
        gender,
        location,
        source,
        date,
        time,
        tags,
        enrollments,
        registeredWebinars,
        attendedWebinars,
        pastWebinarDuration,
        pastMeetingDuration
      });
    }
    return attendees;
  };

  const [attendeesData, setAttendeesData] = useState(generateAttendeesData());

  // Calculate optimal column widths based on content
  const calculateOptimalWidths = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.font = '500 13px Inter, sans-serif';

    const measureText = (text: string) => {
      return Math.ceil(ctx.measureText(text).width);
    };

    // Start with header widths
    const widths: { [key: string]: number } = {
      serialNo: Math.max(80, measureText('Serial No') + 40),
      name: Math.max(150, measureText('Name') + 40),
      email: Math.max(200, measureText('Email Address') + 40),
      phone: Math.max(150, measureText('Phone Number') + 40),
      company: Math.max(300, measureText('Enrollments') + 40),
      designation: Math.max(150, measureText('Registered Webinars') + 40),
      city: Math.max(150, measureText('Attended Webinars') + 40),
      state: Math.max(150, measureText('Past Webinar Duration') + 40),
      country: Math.max(120, measureText('Gender') + 40),
      leadSource: Math.max(150, measureText('Lead Source') + 40),
      assignedTo: Math.max(150, measureText('Assigned To') + 40),
      tags: Math.max(180, measureText('Tags') + 40),
      lastActivity: Math.max(180, measureText('Last Activity') + 40),
      leadStatus: Math.max(120, measureText('Status') + 40),
      notes: Math.max(120, measureText('Location') + 40),
      dateAdded: Math.max(180, measureText('Date Added') + 40),
      whatsappStatus: Math.max(150, measureText('WhatsApp Status') + 40),
      emailStatus: Math.max(150, measureText('Email Status') + 40),
      actions: Math.max(120, measureText('Actions') + 40)
    };

    // Sample first 50 rows for width calculation
    const sampleData = attendeesData.slice(0, 50);

    sampleData.forEach((attendee: any) => {
      // Name
      const fullName = `${attendee.firstName} ${attendee.lastName}`;
      widths.name = Math.max(widths.name, Math.min(300, measureText(fullName) + 40));

      // Email
      widths.email = Math.max(widths.email, Math.min(350, measureText(attendee.email) + 40));

      // Phone
      widths.phone = Math.max(widths.phone, Math.min(200, measureText(attendee.phone) + 40));

      // Enrollments (products)
      if (attendee.enrollments && attendee.enrollments.length > 0) {
        const productBadgesWidth = attendee.enrollments.slice(0, 3).reduce((sum: number, p: string) => {
          return sum + measureText(p) + 24;
        }, 0);
        const totalWidth = productBadgesWidth + (attendee.enrollments.length > 3 ? 50 : 0);
        widths.company = Math.max(widths.company, Math.min(600, totalWidth + 40));
      }

      // Tags
      if (attendee.tags && attendee.tags.length > 0) {
        const tagBadgesWidth = attendee.tags.slice(0, 3).reduce((sum: number, tag: string) => {
          return sum + measureText(tag) + 24;
        }, 0);
        const totalTagWidth = tagBadgesWidth + (attendee.tags.length > 3 ? 50 : 0);
        widths.tags = Math.max(widths.tags, Math.min(400, totalTagWidth + 40));
      }

      // Location
      widths.notes = Math.max(widths.notes, Math.min(200, measureText(attendee.location) + 40));

      // Source
      widths.leadSource = Math.max(widths.leadSource, Math.min(180, measureText(attendee.source) + 40));

      // Assigned To
      widths.assignedTo = Math.max(widths.assignedTo, Math.min(180, measureText(attendee.assignedTo) + 40));

      // Date + Time
      const dateTime = `${attendee.date} ${attendee.time}`;
      widths.dateAdded = Math.max(widths.dateAdded, Math.min(220, measureText(dateTime) + 40));
    });

    return widths;
  };

  // Excel-style Column Resize Handlers
  const handleMouseDownResize = (e: React.MouseEvent, columnKey: keyof typeof columnWidths) => {
    e.preventDefault();
    e.stopPropagation();
    setResizingColumn(columnKey);
    setResizeStartX(e.clientX);
    setResizeStartWidth(columnWidths[columnKey] || 150);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!resizingColumn) return;
    const diff = e.clientX - resizeStartX;
    const newWidth = Math.max(80, resizeStartWidth + diff); // Minimum 80px
    setColumnWidths(prev => ({
      ...prev,
      [resizingColumn]: newWidth
    }));
  };

  const handleMouseUp = () => {
    setResizingColumn(null);
  };

  // Add and remove event listeners for resize
  useEffect(() => {
    if (resizingColumn) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingColumn]);

  // Auto-fit all columns on initial load
  useEffect(() => {
    const timer = setTimeout(() => {
      const optimalWidths = calculateOptimalWidths();
      if (optimalWidths) {
        setColumnWidths(optimalWidths);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (presetDropdownRef.current && !presetDropdownRef.current.contains(event.target as Node)) {
        setIsPresetDropdownOpen(false);
      }
    };

    if (isPresetDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isPresetDropdownOpen]);

  // Double-click to auto-fit individual column width
  const handleDoubleClickResize = (columnKey: keyof typeof columnWidths) => {
    const optimalWidths = calculateOptimalWidths();
    if (optimalWidths && optimalWidths[columnKey]) {
      setColumnWidths(prev => ({
        ...prev,
        [columnKey]: optimalWidths[columnKey]
      }));
      toast.success('Column auto-fitted!');
    }
  };

  // Reset all column widths with auto-fit
  const handleResetColumnWidths = () => {
    const optimalWidths = calculateOptimalWidths();
    if (optimalWidths) {
      setColumnWidths(optimalWidths);
      toast.success('All columns auto-fitted!');
    }
  };

  // Load presets and default preset from localStorage on mount
  useEffect(() => {
    const storedPresets = localStorage.getItem('webinar-column-presets');
    if (storedPresets) {
      try {
        const parsed = JSON.parse(storedPresets);
        setSavedPresets([...DEFAULT_PRESETS, ...parsed]);
      } catch (e) {
        console.error('Failed to parse stored presets');
      }
    }

    // Load default preset
    const storedDefaultPreset = localStorage.getItem('webinar-default-preset');
    if (storedDefaultPreset) {
      setDefaultPresetId(storedDefaultPreset);
      setSelectedPreset(storedDefaultPreset);

      // Apply default preset
      const allPresets = [...DEFAULT_PRESETS, ...(storedPresets ? JSON.parse(storedPresets) : [])];
      const preset = allPresets.find(p => p.id === storedDefaultPreset);
      if (preset) {
        setColumnOrder(preset.columnOrder);
        setColumnVisibility(preset.columnVisibility);
      }
    }
  }, []);

  // Column Customization Handlers
  const handleOpenColumnCustomizer = () => {
    setTempColumnOrder([...columnOrder]);
    setTempColumnVisibility({ ...columnVisibility });
    setShowColumnCustomizer(true);
  };

  const handleDragStart = (columnKey: string) => {
    const column = ALL_COLUMNS.find(col => col.key === columnKey);
    if (column?.locked) return; // Don't allow dragging locked columns
    setDraggedColumn(columnKey);
  };

  // Reorder within visible columns
  const handleDragOver = (e: React.DragEvent, targetColumnKey: string) => {
    e.preventDefault();
    if (!draggedColumn || draggedColumn === targetColumnKey) return;

    const draggedVisible = tempColumnVisibility[draggedColumn];
    const targetVisible = tempColumnVisibility[targetColumnKey];

    // Only reorder if both are visible
    if (draggedVisible && targetVisible) {
      const column = ALL_COLUMNS.find(col => col.key === draggedColumn);
      const targetColumn = ALL_COLUMNS.find(col => col.key === targetColumnKey);

      // Don't allow reordering if either is locked
      if (column?.locked || targetColumn?.locked) return;

      const newOrder = [...tempColumnOrder];
      const draggedIndex = newOrder.indexOf(draggedColumn);
      const targetIndex = newOrder.indexOf(targetColumnKey);

      newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, draggedColumn);

      setTempColumnOrder(newOrder);
    }
  };

  const handleDragEnd = () => {
    setDraggedColumn(null);
  };

  // Drop zone handler for visible columns list
  const handleDropInVisible = (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedColumn) return;

    const column = ALL_COLUMNS.find(col => col.key === draggedColumn);
    if (column?.locked) return;

    // Move to visible
    setTempColumnVisibility(prev => ({
      ...prev,
      [draggedColumn]: true
    }));
    setDraggedColumn(null);
  };

  // Drop zone handler for hidden columns list
  const handleDropInHidden = (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedColumn) return;

    const column = ALL_COLUMNS.find(col => col.key === draggedColumn);
    if (column?.locked) {
      toast.error('This column cannot be hidden');
      setDraggedColumn(null);
      return;
    }

    // Move to hidden
    setTempColumnVisibility(prev => ({
      ...prev,
      [draggedColumn]: false
    }));
    setDraggedColumn(null);
  };

  // Allow drop
  const handleDragOverList = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleToggleVisibility = (columnKey: string) => {
    const column = ALL_COLUMNS.find(col => col.key === columnKey);
    if (column?.locked) {
      toast.error('This column cannot be hidden');
      return;
    }
    setTempColumnVisibility(prev => ({
      ...prev,
      [columnKey]: !prev[columnKey]
    }));
  };

  const handleMoveToVisible = (columnKey: string) => {
    setTempColumnVisibility(prev => ({
      ...prev,
      [columnKey]: true
    }));
  };

  const handleMoveToHidden = (columnKey: string) => {
    const column = ALL_COLUMNS.find(col => col.key === columnKey);
    if (column?.locked) {
      toast.error('This column cannot be hidden');
      return;
    }
    setTempColumnVisibility(prev => ({
      ...prev,
      [columnKey]: false
    }));
  };

  const handleApplyColumns = () => {
    // Ensure proper order: serialNo first, email second, actions last
    const reorderedColumns = [...tempColumnOrder];

    // Remove locked columns from their current positions
    const serialNoIndex = reorderedColumns.indexOf('serialNo');
    const emailIndex = reorderedColumns.indexOf('email');
    const actionsIndex = reorderedColumns.indexOf('actions');

    if (serialNoIndex > -1) reorderedColumns.splice(serialNoIndex, 1);
    if (emailIndex > -1) reorderedColumns.splice(emailIndex, 1);
    if (actionsIndex > -1) reorderedColumns.splice(actionsIndex, 1);

    // Reconstruct: serialNo first, email second, other columns, actions last
    const finalOrder = ['serialNo', 'email', ...reorderedColumns, 'actions'];

    setColumnOrder(finalOrder);
    setColumnVisibility(tempColumnVisibility);
    setShowColumnCustomizer(false);
    toast.success('Column arrangement applied!');
  };

  const handleResetColumns = () => {
    const defaultPreset = DEFAULT_PRESETS[0];
    setTempColumnOrder(defaultPreset.columnOrder);
    setTempColumnVisibility(defaultPreset.columnVisibility);
    toast.info('Reset to default arrangement');
  };

  const handleSavePreset = () => {
    if (!newPresetName.trim()) {
      toast.error('Please enter a preset name');
      return;
    }

    const newPreset: ColumnPreset = {
      id: `custom-${Date.now()}`,
      name: newPresetName,
      columnOrder: tempColumnOrder,
      columnVisibility: tempColumnVisibility
    };

    const customPresets = savedPresets.filter(p => !DEFAULT_PRESETS.find(dp => dp.id === p.id));
    const updatedPresets = [...DEFAULT_PRESETS, ...customPresets, newPreset];

    setSavedPresets(updatedPresets);
    setSelectedPreset(newPreset.id);

    // Save to localStorage (only custom presets)
    localStorage.setItem('webinar-column-presets', JSON.stringify([...customPresets, newPreset]));

    setNewPresetName('');
    toast.success(`Preset "${newPresetName}" saved!`);
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = savedPresets.find(p => p.id === presetId);
    if (preset) {
      setTempColumnOrder(preset.columnOrder);
      setTempColumnVisibility(preset.columnVisibility);
      setSelectedPreset(presetId);
      toast.success(`Loaded "${preset.name}"`);
    }
  };

  const handleDeletePreset = (presetId: string) => {
    const preset = savedPresets.find(p => p.id === presetId);
    if (DEFAULT_PRESETS.find(p => p.id === presetId)) {
      toast.error('Cannot delete default presets');
      return;
    }

    const updatedPresets = savedPresets.filter(p => p.id !== presetId);
    setSavedPresets(updatedPresets);

    // Update localStorage
    const customPresets = updatedPresets.filter(p => !DEFAULT_PRESETS.find(dp => dp.id === p.id));
    localStorage.setItem('webinar-column-presets', JSON.stringify(customPresets));

    if (selectedPreset === presetId) {
      setSelectedPreset('all-columns');
    }

    toast.success(`Deleted "${preset?.name}"`);
  };

  const handleSetDefaultPreset = (presetId: string) => {
    setDefaultPresetId(presetId);
    localStorage.setItem('webinar-default-preset', presetId);
    const preset = savedPresets.find(p => p.id === presetId);
    toast.success(`"${preset?.name}" set as default preset!`);
  };

  const handleImport = (data: any[]) => {
    // This is a placeholder for actual import logic
    // In a real app, this would involve sending data to the backend
    console.log('Importing data:', data);
    setShowImportModal(false);
    toast.success(`${data.length} attendees imported successfully!`);
  };

  // Get visible columns in order
  const getVisibleColumns = () => {
    // Filter out actions column (it's always last)
    const columnsWithoutActions = columnOrder.filter(key => key !== 'actions');

    // Separate visible and hidden columns (excluding actions)
    const visibleCols = columnsWithoutActions
      .filter(key => columnVisibility[key])
      .map(key => ALL_COLUMNS.find(col => col.key === key))
      .filter(Boolean) as ColumnConfig[];

    const hiddenCols = columnsWithoutActions
      .filter(key => !columnVisibility[key])
      .map(key => ALL_COLUMNS.find(col => col.key === key))
      .filter(Boolean) as ColumnConfig[];

    // Get actions column
    const actionsColumn = ALL_COLUMNS.find(col => col.key === 'actions');

    // Combine arrays and remove any duplicates by key
    const allColumns = [...visibleCols, ...hiddenCols, actionsColumn].filter(Boolean) as ColumnConfig[];

    // Remove duplicates using a Map to ensure unique keys
    const uniqueColumns = Array.from(
      new Map(allColumns.map(col => [col.key, col])).values()
    );

    return uniqueColumns;
  };

  // Sorting function
  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Sort attendees data (with filtering applied)
  const getSortedAttendees = () => {
    const dataToSort = getFilteredAttendees();
    if (!sortColumn) return dataToSort;

    const sorted = [...dataToSort].sort((a, b) => {
      let aValue = a[sortColumn as keyof typeof a];
      let bValue = b[sortColumn as keyof typeof b];

      // Special handling for date column - combine date + time for accurate sorting
      if (sortColumn === 'date') {
        // Convert date (DD-MM-YYYY) and time (HH:MM AM/PM) to comparable timestamp
        const parseDateTime = (dateStr: string, timeStr: string) => {
          const [day, month, year] = dateStr.split('-').map(Number);
          const [timePart, meridian] = timeStr.split(' ');
          const [hours, minutes] = timePart.split(':').map(Number);

          // Convert to 24-hour format
          let hour24 = hours;
          if (meridian === 'PM' && hours !== 12) hour24 += 12;
          if (meridian === 'AM' && hours === 12) hour24 = 0;

          // Create date object and return timestamp
          return new Date(year, month - 1, day, hour24, minutes).getTime();
        };

        const aTimestamp = parseDateTime(a.date, a.time);
        const bTimestamp = parseDateTime(b.date, b.time);

        return sortDirection === 'asc' ? aTimestamp - bTimestamp : bTimestamp - aTimestamp;
      }

      // Handle different data types
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });

    return sorted;
  };

  // Generate unique MongoDB-style ID based on webinarId
  const mongoId = useMemo(() => {
    // Create a deterministic 24-character hex string
    // Use a fixed or ID-based timestamp to ensure stability
    const timestamp = Math.floor(new Date('2024-01-01').getTime() / 1000).toString(16).padStart(8, '0');
    const machineId = ((webinarId * 12345) % 16777216).toString(16).padStart(6, '0');
    const processId = ((webinarId * 67890) % 65536).toString(16).padStart(4, '0');
    const counter = (webinarId * 11111).toString(16).padStart(6, '0').slice(-6);
    return `${timestamp}${machineId}${processId}${counter}`;
  }, [webinarId]);

  // Mock data for reminders
  const [reminders, setReminders] = useState([
    { id: 1, title: 'Webinar Reminder - 1 Day Before', message: 'Join us tomorrow for an exciting webinar!', date: '2025-11-10', time: '10:00 AM', status: 'Scheduled' },
    { id: 2, title: 'Webinar Reminder - 1 Hour Before', message: 'Webinar starting in 1 hour. Get ready!', date: '2025-11-11', time: '09:00 AM', status: 'Scheduled' },
    { id: 3, title: 'Post-Webinar Follow-up', message: 'Thank you for attending! Here are the resources.', date: '2025-11-12', time: '05:00 PM', status: 'Pending' },
  ]);

  // Mock data for sales
  const salesData = {
    totalRevenue: 45680,
    totalSales: 234,
    conversionRate: 23.5,
    averageTicket: 195,
    recentSales: [
      { id: 1, customerName: 'Rahul Sharma', email: 'rahul.sharma@example.com', amount: 299, date: '2025-11-08', status: 'Completed' },
      { id: 2, customerName: 'Priya Singh', email: 'priya.singh@example.com', amount: 199, date: '2025-11-07', status: 'Completed' },
      { id: 3, customerName: 'Amit Patel', email: 'amit.patel@example.com', amount: 249, date: '2025-11-07', status: 'Pending' },
      { id: 4, customerName: 'Sneha Gupta', email: 'sneha.gupta@example.com', amount: 299, date: '2025-11-06', status: 'Completed' },
      { id: 5, customerName: 'Vikram Reddy', email: 'vikram.reddy@example.com', amount: 199, date: '2025-11-06', status: 'Completed' },
    ]
  };

  // Mock data for enrollments
  const [enrollments] = useState([
    { id: 1, name: 'Rajesh Kumar', email: 'rajesh.kumar@example.com', phone: '+91 98765 43210', location: 'Mumbai, India', enrolledDate: '2025-11-01', status: 'Confirmed' },
    { id: 2, name: 'Anjali Verma', email: 'anjali.verma@example.com', phone: '+91 98765 43211', location: 'Delhi, India', enrolledDate: '2025-11-02', status: 'Confirmed' },
    { id: 3, name: 'Suresh Nair', email: 'suresh.nair@example.com', phone: '+91 98765 43212', location: 'Bangalore, India', enrolledDate: '2025-11-03', status: 'Confirmed' },
    { id: 4, name: 'Kavita Desai', email: 'kavita.desai@example.com', phone: '+91 98765 43213', location: 'Pune, India', enrolledDate: '2025-11-04', status: 'Pending' },
    { id: 5, name: 'Manoj Yadav', email: 'manoj.yadav@example.com', phone: '+91 98765 43214', location: 'Hyderabad, India', enrolledDate: '2025-11-05', status: 'Confirmed' },
    { id: 6, name: 'Neha Kapoor', email: 'neha.kapoor@example.com', phone: '+91 98765 43215', location: 'Chennai, India', enrolledDate: '2025-11-06', status: 'Confirmed' },
  ]);

  const handleAddReminder = () => {
    setEditingReminder(null);
    setReminderTitle('');
    setReminderMessage('');
    setReminderDate('');
    setReminderTime('');
    setShowReminderDialog(true);
  };

  const handleEditReminder = (reminder: any) => {
    setEditingReminder(reminder.id);
    setReminderTitle(reminder.title);
    setReminderMessage(reminder.message);
    setReminderDate(reminder.date);
    setReminderTime(reminder.time);
    setShowReminderDialog(true);
  };

  const handleSaveReminder = () => {
    if (!reminderTitle || !reminderMessage || !reminderDate || !reminderTime) {
      toast.error('Please fill all fields', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      return;
    }

    if (editingReminder) {
      setReminders(reminders.map(r =>
        r.id === editingReminder
          ? { ...r, title: reminderTitle, message: reminderMessage, date: reminderDate, time: reminderTime }
          : r
      ));
      toast.success('Reminder updated successfully!', {
        style: {
          background: '#22B573',
          color: 'white',
        },
      });
    } else {
      const newReminder = {
        id: reminders.length + 1,
        title: reminderTitle,
        message: reminderMessage,
        date: reminderDate,
        time: reminderTime,
        status: 'Scheduled'
      };
      setReminders([...reminders, newReminder]);
      toast.success('Reminder added successfully!', {
        style: {
          background: '#22B573',
          color: 'white',
        },
      });
    }

    setShowReminderDialog(false);
  };

  const handleDeleteReminder = (id: number) => {
    setReminders(reminders.filter(r => r.id !== id));
    toast.success('Reminder deleted successfully!', {
      style: {
        background: '#22B573',
        color: 'white',
      },
    });
  };

  const handleCopyWebinarId = () => {
    fallbackCopyToClipboard(mongoId, 'Webinar ID copied!');
  };

  const handleCopyWebinarName = () => {
    fallbackCopyToClipboard(webinarName, 'Webinar name copied!');
  };

  const fallbackCopyToClipboard = (text: string, successMessage: string) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        toast.success(successMessage, {
          style: {
            background: '#22B573',
            color: 'white',
          },
        });
      } else {
        toast.error('Failed to copy', {
          style: {
            background: '#ef4444',
            color: 'white',
          },
        });
      }
    } catch (err) {
      toast.error('Failed to copy', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
    }

    document.body.removeChild(textArea);
  };

  // Handle Delete Attendee with 6-digit code confirmation
  const handleDeleteAttendee = (id: number) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setDeleteAttendeeCode(code);
    setDeleteAttendeeId(id);
    setDeleteAttendeeInput('');
    setShowDeleteAttendeeDialog(true);
  };

  const confirmDeleteAttendee = () => {
    if (deleteAttendeeInput !== deleteAttendeeCode) {
      toast.error('Invalid verification code', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      return;
    }

    if (deleteAttendeeId !== null) {
      const attendeeToDelete = attendeesData.find(a => a.id === deleteAttendeeId);
      setAttendeesData(attendeesData.filter(a => a.id !== deleteAttendeeId));
      toast.success(`Attendee deleted: ${attendeeToDelete?.email || 'Unknown'}`, {
        style: {
          background: '#22B573',
          color: 'white',
        },
      });
    }

    setShowDeleteAttendeeDialog(false);
    setDeleteAttendeeId(null);
    setDeleteAttendeeCode('');
    setDeleteAttendeeInput('');
  };

  // Filter Functions
  const getFilteredAttendees = () => {
    let filtered = attendeesData;

    // Apply simple filters - Updated for array-based filters
    if (filterEmail.length > 0) {
      filtered = filtered.filter(a =>
        filterEmail.some(email => a.email.toLowerCase().includes(email.toLowerCase()))
      );
    }
    if (filterFirstName.length > 0) {
      filtered = filtered.filter(a =>
        filterFirstName.some(name => a.firstName.toLowerCase().includes(name.toLowerCase()))
      );
    }
    if (filterLastName.length > 0) {
      filtered = filtered.filter(a =>
        filterLastName.some(name => a.lastName.toLowerCase().includes(name.toLowerCase()))
      );
    }
    if (filterPhone.length > 0) {
      filtered = filtered.filter(a =>
        filterPhone.some(phone => a.phone.includes(phone))
      );
    }
    if (filterAssignedTo.length > 0) {
      filtered = filtered.filter(a => filterAssignedTo.includes(a.assignedTo));
    }
    if (filterStatus.length > 0) {
      filtered = filtered.filter(a => filterStatus.includes(a.status));
    }
    if (filterGender.length > 0) {
      filtered = filtered.filter(a => filterGender.includes(a.gender));
    }
    if (filterLocation.length > 0) {
      filtered = filtered.filter(a =>
        filterLocation.some(loc => a.location.toLowerCase().includes(loc.toLowerCase()))
      );
    }
    if (filterSource.length > 0) {
      filtered = filtered.filter(a => filterSource.includes(a.source));
    }
    if (filterTags.length > 0) {
      filtered = filtered.filter(a =>
        a.tags.some((tag: string) =>
          filterTags.some(filterTag => tag.toLowerCase().includes(filterTag.toLowerCase()))
        )
      );
    }
    if (filterEnrollments.length > 0) {
      filtered = filtered.filter(a =>
        a.enrollments.some((enrollment: string) => filterEnrollments.includes(enrollment))
      );
    }
    if (filterMinRegisteredWebinars) {
      filtered = filtered.filter(a => a.registeredWebinars >= parseInt(filterMinRegisteredWebinars));
    }
    if (filterMaxRegisteredWebinars) {
      filtered = filtered.filter(a => a.registeredWebinars <= parseInt(filterMaxRegisteredWebinars));
    }
    if (filterMinAttendedWebinars) {
      filtered = filtered.filter(a => a.attendedWebinars >= parseInt(filterMinAttendedWebinars));
    }
    if (filterMaxAttendedWebinars) {
      filtered = filtered.filter(a => a.attendedWebinars <= parseInt(filterMaxAttendedWebinars));
    }
    if (filterMinPastMeetingDuration) {
      // Convert hh:mm to minutes for comparison
      const [hours, minutes] = filterMinPastMeetingDuration.split(':').map(Number);
      if (!isNaN(hours) && !isNaN(minutes)) {
        const filterMinutes = hours * 60 + minutes;
        filtered = filtered.filter(a => {
          // Assuming pastMeetingDuration is stored as a string like "01:30"
          if (a.pastMeetingDuration) {
            const [aHours, aMinutes] = a.pastMeetingDuration.split(':').map(Number);
            if (!isNaN(aHours) && !isNaN(aMinutes)) {
              const attendeeMinutes = aHours * 60 + aMinutes;
              return attendeeMinutes >= filterMinutes;
            }
          }
          return false;
        });
      }
    }
    if (filterMaxPastMeetingDuration) {
      // Convert hh:mm to minutes for comparison
      const [hours, minutes] = filterMaxPastMeetingDuration.split(':').map(Number);
      if (!isNaN(hours) && !isNaN(minutes)) {
        const filterMaxMinutes = hours * 60 + minutes;
        filtered = filtered.filter(a => {
          // Assuming pastMeetingDuration is stored as a string like "01:30"
          if (a.pastMeetingDuration) {
            const [aHours, aMinutes] = a.pastMeetingDuration.split(':').map(Number);
            if (!isNaN(aHours) && !isNaN(aMinutes)) {
              const attendeeMinutes = aHours * 60 + aMinutes;
              return attendeeMinutes <= filterMaxMinutes;
            }
          }
          return false;
        });
      }
    }

    return filtered;
  };

  const handleResetFilters = () => {
    setFilterEmail([]);
    setFilterFirstName([]);
    setFilterLastName([]);
    setFilterPhone([]);
    setFilterAssignedTo([]);
    setFilterStatus([]);
    setFilterGender([]);
    setFilterLocation([]);
    setFilterSource([]);
    setFilterTags([]);
    setFilterEnrollments([]);
    setFilterMinRegisteredWebinars('');
    setFilterMaxRegisteredWebinars('');
    setFilterMinAttendedWebinars('');
    setFilterMaxAttendedWebinars('');
    setFilterMinPastMeetingDuration('');
    setFilterMaxPastMeetingDuration('');
    setFilterConditions([{ id: 1, field: 'email', operator: 'contains', value: '', include: true }]);
    setFilterLogic('AND');
    toast.success('Filters reset successfully!', {
      style: { background: '#22B573', color: 'white' }
    });
  };

  const handleApplyFilters = () => {
    setShowFilters(false);
    setCurrentPage(1); // Reset to first page when applying filters
    toast.success('Filters applied successfully!', {
      style: { background: '#22B573', color: 'white' }
    });
  };

  // Count active filters
  const getActiveFiltersCount = () => {
    let count = 0;
    if (filterEmail.length > 0) count++;
    if (filterFirstName.length > 0) count++;
    if (filterLastName.length > 0) count++;
    if (filterPhone.length > 0) count++;
    if (filterAssignedTo.length > 0) count++;
    if (filterStatus.length > 0) count++;
    if (filterGender.length > 0) count++;
    if (filterLocation.length > 0) count++;
    if (filterSource.length > 0) count++;
    if (filterTags.length > 0) count++;
    if (filterEnrollments.length > 0) count++;
    if (filterMinRegisteredWebinars) count++;
    if (filterMaxRegisteredWebinars) count++;
    if (filterMinAttendedWebinars) count++;
    if (filterMaxAttendedWebinars) count++;
    if (filterMinPastMeetingDuration) count++;
    if (filterMaxPastMeetingDuration) count++;
    return count;
  };

  // Pagination calculations
  const sortedAttendees = getSortedAttendees();
  const activeFiltersCount = getActiveFiltersCount();
  const totalPages = Math.ceil(sortedAttendees.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentAttendees = sortedAttendees.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // Reset to first page
  };

  // Generate page numbers for pagination with ellipsis support
  const getPageNumbers = () => {
    const pageNumbers: (number | string)[] = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Always show page 1
      pageNumbers.push(1);

      if (currentPage > 3) {
        pageNumbers.push('...');
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pageNumbers.push(i);
      }

      if (currentPage < totalPages - 2) {
        pageNumbers.push('...');
      }

      // Always show last page
      if (totalPages > 1) {
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex-1 h-full overflow-hidden"
      style={{
        backgroundColor: theme === 'dark' ? '#111827' : '#f3f4f6'
      }}
    >
      <div className="h-full flex flex-col">
        {/* Top Header with Back Button */}
        <div
          className="px-6 py-4 border-b grid grid-cols-3 items-start gap-4"
          style={{
            backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
          }}
        >
          <div className="flex items-start gap-3 justify-start">
            {/* Back Button */}
            <button
              onClick={onBack}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
              style={{
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
              }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex flex-col gap-1">
              {/* Webinar ID with Copy */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Webinar ID: {mongoId}
                </span>
                <button
                  onClick={handleCopyWebinarId}
                  className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
                  style={{
                    color: '#64748b'
                  }}
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              {/* Webinar Name */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                  }}
                >
                  Webinar Name: {webinarName}
                </span>
                <button
                  onClick={handleCopyWebinarName}
                  className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
                  style={{
                    color: '#64748b'
                  }}
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>


            </div>
          </div>

          {/* Tabs - Center */}
          <div className="flex items-center gap-1 justify-center pt-2">
            {(['REMINDER', 'SALES', 'ENROLLMENTS'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-6 py-2 transition-all duration-300 relative"
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: activeTab === tab
                    ? '#22B573'
                    : theme === 'dark' ? '#94a3b8' : '#64748b',
                  borderBottom: activeTab === tab ? '3px solid #22B573' : '3px solid transparent',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Settings Button */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => toast.success('Webhook feature coming soon!', {
                style: { background: '#22B573', color: 'white' },
              })}
              className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 flex-shrink-0"
              style={{
                backgroundColor: '#22B573',
                color: 'white',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 700,
                textAlign: 'center'
              }}
            >
              Webhook
            </button>
            <button
              onClick={() => setShowAutoAssignmentModal(true)}
              className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 flex-shrink-0"
              style={{
                backgroundColor: '#22B573',
                color: 'white',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 700,
                textAlign: 'center'
              }}
            >
              Settings
            </button>
          </div>
        </div>

        {/* Content Area with Tabs */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab Content */}
          <div
            className="flex-1 overflow-y-auto p-6"
            style={{
              backgroundColor: theme === 'dark' ? '#111827' : '#f3f4f6'
            }}
          >
            {activeTab === 'REMINDER' ? (
              <div className="w-full max-w-7xl mx-auto">
                {/* Top Buttons Row - Swap Columns, Import, and Sub-tabs */}
                <div className="flex items-center justify-between gap-3 mb-4">
                  {/* Left Side - Swap Columns and Import */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowSwapModal(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 hover:shadow-md"
                      style={{
                        backgroundColor: '#22B573',
                        color: 'white',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      Swap Columns
                    </button>
                    <button
                      onClick={() => setShowImportModal(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 hover:shadow-md"
                      style={{
                        backgroundColor: '#22B573',
                        color: 'white',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      <Upload className="w-4 h-4" />
                      Import
                    </button>
                  </div>

                  {/* Right Side - Sub-tabs: ATTENDEES, PULLBACKS, REQUESTS */}
                  <div className="flex items-center gap-1">
                    <button
                      className="px-5 py-2 transition-all duration-300 relative"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 700,
                        color: '#3b82f6',
                        borderBottom: '2px solid #3b82f6',
                        textAlign: 'center'
                      }}
                    >
                      ATTENDEES
                    </button>
                    <button
                      className="px-5 py-2 transition-all duration-300 relative flex items-center gap-2"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        borderBottom: '2px solid transparent',
                        textAlign: 'center'
                      }}
                    >
                      PULLBACKS
                      <span
                        className="px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 700
                        }}
                      >
                        0
                      </span>
                    </button>
                    <button
                      className="px-5 py-2 transition-all duration-300 relative flex items-center gap-2"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        borderBottom: '2px solid transparent',
                        textAlign: 'center'
                      }}
                    >
                      REQUESTS
                      <span
                        className="px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 700
                        }}
                      >
                        0
                      </span>
                    </button>
                  </div>
                </div>

                {/* Scrollable Container */}
                <div
                  className={isFullScreen ? "fixed inset-0 z-50 rounded-none" : "rounded-lg border"}
                  style={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                    borderColor: isFullScreen ? 'transparent' : (theme === 'dark' ? '#374151' : '#e5e7eb'),
                    minHeight: isFullScreen ? '100vh' : '750px',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  {/* Controls Section - Above Table */}
                  <div className="p-6 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                    {/* Title and Total Records */}
                    <div className="flex items-center justify-between mb-4">
                      <h3
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '20px',
                          fontWeight: 700,
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                        }}
                      >
                        Leads Table
                      </h3>
                      <div className="flex items-center gap-3">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                          }}
                        >
                          {sortedAttendees.length === attendeesData.length ? (
                            <>Total Records: <span style={{ color: '#3b82f6' }}>{attendeesData.length}</span></>
                          ) : (
                            <>
                              Showing <span style={{ color: '#22B573' }}>{sortedAttendees.length}</span> of <span style={{ color: '#3b82f6' }}>{attendeesData.length}</span> records
                            </>
                          )}
                        </span>
                        {!isFullScreen ? (
                          <button
                            onClick={() => setIsFullScreen(true)}
                            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                            title="Full Screen"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l5-5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                          </button>
                        ) : (
                          <button
                            onClick={() => setIsFullScreen(false)}
                            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                            title="Exit Full Screen"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                        <button
                          onClick={handleResetColumnWidths}
                          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                          title="Reset Column Widths (Excel-style)"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </button>
                        <button
                          onClick={handleOpenColumnCustomizer}
                          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                          title="Customize Columns"
                        >
                          <Settings2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Filters Row */}
                    <div className="flex items-center justify-between gap-4">
                      {/* Left Side - Dropdowns */}
                      <div className="flex items-center gap-3">
                        {/* Activity Dropdown */}
                        <div className="flex flex-col gap-1">
                          <label
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#64748b'
                            }}
                          >
                            Activity
                          </label>
                          <select
                            className="px-4 py-2 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            style={{
                              backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                              borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 500,
                              minWidth: '120px'
                            }}
                          >
                            <option>All</option>
                            <option>Active</option>
                            <option>Inactive</option>
                          </select>
                        </div>

                        {/* Assignment Dropdown */}
                        <div className="flex flex-col gap-1">
                          <label
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#64748b'
                            }}
                          >
                            Assignment
                          </label>
                          <select
                            className="px-4 py-2 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            style={{
                              backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                              borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 500,
                              minWidth: '120px'
                            }}
                          >
                            <option>All</option>
                            <option>Assigned</option>
                            <option>Unassigned</option>
                          </select>
                        </div>
                      </div>

                      {/* Right Side - Buttons */}
                      <div className="flex items-center gap-3 justify-between flex-1">
                        {/* Left Side - Reset Filters */}
                        <div>
                          {activeFiltersCount > 0 && (
                            <button
                              onClick={handleResetFilters}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 transition-all duration-300 hover:shadow-md"
                              style={{
                                borderColor: '#ef4444',
                                color: '#ef4444',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 600,
                                backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                                textAlign: 'center'
                              }}
                            >
                              <RotateCcw className="w-4 h-4" />
                              Reset Filters
                            </button>
                          )}
                        </div>

                        {/* Right Side - Preset & Filters Buttons */}
                        <div className="flex items-center gap-3">
                          {/* Presets Button */}
                          <div className="relative" ref={presetDropdownRef}>
                            <button
                              onClick={() => setIsPresetDropdownOpen(!isPresetDropdownOpen)}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 transition-all duration-300 hover:shadow-md"
                              style={{
                                borderColor: '#8b5cf6',
                                color: '#8b5cf6',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 600,
                                backgroundColor: theme === 'dark' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                                textAlign: 'center',
                                position: 'relative'
                              }}
                            >
                              <Star className="w-4 h-4" />
                              Presets
                            </button>

                            {/* Presets Modal Popup */}
                            {isPresetDropdownOpen && (
                              <div
                                className="fixed inset-0 flex items-center justify-center z-[9999]"
                                style={{
                                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                                  backdropFilter: 'blur(4px)'
                                }}
                                onClick={() => setIsPresetDropdownOpen(false)}
                              >
                                <div
                                  className="w-full max-w-2xl mx-4 rounded-2xl shadow-2xl border-2 overflow-hidden"
                                  style={{
                                    backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                                    borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                                    maxHeight: '90vh',
                                    display: 'flex',
                                    flexDirection: 'column'
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {/* Header */}
                                  <div className="p-6 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-3">
                                        <div
                                          className="p-3 rounded-xl"
                                          style={{
                                            backgroundColor: 'rgba(139, 92, 246, 0.1)',
                                            border: '2px solid #8b5cf6'
                                          }}
                                        >
                                          <Star className="w-6 h-6" style={{ color: '#8b5cf6' }} />
                                        </div>
                                        <div>
                                          <h3 style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '20px',
                                            fontWeight: 700,
                                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                                          }}>
                                            Filter Presets
                                          </h3>
                                          <p style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '13px',
                                            color: '#64748b',
                                            marginTop: '2px'
                                          }}>
                                            {filterPresets.length === 0 ? 'No saved presets yet' : `${filterPresets.length} saved preset${filterPresets.length > 1 ? 's' : ''}`}
                                          </p>
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => setIsPresetDropdownOpen(false)}
                                        className="p-2 rounded-lg hover:bg-opacity-80 transition-all duration-300"
                                        style={{
                                          backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6'
                                        }}
                                      >
                                        <X className="w-5 h-5" style={{ color: theme === 'dark' ? '#9ca3af' : '#64748b' }} />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Presets List */}
                                  <div className="flex-1 overflow-y-auto p-6" style={{ maxHeight: '60vh' }}>
                                    {filterPresets.length === 0 ? (
                                      <div className="flex flex-col items-center justify-center py-8">
                                        <Star className="w-12 h-12 mb-3" style={{ color: '#8b5cf6' }} />
                                        <p style={{
                                          fontFamily: 'Inter, sans-serif',
                                          fontSize: '14px',
                                          fontWeight: 600,
                                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                                        }}>
                                          No Saved Presets
                                        </p>
                                        <p style={{
                                          fontFamily: 'Inter, sans-serif',
                                          fontSize: '12px',
                                          color: '#64748b',
                                          marginTop: '4px',
                                          textAlign: 'center'
                                        }}>
                                          Save filter configurations for quick access
                                        </p>
                                      </div>
                                    ) : (
                                      <div className="space-y-2">
                                        {filterPresets.map((preset) => (
                                          <div
                                            key={preset.id}
                                            className="p-4 rounded-lg border transition-all duration-300 hover:shadow-md"
                                            style={{
                                              borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                                              backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb'
                                            }}
                                          >
                                            <div className="flex items-start justify-between gap-4">
                                              {/* Left Side - Info & Details */}
                                              <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-2">
                                                  <Star className="w-4 h-4 flex-shrink-0" style={{ color: '#8b5cf6' }} />
                                                  <h4
                                                    className="truncate"
                                                    style={{
                                                      fontFamily: 'Inter, sans-serif',
                                                      fontSize: '15px',
                                                      fontWeight: 600,
                                                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                                                    }}
                                                  >
                                                    {preset.name}
                                                  </h4>
                                                </div>

                                                <div className="flex items-center gap-2 mb-3 flex-wrap">
                                                  <span style={{
                                                    fontFamily: 'Inter, sans-serif',
                                                    fontSize: '11px',
                                                    color: '#64748b'
                                                  }}>
                                                    {new Date(preset.timestamp).toLocaleDateString('en-IN', {
                                                      day: 'numeric',
                                                      month: 'short',
                                                      year: 'numeric'
                                                    })}
                                                  </span>
                                                  <span
                                                    className="px-2 py-0.5 rounded"
                                                    style={{
                                                      fontFamily: 'Inter, sans-serif',
                                                      fontSize: '10px',
                                                      fontWeight: 600,
                                                      backgroundColor: preset.filterTab === 'simple' ? 'rgba(34, 181, 115, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                                      color: preset.filterTab === 'simple' ? '#22B573' : '#3b82f6'
                                                    }}
                                                  >
                                                    {preset.filterTab === 'simple' ? 'Simple Filter' : 'Advanced Filter'}
                                                  </span>
                                                </div>

                                                {/* Filter Details */}
                                                <div className="space-y-1">
                                                  {/* Filter Summary with Count */}
                                                  <div className="flex items-center gap-2 mb-2">
                                                    <div className="flex items-center gap-2 flex-1">
                                                      {preset.filterTab === 'simple' ? (
                                                        <>
                                                          {(() => {
                                                            let count = 0;
                                                            // Count all simple filters
                                                            if (preset.simpleFilters?.email?.length > 0) count++;
                                                            if (preset.simpleFilters?.firstName?.length > 0) count++;
                                                            if (preset.simpleFilters?.lastName?.length > 0) count++;
                                                            if (preset.simpleFilters?.phone?.length > 0) count++;
                                                            if (preset.simpleFilters?.assignedTo?.length > 0) count++;
                                                            if (preset.simpleFilters?.status?.length > 0) count++;
                                                            if (preset.simpleFilters?.gender?.length > 0) count++;
                                                            if (preset.simpleFilters?.location?.length > 0) count++;
                                                            if (preset.simpleFilters?.source?.length > 0) count++;
                                                            if (preset.simpleFilters?.tags?.length > 0) count++;
                                                            if (preset.simpleFilters?.enrollments?.length > 0) count++;
                                                            if (preset.simpleFilters?.minRegisteredWebinars) count++;
                                                            if (preset.simpleFilters?.maxRegisteredWebinars) count++;
                                                            if (preset.simpleFilters?.minAttendedWebinars) count++;
                                                            if (preset.simpleFilters?.maxAttendedWebinars) count++;
                                                            if (preset.simpleFilters?.minPastMeetingDuration) count++;
                                                            if (preset.simpleFilters?.maxPastMeetingDuration) count++;

                                                            return (
                                                              <span
                                                                className="px-2.5 py-1 rounded-full"
                                                                style={{
                                                                  backgroundColor: count > 0 ? 'rgba(34, 181, 115, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                                                                  border: `1.5px solid ${count > 0 ? '#22B573' : '#94a3b8'}`,
                                                                  color: count > 0 ? '#22B573' : '#94a3b8',
                                                                  fontFamily: 'Inter, sans-serif',
                                                                  fontSize: '11px',
                                                                  fontWeight: 700
                                                                }}
                                                              >
                                                                {count} Filter{count !== 1 ? 's' : ''} Applied
                                                              </span>
                                                            );
                                                          })()}
                                                        </>
                                                      ) : (
                                                        <span
                                                          className="px-2.5 py-1 rounded-full"
                                                          style={{
                                                            backgroundColor: preset.advancedFilters?.conditions?.length > 0 ? 'rgba(59, 130, 246, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                                                            border: `1.5px solid ${preset.advancedFilters?.conditions?.length > 0 ? '#3b82f6' : '#94a3b8'}`,
                                                            color: preset.advancedFilters?.conditions?.length > 0 ? '#3b82f6' : '#94a3b8',
                                                            fontFamily: 'Inter, sans-serif',
                                                            fontSize: '11px',
                                                            fontWeight: 700
                                                          }}
                                                        >
                                                          {preset.advancedFilters?.conditions?.length || 0} Condition{preset.advancedFilters?.conditions?.length !== 1 ? 's' : ''}
                                                        </span>
                                                      )}
                                                    </div>

                                                    {/* Eye Button with Tooltip */}
                                                    <div>
                                                      <button
                                                        ref={(el) => { eyeButtonRefs.current[preset.id] = el; }}
                                                        onClick={() => handleTooltipClick(preset.id, eyeButtonRefs.current[preset.id])}
                                                        className="p-1.5 rounded-lg transition-all duration-300 hover:shadow-md"
                                                        style={{
                                                          backgroundColor: clickedPresetId === preset.id ? 'rgba(34, 181, 115, 0.1)' : (theme === 'dark' ? '#1f2937' : '#f3f4f6'),
                                                          border: `1px solid ${clickedPresetId === preset.id ? '#22B573' : (theme === 'dark' ? '#374151' : '#e5e7eb')}`
                                                        }}
                                                        title="View filter details"
                                                      >
                                                        <Eye className="w-4 h-4" style={{ color: clickedPresetId === preset.id ? '#22B573' : '#64748b', transition: 'color 0.3s ease' }} />
                                                      </button>
                                                    </div>
                                                  </div>
                                                </div>
                                              </div>

                                              {/* Right Side - Action Buttons */}
                                              <div className="flex items-center gap-2 flex-shrink-0">
                                                <button
                                                  onClick={() => {
                                                    handleApplyFilterPreset(preset);
                                                    setIsPresetDropdownOpen(false);
                                                  }}
                                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg transition-all duration-300 hover:shadow-md"
                                                  style={{
                                                    backgroundColor: '#22B573',
                                                    color: 'white',
                                                    fontFamily: 'Inter, sans-serif',
                                                    fontSize: '13px',
                                                    fontWeight: 600,
                                                    textAlign: 'center'
                                                  }}
                                                >
                                                  Apply Filter
                                                </button>
                                                <button
                                                  onClick={() => handleDeleteFilterPreset(preset.id)}
                                                  className="p-2 rounded-lg transition-all duration-300 hover:shadow-md"
                                                  style={{
                                                    backgroundColor: theme === 'dark' ? '#4b5563' : '#f3f4f6',
                                                    color: '#ef4444'
                                                  }}
                                                >
                                                  <Trash2 className="w-4 h-4" />
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  {clickedPresetId && (() => {
                                    const preset = filterPresets.find(p => p.id === clickedPresetId);
                                    return preset ? (
                                      <div ref={tooltipRef}>
                                        <FilterPresetTooltip preset={preset} position={tooltipPosition} />
                                      </div>
                                    ) : null;
                                  })()}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Filters Button */}
                          <button
                            onClick={() => setShowFilters(true)}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 transition-all duration-300 hover:shadow-md"
                            style={{
                              borderColor: '#3b82f6',
                              color: '#3b82f6',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 600,
                              backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)',
                              textAlign: 'center',
                              position: 'relative'
                            }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                            Filters
                            {activeFiltersCount > 0 && (
                              <span
                                style={{
                                  position: 'absolute',
                                  top: '-8px',
                                  right: '-8px',
                                  backgroundColor: '#22B573',
                                  color: 'white',
                                  borderRadius: '50%',
                                  width: '22px',
                                  height: '22px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  border: '2px solid ' + (theme === 'dark' ? '#1f2937' : 'white'),
                                  boxShadow: '0 2px 8px rgba(34, 181, 115, 0.4)'
                                }}
                              >
                                {activeFiltersCount}
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Table Container with Auto Horizontal Scroll */}
                  <div
                    style={{
                      flex: 1,
                      overflowY: 'auto',
                      overflowX: 'auto',
                      maxHeight: '650px'
                    }}
                  >
                    <style>
                      {`
                        .excel-table {
                          table-layout: fixed;
                          border-collapse: collapse;
                        }
                        .excel-table th {
                          position: relative;
                          user-select: none;
                          border-right: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'};
                          border-bottom: 2px solid ${theme === 'dark' ? '#374151' : '#d1d5db'};
                        }
                        .excel-table th:hover {
                          background: ${theme === 'dark' ? 'rgba(34, 181, 115, 0.05)' : 'rgba(34, 181, 115, 0.03)'} !important;
                        }
                        .excel-table td {
                          white-space: nowrap;
                          overflow: hidden;
                          text-overflow: ellipsis;
                          border-right: 1px solid ${theme === 'dark' ? '#2d3748' : '#f1f5f9'};
                          border-bottom: 1px solid ${theme === 'dark' ? '#2d3748' : '#f1f5f9'};
                        }
                        .resize-handle {
                          position: absolute;
                          top: 0;
                          right: -3px;
                          width: 6px;
                          height: 100%;
                          cursor: col-resize;
                          z-index: 10;
                          background: transparent;
                        }
                        .resize-handle:hover {
                          background: ${theme === 'dark' ? '#22B573' : '#22B573'};
                          opacity: 0.7;
                        }
                        .resize-handle.resizing {
                          background: #22B573;
                          opacity: 1;
                        }
                      `}
                    </style>
                    <table className="w-full excel-table" style={{ minWidth: '2800px' }}>
                      <DynamicLeadsTable
                        columns={getVisibleColumns()}
                        attendees={currentAttendees}
                        columnWidths={columnWidths}
                        columnVisibility={columnVisibility}
                        sortColumn={sortColumn}
                        sortDirection={sortDirection}
                        resizingColumn={resizingColumn}
                        theme={theme}
                        indexOfFirstItem={indexOfFirstItem}
                        sortedAttendees={sortedAttendees}
                        onSort={handleSort}
                        onResizeStart={handleMouseDownResize}
                        onResizeDoubleClick={handleDoubleClickResize}
                        onDeleteClick={(id, code) => {
                          setDeleteAttendeeId(id);
                          setDeleteAttendeeCode(code);
                          setDeleteAttendeeInput('');
                          setShowDeleteAttendeeDialog(true);
                        }}
                      />
                      {/* OLD THEAD REMOVED - Now using DynamicLeadsTable */}
                      {false && <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                        <tr
                          style={{
                            backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
                            borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`
                          }}
                        >
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.serialNo}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('id')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                S.No
                              </span>
                              {sortColumn === 'id' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'serialNo' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'serialNo')}
                              onDoubleClick={() => handleDoubleClickResize('serialNo')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.email}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('email')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Email
                              </span>
                              {sortColumn === 'email' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'email' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'email')}
                              onDoubleClick={() => handleDoubleClickResize('email')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.phone}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('phone')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Phone
                              </span>
                              {sortColumn === 'phone' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'phone' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'phone')}
                              onDoubleClick={() => handleDoubleClickResize('phone')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.assignedTo}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('assignedTo')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Assigned To
                              </span>
                              {sortColumn === 'assignedTo' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'assignedTo' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'assignedTo')}
                              onDoubleClick={() => handleDoubleClickResize('assignedTo')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.name}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('firstName')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                First Name
                              </span>
                              {sortColumn === 'firstName' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'name' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'name')}
                              onDoubleClick={() => handleDoubleClickResize('name')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.name}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('lastName')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Last Name
                              </span>
                              {sortColumn === 'lastName' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'name' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'name')}
                              onDoubleClick={() => handleDoubleClickResize('name')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.leadStatus}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('status')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Status
                              </span>
                              {sortColumn === 'status' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'leadStatus' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'leadStatus')}
                              onDoubleClick={() => handleDoubleClickResize('leadStatus')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.state}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('gender')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Gender
                              </span>
                              {sortColumn === 'gender' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'state' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'state')}
                              onDoubleClick={() => handleDoubleClickResize('state')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.city}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('location')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Location
                              </span>
                              {sortColumn === 'location' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'city' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'city')}
                              onDoubleClick={() => handleDoubleClickResize('city')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.leadSource}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('source')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Source
                              </span>
                              {sortColumn === 'source' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'leadSource' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'leadSource')}
                              onDoubleClick={() => handleDoubleClickResize('leadSource')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.dateAdded}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('date')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Date & Time
                              </span>
                              {sortColumn === 'date' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'dateAdded' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'dateAdded')}
                              onDoubleClick={() => handleDoubleClickResize('dateAdded')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.tags}px` }}>
                            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                              Tags
                            </span>
                            <div
                              className={`resize-handle ${resizingColumn === 'tags' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'tags')}
                              onDoubleClick={() => handleDoubleClickResize('tags')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.company}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('enrollments')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Enrollments
                              </span>
                              {sortColumn === 'enrollments' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'company' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'company')}
                              onDoubleClick={() => handleDoubleClickResize('company')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.designation}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('registeredWebinars')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Registered Webinars
                              </span>
                              {sortColumn === 'registeredWebinars' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'designation' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'designation')}
                              onDoubleClick={() => handleDoubleClickResize('designation')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.country}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('attendedWebinars')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Attended Webinars
                              </span>
                              {sortColumn === 'attendedWebinars' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'country' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'country')}
                              onDoubleClick={() => handleDoubleClickResize('country')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th className="px-3 py-3 text-left" style={{ width: `${columnWidths.lastActivity}px` }}>
                            <div
                              className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                              onClick={() => handleSort('pastWebinarDuration')}
                            >
                              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                Total Past Webinar Duration
                              </span>
                              {sortColumn === 'pastWebinarDuration' ? (
                                sortDirection === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ArrowUpDown className="w-4 h-4 opacity-40" />
                              )}
                            </div>
                            <div
                              className={`resize-handle ${resizingColumn === 'lastActivity' ? 'resizing' : ''}`}
                              onMouseDown={(e) => handleMouseDownResize(e, 'lastActivity')}
                              onDoubleClick={() => handleDoubleClickResize('lastActivity')}
                              title="Drag to resize | Double-click to auto-fit"
                            />
                          </th>
                          <th
                            className="px-3 py-3 text-left"
                            style={{
                              width: `${columnWidths.actions}px`,
                              position: 'sticky',
                              right: 0,
                              backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
                              zIndex: 11,
                              borderLeft: `2px solid ${theme === 'dark' ? '#374151' : '#d1d5db'}`
                            }}
                          >
                            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                              Actions
                            </span>
                          </th>
                        </tr>
                      </thead>}
                      {/* OLD TBODY REMOVED - Now using DynamicLeadsTable */}
                      {false && <tbody>
                        {currentAttendees.map((attendee, index) => {
                          const statusColor = attendee.status === 'Active' ? '#22B573' : attendee.status === 'Pending' ? '#FF6B35' : attendee.status === 'Converted' ? '#3b82f6' : '#ef4444';

                          // Calculate serial number based on chronological order (oldest = #1, latest = #300)
                          // If descending (latest first), reverse the numbering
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
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {serialNumber}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.email}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.phone}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.assignedTo}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.firstName}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.lastName}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span
                                  className="px-2 py-1 rounded-full inline-block"
                                  style={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    backgroundColor: `${statusColor}20`,
                                    color: statusColor
                                  }}
                                >
                                  {attendee.status}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.gender}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.location}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.source}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.date} | {attendee.time}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <div className="flex gap-1 flex-wrap items-center">
                                  {attendee.tags.slice(0, 3).map((tag, index) => (
                                    <span
                                      key={index}
                                      className="px-2 py-1 rounded"
                                      style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '10px',
                                        fontWeight: 600,
                                        backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                                      }}
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                  {attendee.tags.length > 3 && (
                                    <span
                                      className="px-2 py-1 rounded"
                                      style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        backgroundColor: theme === 'dark' ? '#22B573' : '#22B573',
                                        color: '#ffffff'
                                      }}
                                    >
                                      +{attendee.tags.length - 3}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <div className="flex items-center gap-1.5" style={{ flexWrap: 'nowrap', overflow: 'hidden' }}>
                                  {attendee.enrollments.length === 0 ? (
                                    <span
                                      className="px-2 py-1 rounded inline-block"
                                      style={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '11px',
                                        fontWeight: 500,
                                        backgroundColor: theme === 'dark' ? '#374151' : '#f1f5f9',
                                        color: theme === 'dark' ? '#9ca3af' : '#64748b',
                                        whiteSpace: 'nowrap'
                                      }}
                                    >
                                      None
                                    </span>
                                  ) : (
                                    <>
                                      {attendee.enrollments.slice(0, 3).map((product: string, idx: number) => (
                                        <span
                                          key={idx}
                                          className="px-2 py-1 rounded inline-block"
                                          style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            backgroundColor: '#3b82f6',
                                            color: '#ffffff',
                                            whiteSpace: 'nowrap',
                                            flexShrink: 0
                                          }}
                                        >
                                          {product}
                                        </span>
                                      ))}
                                      {attendee.enrollments.length > 3 && (
                                        <span
                                          className="px-2 py-1 rounded inline-block"
                                          style={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '10px',
                                            fontWeight: 700,
                                            backgroundColor: theme === 'dark' ? '#22B573' : '#22B573',
                                            color: '#ffffff',
                                            whiteSpace: 'nowrap',
                                            flexShrink: 0
                                          }}
                                        >
                                          +{attendee.enrollments.length - 3}
                                        </span>
                                      )}
                                    </>
                                  )}
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.registeredWebinars}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.attendedWebinars}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 500, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                                  {attendee.pastWebinarDuration}
                                </span>
                              </td>
                              <td
                                className="px-3 py-3"
                                style={{
                                  position: 'sticky',
                                  right: 0,
                                  backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                                  zIndex: 1
                                }}
                              >
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleEditReminder({ id: attendee.id })}
                                    className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    style={{ color: '#3b82f6' }}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAttendee(attendee.id)}
                                    className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    style={{ color: '#ef4444' }}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>}
                    </table>
                  </div>

                  {/* Pagination Section */}
                  <div
                    className="p-4 border-t flex items-center justify-between"
                    style={{
                      backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                      borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
                    }}
                  >
                    {/* Left Side - Records Info & Show Dropdown */}
                    <div className="flex items-center gap-4">
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 500,
                          color: theme === 'dark' ? '#94a3b8' : '#64748b'
                        }}
                      >
                        Showing <span style={{ fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, attendeesData.length)}</span> of <span style={{ fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>{attendeesData.length}</span> attendees
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            color: theme === 'dark' ? '#94a3b8' : '#64748b'
                          }}
                        >
                          Show:
                        </span>
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          className="px-3 py-1.5 rounded border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          style={{
                            backgroundColor: theme === 'dark' ? '#374151' : 'white',
                            borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            width: '80px'
                          }}
                          value={itemsPerPage}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const value = parseInt(e.target.value);
                            if (value >= 1 && value <= 1000) {
                              handleItemsPerPageChange(e as any);
                            }
                            // Allow empty field for editing - validation happens on blur
                          }}
                          onBlur={(e) => {
                            const value = parseInt(e.target.value);
                            if (isNaN(value) || value < 1) {
                              setItemsPerPage(10);
                              setCurrentPage(1);
                              toast.error('Please enter a valid number (1-1000)', {
                                style: {
                                  background: '#ef4444',
                                  color: 'white',
                                },
                              });
                            } else if (value > 1000) {
                              setItemsPerPage(1000);
                              setCurrentPage(1);
                              toast.error('Maximum value is 1000', {
                                style: {
                                  background: '#ef4444',
                                  color: 'white',
                                },
                              });
                            }
                          }}
                        />
                      </div>
                    </div>

                    {/* Right Side - Pagination Controls */}
                    <div className="flex items-center gap-2">
                      {/* Previous Button */}
                      <button
                        disabled={currentPage === 1}
                        className="px-4 py-2 rounded-lg transition-all duration-200"
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#94a3b8',
                          backgroundColor: 'transparent',
                          cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                          opacity: currentPage === 1 ? 0.5 : 1
                        }}
                        onClick={() => handlePageChange(currentPage - 1)}
                      >
                        &lt; Previous
                      </button>

                      {/* Page Numbers */}
                      <div className="flex items-center gap-1">
                        {getPageNumbers().map((page, index) => {
                          if (page === '...') {
                            return (
                              <span
                                key={`ellipsis-${index}`}
                                style={{
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '14px',
                                  color: '#64748b',
                                  padding: '0 8px'
                                }}
                              >
                                ...
                              </span>
                            );
                          }
                          return (
                            <button
                              key={page}
                              className="w-10 h-10 rounded-lg transition-all duration-200 hover:shadow-md"
                              style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 600,
                                backgroundColor: page === currentPage ? '#3b82f6' : 'transparent',
                                color: page === currentPage ? 'white' : theme === 'dark' ? '#f1f5f9' : '#1e293b',
                                border: page === currentPage ? 'none' : `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                                textAlign: 'center'
                              }}
                              onClick={() => handlePageChange(page as number)}
                            >
                              {page}
                            </button>
                          );
                        })}
                      </div>

                      {/* Next Button */}
                      <button
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 rounded-lg transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                          backgroundColor: 'transparent',
                          textAlign: 'center',
                          cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                          opacity: currentPage === totalPages ? 0.5 : 1
                        }}
                        onClick={() => handlePageChange(currentPage + 1)}
                      >
                        Next &gt;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === 'SALES' ? (
              <div className="w-full max-w-7xl mx-auto">
                {/* Top Buttons Row - Swap Columns, Import, and Sub-tabs */}
                <div className="flex items-center justify-between gap-3 mb-4">
                  {/* Left Side - Swap Columns and Import */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowSwapModal(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 hover:shadow-md"
                      style={{
                        backgroundColor: '#22B573',
                        color: 'white',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      Swap Columns
                    </button>
                    <button
                      onClick={() => setShowImportModal(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 hover:shadow-md"
                      style={{
                        backgroundColor: '#22B573',
                        color: 'white',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      <Upload className="w-4 h-4" />
                      Import
                    </button>
                  </div>

                  {/* Right Side - Sub-tabs: ATTENDEES, PULLBACKS, REQUESTS */}
                  <div className="flex items-center gap-1">
                    <button
                      className="px-5 py-2 transition-all duration-300 relative"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 700,
                        color: '#3b82f6',
                        borderBottom: '2px solid #3b82f6',
                        textAlign: 'center'
                      }}
                    >
                      ATTENDEES
                    </button>
                    <button
                      className="px-5 py-2 transition-all duration-300 relative flex items-center gap-2"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        borderBottom: '2px solid transparent',
                        textAlign: 'center'
                      }}
                    >
                      PULLBACKS
                      <span
                        className="px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 700
                        }}
                      >
                        0
                      </span>
                    </button>
                    <button
                      className="px-5 py-2 transition-all duration-300 relative flex items-center gap-2"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        borderBottom: '2px solid transparent',
                        textAlign: 'center'
                      }}
                    >
                      REQUESTS
                      <span
                        className="px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '12px',
                          fontWeight: 700
                        }}
                      >
                        0
                      </span>
                    </button>
                  </div>
                </div>

                {/* Scrollable Container */}
                <div
                  className={isFullScreen ? "fixed inset-0 z-50 rounded-none" : "rounded-lg border"}
                  style={{
                    backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                    borderColor: isFullScreen ? 'transparent' : (theme === 'dark' ? '#374151' : '#e5e7eb'),
                    minHeight: isFullScreen ? '100vh' : '750px',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  {/* Controls Section - Above Table */}
                  <div className="p-6 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                    {/* Title and Total Records */}
                    <div className="flex items-center justify-between mb-4">
                      <h3
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '20px',
                          fontWeight: 700,
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                        }}
                      >
                        Sales Leads Table
                      </h3>
                      <div className="flex items-center gap-3">
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                          }}
                        >
                          {sortedAttendees.length === attendeesData.length ? (
                            <>Total Records: <span style={{ color: '#3b82f6' }}>{attendeesData.length}</span></>
                          ) : (
                            <>
                              Showing <span style={{ color: '#22B573' }}>{sortedAttendees.length}</span> of <span style={{ color: '#3b82f6' }}>{attendeesData.length}</span> records
                            </>
                          )}
                        </span>
                        {!isFullScreen ? (
                          <button
                            onClick={() => setIsFullScreen(true)}
                            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                            title="Full Screen"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l5-5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                          </button>
                        ) : (
                          <button
                            onClick={() => setIsFullScreen(false)}
                            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                            title="Exit Full Screen"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                        <button
                          onClick={handleResetColumnWidths}
                          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                          title="Reset Column Widths (Excel-style)"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </button>
                        <button
                          onClick={handleOpenColumnCustomizer}
                          className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
                          title="Customize Columns"
                        >
                          <Settings2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Filters Row */}
                    <div className="flex items-center justify-between gap-4">
                      {/* Left Side - Dropdowns */}
                      <div className="flex items-center gap-3">
                        {/* Activity Dropdown */}
                        <div className="flex flex-col gap-1">
                          <label
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#64748b'
                            }}
                          >
                            Activity
                          </label>
                          <select
                            className="px-4 py-2 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            style={{
                              backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                              borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 500,
                              minWidth: '120px'
                            }}
                          >
                            <option>All</option>
                            <option>Active</option>
                            <option>Inactive</option>
                          </select>
                        </div>

                        {/* Assignment Dropdown */}
                        <div className="flex flex-col gap-1">
                          <label
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#64748b'
                            }}
                          >
                            Assignment
                          </label>
                          <select
                            className="px-4 py-2 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            style={{
                              backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                              borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 500,
                              minWidth: '120px'
                            }}
                          >
                            <option>All</option>
                            <option>Assigned</option>
                            <option>Unassigned</option>
                          </select>
                        </div>
                      </div>

                      {/* Right Side - Buttons */}
                      <div className="flex items-center gap-3 justify-between flex-1">
                        {/* Left Side - Reset Filters */}
                        <div>
                          {activeFiltersCount > 0 && (
                            <button
                              onClick={handleResetFilters}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 transition-all duration-300 hover:shadow-md"
                              style={{
                                borderColor: '#ef4444',
                                color: '#ef4444',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 600,
                                backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                                textAlign: 'center'
                              }}
                            >
                              <RotateCcw className="w-4 h-4" />
                              Reset Filters
                            </button>
                          )}
                        </div>

                        {/* Right Side - Preset & Filters Buttons */}
                        <div className="flex items-center gap-3">
                          {/* Presets Button */}
                          <div className="relative" ref={presetDropdownRef}>
                            <button
                              onClick={() => setIsPresetDropdownOpen(!isPresetDropdownOpen)}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 transition-all duration-300 hover:shadow-md"
                              style={{
                                borderColor: '#8b5cf6',
                                color: '#8b5cf6',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 600,
                                backgroundColor: theme === 'dark' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.05)',
                                textAlign: 'center',
                                position: 'relative'
                              }}
                            >
                              <Star className="w-4 h-4" />
                              Presets
                            </button>
                          </div>

                          {/* Filters Button */}
                          <button
                            onClick={() => setShowFilters(true)}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 transition-all duration-300 hover:shadow-md relative"
                            style={{
                              borderColor: '#22B573',
                              color: '#22B573',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 600,
                              backgroundColor: theme === 'dark' ? 'rgba(34, 181, 115, 0.1)' : 'rgba(34, 181, 115, 0.05)',
                              textAlign: 'center'
                            }}
                          >
                            <Search className="w-4 h-4" />
                            Filters
                            {activeFiltersCount > 0 && (
                              <span
                                className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: '#ef4444',
                                  color: 'white',
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '11px',
                                  fontWeight: 700
                                }}
                              >
                                {activeFiltersCount}
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Table Section */}
                  <div className="flex-1 overflow-auto">
                    <style>
                      {`
                        .resize-handle {
                          position: absolute;
                          top: 0;
                          right: 0;
                          width: 5px;
                          height: 100%;
                          cursor: col-resize;
                          background: transparent;
                          z-index: 20;
                          transition: background 0.15s ease;
                        }
                        .resize-handle:hover {
                          background: ${theme === 'dark' ? '#22B573' : '#22B573'};
                          opacity: 0.7;
                        }
                        .resize-handle.resizing {
                          background: #22B573;
                          opacity: 1;
                        }
                      `}
                    </style>
                    <table className="w-full excel-table" style={{ minWidth: '2800px' }}>
                      <DynamicLeadsTable
                        columns={getVisibleColumns()}
                        attendees={currentAttendees}
                        columnWidths={columnWidths}
                        columnVisibility={columnVisibility}
                        sortColumn={sortColumn}
                        sortDirection={sortDirection}
                        resizingColumn={resizingColumn}
                        theme={theme}
                        indexOfFirstItem={indexOfFirstItem}
                        sortedAttendees={sortedAttendees}
                        onSort={handleSort}
                        onResizeStart={handleMouseDownResize}
                        onResizeDoubleClick={handleDoubleClickResize}
                        onDeleteClick={(id, code) => {
                          setDeleteAttendeeId(id);
                          setDeleteAttendeeCode(code);
                          setDeleteAttendeeInput('');
                          setShowDeleteAttendeeDialog(true);
                        }}
                      />
                    </table>
                  </div>

                  {/* Pagination Section - Below Table */}
                  <div className="p-6 border-t" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                    {/* Pagination Controls */}
                    <div className="flex items-center justify-between">
                      {/* Left Side - Items per Page */}
                      <div className="flex items-center gap-2">
                        <label
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                          }}
                        >
                          Show:
                        </label>
                        <select
                          value={itemsPerPage}
                          onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                          }}
                          className="px-3 py-1.5 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          style={{
                            backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                            borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500
                          }}
                        >
                          <option value={10}>10</option>
                          <option value={25}>25</option>
                          <option value={50}>50</option>
                          <option value={100}>100</option>
                        </select>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            color: '#64748b'
                          }}
                        >
                          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedAttendees.length)} of {sortedAttendees.length}
                        </span>
                      </div>

                      {/* Right Side - Page Navigation */}
                      <div className="flex items-center gap-2">
                        <button
                          disabled={currentPage === 1}
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                            backgroundColor: 'transparent',
                            textAlign: 'center',
                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                            opacity: currentPage === 1 ? 0.5 : 1
                          }}
                          onClick={() => handlePageChange(currentPage - 1)}
                        >
                          &lt; Previous
                        </button>
                        {getPageNumbers().map((page, index) => {
                          if (page === '...') {
                            return (
                              <span
                                key={`ellipsis-${index}`}
                                style={{
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '14px',
                                  color: '#64748b',
                                  padding: '6px 12px'
                                }}
                              >
                                ...
                              </span>
                            );
                          }
                          return (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page as number)}
                              style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 600,
                                color: currentPage === page ? 'white' : (theme === 'dark' ? '#f1f5f9' : '#1e293b'),
                                backgroundColor: currentPage === page ? '#22B573' : 'transparent',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                textAlign: 'center'
                              }}
                            >
                              {page}
                            </button>
                          );
                        })}
                        <button
                          disabled={currentPage === totalPages}
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                            backgroundColor: 'transparent',
                            textAlign: 'center',
                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                            opacity: currentPage === totalPages ? 0.5 : 1
                          }}
                          onClick={() => handlePageChange(currentPage + 1)}
                        >
                          Next &gt;
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === 'ENROLLMENTS' ? (
              <div className="flex items-center justify-center h-full">
                <p style={{ color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>Enrollments Content</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <Search className="w-16 h-16 mb-4" style={{ color: '#22B573' }} />
                <h3 style={{ fontFamily: 'Inter, sans-serif', fontSize: '20px', fontWeight: 700, color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>
                  No Tab Selected
                </h3>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', color: '#64748b', marginTop: '8px' }}>
                  Please select a tab to view content
                </p>
              </div>
            )}
          </div>

          {/* Column Customizer Modal */}
          {showColumnCustomizer && (
            <div
              className="fixed inset-0 flex items-center justify-center z-[9999]"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(4px)'
              }}
              onClick={() => setShowColumnCustomizer(false)}
            >
              <div
                className="w-full max-w-4xl mx-4 rounded-2xl shadow-2xl border-2 overflow-hidden"
                style={{
                  backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                  maxHeight: '90vh',
                  display: 'flex',
                  flexDirection: 'column'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Rest of Column Customizer */}
                <div className="p-6 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="p-3 rounded-xl"
                        style={{
                          backgroundColor: 'rgba(34, 181, 115, 0.1)',
                          border: '2px solid #22B573'
                        }}
                      >
                        <Settings2 className="w-6 h-6" style={{ color: '#22B573' }} />
                      </div>
                      <div>
                        <h3 style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '20px',
                          fontWeight: 700,
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                        }}>
                          Customize Columns
                        </h3>
                        <p style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '13px',
                          color: '#64748b',
                          marginTop: '2px'
                        }}>
                          Drag to reorder • Toggle visibility • Create presets
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowColumnCustomizer(false)}
                      className="p-2 rounded-lg hover:bg-opacity-80 transition-all duration-300"
                      style={{
                        backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6'
                      }}
                    >
                      <X className="w-5 h-5" style={{ color: theme === 'dark' ? '#9ca3af' : '#64748b' }} />
                    </button>
                  </div>
                </div>

                {/* Column List */}
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="space-y-2">
                    {tempColumnOrder.map((columnKey, index) => {
                      const column = ALL_COLUMNS.find(c => c.key === columnKey);
                      if (!column) return null;

                      return (
                        <div
                          key={column.key}
                          className="flex items-center gap-3 p-3 rounded-lg border"
                          style={{
                            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                            backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb'
                          }}
                        >
                          <GripVertical className="w-5 h-5" style={{ color: '#64748b' }} />
                          <span
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 500,
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              flex: 1
                            }}
                          >
                            {column.label}
                          </span>
                          {column.locked ? (
                            <span
                              style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#64748b',
                                backgroundColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                                padding: '2px 8px',
                                borderRadius: '4px'
                              }}
                            >
                              LOCKED
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                setTempColumnVisibility({
                                  ...tempColumnVisibility,
                                  [column.key]: !tempColumnVisibility[column.key]
                                });
                              }}
                              className="px-3 py-1 rounded transition-all duration-200"
                              style={{
                                backgroundColor: tempColumnVisibility[column.key]
                                  ? '#22B573'
                                  : (theme === 'dark' ? '#4b5563' : '#e5e7eb'),
                                color: tempColumnVisibility[column.key]
                                  ? 'white'
                                  : (theme === 'dark' ? '#9ca3af' : '#64748b'),
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '12px',
                                fontWeight: 600
                              }}
                            >
                              {tempColumnVisibility[column.key] ? 'Visible' : 'Hidden'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t flex items-center justify-between gap-4" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                  <button
                    onClick={() => setShowColumnCustomizer(false)}
                    className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:opacity-80"
                    style={{
                      backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 600,
                      textAlign: 'center'
                    }}
                  >
                    Cancel
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleResetColumns}
                      className="px-6 py-2.5 rounded-lg border-2 transition-all duration-300 hover:shadow-md flex items-center gap-2"
                      style={{
                        borderColor: '#ef4444',
                        color: '#ef4444',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                        textAlign: 'center'
                      }}
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset to Default
                    </button>

                    <button
                      onClick={handleApplyColumns}
                      className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:opacity-90 flex items-center gap-2"
                      style={{
                        backgroundColor: '#22B573',
                        color: 'white',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      <Save className="w-4 h-4" />
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Swap Attendee Fields Modal */}
          {showSwapModal && (
            <div
              className="fixed inset-0 flex items-center justify-center z-[9999]"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(4px)'
              }}
              onClick={() => setShowSwapModal(false)}
            >
              <div
                className="w-full max-w-md mx-4 rounded-2xl shadow-2xl border-2 overflow-hidden"
                style={{
                  backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="px-6 py-4 border-b grid grid-cols-3 items-start gap-4" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                  {/* Empty left space for alignment */}
                  <div></div>

                  {/* Center: Title */}
                  <div className="flex flex-col items-center">
                    <h3 style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '18px',
                      fontWeight: 700,
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                      textAlign: 'center'
                    }}>
                      Swap Columns
                    </h3>
                    <p style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '12px',
                      color: '#64748b',
                      marginTop: '4px',
                      textAlign: 'center'
                    }}>
                      Exchange data between fields
                    </p>
                  </div>

                  {/* Right: Close button */}
                  <div className="flex justify-end">
                    <button
                      onClick={() => setShowSwapModal(false)}
                      className="p-2 rounded-lg hover:bg-opacity-80 transition-all duration-300"
                      style={{
                        backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6'
                      }}
                    >
                      <X className="w-5 h-5" style={{ color: theme === 'dark' ? '#9ca3af' : '#64748b' }} />
                    </button>
                  </div>
                </div>

                {/* Warning Message */}
                <div
                  style={{
                    padding: '12px 16px',
                    backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                    borderLeft: '4px solid #ef4444',
                    margin: '16px 24px'
                  }}
                >
                  <p style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: '#ef4444',
                    lineHeight: '1.5'
                  }}>
                    <strong>Warning:</strong> This will swap all data between the selected fields for all leads. This action cannot be undone.
                  </p>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                  {/* Field 1 */}
                  <div>
                    <label
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        display: 'block',
                        marginBottom: '8px'
                      }}
                    >
                      First Field
                    </label>
                    <select
                      value={swapField1}
                      onChange={(e) => setSwapField1(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border transition-all duration-200"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        backgroundColor: theme === 'dark' ? '#374151' : 'white',
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db'
                      }}
                    >
                      <option value="">Select field...</option>
                      {ALL_COLUMNS.filter(col => !col.locked && col.key !== 'serialNo').map(col => (
                        <option key={col.key} value={col.key}>{col.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Swap Icon */}
                  <div className="flex justify-center">
                    <div className="p-2 rounded-full" style={{ backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6' }}>
                      <svg className="w-5 h-5" style={{ color: '#22B573' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                      </svg>
                    </div>
                  </div>

                  {/* Field 2 */}
                  <div>
                    <label
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        display: 'block',
                        marginBottom: '8px'
                      }}
                    >
                      Second Field
                    </label>
                    <select
                      value={swapField2}
                      onChange={(e) => setSwapField2(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border transition-all duration-200"
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        backgroundColor: theme === 'dark' ? '#374151' : 'white',
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db'
                      }}
                    >
                      <option value="">Select field...</option>
                      {ALL_COLUMNS.filter(col => !col.locked && col.key !== 'serialNo' && col.key !== swapField1).map(col => (
                        <option key={col.key} value={col.key}>{col.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t flex items-center justify-between gap-4" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                  <button
                    onClick={() => {
                      setShowSwapModal(false);
                      setSwapField1('');
                      setSwapField2('');
                    }}
                    className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:opacity-80"
                    style={{
                      backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 600,
                      textAlign: 'center'
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    onClick={() => {
                      if (swapField1 && swapField2) {
                        // Handle swap logic here
                        toast.success(`Swapped ${swapField1} ↔ ${swapField2}`);
                        setShowSwapModal(false);
                        setSwapField1('');
                        setSwapField2('');
                      }
                    }}
                    disabled={!swapField1 || !swapField2 || swapField1 === swapField2}
                    className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:opacity-90"
                    style={{
                      backgroundColor: '#22B573',
                      color: 'white',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 600,
                      opacity: (!swapField1 || !swapField2 || swapField1 === swapField2) ? 0.5 : 1,
                      cursor: (!swapField1 || !swapField2 || swapField1 === swapField2) ? 'not-allowed' : 'pointer',
                      textAlign: 'center'
                    }}
                  >
                    Swap Fields
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Import Attendees Modal */}
          {showImportModal && (
            <ImportAttendeesModal
              isOpen={showImportModal}
              onClose={() => setShowImportModal(false)}
              onImport={handleImport}
            />
          )}

          {/* Auto-Assignment Rules Modal */}
          {showAutoAssignmentModal && (
            <AutoAssignmentRulesModal
              isOpen={showAutoAssignmentModal}
              onClose={() => setShowAutoAssignmentModal(false)}
            />
          )}
        </div>
      </div>

      {/* Auto Assignment Rules Modal */}
      <AutoAssignmentRulesModal
        isOpen={showAutoAssignmentModal}
        onClose={() => setShowAutoAssignmentModal(false)}
      />

      {/* Column Customizer Modal */}
      {showColumnCustomizer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
          onClick={() => setShowColumnCustomizer(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-4xl rounded-xl shadow-2xl overflow-hidden"
            style={{
              backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
              height: 'auto',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="px-5 py-3 border-b flex items-center justify-between"
              style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}
            >
              <div className="flex items-center gap-2.5">
                <Settings2 className="w-5 h-5" style={{ color: '#22B573' }} />
                <h2
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '18px',
                    fontWeight: 700,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                  }}
                >
                  Customize Columns
                </h2>
              </div>
              <button
                onClick={() => setShowColumnCustomizer(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 px-5 py-3 overflow-hidden">
              {/* Load Preset Section */}
              <div className="mb-3">
                <label
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                    marginBottom: '6px',
                    display: 'block'
                  }}
                >
                  Load Preset
                </label>
                <div className="flex items-center gap-2.5">
                  <div ref={presetDropdownRef} style={{ width: '480px', position: 'relative', flexShrink: 0 }}>
                    <button
                      onClick={() => setIsPresetDropdownOpen(!isPresetDropdownOpen)}
                      className="w-full px-3 py-2 rounded-lg border transition-all focus:outline-none"
                      style={{
                        backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                        borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 500,
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer'
                      }}
                    >
                      <span>
                        {savedPresets.find(p => p.id === selectedPreset)?.name || 'Select Preset'}
                      </span>
                      <ChevronUp
                        className="w-4 h-4 transition-transform"
                        style={{
                          transform: isPresetDropdownOpen ? 'rotate(0deg)' : 'rotate(180deg)',
                          color: theme === 'dark' ? '#9ca3af' : '#6b7280'
                        }}
                      />
                    </button>

                    {isPresetDropdownOpen && (
                      <div
                        className="absolute top-full left-0 w-full mt-1 rounded-lg border overflow-hidden z-50"
                        style={{
                          backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                          borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                          boxShadow: theme === 'dark'
                            ? '0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.3)'
                            : '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                          maxHeight: '200px',
                          overflowY: 'auto'
                        }}
                      >
                        {savedPresets.map(preset => (
                          <button
                            key={preset.id}
                            onClick={() => {
                              handleLoadPreset(preset.id);
                              setIsPresetDropdownOpen(false);
                            }}
                            className="w-full px-3 py-2 transition-colors"
                            style={{
                              backgroundColor: selectedPreset === preset.id
                                ? (theme === 'dark' ? '#374151' : '#f3f4f6')
                                : 'transparent',
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '13px',
                              fontWeight: selectedPreset === preset.id ? 600 : 400,
                              textAlign: 'left',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'block'
                            }}
                            onMouseEnter={(e) => {
                              if (selectedPreset !== preset.id) {
                                e.currentTarget.style.backgroundColor = theme === 'dark' ? '#374151' : '#f9fafb';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (selectedPreset !== preset.id) {
                                e.currentTarget.style.backgroundColor = 'transparent';
                              }
                            }}
                          >
                            {preset.id === defaultPresetId ? '⭐ ' : ''}{preset.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleSetDefaultPreset(selectedPreset)}
                    className="px-3.5 py-2 rounded-lg transition-all border-2 whitespace-nowrap"
                    style={{
                      background: selectedPreset === defaultPresetId
                        ? 'linear-gradient(135deg, #22B573 0%, #1a9460 100%)'
                        : 'transparent',
                      color: selectedPreset === defaultPresetId ? 'white' : '#3b82f6',
                      borderColor: selectedPreset === defaultPresetId ? '#22B573' : '#3b82f6',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '12px',
                      fontWeight: 600,
                      textAlign: 'center',
                      boxShadow: selectedPreset === defaultPresetId
                        ? '0 4px 6px -1px rgba(34, 181, 115, 0.3), 0 2px 4px -1px rgba(34, 181, 115, 0.2)'
                        : 'none',
                      flexShrink: 0,
                      minWidth: '100px'
                    }}
                    title={selectedPreset === defaultPresetId ? 'Current Default' : 'Set as Default'}
                    onMouseEnter={(e) => {
                      if (selectedPreset !== defaultPresetId) {
                        e.currentTarget.style.backgroundColor = '#eff6ff';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedPreset !== defaultPresetId) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    {selectedPreset === defaultPresetId ? '⭐ Default' : 'Set Default'}
                  </button>
                  {!DEFAULT_PRESETS.find(p => p.id === selectedPreset) && (
                    <button
                      onClick={() => handleDeletePreset(selectedPreset)}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-all border-2 border-transparent hover:border-red-200"
                      style={{
                        color: '#ef4444',
                        boxShadow: '0 2px 4px -1px rgba(239, 68, 68, 0.1)',
                        flexShrink: 0,
                        minWidth: '40px'
                      }}
                      title="Delete Preset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Dual-Column Layout: Visible vs Hidden */}
              <div className="mb-3">
                <div className="mb-2">
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '11px',
                      color: '#64748b'
                    }}
                  >
                    Drag columns between lists • Reorder within Visible Columns
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Left Column: Visible Columns */}
                  <div>
                    <label
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        marginBottom: '6px',
                        display: 'block'
                      }}
                    >
                      Visible Columns ({Object.values(tempColumnVisibility).filter(v => v).length})
                    </label>
                    <div
                      className="border rounded-lg overflow-y-auto overflow-x-hidden"
                      onDragOver={handleDragOverList}
                      onDrop={handleDropInVisible}
                      style={{
                        borderColor: theme === 'dark' ? '#22B573' : '#22B573',
                        borderWidth: '2px',
                        maxHeight: '240px',
                        backgroundColor: theme === 'dark' ? '#1f2937' : '#f9fafb'
                      }}
                    >
                      {tempColumnOrder.filter(key => tempColumnVisibility[key]).map((columnKey, index) => {
                        const column = ALL_COLUMNS.find(col => col.key === columnKey);
                        if (!column) return null;

                        const isDragging = draggedColumn === columnKey;

                        return (
                          <div
                            key={columnKey}
                            draggable={!column.locked}
                            onDragStart={() => handleDragStart(columnKey)}
                            onDragOver={(e) => handleDragOver(e, columnKey)}
                            onDragEnd={handleDragEnd}
                            className="flex items-center gap-2 px-2.5 py-2 border-b last:border-b-0 transition-all"
                            style={{
                              backgroundColor: isDragging
                                ? (theme === 'dark' ? '#374151' : '#e5e7eb')
                                : (theme === 'dark' ? '#1f2937' : 'white'),
                              borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                              opacity: isDragging ? 0.5 : 1,
                              cursor: column.locked ? 'default' : 'grab'
                            }}
                          >
                            {/* Position Number */}
                            <span
                              style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '11px',
                                fontWeight: 700,
                                color: '#22B573',
                                minWidth: '18px'
                              }}
                            >
                              {index + 1}.
                            </span>

                            {/* Drag Handle */}
                            <div style={{ color: column.locked ? '#9ca3af' : '#64748b' }}>
                              {column.locked ? (
                                <div className="w-3.5 h-3.5" />
                              ) : (
                                <GripVertical className="w-3.5 h-3.5" />
                              )}
                            </div>

                            {/* Column Label */}
                            <span
                              style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '12px',
                                fontWeight: 500,
                                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                                flex: 1
                              }}
                            >
                              {column.label}
                              {column.locked && (
                                <span
                                  style={{
                                    marginLeft: '4px',
                                    fontSize: '9px',
                                    color: '#64748b',
                                    fontWeight: 600
                                  }}
                                >
                                  (LOCKED)
                                </span>
                              )}
                            </span>

                            {/* Hide Button */}
                            {!column.locked && (
                              <button
                                onClick={() => handleMoveToHidden(columnKey)}
                                className="p-0.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                title="Hide Column"
                              >
                                <X className="w-3.5 h-3.5" style={{ color: '#ef4444' }} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Column: Hidden Columns */}
                  <div>
                    <label
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        marginBottom: '6px',
                        display: 'block'
                      }}
                    >
                      Hidden Columns ({Object.values(tempColumnVisibility).filter(v => !v).length})
                    </label>
                    <div
                      className="border rounded-lg overflow-y-auto overflow-x-hidden"
                      onDragOver={handleDragOverList}
                      onDrop={handleDropInHidden}
                      style={{
                        borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db',
                        borderWidth: '2px',
                        height: '240px',
                        backgroundColor: theme === 'dark' ? '#1f2937' : '#f9fafb'
                      }}
                    >
                      {tempColumnOrder.filter(key => !tempColumnVisibility[key]).map((columnKey) => {
                        const column = ALL_COLUMNS.find(col => col.key === columnKey);
                        if (!column) return null;

                        const isDragging = draggedColumn === columnKey;

                        return (
                          <div
                            key={columnKey}
                            draggable={true}
                            onDragStart={() => handleDragStart(columnKey)}
                            onDragEnd={handleDragEnd}
                            className="flex items-center gap-2 px-2.5 py-2 border-b last:border-b-0 transition-all"
                            style={{
                              backgroundColor: isDragging
                                ? (theme === 'dark' ? '#374151' : '#e5e7eb')
                                : (theme === 'dark' ? '#1f2937' : 'white'),
                              borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                              opacity: isDragging ? 0.5 : 1,
                              cursor: 'grab'
                            }}
                          >
                            {/* Drag Handle */}
                            <div style={{ color: '#64748b' }}>
                              <GripVertical className="w-3.5 h-3.5" />
                            </div>
                            {/* Column Label */}
                            <span
                              style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '12px',
                                fontWeight: 500,
                                color: '#9ca3af',
                                flex: 1
                              }}
                            >
                              {column.label}
                            </span>

                            {/* Show Button */}
                            <button
                              onClick={() => handleMoveToVisible(columnKey)}
                              className="p-0.5 rounded hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                              title="Show Column"
                            >
                              <Eye className="w-3.5 h-3.5" style={{ color: '#22B573' }} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Save New Preset */}
              <div>
                <label
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                    marginBottom: '6px',
                    display: 'block'
                  }}
                >
                  Save as New Preset
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder="Enter preset name..."
                    className="flex-1 px-3 py-2 rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{
                      backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                      borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db',
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '13px'
                    }}
                  />
                  <button
                    onClick={handleSavePreset}
                    className="px-4 py-2 rounded-lg transition-all hover:opacity-90 flex items-center gap-1.5"
                    style={{
                      backgroundColor: '#22B573',
                      color: 'white',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '13px',
                      fontWeight: 600,
                      textAlign: 'center'
                    }}
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>
              </div>
            </div>

            {/* Footer - Action Buttons */}
            <div
              className="px-5 py-2.5 border-t flex items-center justify-between gap-3"
              style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}
            >
              <button
                onClick={handleResetColumns}
                className="px-4 py-2 rounded-lg transition-all hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-1.5"
                style={{
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '13px',
                  fontWeight: 600,
                  textAlign: 'center'
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset to Default
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setShowColumnCustomizer(false)}
                  className="px-5 py-2 rounded-lg transition-all hover:bg-gray-100 dark:hover:bg-gray-700"
                  style={{
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 600,
                    textAlign: 'center'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleApplyColumns}
                  className="px-5 py-2 rounded-lg transition-all hover:opacity-90"
                  style={{
                    backgroundColor: '#22B573',
                    color: 'white',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 700,
                    textAlign: 'center'
                  }}
                >
                  Apply Changes
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Attendee Confirmation Dialog */}
      {showDeleteAttendeeDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setShowDeleteAttendeeDialog(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-lg p-6"
            style={{
              backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '20px',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                marginBottom: '16px',
              }}
            >
              Delete Attendee
            </h3>

            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                color: theme === 'dark' ? '#94a3b8' : '#64748b',
                marginBottom: '20px',
              }}
            >
              To confirm deletion, please enter the verification code:
            </p>

            <div
              className="p-4 rounded-lg mb-4"
              style={{
                backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6',
                textAlign: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '24px',
                  fontWeight: 700,
                  color: '#ef4444',
                  letterSpacing: '4px',
                }}
              >
                {deleteAttendeeCode}
              </span>
            </div>

            <input
              type="text"
              value={deleteAttendeeInput}
              onChange={(e) => setDeleteAttendeeInput(e.target.value)}
              placeholder="Enter verification code"
              className="w-full px-4 py-2 rounded-lg border mb-4"
              style={{
                backgroundColor: theme === 'dark' ? '#374151' : 'white',
                borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              }}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteAttendeeDialog(false)}
                className="flex-1 px-4 py-2 rounded-lg transition-all duration-300"
                style={{
                  backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textAlign: 'center'
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteAttendee}
                disabled={deleteAttendeeInput !== deleteAttendeeCode}
                className="flex-1 px-4 py-2 rounded-lg transition-all duration-300 hover:opacity-90"
                style={{
                  backgroundColor: '#ef4444',
                  color: 'white',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textAlign: 'center',
                  opacity: deleteAttendeeInput !== deleteAttendeeCode ? 0.5 : 1,
                  cursor: deleteAttendeeInput !== deleteAttendeeCode ? 'not-allowed' : 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Delete Filter Preset Confirmation Dialog */}
      {showDeletePresetDialog && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-lg p-6"
            style={{
              backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            }}
          >
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '20px',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                marginBottom: '16px',
              }}
            >
              Delete Filter Preset
            </h3>

            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                color: theme === 'dark' ? '#94a3b8' : '#64748b',
                marginBottom: '20px',
              }}
            >
              To confirm deletion, please enter the verification code:
            </p>

            <div
              className="p-4 rounded-lg mb-4"
              style={{
                backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6',
                textAlign: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '24px',
                  fontWeight: 700,
                  color: '#ef4444',
                  letterSpacing: '4px',
                }}
              >
                {deletePresetCode}
              </span>
            </div>

            <input
              type="text"
              value={deletePresetInput}
              onChange={(e) => setDeletePresetInput(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="Enter verification code"
              className="w-full px-4 py-2 rounded-lg border mb-4"
              style={{
                backgroundColor: theme === 'dark' ? '#374151' : 'white',
                borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              }}
            />

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeletePresetDialog(false);
                  setIsPresetDropdownOpen(false);
                }}
                className="flex-1 px-4 py-2 rounded-lg transition-all duration-300"
                style={{
                  backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textAlign: 'center'
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteFilterPreset}
                disabled={deletePresetInput !== deletePresetCode}
                className="flex-1 px-4 py-2 rounded-lg transition-all duration-300 hover:opacity-90"
                style={{
                  backgroundColor: '#ef4444',
                  color: 'white',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textAlign: 'center',
                  opacity: deletePresetInput !== deletePresetCode ? 0.5 : 1,
                  cursor: deletePresetInput !== deletePresetCode ? 'not-allowed' : 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Swap Attendee Fields Modal */}
      {showSwapModal && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg mx-4 rounded-2xl p-8 shadow-2xl"
            style={{
              backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            }}
          >
            {/* Title */}
            <h2
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '24px',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                marginBottom: '8px',
              }}
            >
              Swap Attendee Fields
            </h2>

            {/* Description */}
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 400,
                color: theme === 'dark' ? '#94a3b8' : '#64748b',
                marginBottom: '24px',
              }}
            >
              Use this tool to quickly fix incorrect mappings by swapping any two fields.
            </p>

            {/* Field 1 Dropdown */}
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  marginBottom: '8px',
                }}
              >
                Field 1
              </label>
              <select
                value={swapField1}
                onChange={(e) => setSwapField1(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200"
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                  outline: 'none',
                }}
              >
                <option value="">Select Field 1</option>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="assignedTo">Assigned To</option>
                <option value="firstName">First Name</option>
                <option value="lastName">Last Name</option>
                <option value="status">Status</option>
                <option value="gender">Gender</option>
                <option value="location">Location</option>
                <option value="source">Source</option>
                <option value="dateTime">Date</option>
                <option value="tags">Tags</option>
                <option value="enrollments">Enrollments</option>
                <option value="registeredWebinars">Registered Webinars</option>
                <option value="attendedWebinars">Attended Webinars</option>
              </select>
            </div>

            {/* Field 2 Dropdown */}
            <div style={{ marginBottom: '24px' }}>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  marginBottom: '8px',
                }}
              >
                Field 2
              </label>
              <select
                value={swapField2}
                onChange={(e) => setSwapField2(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200"
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                  outline: 'none',
                }}
              >
                <option value="">Select Field 2</option>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="assignedTo">Assigned To</option>
                <option value="firstName">First Name</option>
                <option value="lastName">Last Name</option>
                <option value="status">Status</option>
                <option value="gender">Gender</option>
                <option value="location">Location</option>
                <option value="source">Source</option>
                <option value="dateTime">Date</option>
                <option value="tags">Tags</option>
                <option value="enrollments">Enrollments</option>
                <option value="registeredWebinars">Registered Webinars</option>
                <option value="attendedWebinars">Attended Webinars</option>
              </select>
            </div>

            {/* Error Message */}
            {swapField1 && swapField2 && swapField1 === swapField2 && (
              <div
                style={{
                  padding: '12px 16px',
                  backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
                  borderLeft: '4px solid #ef4444',
                  borderRadius: '8px',
                  marginBottom: '20px',
                }}
              >
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#ef4444',
                  }}
                >
                  ⚠️ Please select two different fields to swap.
                </p>
              </div>
            )}

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowSwapModal(false);
                  setSwapField1('');
                  setSwapField2('');
                }}
                className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:opacity-80"
                style={{
                  backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textAlign: 'center',
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!swapField1 || !swapField2) {
                    toast.error('Please select both fields', {
                      style: { background: '#ef4444', color: 'white' },
                    });
                    return;
                  }
                  if (swapField1 === swapField2) {
                    toast.error('Please select two different fields', {
                      style: { background: '#ef4444', color: 'white' },
                    });
                    return;
                  }
                  toast.success(`Successfully swapped ${swapField1} with ${swapField2}`, {
                    style: { background: '#22B573', color: 'white' },
                  });
                  setShowSwapModal(false);
                  setSwapField1('');
                  setSwapField2('');
                }}
                disabled={!swapField1 || !swapField2 || swapField1 === swapField2}
                className="px-6 py-2.5 rounded-lg transition-all duration-300 hover:opacity-90"
                style={{
                  backgroundColor: '#22B573',
                  color: 'white',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textAlign: 'center',
                  opacity: (!swapField1 || !swapField2 || swapField1 === swapField2) ? 0.5 : 1,
                  cursor: (!swapField1 || !swapField2 || swapField1 === swapField2) ? 'not-allowed' : 'pointer',
                }}
              >
                Submit
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Filter Modal */}
      <FilterModal
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        filterTab={filterTab}
        setFilterTab={setFilterTab}
        theme={theme}
        filterEmail={filterEmail}
        setFilterEmail={setFilterEmail}
        filterPhone={filterPhone}
        setFilterPhone={setFilterPhone}
        filterFirstName={filterFirstName}
        setFilterFirstName={setFilterFirstName}
        filterLastName={filterLastName}
        setFilterLastName={setFilterLastName}
        filterAssignedTo={filterAssignedTo}
        setFilterAssignedTo={setFilterAssignedTo}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        filterGender={filterGender}
        setFilterGender={setFilterGender}
        filterLocation={filterLocation}
        setFilterLocation={setFilterLocation}
        filterSource={filterSource}
        setFilterSource={setFilterSource}
        filterTags={filterTags}
        setFilterTags={setFilterTags}
        filterEnrollments={filterEnrollments}
        setFilterEnrollments={setFilterEnrollments}
        filterMinRegisteredWebinars={filterMinRegisteredWebinars}
        setFilterMinRegisteredWebinars={setFilterMinRegisteredWebinars}
        filterMaxRegisteredWebinars={filterMaxRegisteredWebinars}
        setFilterMaxRegisteredWebinars={setFilterMaxRegisteredWebinars}
        filterMinAttendedWebinars={filterMinAttendedWebinars}
        setFilterMinAttendedWebinars={setFilterMinAttendedWebinars}
        filterMaxAttendedWebinars={filterMaxAttendedWebinars}
        setFilterMaxAttendedWebinars={setFilterMaxAttendedWebinars}
        filterMinPastMeetingDuration={filterMinPastMeetingDuration}
        setFilterMinPastMeetingDuration={setFilterMinPastMeetingDuration}
        filterMaxPastMeetingDuration={filterMaxPastMeetingDuration}
        setFilterMaxPastMeetingDuration={setFilterMaxPastMeetingDuration}
        filterLogic={filterLogic}
        setFilterLogic={setFilterLogic}
        filterConditions={filterConditions}
        handleAddCondition={handleAddCondition}
        handleRemoveCondition={handleRemoveCondition}
        handleUpdateCondition={handleUpdateCondition}
        getOperatorsForField={getOperatorsForField}
        handleResetFilters={handleResetFilters}
        handleApplyFilters={handleApplyFilters}
        onSavePreset={handleSaveFilterPreset}
      />

      {/* Import Attendees Modal */}
      <ImportAttendeesModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={(mappings) => {
          console.log('Import mappings:', mappings);
          // Handle the imported data here
        }}
      />

    </motion.div>
  );
}