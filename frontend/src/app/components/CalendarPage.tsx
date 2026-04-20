import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, Calendar as CalendarIcon, Clock, Mail, 
  CheckCircle2, XCircle, AlertCircle, Search, Download
} from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '../contexts/ThemeContext';
import { useAlarm } from '../contexts/AlarmContext';
import { Calendar } from './ui/calendar';
import { toast } from 'sonner';

export function CalendarPage() {
  const { theme } = useTheme();
  const { alarms, acknowledgeAlarm, removeAlarm } = useAlarm();
  
  // --- STATE MANAGEMENT ---
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [activeTab, setActiveTab] = useState<'Active' | 'Inactive' | 'Unacknowledged'>('Active');
  const [searchQuery, setSearchQuery] = useState('');

  // --- DYNAMIC DATA MAPPING ---
  // We map the context alarms to the UI structure
  const mappedAlarms = useMemo(() => {
    return alarms.map(alarm => ({
      id: alarm.id,
      status: alarm.triggered ? 'Inactive' : 'Active' as 'Active' | 'Inactive',
      acknowledged: !!alarm.acknowledged,
      date: alarm.date,
      time: alarm.time,
      email: alarm.attendeeEmail || alarm.attendeeName, // Fallback if email missing
      name: alarm.attendeeName,
      note: alarm.note,
      createdAt: alarm.createdAt
    }));
  }, [alarms]);

  // --- DYNAMIC DATA FILTERING ---
  // Alarms for the selected calendar date
  const alarmsForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    
    // Format selected date to match YYYY-MM-DD
    const offset = selectedDate.getTimezoneOffset();
    const localDate = new Date(selectedDate.getTime() - (offset * 60 * 1000));
    const formattedSelectedDate = localDate.toISOString().split('T')[0];

    return mappedAlarms.filter(alarm => alarm.date === formattedSelectedDate);
  }, [mappedAlarms, selectedDate]);

  // Alarms for the bottom table based on Tab & Search
  const filteredTableAlarms = useMemo(() => {
    return mappedAlarms.filter(alarm => {
      // Filter by Search Query
      const matchesSearch = 
        alarm.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alarm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alarm.note.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!matchesSearch) return false;

      // Filter by Tab
      if (activeTab === 'Unacknowledged') return !alarm.acknowledged;
      return alarm.status === activeTab;
    });
  }, [mappedAlarms, activeTab, searchQuery]);

  // --- HANDLERS ---
  const handleAcknowledge = (id: string) => {
    acknowledgeAlarm(id);
    toast.success("Alarm acknowledged successfully!");
  };

  const handleDelete = (id: string) => {
    removeAlarm(id);
    toast.success("Alarm removed!");
  };

  // --- STYLING HELPERS ---
  const formatDisplayDate = (date?: Date) => {
    if (!date) return "No date selected";
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const getStatusBadge = (status: string, acknowledged: boolean) => {
    if (!acknowledged && status === 'Active') {
      return { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b', border: 'rgba(245, 158, 11, 0.3)', icon: <AlertCircle className="w-3.5 h-3.5" />, label: 'Unacknowledged' };
    }
    if (status === 'Active') {
      return { bg: 'rgba(34, 181, 115, 0.15)', text: '#22B573', border: 'rgba(34, 181, 115, 0.3)', icon: <CheckCircle2 className="w-3.5 h-3.5" />, label: 'Active' };
    }
    return { bg: 'rgba(100, 116, 139, 0.15)', text: '#64748b', border: 'rgba(100, 116, 139, 0.3)', icon: <XCircle className="w-3.5 h-3.5" />, label: 'Inactive' };
  };

  const panelBg = theme === 'dark' ? '#1e293b' : '#ffffff';
  const panelBorder = theme === 'dark' ? '#334155' : '#e5e7eb';
  const textColor = theme === 'dark' ? '#f8fafc' : '#0f172a';
  const mutedText = theme === 'dark' ? '#94a3b8' : '#64748b';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 transition-all duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3" style={{ color: textColor }}>
            Alarm Calendar
          </h2>
          <p className="text-sm mt-1" style={{ color: mutedText }}>Manage and track all scheduled attendee follow-ups.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button className="rounded-xl flex items-center gap-2 px-4 transition-transform hover:scale-105" style={{ backgroundColor: panelBg, color: textColor, border: `1px solid ${panelBorder}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <Download className="w-4 h-4 text-gray-500" /> Export Alarms
          </Button>
        </div>
      </div>

      {/* TOP SECTION: Calendar & Daily Alarms Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* LEFT: Calendar Component */}
        <div className="xl:col-span-1 rounded-2xl shadow-sm border overflow-hidden flex flex-col" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
          <div className="p-4 border-b font-bold flex items-center gap-2" style={{ borderColor: panelBorder, color: textColor }}>
            <CalendarIcon className="w-5 h-5 text-blue-500" /> Date Selector
          </div>
          <div className="p-4 flex-1 flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-xl w-full max-w-[350px]"
            />
          </div>
        </div>

        {/* RIGHT: Alarms for Selected Date */}
        <div className="xl:col-span-2 rounded-2xl shadow-sm border flex flex-col" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
          <div className="p-4 border-b font-bold flex items-center justify-between" style={{ borderColor: panelBorder, color: textColor }}>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-orange-500" /> 
              Alarms for {formatDisplayDate(selectedDate)}
            </div>
            <div className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.2)' : '#eff6ff', color: theme === 'dark' ? '#60a5fa' : '#2563eb' }}>
              Count: {alarmsForSelectedDate.length}
            </div>
          </div>
          
          <div className="flex-1 p-5 overflow-y-auto custom-scrollbar max-h-[400px]">
            {alarmsForSelectedDate.length === 0 ? (
              <div className="flex flex-col justify-center items-center h-full text-center h-[200px]" style={{ color: mutedText }}>
                <CheckCircle2 className="w-12 h-12 mb-3 opacity-20" />
                <p className="font-medium">No alarms for this date.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {alarmsForSelectedDate.map((alarm, idx) => (
                    <motion.div 
                      key={alarm.id}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
                      className="p-4 rounded-xl border flex flex-col sm:flex-row justify-between gap-4 transition-all hover:shadow-md"
                      style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc', borderColor: panelBorder }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-500" />
                          <span className="font-bold" style={{ color: textColor }}>{alarm.time}</span>
                        </div>
                        <div className="flex flex-col gap-0.5 text-sm" style={{ color: mutedText }}>
                           <div className="flex items-center gap-2 font-semibold" style={{ color: textColor }}>
                            {alarm.name}
                          </div>
                          <div className="flex items-center gap-2 opacity-80">
                            <Mail className="w-3.5 h-3.5" /> {alarm.email}
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 sm:px-4 sm:border-l" style={{ borderColor: panelBorder }}>
                        <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: mutedText }}>Note</div>
                        <p className="text-sm font-medium" style={{ color: textColor }}>"{alarm.note}"</p>
                      </div>
                      <div className="flex items-center justify-end sm:justify-center gap-2">
                        {!alarm.acknowledged && (
                          <Button 
                            onClick={() => handleAcknowledge(alarm.id)}
                            className="font-semibold px-4 py-2 rounded-xl text-xs h-9" 
                            style={{ backgroundColor: '#22B573', color: '#fff' }}
                          >
                            Acknowledge
                          </Button>
                        )}
                        <Button 
                          onClick={() => handleDelete(alarm.id)}
                          variant="ghost" 
                          className="h-9 w-9 p-0 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                          <XCircle className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* BOTTOM SECTION: All Alarms Table */}
      <div className="rounded-2xl shadow-sm border flex flex-col overflow-hidden" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
        
        {/* Table Header & Tabs */}
        <div className="p-4 border-b flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: panelBorder }}>
          <div className="flex gap-2 bg-gray-100 dark:bg-slate-800/50 p-1 rounded-xl w-full sm:w-auto overflow-x-auto custom-scrollbar-hide">
            {['Active', 'Inactive', 'Unacknowledged'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className="px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap"
                style={{
                  backgroundColor: activeTab === tab ? (theme === 'dark' ? '#3b82f6' : '#ffffff') : 'transparent',
                  color: activeTab === tab ? (theme === 'dark' ? '#ffffff' : '#3b82f6') : mutedText,
                  boxShadow: activeTab === tab && theme === 'light' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" placeholder="Search email or notes..." 
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 w-full rounded-xl text-sm focus:outline-none focus:ring-2 transition-all"
              style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${panelBorder}`, color: textColor }}
            />
          </div>
        </div>

        {/* Dynamic Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.95)' : '#F9FAFB' }}>
                <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: mutedText }}>Status</th>
                <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: mutedText }}>Acknowledged</th>
                <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: mutedText }}>Date & Time</th>
                <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: mutedText }}>Attendee</th>
                <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: mutedText }}>Note</th>
                <th className="p-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap text-right" style={{ color: mutedText }}>Created At</th>
              </tr>
            </thead>
            <tbody>
              {filteredTableAlarms.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center opacity-50">No {activeTab.toLowerCase()} alarms found.</td></tr>
              ) : (
                filteredTableAlarms.map((alarm, index) => {
                  const badge = getStatusBadge(alarm.status, alarm.acknowledged);
                  return (
                    <motion.tr 
                      initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}
                      key={alarm.id} 
                      className="border-b transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                      style={{ borderColor: panelBorder }}
                    >
                      <td className="p-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border" style={{ backgroundColor: badge.bg, color: badge.text, borderColor: badge.border }}>
                          {badge.icon} {badge.label}
                        </span>
                      </td>
                      <td className="p-4 whitespace-nowrap font-medium" style={{ color: textColor }}>
                        {alarm.acknowledged ? 'Yes' : 'No'}
                      </td>
                      <td className="p-4 whitespace-nowrap text-sm font-bold" style={{ color: textColor }}>
                        {new Date(alarm.date).toLocaleDateString('en-GB')} at {alarm.time}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold" style={{ color: textColor }}>{alarm.name}</span>
                          <span className="text-xs opacity-70" style={{ color: mutedText }}>{alarm.email}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm" style={{ color: mutedText }}>
                        {alarm.note}
                      </td>
                      <td className="p-4 whitespace-nowrap text-sm text-right" style={{ color: mutedText }}>
                        {alarm.createdAt}
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex items-center justify-between" style={{ borderColor: panelBorder, backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.4)' : '#F9FAFB' }}>
          <div className="text-sm" style={{ color: mutedText }}>
            Showing {filteredTableAlarms.length} entries
          </div>
        </div>

      </div>
    </div>
  );
}
