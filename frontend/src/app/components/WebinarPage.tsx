import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Filter, Copy, Pencil, Trash2, ChevronLeft, ChevronRight, MoreVertical, Calendar, Users, UserCheck, UserX, TrendingUp, Search, X, Eye, ArrowUpDown, ArrowUp, ArrowDown, Check, Download, MoreHorizontal, Maximize, Minimize, RotateCcw, Bookmark, Save, Edit } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';
import { MultiSelectDropdown } from './MultiSelectDropdown';
import { WebinarDetailPage } from './WebinarDetailPage';

import { Webinar, fetchWebinars } from '../services/webinarService';
import { DeleteConfirmationModal } from './ui/DeleteConfirmationModal';


interface WebinarPageProps {
  isSidebarCollapsed: boolean;
}

type SortField = 'name' | 'date' | 'registrations' | 'participants' | 'attendees' | 'unAttended' | 'serial';
type SortDirection = 'asc' | 'desc' | null;

export function WebinarPage({ isSidebarCollapsed }: WebinarPageProps) {
  const { theme } = useTheme();

  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadWebinars = async () => {
      setIsLoading(true);
      try {
        const data = await fetchWebinars();
        setWebinars(data);
      } catch (error) {
        console.error("Failed to fetch webinars:", error);
        toast.error("Failed to load webinars");
      } finally {
        setIsLoading(false);
      }
    };
    loadWebinars();
  }, []);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingDate, setEditingDate] = useState('');

  // Create Webinar Form States
  const [newWebinarName, setNewWebinarName] = useState('');
  const [newWebinarDate, setNewWebinarDate] = useState('');
  const [newWebinarEmployees, setNewWebinarEmployees] = useState<string[]>([]);
  const [newWebinarProduct, setNewWebinarProduct] = useState<string[]>([]); // Changed to array for multi-select

  // Dummy Data
  const dummyEmployees = ['Rahul Sharma', 'Priya Singh', 'Amit Kumar', 'Neha Gupta', 'Vikram Patel'];
  const dummyProducts = ['Product A - Marketing Suite', 'Product B - Sales Accelerator', 'Product C - CRM Platform', 'Product D - Analytics Dashboard'];

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  // Sorting
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Full Screen
  const [isFullScreen, setIsFullScreen] = useState(false);


  // Delete Confirmation
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [webinarToDelete, setWebinarToDelete] = useState<Webinar | null>(null);

  // Edit Dialog
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [webinarToEdit, setWebinarToEdit] = useState<Webinar | null>(null);
  const [editName, setEditName] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editEmployees, setEditEmployees] = useState<string[]>([]);
  const [editProduct, setEditProduct] = useState('');

  // Webinar Detail View State
  const [selectedWebinarForDetail, setSelectedWebinarForDetail] = useState<Webinar | null>(null);
  const [showDetailPage, setShowDetailPage] = useState(false);

  // Pagination
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Filters
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');

  // Old Filter States (for backward compatibility with current UI)
  const [filterWebinarName, setFilterWebinarName] = useState('');
  const [filterAssignedEmployee, setFilterAssignedEmployee] = useState('all');
  const [filterMinRegistrations, setFilterMinRegistrations] = useState('');
  const [filterMaxRegistrations, setFilterMaxRegistrations] = useState('');
  const [filterMinParticipants, setFilterMinParticipants] = useState('');
  const [filterMaxParticipants, setFilterMaxParticipants] = useState('');
  const [filterMinAttendees, setFilterMinAttendees] = useState('');
  const [filterMaxAttendees, setFilterMaxAttendees] = useState('');
  const [filterMinUnAttended, setFilterMinUnAttended] = useState('');
  const [filterMaxUnAttended, setFilterMaxUnAttended] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  // Filter Modal Tab
  const [filterTab, setFilterTab] = useState<'simple' | 'advanced'>('simple');

  // Advanced Dynamic Filter States
  const [filterLogic, setFilterLogic] = useState<'AND' | 'OR'>('AND');
  const [filterConditions, setFilterConditions] = useState<Array<{
    id: number;
    field: string;
    operator: string;
    value: string;
    dateFrom?: string;
    dateTo?: string;
    include: boolean;
  }>>([
    { id: 1, field: 'name', operator: 'contains', value: '', include: true }
  ]);

  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [isLoadPresetModalOpen, setIsLoadPresetModalOpen] = useState(false);
  const [isSavePresetModalOpen, setIsSavePresetModalOpen] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [isEditingPresetName, setIsEditingPresetName] = useState(false);
  const [editingPresetNameValue, setEditingPresetNameValue] = useState('');
  const [newPresetName, setNewPresetName] = useState('');
  const [savedPresets, setSavedPresets] = useState<Array<any>>([
    { id: 'default', name: 'Default View' },
    {
      id: 'high-attendance',
      name: 'High Attendance View',
      simpleFilters: { name: '', employee: 'all', minReg: '50', maxReg: '', minPart: '', maxPart: '', minAtt: '', maxAtt: '', minUnAtt: '', maxUnAtt: '', dateFrom: '', dateTo: '' },
      advancedFilters: { logic: 'AND', conditions: [{ id: 1, field: 'name', operator: 'contains', value: '', include: true }] },
      tab: 'simple'
    }
  ]);

  useEffect(() => { setPortalTarget(document.body); }, []);

  useEffect(() => {
    if (showFilters || isFullScreen || isCreateModalOpen || isEditDialogOpen || isDeleteModalOpen || isLoadPresetModalOpen || isSavePresetModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [showFilters, isFullScreen, isCreateModalOpen, isEditDialogOpen, isDeleteModalOpen, isLoadPresetModalOpen, isSavePresetModalOpen]);

  const handleLoadPreset = () => {
    if (!selectedPresetId) return;
    const preset = savedPresets.find(p => p.id === selectedPresetId);
    if (preset) {
      if (preset.id === 'default') {
        // Reset to default
        setFilterWebinarName('');
        setFilterAssignedEmployee('all');
        setFilterMinRegistrations('');
        setFilterMaxRegistrations('');
        setFilterMinParticipants('');
        setFilterMaxParticipants('');
        setFilterMinAttendees('');
        setFilterMaxAttendees('');
        setFilterMinUnAttended('');
        setFilterMaxUnAttended('');
        setFilterDateFrom('');
        setFilterDateTo('');
        setFilterLogic('AND');
        setFilterConditions([{ id: 1, field: 'name', operator: 'contains', value: '', include: true }]);
        setFilterTab('simple');
        toast.success('Reset to Default View');
      } else {
        // Load custom preset
        if (preset.simpleFilters) {
          setFilterWebinarName(preset.simpleFilters.name);
          setFilterAssignedEmployee(preset.simpleFilters.employee);
          setFilterMinRegistrations(preset.simpleFilters.minReg);
          setFilterMaxRegistrations(preset.simpleFilters.maxReg);
          setFilterMinParticipants(preset.simpleFilters.minPart);
          setFilterMaxParticipants(preset.simpleFilters.maxPart);
          setFilterMinAttendees(preset.simpleFilters.minAtt);
          setFilterMaxAttendees(preset.simpleFilters.maxAtt);
          setFilterMinUnAttended(preset.simpleFilters.minUnAtt);
          setFilterMaxUnAttended(preset.simpleFilters.maxUnAtt);
          setFilterDateFrom(preset.simpleFilters.dateFrom);
          setFilterDateTo(preset.simpleFilters.dateTo);
        }
        if (preset.advancedFilters) {
          setFilterLogic(preset.advancedFilters.logic);
          setFilterConditions(preset.advancedFilters.conditions);
        }
        if (preset.tab) setFilterTab(preset.tab);
        toast.success(`Loaded preset "${preset.name}"`);
      }
    }
    setIsLoadPresetModalOpen(false);
  };

  const handleSavePreset = () => {
    if (!newPresetName.trim()) return;
    const newPreset = {
      id: `custom-${Date.now()}`,
      name: newPresetName,
      simpleFilters: {
        name: filterWebinarName,
        employee: filterAssignedEmployee,
        minReg: filterMinRegistrations,
        maxReg: filterMaxRegistrations,
        minPart: filterMinParticipants,
        maxPart: filterMaxParticipants,
        minAtt: filterMinAttendees,
        maxAtt: filterMaxAttendees,
        minUnAtt: filterMinUnAttended,
        maxUnAtt: filterMaxUnAttended,
        dateFrom: filterDateFrom,
        dateTo: filterDateTo
      },
      advancedFilters: {
        logic: filterLogic,
        conditions: [...filterConditions]
      },
      tab: filterTab
    };
    setSavedPresets([...savedPresets, newPreset]);
    setNewPresetName('');
    setIsSavePresetModalOpen(false);
    toast.success(`Preset "${newPreset.name}" saved successfully`);
  };

  const handleDeletePreset = () => {
    if (!selectedPresetId) return;
    const preset = savedPresets.find(p => p.id === selectedPresetId);
    if (!preset) return;
    setSavedPresets(savedPresets.filter(p => p.id !== selectedPresetId));
    setSelectedPresetId('');
    toast.success(`Deleted preset "${preset.name}"`);
  };

  const handleSaveEditedPresetName = () => {
    if (!editingPresetNameValue.trim()) return;
    setSavedPresets(savedPresets.map(p =>
      p.id === selectedPresetId ? { ...p, name: editingPresetNameValue } : p
    ));
    setIsEditingPresetName(false);
    toast.success('Preset renamed successfully');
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

  // Filter webinars
  let filteredWebinars = webinars.filter(webinar => {
    const matchesSearch = webinar.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      webinar.date.includes(searchQuery);
    if (!matchesSearch) return false;

    const matchesStatus = filterStatus === 'all' || webinar.status === filterStatus;
    if (!matchesStatus) return false;

    if (filterTab === 'simple') {
      const matchesWebinarName = !filterWebinarName || webinar.name.toLowerCase().includes(filterWebinarName.toLowerCase());
      const matchesMinReg = !filterMinRegistrations || webinar.totalRegistrations >= parseInt(filterMinRegistrations);
      const matchesMaxReg = !filterMaxRegistrations || webinar.totalRegistrations <= parseInt(filterMaxRegistrations);
      const matchesMinPart = !filterMinParticipants || webinar.totalParticipants >= parseInt(filterMinParticipants);
      const matchesMaxPart = !filterMaxParticipants || webinar.totalParticipants <= parseInt(filterMaxParticipants);
      const matchesMinAtt = !filterMinAttendees || webinar.totalAttendees >= parseInt(filterMinAttendees);
      const matchesMaxAtt = !filterMaxAttendees || webinar.totalAttendees <= parseInt(filterMaxAttendees);
      const matchesMinUnAtt = !filterMinUnAttended || webinar.totalUnAttended >= parseInt(filterMinUnAttended);
      const matchesMaxUnAtt = !filterMaxUnAttended || webinar.totalUnAttended <= parseInt(filterMaxUnAttended);

      // Date filtering
      let matchesDateFrom = true;
      let matchesDateTo = true;
      if (filterDateFrom) {
        const webinarDate = new Date(webinar.date.split('/').reverse().join('-'));
        const fromDate = new Date(filterDateFrom);
        matchesDateFrom = webinarDate >= fromDate;
      }
      if (filterDateTo) {
        const webinarDate = new Date(webinar.date.split('/').reverse().join('-'));
        const toDate = new Date(filterDateTo);
        matchesDateTo = webinarDate <= toDate;
      }

      return matchesWebinarName && matchesMinReg && matchesMaxReg && matchesMinPart && matchesMaxPart &&
        matchesMinAtt && matchesMaxAtt && matchesMinUnAtt && matchesMaxUnAtt &&
        matchesDateFrom && matchesDateTo;
    } else {
      // Advanced Conditions
      if (filterConditions.length > 0 && (filterConditions.length > 1 || filterConditions[0].value || filterConditions[0].dateFrom)) {
        const results = filterConditions.map(cond => {
          let val: any = '';
          if (cond.field === 'name') val = webinar.name;
          else if (cond.field === 'assignedEmployee') val = webinar.assignedEmployee;
          else if (cond.field === 'registrations') val = webinar.totalRegistrations;
          else if (cond.field === 'participants') val = webinar.totalParticipants;
          else if (cond.field === 'attendees') val = webinar.totalAttendees;
          else if (cond.field === 'unattended') val = webinar.totalUnAttended;
          else if (cond.field === 'status') val = webinar.status;
          else if (cond.field === 'date') val = new Date(webinar.date.split('/').reverse().join('-')).getTime();

          let isMatch = false;
          const vStr = String(val).toLowerCase();
          const targetStr = String(cond.value).toLowerCase();

          if (cond.field === 'date') {
            const dateVal = val as number;
            if (cond.operator === 'equals') {
              const targetDate = new Date(cond.value).getTime();
              isMatch = dateVal === targetDate;
            } else if (cond.operator === 'before') {
              const targetDate = new Date(cond.value).getTime();
              isMatch = dateVal < targetDate;
            } else if (cond.operator === 'after') {
              const targetDate = new Date(cond.value).getTime();
              isMatch = dateVal > targetDate;
            } else if (cond.operator === 'between') {
              const min = cond.dateFrom ? new Date(cond.dateFrom).getTime() : 0;
              const max = cond.dateTo ? new Date(cond.dateTo).getTime() : Infinity;
              isMatch = dateVal >= min && dateVal <= max;
            }
          } else {
            if (cond.operator === 'equals') isMatch = vStr === targetStr;
            else if (cond.operator === 'contains') isMatch = vStr.includes(targetStr);
            else if (cond.operator === 'greaterThan') isMatch = Number(val) > Number(cond.value);
            else if (cond.operator === 'lessThan') isMatch = Number(val) < Number(cond.value);
            else if (cond.operator === 'greaterOrEqual') isMatch = Number(val) >= Number(cond.value);
            else if (cond.operator === 'lessOrEqual') isMatch = Number(val) <= Number(cond.value);
          }

          return cond.include ? isMatch : !isMatch;
        });

        if (filterLogic === 'AND') {
          return results.every(r => r);
        } else {
          return results.some(r => r);
        }
      }
      return true;
    }
  });

  // Sort webinars
  if (sortField && sortDirection) {
    filteredWebinars = [...filteredWebinars].sort((a, b) => {
      let aVal: any, bVal: any;

      switch (sortField) {
        case 'serial':
          aVal = a.id;
          bVal = b.id;
          break;
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'date':
          aVal = new Date(a.date.split('/').reverse().join('-')).getTime();
          bVal = new Date(b.date.split('/').reverse().join('-')).getTime();
          break;
        case 'registrations':
          aVal = a.totalRegistrations;
          bVal = b.totalRegistrations;
          break;
        case 'participants':
          aVal = a.totalParticipants;
          bVal = b.totalParticipants;
          break;
        case 'attendees':
          aVal = a.totalAttendees;
          bVal = b.totalAttendees;
          break;
        case 'unAttended':
          aVal = a.totalUnAttended;
          bVal = b.totalUnAttended;
          break;
        default:
          return 0;
      }

      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
  }

  const totalRecords = filteredWebinars.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalRecords);
  const currentWebinars = filteredWebinars.slice(startIndex, endIndex);

  // Calculate total stats from FILTERED webinars (dynamic based on filters)
  const totalStats = filteredWebinars.reduce((acc, webinar) => {
    acc.registrations += webinar.totalRegistrations;
    acc.participants += webinar.totalParticipants;
    acc.attendees += webinar.totalAttendees;
    acc.unAttended += webinar.totalUnAttended;
    return acc;
  }, { registrations: 0, participants: 0, attendees: 0, unAttended: 0 });

  const attendanceRate = totalStats.registrations > 0
    ? ((totalStats.attendees / totalStats.registrations) * 100).toFixed(1)
    : '0';

  // Get unique values for dropdown filters
  const getUniqueValuesForField = (field: string): string[] => {
    if (field === 'name') {
      return Array.from(new Set(webinars.map(w => w.name))).sort();
    } else if (field === 'assignedEmployee') {
      return Array.from(new Set(webinars.map(w => w.assignedEmployee).filter((e): e is string => Boolean(e)))).sort();
    } else if (field === 'status') {
      return ['completed', 'upcoming', 'cancelled'];
    }
    return [];
  };

  // Calculate active filter count
  const activeFilterCount = [
    filterWebinarName,
    filterAssignedEmployee !== 'all' ? filterAssignedEmployee : '',
    filterMinRegistrations,
    filterMaxRegistrations,
    filterMinParticipants,
    filterMaxParticipants,
    filterMinAttendees,
    filterMaxAttendees,
    filterMinUnAttended,
    filterMaxUnAttended,
    filterDateFrom,
    filterDateTo
  ].filter(f => f).length;

  const handleResetFilters = () => {
    setFilterWebinarName('');
    setFilterAssignedEmployee('all');
    setFilterMinRegistrations('');
    setFilterMaxRegistrations('');
    setFilterMinParticipants('');
    setFilterMaxParticipants('');
    setFilterMinAttendees('');
    setFilterMaxAttendees('');
    setFilterMinUnAttended('');
    setFilterMaxUnAttended('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterLogic('AND');
    setFilterConditions([{ id: 1, field: 'name', operator: 'contains', value: '', include: true }]);
    setFilterTab('simple');
    setSearchQuery('');
    toast.success('All filters cleared');
  };

  const isFilterApplied = activeFilterCount > 0 || searchQuery !== '';

  const handleApplyFilters = () => {
    setShowFilters(false);
    setCurrentPage(1);
    toast.success('Filters applied successfully');
  };

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortDirection(null);
        setSortField(null);
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Handle bulk selection
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedIds(new Set());
      setSelectAll(false);
    } else {
      setSelectedIds(new Set(currentWebinars.map(w => w.id)));
      setSelectAll(true);
    }
  };

  const handleSelectRow = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
    setSelectAll(newSelected.size === currentWebinars.length);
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

  const handleCopy = (webinar: Webinar) => {
    // Generate MongoDB-style unique ID based on webinar.id
    const generateMongoId = (id: number): string => {
      // Use a fixed date to ensure the ID is deterministic
      const timestamp = Math.floor(new Date('2024-01-01').getTime() / 1000).toString(16).padStart(8, '0');
      const machineId = ((id * 12345) % 16777216).toString(16).padStart(6, '0');
      const processId = ((id * 67890) % 65536).toString(16).padStart(4, '0');
      const counter = (id * 11111).toString(16).padStart(6, '0').slice(-6);
      return `${timestamp}${machineId}${processId}${counter}`;
    };

    const mongoId = generateMongoId(webinar.id);
    fallbackCopyToClipboard(mongoId, 'Webinar ID copied!');
  };

  const handleEdit = (webinar: Webinar) => {
    setWebinarToEdit(webinar);
    setEditName(webinar.name);
    setEditDate(webinar.date);
    setEditEmployees(webinar.assignedEmployees || [webinar.assignedEmployee || '']);
    setEditProduct(webinar.assignedProducts?.[0] || '');
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    setWebinars(webinars.map(w =>
      w.id === editingId
        ? { ...w, name: editingName, date: editingDate }
        : w
    ));
    setEditingId(null);
    toast.success('Webinar updated!', {
      style: {
        background: '#22B573',
        color: 'white',
      },
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditingDate('');
  };

  const openDeleteModal = (webinar: Webinar) => {
    setWebinarToDelete(webinar);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (!webinarToDelete) return;

    setWebinars(webinars.filter(w => w.id !== webinarToDelete.id));
    toast.success(`Webinar "${webinarToDelete.name}" deleted successfully`);
    setIsDeleteModalOpen(false);
    setWebinarToDelete(null);
  };

  const handleUpdateWebinar = () => {
    if (!editName || !editDate) {
      toast.error('Please fill in webinar name and date!', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      return;
    }

    if (webinarToEdit) {
      setWebinars(webinars.map(w =>
        w.id === webinarToEdit.id
          ? {
            ...w,
            name: editName,
            date: editDate,
            assignedEmployee: editEmployees[0] || w.assignedEmployee,
            assignedProducts: editProduct ? [editProduct] : w.assignedProducts
          }
          : w
      ));

      toast.success('Webinar updated successfully!', {
        style: {
          background: '#22B573',
          color: 'white',
        },
      });

      cancelEdit();
    }
  };

  const cancelEdit = () => {
    setIsEditDialogOpen(false);
    setWebinarToEdit(null);
    setEditName('');
    setEditDate('');
    setEditEmployees([]);
    setEditProduct('');
  };

  const handleCreateWebinar = () => {
    if (!newWebinarName || !newWebinarDate) {
      toast.error('Please fill in webinar name and date!', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      return;
    }

    if (newWebinarEmployees.length === 0) {
      toast.error('Please select at least one employee!', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      return;
    }

    if (newWebinarProduct.length === 0) {
      toast.error('Please select at least one product!', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      return;
    }

    const newWebinar: Webinar = {
      id: Math.max(...webinars.map(w => w.id)) + 1,
      name: newWebinarName,
      date: newWebinarDate,
      totalRegistrations: 0,
      totalParticipants: 0,
      totalAttendees: 0,
      totalUnAttended: 0,
      description: 'New webinar',
      status: 'active',
      assignedEmployee: newWebinarEmployees[0] || 'Unassigned',
      assignedEmployees: newWebinarEmployees,
      assignedProducts: newWebinarProduct
    };

    setWebinars([newWebinar, ...webinars]);

    // Reset form
    setNewWebinarName('');
    setNewWebinarDate('');
    setNewWebinarEmployees([]);
    setNewWebinarProduct([]);
    setIsCreateModalOpen(false);

    toast.success(
      `Webinar created! Assigned to ${newWebinarEmployees.length} employee(s) with ${newWebinarProduct.length} product(s)`,
      {
        style: {
          background: '#22B573',
          color: 'white',
        },
      }
    );
  };

  const handleView = (webinar: Webinar) => {
    setSelectedWebinarForDetail(webinar);
    setShowDetailPage(true);
  };

  const handleBulkDelete = () => {
    setWebinars(webinars.filter(w => !selectedIds.has(w.id)));
    setSelectedIds(new Set());
    setSelectAll(false);
    toast.success(`${selectedIds.size} webinars deleted!`, {
      style: {
        background: '#ef4444',
        color: 'white',
      },
    });
  };

  const handleBulkExport = () => {
    const selected = webinars.filter(w => selectedIds.has(w.id));
    const selectedText = JSON.stringify(selected, null, 2);
    fallbackCopyToClipboard(selectedText, `${selectedIds.size} webinars exported!`);
  };

  const addFilter = (filter: string) => {
    if (!activeFilters.includes(filter)) {
      setActiveFilters([...activeFilters, filter]);
    }
  };

  const removeFilter = (filter: string) => {
    setActiveFilters(activeFilters.filter(f => f !== filter));
  };

  // Add new filter condition
  // Add new filter condition
  const handleAddCondition = () => {
    const newId = Math.max(...filterConditions.map(c => c.id), 0) + 1;
    setFilterConditions([
      ...filterConditions,
      { id: newId, field: 'name', operator: 'contains', value: '', dateFrom: '', dateTo: '', include: true }
    ]);
  };

  // Remove filter condition
  const handleRemoveCondition = (id: number) => {
    if (filterConditions.length > 1) {
      setFilterConditions(filterConditions.filter(c => c.id !== id));
    }
  };

  // Update filter condition
  const handleUpdateCondition = (id: number, key: string, value: any) => {
    setFilterConditions(filterConditions.map(c => {
      if (c.id === id) {
        // If field is changing, reset operator to default
        if (key === 'field') {
          const defaultOperator = getOperatorsForField(value)[0].value;
          return { ...c, [key]: value, operator: defaultOperator, value: '', dateFrom: '', dateTo: '' };
        }
        return { ...c, [key]: value };
      }
      return c;
    }));
  };

  // Get operators for field type
  const getOperatorsForField = (field: string) => {
    if (field === 'name' || field === 'status' || field === 'assignedEmployee') {
      // Dropdown fields - only Equals makes sense
      return [
        { value: 'equals', label: 'Equals' }
      ];
    } else if (field === 'date') {
      return [
        { value: 'between', label: 'Between (Range)' },
        { value: 'equals', label: 'Equals' },
        { value: 'before', label: 'Before' },
        { value: 'after', label: 'After' }
      ];
    } else {
      // Number fields
      return [
        { value: 'equals', label: 'Equals (=)' },
        { value: 'greaterThan', label: 'Greater Than (>)' },
        { value: 'lessThan', label: 'Less Than (<)' },
        { value: 'greaterOrEqual', label: 'Greater or Equal (>=)' },
        { value: 'lessOrEqual', label: 'Less or Equal (<=)' }
      ];
    }
  };

  // Add ESC key listener for full screen
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isFullScreen]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />;
    }
    if (sortDirection === 'asc') {
      return <ArrowUp className="w-3.5 h-3.5" style={{ color: '#3b82f6' }} />;
    }
    return <ArrowDown className="w-3.5 h-3.5" style={{ color: '#3b82f6' }} />;
  };

  // If detail page is shown, render that instead
  if (showDetailPage && selectedWebinarForDetail) {
    return (
      <WebinarDetailPage
        webinarId={selectedWebinarForDetail.id}
        webinarName={selectedWebinarForDetail.name}
        webinarDate={selectedWebinarForDetail.date}
        isSidebarCollapsed={isSidebarCollapsed}
        onBack={() => {
          setShowDetailPage(false);
          setSelectedWebinarForDetail(null);
        }}
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Top Header Section (Outside Table) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
            All Webinars
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: theme === 'dark' ? 'rgba(34, 181, 115, 0.2)' : '#f0fdf4', color: '#22B573', border: `1px solid ${theme === 'dark' ? 'rgba(34, 181, 115, 0.3)' : '#dcfce7'}` }}>
              Total: {totalRecords}
            </span>
          </h2>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-sm text-gray-500">Manage your scheduled webinars, track attendance, and assign teams.</p>
            <button
              onClick={() => toast.info('Assignment Metrics coming soon!')}
              className="rounded-lg flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-bold transition-all hover:scale-105"
              style={{
                backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)',
                color: '#3b82f6',
                border: `1px solid ${theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.2)'}`,
              }}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Assignment Metrics
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="rounded-xl flex items-center gap-2 px-4 py-2 text-sm font-medium transition-transform hover:scale-105"
            style={{
              backgroundColor: theme === 'dark' ? '#1e293b' : 'white',
              color: theme === 'dark' ? '#f8fafc' : '#071028',
              border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}
          >
            <Download className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="rounded-xl flex items-center gap-2 px-4 py-2 text-sm font-bold text-white shadow-sm transition-transform hover:scale-105"
            style={{
              backgroundColor: '#22B573',
              border: 'none',
              boxShadow: '0 4px 10px rgba(34, 181, 115, 0.2)'
            }}
          >
            <Plus className="w-4 h-4" /> <span>Create Webinar</span>
          </button>
        </div>
      </div>
      {/* Stats Cards */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6"
      >
        {/* Total Registrations */}
        <div
          className="rounded-lg px-4 py-2.5 border flex items-center gap-3"
          style={{
            backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
            boxShadow: theme === 'dark'
              ? '0 1px 3px rgba(0, 0, 0, 0.2)'
              : '0 1px 3px rgba(0, 0, 0, 0.04)'
          }}
        >
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: 'rgba(168, 85, 247, 0.1)',
            }}
          >
            <Users className="w-4 h-4" style={{ color: '#a855f7' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(20px, 2.5vw, 24px)',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                lineHeight: '1.2'
              }}
            >
              {totalStats.registrations}
            </h3>
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '11px',
                fontWeight: 500,
                color: '#64748b',
                lineHeight: '1.3',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              Total Registrations
            </p>
          </div>
          <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#22c55e' }} />
        </div>

        {/* Total Participants */}
        <div
          className="rounded-lg px-4 py-2.5 border flex items-center gap-3"
          style={{
            backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
            boxShadow: theme === 'dark'
              ? '0 1px 3px rgba(0, 0, 0, 0.2)'
              : '0 1px 3px rgba(0, 0, 0, 0.04)'
          }}
        >
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
            }}
          >
            <Users className="w-4 h-4" style={{ color: '#3b82f6' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(20px, 2.5vw, 24px)',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                lineHeight: '1.2'
              }}
            >
              {totalStats.participants}
            </h3>
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '11px',
                fontWeight: 500,
                color: '#64748b',
                lineHeight: '1.3',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              Total Participants
            </p>
          </div>
          <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#22c55e' }} />
        </div>

        {/* Total Attendees */}
        <div
          className="rounded-lg px-4 py-2.5 border flex items-center gap-3"
          style={{
            backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
            boxShadow: theme === 'dark'
              ? '0 1px 3px rgba(0, 0, 0, 0.2)'
              : '0 1px 3px rgba(0, 0, 0, 0.04)'
          }}
        >
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: 'rgba(34, 181, 115, 0.1)',
            }}
          >
            <UserCheck className="w-4 h-4" style={{ color: '#22B573' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(20px, 2.5vw, 24px)',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                lineHeight: '1.2'
              }}
            >
              {totalStats.attendees}
            </h3>
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '11px',
                fontWeight: 500,
                color: '#64748b',
                lineHeight: '1.3',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              Total Attendees
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <div
              className="px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: 'rgba(34, 181, 115, 0.1)',
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '9px',
                  fontWeight: 600,
                  color: '#22B573',
                  lineHeight: '1'
                }}
              >
                {attendanceRate}%
              </span>
            </div>
            <TrendingUp className="w-3.5 h-3.5" style={{ color: '#22c55e' }} />
          </div>
        </div>

        {/* Total Un-Attended */}
        <div
          className="rounded-lg px-4 py-2.5 border flex items-center gap-3"
          style={{
            backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
            boxShadow: theme === 'dark'
              ? '0 1px 3px rgba(0, 0, 0, 0.2)'
              : '0 1px 3px rgba(0, 0, 0, 0.04)'
          }}
        >
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
            }}
          >
            <UserX className="w-4 h-4" style={{ color: '#ef4444' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(20px, 2.5vw, 24px)',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                lineHeight: '1.2'
              }}
            >
              {totalStats.unAttended}
            </h3>
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '11px',
                fontWeight: 500,
                color: '#64748b',
                lineHeight: '1.3',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              Un-Attended
            </p>
          </div>
        </div>
      </motion.div>

      {/* Table Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className={`rounded-2xl overflow-hidden border flex flex-col transition-all duration-300 ${isFullScreen ? 'fixed inset-0 z-[100] flex-1 h-full shadow-2xl rounded-none' : ''}`}
        style={{
          background: theme === 'dark' ? (isFullScreen ? '#1e293b' : 'rgba(30, 41, 59, 0.7)') : (isFullScreen ? '#ffffff' : 'rgba(255, 255, 255, 0.7)'),
          backdropFilter: isFullScreen ? 'none' : 'blur(16px)',
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.4)',
          boxShadow: theme === 'light' && !isFullScreen ? '0 10px 40px rgba(7, 16, 40, 0.04)' : 'none'
        }}
      >
        {/* Table Header with Search */}
        <div className="p-4 border-b flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)' }}>
          {/* Search Bar - Moved to Left */}
          <div className="relative w-full sm:w-80 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search webinars..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-9 py-2 w-full rounded-xl text-sm focus:outline-none focus:ring-2 transition-all"
              style={{
                backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                color: theme === 'dark' ? '#f8fafc' : '#0f172a'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
            {/* Reset Button */}
            {isFilterApplied && (
              <button
                onClick={handleResetFilters}
                className="rounded-xl flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-500/10 transition-all flex-1 sm:flex-none relative"
                style={{
                  backgroundColor: 'transparent',
                  color: '#ef4444',
                  border: `1px solid rgba(239, 68, 68, 0.3)`
                }}
              >
                <RotateCcw className="w-4 h-4" /> <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            {/* Presets Button */}
            <button
              onClick={() => setIsLoadPresetModalOpen(true)}
              className="rounded-xl flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-all flex-1 sm:flex-none relative"
              style={{
                backgroundColor: theme === 'dark' ? '#1e293b' : 'white',
                color: theme === 'dark' ? '#f8fafc' : '#071028',
                border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`
              }}
            >
              <Bookmark className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Presets</span>
            </button>

            {/* Filters Button */}
            <button
              onClick={() => setShowFilters(true)}
              className="rounded-xl flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 transition-all flex-1 sm:flex-none relative"
              style={{
                backgroundColor: theme === 'dark' ? '#1e293b' : 'white',
                color: theme === 'dark' ? '#f8fafc' : '#071028',
                border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`
              }}
            >
              <Filter className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{activeFilterCount}</span>
              )}
            </button>

            {/* Fullscreen Button */}
            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="rounded-xl flex items-center justify-center p-2.5 flex-shrink-0 hover:bg-black/5 dark:hover:bg-white/5 transition-all"
              style={{
                backgroundColor: theme === 'dark' ? '#1e293b' : 'white',
                color: theme === 'dark' ? '#94a3b8' : '#64748b',
                border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`
              }}
              title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullScreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {activeFilters.map((filter) => (
              <div
                key={filter}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{
                  backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)',
                  border: `1px solid ${theme === 'dark' ? '#3b82f6' : 'rgba(59, 130, 246, 0.3)'}`
                }}
              >
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#3b82f6'
                  }}
                >
                  {filter}
                </span>
                <button onClick={() => removeFilter(filter)}>
                  <X className="w-3.5 h-3.5" style={{ color: '#3b82f6' }} />
                </button>
              </div>
            ))}
            <button
              onClick={() => setActiveFilters([])}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '12px',
                fontWeight: 600,
                color: '#94a3b8'
              }}
            >
              Clear all
            </button>
          </div>
        )}

        {/* Bulk Actions Toolbar */}
        <AnimatePresence>
          {selectedIds.size > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-6 py-3 border-b flex items-center justify-between"
              style={{
                backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)',
                borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
              }}
            >
              <p
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#3b82f6'
                }}
              >
                {selectedIds.size} webinar{selectedIds.size > 1 ? 's' : ''} selected
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBulkExport}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-md"
                  style={{
                    backgroundColor: theme === 'dark' ? '#22B573' : '#22B573',
                    color: 'white',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 600
                  }}
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-md"
                  style={{
                    backgroundColor: theme === 'dark' ? '#ef4444' : '#ef4444',
                    color: 'white',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 600
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Table View */}
        <div
          className={`hidden lg:block overflow-x-auto custom-scrollbar ${isFullScreen ? 'flex-1 overflow-y-auto' : ''}`}
        >
          <table className="w-full" style={{ minWidth: '1200px' }}>
            <thead className={isFullScreen ? "sticky top-0 z-20" : ""}>
              <tr style={{
                backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.95)' : '#F9FAFB',
                borderBottom: `1px solid ${theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)'}`,
                backdropFilter: isFullScreen ? 'blur(8px)' : 'none'
              }}>
                <th className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 w-12 sticky left-0 z-30" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#F9FAFB' }}>
                  <Checkbox
                    checked={selectAll}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th
                  className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-black/5 transition-colors"
                  onClick={() => handleSort('serial')}
                >
                  <div className="flex items-center gap-2">
                    S.N.
                    <SortIcon field="serial" />
                  </div>
                </th>
                <th
                  className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-black/5 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2">
                    Webinar Name
                    <SortIcon field="name" />
                  </div>
                </th>
                <th
                  className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-black/5 transition-colors"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center gap-2">
                    Date
                    <SortIcon field="date" />
                  </div>
                </th>
                <th
                  className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-black/5 transition-colors"
                  onClick={() => handleSort('registrations')}
                >
                  <div className="flex items-center gap-2">
                    Registrations
                    <SortIcon field="registrations" />
                  </div>
                </th>
                <th
                  className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-black/5 transition-colors"
                  onClick={() => handleSort('participants')}
                >
                  <div className="flex items-center gap-2">
                    Participants
                    <SortIcon field="participants" />
                  </div>
                </th>
                <th
                  className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-black/5 transition-colors"
                  onClick={() => handleSort('attendees')}
                >
                  <div className="flex items-center gap-2">
                    Attendees
                    <SortIcon field="attendees" />
                  </div>
                </th>
                <th
                  className="p-4 text-left font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 cursor-pointer hover:bg-black/5 transition-colors"
                  onClick={() => handleSort('unAttended')}
                >
                  <div className="flex items-center gap-2">
                    Un-Attended
                    <SortIcon field="unAttended" />
                  </div>
                </th>
                <th
                  className="p-4 text-center font-semibold text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 sticky right-0 z-30"
                  style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#F9FAFB', boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                      <p className="text-sm font-medium text-gray-400">Loading webinars...</p>
                    </div>
                  </td>
                </tr>
              ) : currentWebinars.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-40">
                      <Search className="w-10 h-10" />
                      <p className="text-sm font-medium">No webinars found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence>
                  {currentWebinars.map((webinar, index) => (
                    <motion.tr
                      key={webinar.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="group border-b last:border-0 transition-all duration-300"
                      onClick={() => handleView(webinar)}
                      style={{
                        backgroundColor: selectedIds.has(webinar.id)
                          ? (theme === 'dark' ? '#1e293b' : '#f0fdf4')
                          : 'transparent',
                        borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)',
                        cursor: 'pointer'
                      }}
                    >
                      <td className="p-4 sticky left-0 z-10 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors"
                        style={{ backgroundColor: selectedIds.has(webinar.id) ? (theme === 'dark' ? '#1e293b' : '#f0fdf4') : (theme === 'dark' ? '#1f2937' : '#ffffff') }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={selectedIds.has(webinar.id)}
                          onCheckedChange={() => handleSelectRow(webinar.id)}
                        />
                      </td>
                      <td
                        className="p-4 text-sm font-medium group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors"
                        style={{ color: theme === 'dark' ? '#cbd5e1' : '#64748b' }}
                      >
                        {sortField === 'serial' && sortDirection === 'desc'
                          ? totalRecords - startIndex - index
                          : startIndex + index + 1}
                      </td>
                      <td className="p-4 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                        {editingId === webinar.id ? (
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="px-2 py-1 rounded border w-full"
                            style={{
                              backgroundColor: theme === 'dark' ? '#374151' : 'white',
                              borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 600
                            }}
                          />
                        ) : (
                          <button
                            onClick={() => handleView(webinar)}
                            style={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 600,
                              color: theme === 'dark' ? '#f8fafc' : '#071028',
                              textAlign: 'left'
                            }}
                            className="hover:underline whitespace-nowrap"
                          >
                            {webinar.name}
                          </button>
                        )}
                      </td>
                      <td className="p-4 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors">
                        {editingId === webinar.id ? (
                          <input
                            type="text"
                            value={editingDate}
                            onChange={(e) => setEditingDate(e.target.value)}
                            className="px-2 py-1 rounded border w-full"
                            style={{
                              backgroundColor: theme === 'dark' ? '#374151' : 'white',
                              borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '14px',
                              fontWeight: 500
                            }}
                          />
                        ) : (
                          <div className="flex items-center gap-2 whitespace-nowrap text-sm font-medium" style={{ color: '#64748b' }}>
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>{webinar.date}</span>
                          </div>
                        )}
                      </td>
                      <td
                        className="p-4 text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors"
                        style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}
                      >
                        {webinar.totalRegistrations}
                      </td>
                      <td
                        className="p-4 text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors"
                        style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}
                      >
                        {webinar.totalParticipants}
                      </td>
                      <td
                        className="p-4 text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors"
                        style={{ color: webinar.totalAttendees > 0 ? '#22B573' : '#64748b' }}
                      >
                        {webinar.totalAttendees}
                      </td>
                      <td
                        className="p-4 text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors"
                        style={{ color: webinar.totalUnAttended > 0 ? '#ef4444' : '#64748b' }}
                      >
                        {webinar.totalUnAttended}
                      </td>
                      <td className="p-4 text-right sticky right-0 z-10 transition-colors group-hover:bg-black/5 dark:group-hover:bg-white/5"
                        style={{ backgroundColor: selectedIds.has(webinar.id) ? (theme === 'dark' ? '#1e293b' : '#f0fdf4') : (theme === 'dark' ? '#1f2937' : '#ffffff'), boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {editingId === webinar.id ? (
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={handleSaveEdit}
                              className="w-8 h-8 rounded-lg hover:bg-green-50 dark:hover:bg-green-500/10"
                            >
                              <Check className="w-4 h-4 text-green-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={handleCancelEdit}
                              className="w-8 h-8 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10"
                            >
                              <X className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleView(webinar)}
                              className="w-8 h-8 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-500/10"
                            >
                              <Eye className="w-4 h-4 text-purple-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(webinar)}
                              className="w-8 h-8 rounded-lg hover:bg-green-50 dark:hover:bg-green-500/10"
                            >
                              <Pencil className="w-4 h-4 text-green-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCopy(webinar)}
                              className="w-8 h-8 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10"
                            >
                              <Copy className="w-4 h-4 text-blue-500" />
                            </Button>
                            <Button onClick={() => openDeleteModal(webinar)} variant="ghost" size="icon" className="w-8 h-8 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10">
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="lg:hidden p-4 space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
              <p className="text-sm font-medium text-gray-400">Loading webinars...</p>
            </div>
          ) : currentWebinars.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 opacity-40">
              <Search className="w-10 h-10" />
              <p className="text-sm font-medium">No webinars found.</p>
            </div>
          ) : (
            currentWebinars.map((webinar) => (
              <motion.div
                key={webinar.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border p-4 cursor-pointer"
                style={{
                  backgroundColor: theme === 'dark' ? '#111827' : 'white',
                  borderColor: selectedIds.has(webinar.id)
                    ? '#3b82f6'
                    : theme === 'dark' ? '#374151' : '#e5e7eb',
                  borderWidth: selectedIds.has(webinar.id) ? '2px' : '1px'
                }}
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (
                    target.tagName !== 'BUTTON' &&
                    target.tagName !== 'INPUT' &&
                    !target.closest('button') &&
                    !target.closest('[role="checkbox"]')
                  ) {
                    handleView(webinar);
                  }
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={selectedIds.has(webinar.id)}
                      onCheckedChange={() => handleSelectRow(webinar.id)}
                    />
                    <button
                      onClick={() => handleView(webinar)}
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '16px',
                        fontWeight: 700,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        textAlign: 'left'
                      }}
                    >
                      {webinar.name}
                    </button>
                  </div>
                  <button
                    className="p-2"
                    onClick={() => handleView(webinar)}
                  >
                    <MoreHorizontal className="w-5 h-5" style={{ color: '#64748b' }} />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4" style={{ color: '#64748b' }} />
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#64748b'
                    }}
                  >
                    {webinar.date}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div
                    className="rounded-lg px-3 py-2"
                    style={{
                      backgroundColor: theme === 'dark' ? 'rgba(168, 85, 247, 0.1)' : 'rgba(168, 85, 247, 0.05)'
                    }}
                  >
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: '#64748b',
                        marginBottom: '2px'
                      }}
                    >
                      Registrations
                    </p>
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '18px',
                        fontWeight: 700,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      {webinar.totalRegistrations}
                    </p>
                  </div>

                  <div
                    className="rounded-lg px-3 py-2"
                    style={{
                      backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)'
                    }}
                  >
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: '#64748b',
                        marginBottom: '2px'
                      }}
                    >
                      Participants
                    </p>
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '18px',
                        fontWeight: 700,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      {webinar.totalParticipants}
                    </p>
                  </div>

                  <div
                    className="rounded-lg px-3 py-2"
                    style={{
                      backgroundColor: theme === 'dark' ? 'rgba(34, 181, 115, 0.1)' : 'rgba(34, 181, 115, 0.05)'
                    }}
                  >
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: '#64748b',
                        marginBottom: '2px'
                      }}
                    >
                      Attendees
                    </p>
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '18px',
                        fontWeight: 700,
                        color: '#22B573'
                      }}
                    >
                      {webinar.totalAttendees}
                    </p>
                  </div>

                  <div
                    className="rounded-lg px-3 py-2"
                    style={{
                      backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)'
                    }}
                  >
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: '#64748b',
                        marginBottom: '2px'
                      }}
                    >
                      Un-Attended
                    </p>
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '18px',
                        fontWeight: 700,
                        color: '#ef4444'
                      }}
                    >
                      {webinar.totalUnAttended}
                    </p>
                  </div>
                </div>
              </motion.div>
            )))}
        </div>

        {/* Pagination Footer */}
        <div
          className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 flex-shrink-0"
          style={{
            borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)',
            backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.4)' : '#F9FAFB'
          }}
        >
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="text-sm" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
              Showing {Math.min(startIndex + 1, totalRecords)} to {Math.min(endIndex, totalRecords)} of {totalRecords} webinars
            </div>

            {/* Page Size Selector */}
            <div className="flex items-center gap-2 text-sm" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
              <span>Show:</span>
              <input
                type="number"
                min="1"
                max="1000"
                value={itemsPerPage}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  if (value >= 1 && value <= 1000) {
                    setItemsPerPage(value);
                    setCurrentPage(1);
                  }
                }}
                className="w-16 px-2 py-1 rounded-md border text-center focus:outline-none focus:ring-2 transition-all"
                style={{
                  backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                  borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                  color: theme === 'dark' ? '#f8fafc' : '#0f172a'
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg text-sm border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50"
              style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}
            >
              Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                // Logic to center the 5 pages around the current page
                let pageNum = i + 1;
                if (totalPages > 5) {
                  if (currentPage > 3) {
                    pageNum = currentPage - 3 + i;
                    if (pageNum + (5 - i - 1) > totalPages) {
                      pageNum = totalPages - 4 + i;
                    }
                  }
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center transition-colors ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                    style={{ color: currentPage !== pageNum ? (theme === 'dark' ? '#f8fafc' : '#0f172a') : undefined }}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg text-sm border hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50"
              style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}
            >
              Next
            </button>
          </div>
        </div>
      </motion.div>

      {/* Create Webinar Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent
          className="sm:max-w-[750px] rounded-2xl p-6"
          style={{
            backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
            borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
            boxShadow: theme === 'dark' ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}
        >
          <DialogHeader className="pb-4 border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
            <div className="flex items-center justify-between gap-4">
              <DialogTitle className="text-xl font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>
                Create Webinar
              </DialogTitle>
              <DialogDescription className="hidden">Create a new webinar</DialogDescription>
            </div>
          </DialogHeader>

          {/* Form Fields */}
          <div className="grid gap-4 py-4">
            {/* Webinar Name */}
            <div>
              <input
                type="text"
                placeholder="Webinar Name"
                value={newWebinarName}
                onChange={(e) => setNewWebinarName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all"
                style={{
                  backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                  borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                  color: theme === 'dark' ? '#f8fafc' : '#0f172a'
                }}
              />
            </div>

            {/* Webinar Date */}
            <div>
              <input
                type="date"
                placeholder="Select Webinar Date"
                value={newWebinarDate}
                onChange={(e) => setNewWebinarDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all"
                style={{
                  backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                  borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                  color: theme === 'dark' ? '#f8fafc' : '#0f172a'
                }}
              />
            </div>

            {/* Assign Employees */}
            <MultiSelectDropdown
              options={dummyEmployees}
              selected={newWebinarEmployees}
              onChange={setNewWebinarEmployees}
              placeholder="Select employees"
              label="Assign Employees"
            />

            {/* Assign Product */}
            <MultiSelectDropdown
              options={dummyProducts}
              selected={newWebinarProduct}
              onChange={setNewWebinarProduct}
              placeholder="Select product"
              label="Assign Product"
            />

            {/* Action Buttons */}
            <div className="flex gap-3 mt-4 pt-4 border-t" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="flex-1 px-6 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-opacity-80"
                style={{
                  backgroundColor: theme === 'dark' ? '#1e293b' : '#f1f5f9',
                  color: theme === 'dark' ? '#f8fafc' : '#475569',
                  border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateWebinar}
                className="flex-1 px-6 py-2.5 rounded-xl text-sm font-medium text-white transition-transform hover:scale-105 shadow-md"
                style={{ backgroundColor: '#22B573' }}
              >
                Create Webinar
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Save Preset Modal */}
      <Dialog open={isSavePresetModalOpen} onOpenChange={setIsSavePresetModalOpen}>
        <DialogContent className="sm:max-w-[400px]" style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
          <DialogHeader>
            <DialogTitle style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Save Filter Preset</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <input
              type="text"
              placeholder="Preset Name"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm"
              style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setIsSavePresetModalOpen(false)} className="px-4 py-2 rounded-xl text-sm font-medium" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Cancel</button>
            <button onClick={handleSavePreset} className="px-4 py-2 rounded-xl text-sm font-medium text-white" style={{ backgroundColor: '#22B573' }}>Save</button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter Modal */}
      {portalTarget && createPortal(
        <AnimatePresence>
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
                    <Filter className="w-5 h-5 text-gray-500" /> Webinar Filters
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
                        <span style={labelStyle}>Webinar Name</span>
                        <input type="text" placeholder="Search by webinar name..." value={filterWebinarName} onChange={(e) => setFilterWebinarName(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                      </div>
                      <div>
                        <span style={labelStyle}>Assigned Employees</span>
                        <select value={filterAssignedEmployee} onChange={(e) => setFilterAssignedEmployee(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}>
                          <option value="all">All Employees</option>
                          {getUniqueValuesForField('assignedEmployee').map((employee, idx) => (
                            <option key={`employee-${idx}-${employee}`} value={employee}>{employee}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <span style={labelStyle}>Registrations</span>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" value={filterMinRegistrations} onChange={(e) => setFilterMinRegistrations(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                          <input type="number" placeholder="Max" value={filterMaxRegistrations} onChange={(e) => setFilterMaxRegistrations(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span style={labelStyle}>Participants</span>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" value={filterMinParticipants} onChange={(e) => setFilterMinParticipants(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                          <input type="number" placeholder="Max" value={filterMaxParticipants} onChange={(e) => setFilterMaxParticipants(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span style={labelStyle}>Attendees</span>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" value={filterMinAttendees} onChange={(e) => setFilterMinAttendees(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                          <input type="number" placeholder="Max" value={filterMaxAttendees} onChange={(e) => setFilterMaxAttendees(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span style={labelStyle}>Un-Attended</span>
                        <div className="flex gap-2">
                          <input type="number" placeholder="Min" value={filterMinUnAttended} onChange={(e) => setFilterMinUnAttended(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                          <input type="number" placeholder="Max" value={filterMaxUnAttended} onChange={(e) => setFilterMaxUnAttended(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <span style={labelStyle}>Date From</span>
                        <input type="date" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                      </div>
                      <div>
                        <span style={labelStyle}>Date To</span>
                        <input type="date" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                      </div>
                    </div>
                  )}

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
                              <option value="name">Webinar Name</option>
                              <option value="assignedEmployee">Assigned Employee</option>
                              <option value="registrations">Registrations</option>
                              <option value="participants">Participants</option>
                              <option value="attendees">Attendees</option>
                              <option value="unattended">Un-Attended</option>
                              <option value="date">Date</option>
                              <option value="status">Status</option>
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
                              ) : (condition.field === 'name' || condition.field === 'assignedEmployee' || condition.field === 'status') ? (
                                <select value={condition.value} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2 cursor-pointer" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }}>
                                  <option value="">Select...</option>
                                  {condition.field === 'name' && getUniqueValuesForField('name').map(v => <option key={v} value={v}>{v}</option>)}
                                  {condition.field === 'assignedEmployee' && getUniqueValuesForField('assignedEmployee').map(v => <option key={v} value={v}>{v}</option>)}
                                  {condition.field === 'status' && ['completed', 'upcoming', 'cancelled'].map(v => <option key={v} value={v}>{v}</option>)}
                                </select>
                              ) : (
                                <input type="number" placeholder="Enter number..." value={condition.value} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} className="w-full px-2 py-2 rounded-xl border focus:outline-none focus:ring-2" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px' }} />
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
                        <select
                          value={sortField || 'name'}
                          onChange={(e) => setSortField(e.target.value as SortField)}
                          className="px-2 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-2 cursor-pointer"
                          style={inputStyle}
                        >
                          <option value="name">Webinar Name</option>
                          <option value="date">Date</option>
                          <option value="registrations">Registrations</option>
                          <option value="participants">Participants</option>
                          <option value="attendees">Attendees</option>
                          <option value="unAttended">Un-Attended</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <span style={{ ...labelStyle, marginBottom: 0 }}>Order:</span>
                        <select
                          value={sortDirection || 'asc'}
                          onChange={(e) => setSortDirection(e.target.value as SortDirection)}
                          className="px-2 py-1.5 rounded-lg border text-sm focus:outline-none focus:ring-2 cursor-pointer"
                          style={inputStyle}
                        >
                          <option value="asc">A - Z / Lowest First</option>
                          <option value="desc">Z - A / Highest First</option>
                        </select>
                      </div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      <Button onClick={handleResetFilters} className="px-3 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </Button>
                      <Button onClick={() => { setIsSavePresetModalOpen(true); setShowFilters(false); }} className="px-3 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                        <Save className="w-3.5 h-3.5" /> Save as Preset
                      </Button>
                      <Button onClick={() => toast.info("API link copied!")} className="px-3 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                        <Copy className="w-3.5 h-3.5" /> Copy API
                      </Button>
                      <Button className="px-4 py-1.5 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5" style={{ backgroundColor: 'transparent', border: 'none', color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => setShowFilters(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleApplyFilters} className="px-5 py-1.5 rounded-xl font-semibold transition-all hover:scale-105" style={{ backgroundColor: '#22B573', color: '#ffffff', border: 'none', boxShadow: '0 4px 10px rgba(34, 181, 115, 0.25)' }}>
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



      {/* Delete Confirmation Dialog with OTP */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        itemName={webinarToDelete?.name || ''}
      />

      {/* Edit Webinar Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent
          className="sm:max-w-[500px]"
          style={{
            backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
            border: theme === 'dark' ? '1px solid #374151' : '1px solid #e5e7eb',
          }}
        >
          <DialogHeader>
            <DialogTitle
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '20px',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
              }}
            >
              Edit Webinar
            </DialogTitle>
            <DialogDescription
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 500,
                color: '#64748b',
                marginTop: '8px'
              }}
            >
              Update the webinar details below
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Webinar Name */}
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
                Webinar Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter webinar name"
                className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                style={{
                  backgroundColor: theme === 'dark' ? '#374151' : 'white',
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500
                }}
              />
            </div>

            {/* Date */}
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
                Date
              </label>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                style={{
                  backgroundColor: theme === 'dark' ? '#374151' : 'white',
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500
                }}
              />
            </div>

            {/* Employees Dropdown */}
            <div>
              <MultiSelectDropdown
                options={['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Williams', 'David Brown']}
                selected={editEmployees}
                onChange={setEditEmployees}
                placeholder="Select employees"
                label="Assign Employees"
              />
            </div>

            {/* Product Dropdown */}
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
                Product
              </label>
              <select
                value={editProduct}
                onChange={(e) => setEditProduct(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                style={{
                  backgroundColor: theme === 'dark' ? '#374151' : 'white',
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500
                }}
              >
                <option value="">Select product</option>
                <option value="Product A">Product A</option>
                <option value="Product B">Product B</option>
                <option value="Product C">Product C</option>
                <option value="Product D">Product D</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={cancelEdit}
                className="flex-1 px-4 py-3 rounded-lg border-2 transition-all duration-300 hover:shadow-md"
                style={{
                  borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb',
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '15px',
                  fontWeight: 600,
                  backgroundColor: theme === 'dark' ? '#374151' : 'white',
                  textAlign: 'center'
                }}
              >
                CANCEL
              </button>
              <button
                onClick={handleUpdateWebinar}
                className="flex-1 px-4 py-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
                style={{
                  backgroundColor: '#22B573',
                  color: 'white',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '15px',
                  fontWeight: 700,
                  textAlign: 'center'
                }}
              >
                Update Webinar
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Load Preset Modal */}
      <AnimatePresence>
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
                  <button onClick={() => setIsEditingPresetName(false)} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</button>
                  <button onClick={handleSaveEditedPresetName} disabled={!editingPresetNameValue.trim()} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105 disabled:opacity-50" style={{ backgroundColor: '#3b82f6', color: '#ffffff' }}>Save Name</button>
                </div>
              ) : (
                <div className="flex justify-between items-center mt-auto w-full">
                  <div className="flex gap-1">
                    <button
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
                    </button>
                    <button
                      onClick={handleDeletePreset}
                      disabled={!selectedPresetId}
                      className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 disabled:opacity-50 transition-colors group"
                      style={{ backgroundColor: 'transparent', border: 'none' }}
                      title="Delete Preset"
                    >
                      <Trash2 className="w-4 h-4 text-red-500 group-disabled:text-gray-400" />
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => { setIsLoadPresetModalOpen(false); setIsEditingPresetName(false); }} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</button>
                    <button onClick={handleLoadPreset} disabled={!selectedPresetId} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105 disabled:opacity-50" style={{ backgroundColor: '#22B573', color: '#ffffff' }}>Load Preset</button>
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
                  <input autoFocus type="text" value={newPresetName} onChange={e => setNewPresetName(e.target.value)} placeholder="e.g. VIP Webinars" className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-auto">
                <button onClick={() => setIsSavePresetModalOpen(false)} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</button>
                <button onClick={handleSavePreset} disabled={!newPresetName.trim()} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105 disabled:opacity-50" style={{ backgroundColor: '#22B573', color: '#ffffff' }}>Save Preset</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
