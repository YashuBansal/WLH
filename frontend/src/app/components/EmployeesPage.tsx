import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Phone, Mail, Clock, Calendar, CheckCircle2, XCircle, TrendingUp, TrendingDown, Users, PhoneCall, CheckSquare } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from '../contexts/ThemeContext';

import { Employee, fetchEmployees } from '../services/employeeService';

export function EmployeesPage({ isSidebarCollapsed }: { isSidebarCollapsed: boolean }) {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await fetchEmployees();
        setEmployees(data);
      } catch (err) {
        setError('Failed to fetch employees');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);
  
  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    emp.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
            Employees Activity
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Monitor sales and call activity in real-time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search employees..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 w-full sm:w-64 transition-all"
              style={{ 
                backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                boxShadow: theme === 'light' ? '0 2px 4px rgba(0,0,0,0.02)' : 'none'
              }}
            />
          </div>
          <Button 
            className="rounded-xl flex items-center gap-2 px-4 shadow-sm"
            style={{ 
              backgroundColor: '#FF6B35', 
              color: 'white', 
              textAlign: 'center',
              border: 'none',
              boxShadow: '0 4px 10px rgba(255, 107, 53, 0.2)'
            }}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
          </Button>
        </div>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Calls Today', value: '599', icon: PhoneCall, color: '#22B573', trend: '+12%' },
          { label: 'Total Sales Today', value: '71', icon: TrendingUp, color: '#FF6B35', trend: '+5%' },
          { label: 'Active Employees', value: '4/6', icon: Users, color: '#071028', trend: 'steady' },
          { label: 'Avg Conversion', value: '9.4%', icon: CheckSquare, color: '#8b5cf6', trend: '+1.2%' }
        ].map((stat, i) => (
          <div 
            key={i} 
            className="p-5 rounded-2xl relative overflow-hidden group transition-all duration-300 hover:shadow-lg"
            style={{ 
              background: theme === 'dark' ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(12px)',
              border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.4)'}`,
              boxShadow: theme === 'light' ? '0 8px 32px rgba(31, 38, 135, 0.05)' : 'none'
            }}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                  {stat.label}
                </p>
                <h3 className="text-2xl font-bold mt-1" style={{ color: theme === 'dark' ? '#f1f5f9' : '#071028' }}>
                  {stat.value}
                </h3>
                <span className={`text-xs font-semibold mt-2 inline-block ${stat.trend.startsWith('+') ? 'text-green-500' : 'text-gray-500'}`}>
                  {stat.trend} from yesterday
                </span>
              </div>
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center shadow-inner"
                style={{ backgroundColor: `${stat.color}15`, color: stat.color }}
              >
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            {/* Decorative blob */}
            <div 
              className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full opacity-10 blur-2xl group-hover:scale-150 transition-transform duration-500"
              style={{ backgroundColor: stat.color }}
            />
          </div>
        ))}
      </div>

      {/* Employees Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#FF6B35] border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-500">Loading employees...</p>
        </div>
      ) : error ? (
        <div className="text-center py-20 text-red-500">{error}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-4">
          <AnimatePresence>
            {filteredEmployees.map((emp) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={emp.id}
              className="rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl group flex flex-col"
              style={{
                background: theme === 'dark' ? 'rgba(30, 41, 59, 0.6)' : 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(16px)',
                border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)'}`,
                boxShadow: theme === 'light' ? '0 10px 40px rgba(7, 16, 40, 0.04)' : 'none'
              }}
            >
              <div className="p-5 border-b flex items-start justify-between" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)' }}>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img 
                      src={emp.avatar} 
                      alt={emp.name} 
                      className="w-12 h-12 rounded-full object-cover shadow-sm border-2"
                      style={{ borderColor: theme === 'dark' ? '#1e293b' : '#ffffff' }}
                    />
                    <div 
                      className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2"
                      style={{ 
                        borderColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                        backgroundColor: emp.status === 'online' ? '#22B573' : emp.status === 'busy' ? '#FF6B35' : '#94a3b8'
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-base leading-tight" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
                      {emp.name}
                    </h3>
                    <p className="text-xs mt-0.5 font-medium" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                      {emp.role}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1.5 justify-end">
                    <Clock className="w-3.5 h-3.5" style={{ color: theme === 'dark' ? '#64748b' : '#94a3b8' }} />
                    <span className="text-xs font-medium" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }}>
                      {emp.lastActive}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: theme === 'dark' ? '#64748b' : '#94a3b8' }}>
                    My Activity
                  </p>
                  <p className="font-semibold text-sm flex items-center gap-1.5" style={{ color: theme === 'dark' ? '#e2e8f0' : '#334155' }}>
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#FF6B35' }} />
                    Total Worked: {emp.metrics.totalWorked}
                  </p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: theme === 'dark' ? '#64748b' : '#94a3b8' }}>
                    Conv. Rate
                  </p>
                  <p className="font-bold text-sm" style={{ color: '#22B573' }}>
                    {emp.metrics.conversionRate}%
                  </p>
                </div>

                <div className="col-span-2 grid grid-cols-3 gap-2 mt-2">
                  <div className="text-center p-3 rounded-xl" style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.5)' : '#F9FAFB' }}>
                    <PhoneCall className="w-4 h-4 mx-auto mb-1" style={{ color: '#3b82f6' }} />
                    <p className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f1f5f9' : '#071028' }}>{emp.metrics.callsMade}</p>
                    <p className="text-[10px] uppercase font-bold" style={{ color: theme === 'dark' ? '#64748b' : '#94a3b8' }}>Calls</p>
                  </div>
                  <div className="text-center p-3 rounded-xl" style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.5)' : '#F9FAFB' }}>
                    <TrendingUp className="w-4 h-4 mx-auto mb-1" style={{ color: '#22B573' }} />
                    <p className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f1f5f9' : '#071028' }}>{emp.metrics.salesClosed}</p>
                    <p className="text-[10px] uppercase font-bold" style={{ color: theme === 'dark' ? '#64748b' : '#94a3b8' }}>Sales</p>
                  </div>
                  <div className="text-center p-3 rounded-xl" style={{ backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.5)' : '#F9FAFB' }}>
                    <CheckSquare className="w-4 h-4 mx-auto mb-1" style={{ color: '#FF6B35' }} />
                    <p className="text-lg font-bold" style={{ color: theme === 'dark' ? '#f1f5f9' : '#071028' }}>{emp.metrics.tasksCompleted}</p>
                    <p className="text-[10px] uppercase font-bold" style={{ color: theme === 'dark' ? '#64748b' : '#94a3b8' }}>Tasks</p>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t flex gap-3" style={{ borderColor: theme === 'dark' ? '#334155' : 'rgba(0,0,0,0.05)', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.2)' : 'rgba(249,250,251,0.5)' }}>
                <Button 
                  className="flex-1 rounded-xl transition-colors font-medium text-sm py-2"
                  style={{ 
                    backgroundColor: theme === 'dark' ? '#1e293b' : 'white', 
                    color: theme === 'dark' ? '#f8fafc' : '#071028',
                    border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`,
                    textAlign: 'center'
                  }}
                >
                  View Profile
                </Button>
                <Button 
                  className="flex-1 rounded-xl transition-colors font-medium text-sm py-2"
                  style={{ 
                    backgroundColor: '#071028', 
                    color: 'white',
                    border: 'none',
                    textAlign: 'center'
                  }}
                >
                  Assign Leads
                </Button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      )}
    </div>
  );
}
