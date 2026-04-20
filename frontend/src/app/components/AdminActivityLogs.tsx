import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Filter, Download, Maximize, Minimize, X, 
  ChevronLeft, Bookmark, RotateCcw
} from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '../contexts/ThemeContext';

import { LogEntry, fetchLogs } from '../services/logService';

interface AdminActivityLogsProps {
  onBack?: () => void;
}

export function AdminActivityLogs({ onBack }: AdminActivityLogsProps) {
  const { theme } = useTheme();

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await fetchLogs();
        setLogs(data);
      } catch (err) {
        setError('Failed to fetch logs');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals State
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Filter Form States (Only the 3 requested fields)
  const [filterAction, setFilterAction] = useState('All Actions');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Lock body scroll when modals or fullscreen is active
  useEffect(() => {
    if (isFullscreen || isFilterModalOpen || isPresetModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isFullscreen, isFilterModalOpen, isPresetModalOpen]);

  const filteredLogs = logs.filter(log => 
    (filterAction === 'All Actions' || log.action.toLowerCase() === filterAction.toLowerCase()) &&
    (log.action.toLowerCase().includes(searchQuery.toLowerCase()) || log.details.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

  const handleResetFilters = () => {
    setFilterAction('All Actions');
    setFilterDateFrom('');
    setFilterDateTo('');
    setSearchQuery('');
  };

  // Reusable inline styles matching AttendeesPage exactly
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
    <div 
      className={`rounded-2xl overflow-hidden border flex flex-col transition-all duration-300 ${isFullscreen ? 'flex-1 h-full shadow-2xl' : ''}`}
      style={{
        background: theme === 'dark' ? (isFullscreen ? '#1e293b' : 'rgba(30, 41, 59, 0.7)') : (isFullscreen ? '#ffffff' : 'rgba(255, 255, 255, 0.7)'),
        backdropFilter: isFullscreen ? 'none' : 'blur(16px)',
        borderColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.4)',
        boxShadow: theme === 'light' && !isFullscreen ? '0 10px 40px rgba(7, 16, 40, 0.04)' : 'none'
      }}
    >
      {/* Controls Bar */}
      <div className="p-4 border-b flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)' }}>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" placeholder="Search actions or details..." 
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 w-full rounded-xl text-sm focus:outline-none focus:ring-2 transition-all"
            style={inputStyle}
          />
        </div>
        
        <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
          <Button onClick={() => setIsPresetModalOpen(true)} className="rounded-xl flex items-center gap-2 px-4 flex-1 sm:flex-none hover:bg-black/5 dark:hover:bg-white/5" style={inputStyle}>
            <Bookmark className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Presets</span>
          </Button>

          <Button onClick={() => setIsFilterModalOpen(true)} className="rounded-xl flex items-center gap-2 px-4 flex-1 sm:flex-none hover:bg-black/5 dark:hover:bg-white/5" style={inputStyle}>
            <Filter className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Filters</span>
          </Button>

          <Button onClick={() => setIsFullscreen(!isFullscreen)} className="rounded-xl flex items-center justify-center p-2.5 flex-shrink-0 hover:bg-black/5 dark:hover:bg-white/5" style={inputStyle} title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
            {isFullscreen ? <Minimize className="w-4 h-4 text-gray-500" /> : <Maximize className="w-4 h-4 text-gray-500" />}
          </Button>
        </div>
      </div>

      {/* Horizontal Scrolling Table */}
      <div className={`overflow-x-auto custom-scrollbar ${isFullscreen ? 'flex-1 overflow-y-auto' : ''}`}>
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead className={isFullscreen ? "sticky top-0 z-20" : ""}>
            <tr style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.95)' : '#F9FAFB', backdropFilter: isFullscreen ? 'blur(8px)' : 'none' }}>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>S.No</th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Actions</th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Details</th>
              <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>Date</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="p-8 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-8 h-8 border-4 border-[#22B573] border-t-transparent rounded-full animate-spin"></div>
                    <p>Loading logs...</p>
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-red-500">{error}</td>
              </tr>
            ) : paginatedLogs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                  <p>No activity logs found matching your filters.</p>
                </td>
              </tr>
            ) : paginatedLogs.map((log, index) => (
              <motion.tr 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                key={log.id} 
                className="border-b transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
              >
                <td className="p-4 text-sm font-medium" style={{ color: theme === 'dark' ? '#cbd5e1' : '#64748b' }}>{startIndex + index + 1}</td>
                <td className="p-4 whitespace-nowrap text-sm" style={{ color: theme === 'dark' ? '#e2e8f0' : '#334155' }}>{log.action}</td>
                <td className="p-4 text-sm" style={{ color: theme === 'dark' ? '#e2e8f0' : '#334155' }}>{log.details}</td>
                <td className="p-4 whitespace-nowrap text-sm" style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>{log.date}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Footer */}
      <div className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.4)' : '#F9FAFB' }}>
        <div className="text-sm" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
          Showing {filteredLogs.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, filteredLogs.length)} of {filteredLogs.length} entries
        </div>
        <div className="flex gap-2">
          <Button disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50" style={inputStyle}>Previous</Button>
          <Button disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-50" style={inputStyle}>Next</Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 transition-all duration-300 ${isFullscreen ? 'hidden' : ''}`}>
      
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button onClick={onBack} variant="ghost" className="p-2 h-auto rounded-xl hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors" style={{ color: theme === 'dark' ? '#f8fafc' : '#334155' }}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
          )}
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
            Admin Activity Logs Page
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button className="rounded-xl flex items-center gap-2 px-4 transition-transform hover:scale-105" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : 'white', color: theme === 'dark' ? '#f8fafc' : '#071028', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <Download className="w-4 h-4 text-gray-500" /> <span className="hidden sm:inline">Export Logs CSV</span>
          </Button>
        </div>
      </div>

      {/* Render Main Table */}
      {TableUI}

      {/* MODALS */}
      {isMounted && createPortal(
        <>
          {/* FULLSCREEN OVERLAY */}
          {isFullscreen && (
            <div className="fixed inset-0 z-[100] flex flex-col" style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#F2F4F6' }}>
              <div className="p-4 sm:p-6 flex-1 flex flex-col">
                {TableUI}
              </div>
            </div>
          )}

          {/* FILTER MODAL (Attendees UI Style, but with only Action, DateFrom, DateTo) */}
          <AnimatePresence>
            {isFilterModalOpen && (
              <motion.div key="filter-modal-container" className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsFilterModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
                  className="relative w-full max-w-[800px] rounded-2xl shadow-2xl flex flex-col z-10 overflow-hidden"
                  style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
                >
                  <div className="flex items-center justify-between p-4 border-b flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb' }}>
                    <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a', fontFamily: 'Inter, sans-serif' }}>
                      <Filter className="w-5 h-5 text-gray-500" /> User Activity Logs Filters
                    </h3>
                    <button onClick={() => setIsFilterModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10">
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <span style={labelStyle}>Action</span>
                      <select 
                        value={filterAction} onChange={(e) => setFilterAction(e.target.value)}
                        className="w-full p-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer" 
                        style={inputStyle}
                      >
                        <option>All Actions</option>
                        <option>Login/Refresh</option>
                        <option>Navigate</option>
                      </select>
                    </div>
                    <div>
                      <span style={labelStyle}>Date (From)</span>
                      <input 
                        type="date" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} 
                        className="w-full p-2.5 rounded-xl text-sm focus:outline-none focus:ring-2" 
                        style={inputStyle} 
                      />
                    </div>
                    <div>
                      <span style={labelStyle}>Date (To)</span>
                      <input 
                        type="date" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} 
                        className="w-full p-2.5 rounded-xl text-sm focus:outline-none focus:ring-2" 
                        style={inputStyle} 
                      />
                    </div>
                  </div>

                  <div className="p-4 border-t flex-shrink-0" style={{ borderColor: theme === 'dark' ? '#334155' : '#e5e7eb', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.5)' : '#F9FAFB' }}>
                    <div className="flex justify-between items-center">
                      <Button onClick={(e) => { e.preventDefault(); handleResetFilters(); }} className="px-4 py-2 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>
                        <RotateCcw className="w-4 h-4" /> Reset
                      </Button>
                      
                      <div className="flex gap-2">
                        <Button onClick={() => setIsFilterModalOpen(false)} className="px-5 py-2 rounded-xl font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5" style={{ backgroundColor: 'transparent', border: 'none', color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                          Cancel
                        </Button>
                        <Button onClick={() => setIsFilterModalOpen(false)} className="px-6 py-2 rounded-xl font-semibold transition-all hover:scale-105" style={{ backgroundColor: '#22B573', color: '#ffffff', border: 'none', boxShadow: '0 4px 10px rgba(34, 181, 115, 0.25)' }}>
                          Apply Filters
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PRESETS MODAL (Kept identical to Attendees UI) */}
          <AnimatePresence>
            {isPresetModalOpen && (
              <motion.div key="preset-modal-container" className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsPresetModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="relative w-full max-w-sm rounded-2xl p-6 shadow-2xl flex flex-col z-10"
                  style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', border: `1px solid ${theme === 'dark' ? '#334155' : '#e5e7eb'}` }}
                >
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Load Filter Preset</h3>
                    <button onClick={() => setIsPresetModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"><X className="w-5 h-5 text-gray-500" /></button>
                  </div>
                  <div className="mb-8">
                    <label className="block text-sm font-medium mb-2" style={{ color: theme === 'dark' ? '#cbd5e1' : '#334155' }}>Select Preset</label>
                    <div className="relative">
                      <Bookmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm appearance-none cursor-pointer" style={inputStyle}>
                        <option>Login Audits</option>
                        <option>Navigation Logs</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-auto">
                    <Button onClick={() => setIsPresetModalOpen(false)} className="px-4 py-2.5 rounded-xl font-medium" style={{ backgroundColor: 'transparent', border: `1px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`, color: theme === 'dark' ? '#cbd5e1' : '#475569' }}>Cancel</Button>
                    <Button onClick={() => setIsPresetModalOpen(false)} className="px-5 py-2.5 rounded-xl font-semibold hover:scale-105" style={{ backgroundColor: '#22B573', color: '#ffffff' }}>Load Preset</Button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>,
        document.body
      )}

    </div>
  );
}