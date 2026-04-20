import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
    Search, Filter, Download, MoreVertical,
    Bookmark, Maximize, Minimize, X, Save, Copy, RotateCcw, Plus, Trash2,
    Eye, Edit, ArrowUpDown, ArrowUp, ArrowDown, Package, Tag, Layers, IndianRupee
} from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '../contexts/ThemeContext';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner';

import {
    Product,
    FilterCondition,
    Preset,
    fetchProducts,
    availableTags,
    levelOptions,
    defaultFilters,
    demoRevenueByLevel,
    demoWebinarPerformance,
    demoTopProducts,
    demoTopCustomers
} from '../services/productService'; 
import { DeleteConfirmationModal } from './ui/DeleteConfirmationModal';

type SortField = 'serial' | 'name' | 'price' | 'level' | 'tag';
type SortDirection = 'asc' | 'desc' | null;

export function ProductsPage({ isSidebarCollapsed }: { isSidebarCollapsed: boolean }) {
    const { theme } = useTheme();

    // Data State
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setIsLoading(true);
                const data = await fetchProducts();
                setProducts(data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch products');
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
    const [isLoadPresetModalOpen, setIsLoadPresetModalOpen] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [isAddProductOpen, setIsAddProductOpen] = useState(false);

    // View/Edit Modal State
    const [isViewDetailsOpen, setIsViewDetailsOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isEditProductOpen, setIsEditProductOpen] = useState(false);
    const [editProductForm, setEditProductForm] = useState({
        name: '', price: '', level: 'Beginner', tag: '', description: ''
    });

    // Form State for Filters
    const [filterTab, setFilterTab] = useState<'simple' | 'advanced'>('simple');
    const [filters, setFilters] = useState(defaultFilters);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Sorting State
    const [sortField, setSortField] = useState<SortField | null>(null);
    const [sortDirection, setSortDirection] = useState<SortDirection>(null);

    // Advanced Filter Logic
    const [filterLogic, setFilterLogic] = useState<'AND' | 'OR'>('AND');
    const [filterConditions, setFilterConditions] = useState<FilterCondition[]>([
        { id: 1, field: 'name', operator: 'contains', value: '', include: true }
    ]);

    // Preset State
    const [savedPresets, setSavedPresets] = useState<Preset[]>([
        { id: '1', name: 'High Ticket Products', filters: { ...defaultFilters, minPrice: '5000' }, filterTab: 'simple', filterLogic: 'AND', filterConditions: [] },
    ]);
    const [selectedPresetId, setSelectedPresetId] = useState<string>('');
    const [isEditingPresetName, setIsEditingPresetName] = useState(false);
    const [editingPresetNameValue, setEditingPresetNameValue] = useState('');
    const [isSavePresetModalOpen, setIsSavePresetModalOpen] = useState(false);
    const [newPresetName, setNewPresetName] = useState('');

    const [activeView, setActiveView] = useState<'table' | 'revenue'>('table');
    const [revenueDateRange, setRevenueDateRange] = useState({
        from: '2026-04-13',
        to: '2026-04-20'
    });
    const [appliedDateRange, setAppliedDateRange] = useState({
        from: '2026-04-13',
        to: '2026-04-20'
    });

    // Analytics Limits
    const [limitRevenueLevel, setLimitRevenueLevel] = useState(5);
    const [limitWebinar, setLimitWebinar] = useState(5);
    const [limitTopProducts, setLimitTopProducts] = useState(5);
    const [limitTopCustomers, setLimitTopCustomers] = useState(5);

    // Delete Confirmation State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ id: string; name: string } | null>(null);

    // Handle Hydration and Body Scroll Locking
    useEffect(() => { setPortalTarget(document.body); }, []);

    useEffect(() => {
        if (showFilters || isLoadPresetModalOpen || isSavePresetModalOpen || isViewDetailsOpen || isEditProductOpen || isAddProductOpen || isFullscreen || isDeleteModalOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [showFilters, isLoadPresetModalOpen, isSavePresetModalOpen, isViewDetailsOpen, isEditProductOpen, isAddProductOpen, isFullscreen, isDeleteModalOpen]);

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
        setFilterConditions([...filterConditions, { id: newId, field: 'name', operator: 'contains', value: '', include: true }]);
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
            name: newPresetName.trim(), filters: { ...filters }, filterTab, filterLogic, filterConditions: [...filterConditions]
        };
        if (existingIdx >= 0) {
            const updated = [...savedPresets]; updated[existingIdx] = newPreset; setSavedPresets(updated);
            toast.success(`Preset "${newPreset.name}" updated successfully`);
        } else {
            setSavedPresets([...savedPresets, newPreset]);
            toast.success(`Preset "${newPreset.name}" saved successfully`);
        }
        setIsSavePresetModalOpen(false); setNewPresetName('');
    };

    const handleSaveEditedPresetName = () => {
        if (!editingPresetNameValue.trim() || !selectedPresetId) return;
        setSavedPresets(savedPresets.map(p => p.id === selectedPresetId ? { ...p, name: editingPresetNameValue.trim() } : p));
        setIsEditingPresetName(false); toast.success('Preset renamed successfully');
    };

    const handleAddProduct = () => {
        if (!editProductForm.name || !editProductForm.price) {
            toast.error('Please fill in product name and price');
            return;
        }

        const newProduct: Product = {
            id: `prod_${Date.now()}`,
            sNo: products.length + 1,
            name: editProductForm.name,
            price: Number(editProductForm.price),
            level: editProductForm.level,
            tag: editProductForm.tag || 'New',
            description: editProductForm.description || 'No description provided.'
        };

        setProducts([...products, newProduct]);
        setIsAddProductOpen(false);
        setEditProductForm({ name: '', price: '', level: 'Beginner', tag: '', description: '' });
        toast.success('Product added successfully!');
    };

    const handleUpdateProduct = () => {
        if (!selectedProduct) return;
        if (!editProductForm.name || !editProductForm.price) {
            toast.error('Please fill in product name and price');
            return;
        }

        const updatedProducts = products.map(p =>
            p.id === selectedProduct.id
                ? {
                    ...p,
                    name: editProductForm.name,
                    price: Number(editProductForm.price),
                    level: editProductForm.level,
                    tag: editProductForm.tag,
                    description: editProductForm.description
                }
                : p
        );

        setProducts(updatedProducts);
        setIsEditProductOpen(false);
        setSelectedProduct(null);
        setEditProductForm({ name: '', price: '', level: 'Beginner', tag: '', description: '' });
        toast.success('Product updated successfully!');
    };

    const handleDeleteProduct = (id: string) => {
        const product = products.find(p => p.id === id);
        if (!product) return;
        setItemToDelete({ id, name: product.name });
        setIsDeleteModalOpen(true);
    };

    const confirmDeleteProduct = () => {
        if (!itemToDelete) return;
        const { id, name } = itemToDelete;
        setProducts(products.filter(p => p.id !== id));

        // Clean up selection
        const newSelectedIds = new Set(selectedIds);
        newSelectedIds.delete(id);
        setSelectedIds(newSelectedIds);

        toast.success(`Product "${name}" deleted!`);
        setItemToDelete(null);
    };

    const handleLoadPreset = () => {
        const preset = savedPresets.find(p => p.id === selectedPresetId);
        if (preset) {
            setFilters(preset.filters); setFilterTab(preset.filterTab); setFilterLogic(preset.filterLogic); setFilterConditions(preset.filterConditions);
            toast.success(`Loaded preset "${preset.name}"`);
        }
        setIsLoadPresetModalOpen(false);
    };

    const handleDeletePreset = () => {
        if (!selectedPresetId) return;
        const preset = savedPresets.find(p => p.id === selectedPresetId);
        if (!preset) return;
        setSavedPresets(savedPresets.filter(p => p.id !== selectedPresetId));
        setSelectedPresetId(''); toast.success(`Deleted preset "${preset.name}"`);
    };

    const getOperatorsForField = (field: string) => {
        const textFields = ['name', 'description', 'tag'];
        const selectFields = ['level'];
        const numberFields = ['price'];

        if (textFields.includes(field)) return [{ value: 'contains', label: 'Contains' }, { value: 'equals', label: 'Equals' }, { value: 'startsWith', label: 'Starts with' }, { value: 'endsWith', label: 'Ends with' }];
        if (selectFields.includes(field)) return [{ value: 'equals', label: 'Is exactly' }, { value: 'notEquals', label: 'Is not exactly' }];
        if (numberFields.includes(field)) return [{ value: 'equals', label: 'Equals' }, { value: 'greaterThan', label: 'Greater than' }, { value: 'lessThan', label: 'Less than' }, { value: 'between', label: 'Between' }];
        return [{ value: 'equals', label: 'Equals' }];
    };

    const filteredProducts = products.filter(p => {
        const searchTerms = searchQuery.toLowerCase().trim().split(' ');
        const matchesSearch = searchQuery.trim() === '' || searchTerms.every(term =>
            p.name.toLowerCase().includes(term) ||
            p.tag.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term)
        );
        if (!matchesSearch) return false;

        if (filterTab === 'simple') {
            if (filters.name && !p.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
            if (filters.level !== 'All Levels' && p.level !== filters.level) return false;
            if (filters.tag !== 'Select Tags...' && p.tag !== filters.tag) return false;
            if (filters.minPrice && p.price < parseInt(filters.minPrice)) return false;
            if (filters.maxPrice && p.price > parseInt(filters.maxPrice)) return false;
        } else {
            if (filterConditions.length > 0 && filterConditions[0].value) {
                const results = filterConditions.map(cond => {
                    let val: any = '';
                    if (cond.field === 'name') val = p.name;
                    else if (cond.field === 'price') val = p.price;
                    else if (cond.field === 'level') val = p.level;
                    else if (cond.field === 'tag') val = p.tag;
                    else if (cond.field === 'description') val = p.description;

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

    const sortedProducts = useMemo(() => {
        if (!sortField || !sortDirection) return filteredProducts;
        return [...filteredProducts].sort((a, b) => {
            let valA: any; let valB: any;
            switch (sortField) {
                case 'serial': return 0;
                case 'name': valA = a.name; valB = b.name; break;
                case 'price': valA = a.price; valB = b.price; break;
                case 'level': valA = a.level; valB = b.level; break;
                case 'tag': valA = a.tag; valB = b.tag; break;
                default: valA = a.name; valB = b.name;
            }
            if (typeof valA === 'string') { valA = valA.toLowerCase(); valB = valB.toLowerCase(); }
            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredProducts, sortField, sortDirection]);

    const finalProducts = useMemo(() => {
        if (sortField === 'serial' && sortDirection === 'desc') return [...sortedProducts].reverse();
        return sortedProducts;
    }, [sortedProducts, sortField, sortDirection]);

    const totalPages = Math.ceil(finalProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedProducts = finalProducts.slice(startIndex, startIndex + itemsPerPage);

    const toggleSelectAll = () => {
        if (selectedIds.size === paginatedProducts.length && paginatedProducts.length > 0) setSelectedIds(new Set());
        else setSelectedIds(new Set(paginatedProducts.map(p => p.id)));
    };

    const toggleSelect = (id: string) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id); else newSet.add(id);
        setSelectedIds(newSet);
    };

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            if (sortDirection === 'asc') setSortDirection('desc');
            else if (sortDirection === 'desc') setSortDirection(null);
            else setSortDirection('asc');
        } else {
            setSortField(field); setSortDirection('asc');
        }
    };

    const SortIcon = ({ field }: { field: SortField }) => {
        if (sortField !== field) return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
        if (sortDirection === 'asc') return <ArrowUp className="w-3 h-3 text-blue-500" />;
        if (sortDirection === 'desc') return <ArrowDown className="w-3 h-3 text-blue-500" />;
        return <ArrowUpDown className="w-3 h-3 text-gray-400" />;
    };

    const handleResetFilters = () => {
        setFilters(defaultFilters); setSearchQuery(''); setCurrentPage(1); setFilterLogic('AND');
        setFilterConditions([{ id: 1, field: 'name', operator: 'contains', value: '', include: true }]);
        setSelectedPresetId(''); toast.success('Filters reset successfully');
    };

    const openViewDetails = (product: Product) => {
        setSelectedProduct(product); setIsViewDetailsOpen(true);
    };

    const openEditProductModal = (product: Product) => {
        setSelectedProduct(product);
        setEditProductForm({
            name: product.name, price: String(product.price), level: product.level, tag: product.tag, description: product.description
        });
        setIsEditProductOpen(true);
    };

    const getLevelColor = (level: string) => {
        switch (level) {
            case 'Advanced': case 'Expert': return { bg: 'rgba(239, 68, 68, 0.15)', text: '#ef4444', border: 'rgba(239, 68, 68, 0.3)' };
            case 'Intermediate': return { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6', border: 'rgba(59, 130, 246, 0.3)' };
            default: return { bg: 'rgba(34, 181, 115, 0.15)', text: '#22B573', border: 'rgba(34, 181, 115, 0.3)' };
        }
    };

    const inputStyle = { backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, color: theme === 'dark' ? '#f8fafc' : '#0f172a', fontFamily: 'Inter, sans-serif' };
    const labelStyle = { color: theme === 'dark' ? '#cbd5e1' : '#475569', fontSize: '11px', fontWeight: 600, marginBottom: '2px', display: 'block', textTransform: 'uppercase' as const, letterSpacing: '0.5px' };

    // --- THE TABLE UI COMPONENT ---
    const TableUI = (
        <div className={`rounded-2xl overflow-hidden border flex flex-col transition-all duration-300 ${isFullscreen ? 'flex-1 h-full shadow-2xl' : ''}`} style={{ background: theme === 'dark' ? (isFullscreen ? '#1e293b' : 'rgba(30, 41, 59, 0.7)') : (isFullscreen ? '#ffffff' : 'rgba(255, 255, 255, 0.7)'), backdropFilter: isFullscreen ? 'none' : 'blur(16px)', borderColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.4)', boxShadow: theme === 'light' && !isFullscreen ? '0 10px 40px rgba(7, 16, 40, 0.04)' : 'none' }}>
            <div className="p-4 border-b flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)' }}>
                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" placeholder="Search product name, tag..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 pr-4 py-2 w-full rounded-xl text-sm focus:outline-none focus:ring-2 transition-all" style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, color: theme === 'dark' ? '#f8fafc' : '#0f172a' }} />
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
                <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead className={isFullscreen ? "sticky top-0 z-20" : ""}>
                        <tr style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.95)' : '#F9FAFB', backdropFilter: isFullscreen ? 'blur(8px)' : 'none' }}>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider sticky left-0 z-30" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#F9FAFB', color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                                <Checkbox checked={selectedIds.size === paginatedProducts.length && paginatedProducts.length > 0} onCheckedChange={toggleSelectAll} style={{ borderColor: theme === 'dark' ? '#64748b' : '#cbd5e1' }} />
                            </th>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('serial')}>
                                <div className="flex items-center gap-2">S.No <SortIcon field="serial" /></div>
                            </th>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('name')}>
                                <div className="flex items-center gap-2">Name <SortIcon field="name" /></div>
                            </th>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('price')}>
                                <div className="flex items-center gap-2">Price (INR) <SortIcon field="price" /></div>
                            </th>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('level')}>
                                <div className="flex items-center gap-2">Level <SortIcon field="level" /></div>
                            </th>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap cursor-pointer hover:bg-black/5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} onClick={() => handleSort('tag')}>
                                <div className="flex items-center gap-2">Tag <SortIcon field="tag" /></div>
                            </th>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Description</th>
                            <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap text-right sticky right-0 z-30" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#F9FAFB', color: theme === 'dark' ? '#94a3b8' : '#64748b', boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan={8} className="p-8 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <div className="w-8 h-8 border-4 border-[#22B573] border-t-transparent rounded-full animate-spin"></div>
                                        <p>Loading products...</p>
                                    </div>
                                </td>
                            </tr>
                        ) : error ? (
                            <tr><td colSpan={8} className="p-8 text-center text-red-500">{error}</td></tr>
                        ) : paginatedProducts.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="p-8 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <Search className="w-8 h-8 mb-2 opacity-20" />
                                        <p>No products found matching your criteria.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : paginatedProducts.map((product, index) => {
                            const isSelected = selectedIds.has(product.id);
                            const levelStyles = getLevelColor(product.level);

                            return (
                                <motion.tr
                                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                                    key={product.id} className="border-b transition-colors group"
                                    style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', backgroundColor: isSelected ? (theme === 'dark' ? 'rgba(34, 181, 115, 0.1)' : 'rgba(34, 181, 115, 0.05)') : 'transparent' }}
                                >
                                    <td className="p-4 sticky left-0 z-10 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors" style={{ backgroundColor: theme === 'dark' ? (isSelected ? '#1e293b' : '#0f172a') : (isSelected ? '#f0fdf4' : '#ffffff') }}>
                                        <Checkbox checked={isSelected} onCheckedChange={() => toggleSelect(product.id)} style={{ borderColor: theme === 'dark' ? '#64748b' : '#cbd5e1' }} />
                                    </td>
                                    <td className="p-4 text-sm font-medium group-hover:bg-black/5 dark:group-hover:bg-white/5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#64748b' }}>
                                        {sortField === 'serial' && sortDirection === 'desc' ? finalProducts.length - (startIndex + index) : startIndex + index + 1}
                                    </td>
                                    <td className="p-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5">
                                        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
                                            <Package className="w-4 h-4 text-blue-500" />{product.name}
                                        </div>
                                    </td>
                                    <td className="p-4 whitespace-nowrap text-sm font-bold group-hover:bg-black/5 dark:group-hover:bg-white/5" style={{ color: '#22B573' }}>
                                        ₹{product.price.toLocaleString()}
                                    </td>
                                    <td className="p-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5">
                                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border" style={{ backgroundColor: levelStyles.bg, color: levelStyles.text, borderColor: levelStyles.border }}>{product.level}</span>
                                    </td>
                                    <td className="p-4 whitespace-nowrap group-hover:bg-black/5 dark:group-hover:bg-white/5">
                                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600 flex items-center gap-1 w-max">
                                            <Tag className="w-2.5 h-2.5" /> {product.tag}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm group-hover:bg-black/5 dark:group-hover:bg-white/5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                                        <p className="line-clamp-1 max-w-[300px]" title={product.description}>{product.description}</p>
                                    </td>
                                    <td className="p-4 text-right sticky right-0 z-10 transition-colors" style={{ backgroundColor: theme === 'dark' ? (isSelected ? '#1e293b' : '#0f172a') : (isSelected ? '#f0fdf4' : '#ffffff'), boxShadow: '-4px 0 10px rgba(0,0,0,0.05)' }}>
                                        <div className="flex justify-end gap-1">
                                            <Button onClick={() => openViewDetails(product)} variant="ghost" size="icon" className="w-8 h-8 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10">
                                                <Eye className="w-4 h-4 text-blue-500" />
                                            </Button>
                                            <Button onClick={() => openEditProductModal(product)} variant="ghost" size="icon" className="w-8 h-8 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-500/10">
                                                <Edit className="w-4 h-4 text-orange-500" />
                                            </Button>
                                            <Button onClick={() => handleDeleteProduct(product.id)} variant="ghost" size="icon" className="w-8 h-8 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10">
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

            <div className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.4)' : '#F9FAFB' }}>
                <div className="text-sm" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                    Showing {finalProducts.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, finalProducts.length)} of {finalProducts.length} entries
                </div>
                <div className="flex gap-2">
                    <Button disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, textAlign: 'center' }}>Previous</Button>
                    <Button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, textAlign: 'center' }}>Next</Button>
                </div>
            </div>
        </div>
    );

    if (activeView === 'revenue') {
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 transition-all duration-300">
                {/* Header with Back Button */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Button 
                            onClick={() => setActiveView('table')}
                            variant="ghost" 
                            className="p-2 h-10 w-10 rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
                        >
                            <ArrowUpDown className="w-5 h-5 -rotate-90" />
                        </Button>
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
                                Product Revenue Analytics
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">Detailed performance tracking and revenue breakdown.</p>
                        </div>
                    </div>
                </div>

                {/* Analytics Content */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="space-y-8"
                >
                    {/* Date Controls */}
                    <div className="p-6 rounded-2xl border flex flex-col md:flex-row items-end gap-4 bg-white dark:bg-slate-800 shadow-sm" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label style={labelStyle}>From</label>
                                <input type="date" value={revenueDateRange.from} onChange={(e) => setRevenueDateRange({ ...revenueDateRange, from: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm" style={inputStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>To</label>
                                <input type="date" value={revenueDateRange.to} onChange={(e) => setRevenueDateRange({ ...revenueDateRange, to: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm" style={inputStyle} />
                            </div>
                        </div>
                        <Button 
                            onClick={() => setAppliedDateRange(revenueDateRange)}
                            className="px-8 h-[46px] bg-[#1877F2] hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
                        >
                            Apply Dates
                        </Button>
                    </div>

                    {/* Showing Data Text */}
                    <div className="flex items-center gap-2 px-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <p className="text-sm font-medium" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                            Showing data from <span className="text-blue-500 font-bold">{new Date(appliedDateRange.from).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span> to <span className="text-blue-500 font-bold">{new Date(appliedDateRange.to).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </p>
                    </div>

                    {/* Main Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { label: 'Total Revenue', value: '₹13,52,449.00', icon: IndianRupee, color: '#22B573', bg: 'rgba(34, 181, 115, 0.1)' },
                            { label: 'Total Enrollments', value: '949', icon: Layers, color: '#1877F2', bg: 'rgba(24, 119, 242, 0.1)' },
                            { label: 'Total Customers', icon: Package, value: '129', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' }
                        ].map((stat, i) => (
                            <motion.div 
                                key={i} 
                                initial={{ opacity: 0, scale: 0.9 }} 
                                animate={{ opacity: 1, scale: 1 }} 
                                transition={{ delay: i * 0.1 }}
                                className="p-6 rounded-2xl border bg-white dark:bg-slate-800 shadow-sm flex flex-col gap-4" 
                                style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                            >
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: stat.bg }}>
                                    <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold uppercase tracking-wider text-gray-400">{stat.label}</p>
                                    <h4 className="text-3xl font-black mt-1" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>{stat.value}</h4>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Detailed Sections Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Revenue by Product Level */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                            className="p-6 rounded-3xl border bg-white dark:bg-slate-800 shadow-sm flex flex-col h-[350px]" 
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h5 className="font-bold text-base" style={{ color: theme === 'dark' ? '#cbd5e1' : '#1e293b' }}>Revenue by Product Level</h5>
                                <Button variant="ghost" size="sm" className="h-9 px-3 text-blue-500 font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10">
                                    <Download className="w-4 h-4 mr-2" /> Export
                                </Button>
                            </div>
                            <div className="flex-1 overflow-auto custom-scrollbar">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-xs uppercase tracking-wider text-gray-500 border-b dark:border-slate-700">
                                            <th className="pb-3 font-bold">Level</th>
                                            <th className="pb-3 font-bold text-right">Revenue</th>
                                            <th className="pb-3 font-bold text-right">Sales</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {demoRevenueByLevel.slice(0, limitRevenueLevel).map((item, idx) => (
                                            <tr key={idx} className="border-b dark:border-slate-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-4 font-medium" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>{item.level}</td>
                                                <td className="py-4 text-right font-bold text-green-600">{item.revenue}</td>
                                                <td className="py-4 text-right font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>{item.sales}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="pt-4 mt-auto flex justify-end items-center gap-2 border-t dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-gray-400">Limit:</span>
                                <input 
                                    type="number"
                                    min="1"
                                    max="500"
                                    value={limitRevenueLevel} 
                                    onChange={(e) => setLimitRevenueLevel(Math.max(1, Number(e.target.value)))}
                                    className="text-xs bg-transparent border rounded px-1.5 py-0.5 outline-none focus:ring-1 focus:ring-blue-500 w-14 text-center"
                                    style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                                />
                            </div>
                        </motion.div>

                        {/* Webinar Performance */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                            className="p-6 rounded-3xl border bg-white dark:bg-slate-800 shadow-sm flex flex-col h-[350px]" 
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h5 className="font-bold text-base" style={{ color: theme === 'dark' ? '#cbd5e1' : '#1e293b' }}>Webinar Performance</h5>
                                <Button variant="ghost" size="sm" className="h-9 px-3 text-blue-500 font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10">
                                    <Download className="w-4 h-4 mr-2" /> Export
                                </Button>
                            </div>
                            <div className="flex-1 overflow-auto custom-scrollbar">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-xs uppercase tracking-wider text-gray-500 border-b dark:border-slate-700">
                                            <th className="pb-3 font-bold">Webinar</th>
                                            <th className="pb-3 font-bold text-right">Revenue</th>
                                            <th className="pb-3 font-bold text-right">Enrollments</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {demoWebinarPerformance.slice(0, limitWebinar).map((item, idx) => (
                                            <tr key={idx} className="border-b dark:border-slate-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-4 font-medium" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>{item.name}</td>
                                                <td className="py-4 text-right font-bold text-green-600">{item.revenue}</td>
                                                <td className="py-4 text-right font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>{item.enrollments}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="pt-4 mt-auto flex justify-end items-center gap-2 border-t dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-gray-400">Limit:</span>
                                <input 
                                    type="number"
                                    min="1"
                                    max="500"
                                    value={limitWebinar} 
                                    onChange={(e) => setLimitWebinar(Math.max(1, Number(e.target.value)))}
                                    className="text-xs bg-transparent border rounded px-1.5 py-0.5 outline-none focus:ring-1 focus:ring-blue-500 w-14 text-center"
                                    style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                                />
                            </div>
                        </motion.div>

                        {/* Top Performing Products */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                            className="p-6 rounded-3xl border bg-white dark:bg-slate-800 shadow-sm flex flex-col h-[350px]" 
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h5 className="font-bold text-base" style={{ color: theme === 'dark' ? '#cbd5e1' : '#1e293b' }}>Top Performing Products</h5>
                                <Button variant="ghost" size="sm" className="h-9 px-3 text-blue-500 font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10">
                                    <Download className="w-4 h-4 mr-2" /> Export
                                </Button>
                            </div>
                            <div className="flex-1 overflow-auto custom-scrollbar">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-xs uppercase tracking-wider text-gray-500 border-b dark:border-slate-700">
                                            <th className="pb-3 font-bold">Product</th>
                                            <th className="pb-3 font-bold text-right">Revenue</th>
                                            <th className="pb-3 font-bold text-right">Sales</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {demoTopProducts.slice(0, limitTopProducts).map((item, idx) => (
                                            <tr key={idx} className="border-b dark:border-slate-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-4 font-medium" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>{item.name}</td>
                                                <td className="py-4 text-right font-bold text-green-600">{item.revenue}</td>
                                                <td className="py-4 text-right font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>{item.sales}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="pt-4 mt-auto flex justify-end items-center gap-2 border-t dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-gray-400">Limit:</span>
                                <input 
                                    type="number"
                                    min="1"
                                    max="500"
                                    value={limitTopProducts} 
                                    onChange={(e) => setLimitTopProducts(Math.max(1, Number(e.target.value)))}
                                    className="text-xs bg-transparent border rounded px-1.5 py-0.5 outline-none focus:ring-1 focus:ring-blue-500 w-14 text-center"
                                    style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                                />
                            </div>
                        </motion.div>

                        {/* Top Customers */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                            className="p-6 rounded-3xl border bg-white dark:bg-slate-800 shadow-sm flex flex-col h-[350px]" 
                            style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h5 className="font-bold text-base" style={{ color: theme === 'dark' ? '#cbd5e1' : '#1e293b' }}>Top Customers</h5>
                                <Button variant="ghost" size="sm" className="h-9 px-3 text-blue-500 font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/10">
                                    <Download className="w-4 h-4 mr-2" /> Export
                                </Button>
                            </div>
                            <div className="flex-1 overflow-auto custom-scrollbar">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-xs uppercase tracking-wider text-gray-500 border-b dark:border-slate-700">
                                            <th className="pb-3 font-bold">Email</th>
                                            <th className="pb-3 font-bold text-right">Total Spent</th>
                                            <th className="pb-3 font-bold text-right">Purchases</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {demoTopCustomers.slice(0, limitTopCustomers).map((item, idx) => (
                                            <tr key={idx} className="border-b dark:border-slate-700/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                                <td className="py-4 font-medium" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>{item.email}</td>
                                                <td className="py-4 text-right font-bold text-green-600">{item.spent}</td>
                                                <td className="py-4 text-right font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>{item.purchases}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="pt-4 mt-auto flex justify-end items-center gap-2 border-t dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-gray-400">Limit:</span>
                                <input 
                                    type="number"
                                    min="1"
                                    max="500"
                                    value={limitTopCustomers} 
                                    onChange={(e) => setLimitTopCustomers(Math.max(1, Number(e.target.value)))}
                                    className="text-xs bg-transparent border rounded px-1.5 py-0.5 outline-none focus:ring-1 focus:ring-blue-500 w-14 text-center"
                                    style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
                                />
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 transition-all duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
                        Products Table
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : '#eff6ff', color: theme === 'dark' ? '#60a5fa' : '#2563eb', border: `1px solid ${theme === 'dark' ? 'rgba(59, 130, 246, 0.3)' : '#bfdbfe'}` }}>
                            Total: {products.length}
                        </span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Manage and track your available products and pricing.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button onClick={() => setActiveView('revenue')} className="rounded-xl flex items-center gap-2 px-4 transition-transform hover:scale-105 shadow-sm" style={{ backgroundColor: '#22B573', color: 'white', border: 'none' }}>
                        <IndianRupee className="w-4 h-4" /> <span className="hidden sm:inline">Revenue</span>
                    </Button>
                    <Button onClick={() => {
                        setEditProductForm({ name: '', price: '', level: 'Beginner', tag: '', description: '' });
                        setIsAddProductOpen(true);
                    }} className="rounded-xl flex items-center gap-2 px-4 shadow-sm transition-transform hover:scale-105" style={{ backgroundColor: '#1877F2', color: 'white', border: 'none' }}>
                        <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Add Product</span>
                    </Button>
                </div>
            </div>

            {isFullscreen ? (portalTarget ? createPortal(<div className={`fixed inset-0 z-[100] p-4 sm:p-6 flex flex-col ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-[#F2F4F6]'}`}>{TableUI}</div>, portalTarget) : null) : TableUI}

            {portalTarget && createPortal(
                <AnimatePresence>
                    {/* ADD / EDIT PRODUCT MODAL */}
                    {(isAddProductOpen || isEditProductOpen) && (
                        <motion.div key="add-edit-product" className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setIsAddProductOpen(false); setIsEditProductOpen(false); }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col z-10 overflow-hidden"
                                style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
                            >
                                <div className="flex items-center justify-between p-5 border-b bg-gray-50 dark:bg-slate-800/50" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                    <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                                        <Package className="w-5 h-5 text-blue-500" /> {isEditProductOpen ? 'Edit Product' : 'Add New Product'}
                                    </h3>
                                    <button onClick={() => { setIsAddProductOpen(false); setIsEditProductOpen(false); }} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><X className="w-5 h-5 text-gray-500" /></button>
                                </div>

                                <div className="p-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Product Name</label>
                                            <input type="text" value={editProductForm.name} onChange={(e) => setEditProductForm({ ...editProductForm, name: e.target.value })} placeholder="e.g., Lead Generation Masterclass" className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500" style={inputStyle} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Price (INR)</label>
                                            <input type="number" value={editProductForm.price} onChange={(e) => setEditProductForm({ ...editProductForm, price: e.target.value })} placeholder="4999" className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500" style={inputStyle} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Level</label>
                                            <select value={editProductForm.level} onChange={(e) => setEditProductForm({ ...editProductForm, level: e.target.value })} className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 cursor-pointer appearance-none" style={inputStyle}>
                                                <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option>
                                            </select>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Tag (Optional)</label>
                                            <input type="text" value={editProductForm.tag} onChange={(e) => setEditProductForm({ ...editProductForm, tag: e.target.value })} placeholder="e.g., Bestseller, New" className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500" style={inputStyle} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium mb-1.5" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Description</label>
                                            <textarea rows={3} value={editProductForm.description} onChange={(e) => setEditProductForm({ ...editProductForm, description: e.target.value })} placeholder="Product features and details..." className="w-full p-2.5 rounded-lg border text-sm focus:ring-2 focus:ring-blue-500 resize-none custom-scrollbar" style={inputStyle} />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 p-5 border-t bg-gray-50 dark:bg-slate-800/50" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                    <Button onClick={() => { setIsAddProductOpen(false); setIsEditProductOpen(false); setSelectedProduct(null); }} className="px-5 py-2 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</Button>
                                    <Button onClick={isEditProductOpen ? handleUpdateProduct : handleAddProduct} className="px-6 py-2 rounded-xl font-semibold hover:scale-105" style={{ backgroundColor: '#1877F2', color: '#ffffff' }}>{isEditProductOpen ? 'Save Changes' : 'Create Product'}</Button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}

                    {/* VIEW DETAILS MODAL */}
                    {isViewDetailsOpen && selectedProduct && (
                        <motion.div key="view-product-details" className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsViewDetailsOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col z-10 overflow-hidden"
                                style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
                            >
                                <div className="flex items-center justify-between p-5 border-b bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                    <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}><Package className="w-5 h-5 text-blue-500" /> Product Details</h3>
                                    <button onClick={() => setIsViewDetailsOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"><X className="w-5 h-5 text-gray-500" /></button>
                                </div>
                                <div className="p-6 space-y-4">
                                    <div className="flex items-center justify-between border rounded-lg p-3 bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                        <span className="text-sm font-bold uppercase tracking-wider text-gray-500">Name</span>
                                        <span className="text-sm font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>{selectedProduct.name}</span>
                                    </div>
                                    <div className="flex items-center justify-between border rounded-lg p-3 bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                        <span className="text-sm font-bold uppercase tracking-wider text-gray-500">Price</span>
                                        <span className="text-sm font-black text-green-500">₹{selectedProduct.price.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between border rounded-lg p-3 bg-white dark:bg-slate-800" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                        <span className="text-sm font-bold uppercase tracking-wider text-gray-500">Level</span>
                                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border" style={{ backgroundColor: getLevelColor(selectedProduct.level).bg, color: getLevelColor(selectedProduct.level).text, borderColor: getLevelColor(selectedProduct.level).border }}>{selectedProduct.level}</span>
                                    </div>
                                    <div className="flex flex-col border rounded-lg p-3 bg-white dark:bg-slate-800 gap-2" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                        <span className="text-sm font-bold uppercase tracking-wider text-gray-500">Description</span>
                                        <p className="text-sm leading-relaxed" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>{selectedProduct.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}

                    {/* FILTER MODAL */}
                    {showFilters && (
                        <motion.div key="filter-modal" className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowFilters(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-[750px] max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden z-10"
                                style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
                            >
                                <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                                    <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}><Filter className="w-5 h-5 text-gray-500" /> Product Filters</h3>
                                    <button onClick={() => setShowFilters(false)} className="p-1.5 rounded-lg hover:bg-black/5"><X className="w-5 h-5 text-gray-500" /></button>
                                </div>
                                <div className="flex gap-2 px-4 pt-2 border-b flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                                    <button onClick={() => setFilterTab('simple')} className="px-4 py-2 transition-all duration-300 relative" style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 600, color: filterTab === 'simple' ? '#22B573' : theme === 'dark' ? '#94a3b8' : '#64748b', backgroundColor: 'transparent' }}>Simple Filters {filterTab === 'simple' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#22B573] rounded-t-full" />}</button>
                                    <button onClick={() => setFilterTab('advanced')} className="px-4 py-2 transition-all duration-300 relative" style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 600, color: filterTab === 'advanced' ? '#22B573' : theme === 'dark' ? '#94a3b8' : '#64748b', backgroundColor: 'transparent' }}>Conditional Logic {filterTab === 'advanced' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#22B573] rounded-t-full" />}</button>
                                </div>
                                <div className="p-4 overflow-y-auto max-h-[60vh] custom-scrollbar flex-1">
                                    {filterTab === 'simple' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-x-4 gap-y-3">
                                            <div><span style={labelStyle}>Product Name</span><input type="text" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} placeholder="Masterclass..." className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} /></div>
                                            <div><span style={labelStyle}>Level</span><select value={filters.level} onChange={(e) => setFilters({ ...filters, level: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}><option>All Levels</option>{levelOptions.map(o => <option key={o}>{o}</option>)}</select></div>
                                            <div><span style={labelStyle}>Tags</span><select value={filters.tag} onChange={(e) => setFilters({ ...filters, tag: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" style={inputStyle}><option>Select Tags...</option>{availableTags.map(t => <option key={t}>{t}</option>)}</select></div>
                                            <div><span style={labelStyle}>Price Range (INR)</span><div className="flex gap-2"><input type="number" placeholder="Min" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} /><input type="number" placeholder="Max" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} className="w-full p-2 rounded-xl text-sm focus:outline-none focus:ring-2" style={inputStyle} /></div></div>
                                        </div>
                                    )}
                                    {filterTab === 'advanced' && (
                                        <div className="space-y-3 max-w-4xl mx-auto">
                                            {filterConditions.map((condition, index) => (
                                                <div key={condition.id} className="flex flex-col sm:flex-row items-center gap-3 p-3 rounded-xl border" style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                                                    <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[#22B573] text-white text-xs font-bold">{index + 1}</div>
                                                    <div className="flex-1 flex items-center gap-2 w-full">
                                                        <div className="flex rounded-lg p-1 border" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                                                            <button onClick={() => handleUpdateCondition(condition.id, 'include', true)} className="px-2.5 py-1 rounded-md text-[11px] font-bold" style={{ backgroundColor: condition.include ? '#22B573' : 'transparent', color: condition.include ? 'white' : 'inherit' }}>Include</button>
                                                            <button onClick={() => handleUpdateCondition(condition.id, 'include', false)} className="px-2.5 py-1 rounded-md text-[11px] font-bold" style={{ backgroundColor: !condition.include ? '#ef4444' : 'transparent', color: !condition.include ? 'white' : 'inherit' }}>Exclude</button>
                                                        </div>
                                                        <select value={condition.field} onChange={(e) => handleUpdateCondition(condition.id, 'field', e.target.value)} className="px-2 py-2 rounded-xl border text-xs outline-none" style={inputStyle}><option value="name">Name</option><option value="price">Price</option><option value="level">Level</option><option value="tag">Tag</option><option value="description">Description</option></select>
                                                        <select value={condition.operator} onChange={(e) => handleUpdateCondition(condition.id, 'operator', e.target.value)} className="px-2 py-2 rounded-xl border text-xs outline-none" style={inputStyle}>{getOperatorsForField(condition.field).map(op => <option key={op.value} value={op.value}>{op.label}</option>)}</select>
                                                        <input type={condition.field === 'price' ? 'number' : 'text'} value={condition.value} onChange={(e) => handleUpdateCondition(condition.id, 'value', e.target.value)} placeholder="Value..." className="flex-1 px-2 py-2 rounded-xl border text-xs outline-none" style={inputStyle} />
                                                    </div>
                                                    {filterConditions.length > 1 && <button onClick={() => handleRemoveCondition(condition.id)} className="p-2 rounded-xl bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>}
                                                </div>
                                            ))}
                                            <button onClick={handleAddCondition} className="mt-3 flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500 text-white text-sm font-bold"><Plus className="w-4 h-4" /> Add Condition</button>
                                        </div>
                                    )}
                                </div>
                                <div className="p-4 border-t flex justify-between items-center" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.5)' : '#F9FAFB' }}>
                                    <div className="flex gap-4">
                                        <Button onClick={handleResetFilters} variant="outline">Reset</Button>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button onClick={() => setShowFilters(false)} className="bg-[#22B573] text-white">Apply</Button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}

                    {/* PRESET MODALS */}
                    {isLoadPresetModalOpen && (
                        <motion.div key="load-preset-modal" className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsLoadPresetModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-sm rounded-2xl p-6 shadow-2xl flex flex-col z-10" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}>
                                <div className="flex justify-between items-center mb-5"><h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Load Preset</h3><X className="w-5 h-5 cursor-pointer text-gray-500" onClick={() => setIsLoadPresetModalOpen(false)} /></div>
                                <select value={selectedPresetId} onChange={e => setSelectedPresetId(e.target.value)} className="w-full p-2.5 rounded-xl border mb-6 outline-none" style={inputStyle}><option value="" disabled>Select a preset...</option>{savedPresets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                                <div className="flex justify-between w-full">
                                    <Button variant="ghost" onClick={handleDeletePreset} disabled={!selectedPresetId} className="text-red-500"><Trash2 className="w-4 h-4 mr-2" /> Delete</Button>
                                    <div className="flex gap-2">
                                        <Button variant="outline" onClick={() => setIsLoadPresetModalOpen(false)}>Cancel</Button>
                                        <Button onClick={handleLoadPreset} disabled={!selectedPresetId} className="bg-[#22B573] text-white">Load</Button>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}

                </AnimatePresence>,
                portalTarget
            )}

            <DeleteConfirmationModal 
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDeleteProduct}
                itemName={itemToDelete?.name || ''}
            />
        </div>
    );
}