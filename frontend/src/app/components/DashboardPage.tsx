import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route, Navigate } from 'react-router';
import {
  LayoutDashboard, Video, Cloud, MessageCircle, Bell, Menu, Presentation,
  UserCheck, UserCog, Link2, Settings, LogOut, CalendarDays, Package,
  ClipboardList, ChevronDown, Download, Moon, Sun, Pin, PinOff, X
} from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import wlhLogo from '../../assets/ffdce0de8d32a1a1b1891dec5b4e3484f7fa3c4d.png';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { WhatsAppProjects } from './WhatsAppProjects';
import { WhatsAppProjectDetail } from './WhatsAppProjectDetail';
import { ZoomProjects } from './ZoomProjects';
import { ZoomProjectDetail } from './ZoomProjectDetail';
import { Dashboard } from './Dashboard';
import { AdminActivityLogs } from './AdminActivityLogs';
import { WebinarPage } from './WebinarPage';
import { WebinarDetailPage } from './WebinarDetailPage';
import { AttendeesPage } from './AttendeesPage';
import { EmployeesPage } from './EmployeesPage';
import { CalendarPage } from './CalendarPage';
import { ProductsPage } from './ProductPage';
import { SettingsPage } from './SettingsPage';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';

interface DashboardPageProps {
  userEmail: string;
  onLogout: () => void;
}

export function DashboardPage({ userEmail, onLogout }: DashboardPageProps) {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;

  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isPinned, setIsPinned] = useState(false);
  const [importantLinksOpen, setImportantLinksOpen] = useState(false);

  // Derive activeTab and activePage from URL
  let activeTab = 'dashboard';
  let activePage = 'dashboard';

  if (pathname.startsWith('/whatsapp')) {
    activeTab = 'whatsapp';
  } else if (pathname.startsWith('/zoom')) {
    activeTab = 'zoom';
  } else {
    activeTab = 'dashboard';
    const firstSegment = pathname.split('/')[1];
    if (firstSegment && firstSegment !== 'dashboard') {
      activePage = firstSegment;
    } else {
      activePage = 'dashboard';
    }
  }

  // 📱 MOBILE MENU STATE
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1366);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getSidebarWidth = () => {
    if (windowWidth < 768) return '0px';
    if (activeTab === 'whatsapp' || activeTab === 'zoom') return '0px';
    return sidebarCollapsed ? '80px' : '280px';
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'webinars', label: 'Webinars', icon: Presentation, path: '/webinars' },
    { id: 'attendees', label: 'Attendees', icon: UserCheck, path: '/attendees' },
    { id: 'employees', label: 'Employees', icon: UserCog, path: '/employees' },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays, path: '/calendar' },
    { id: 'products', label: 'Products', icon: Package, path: '/products' },
    { id: 'noticeboard', label: 'Notice Board', icon: ClipboardList, path: '/noticeboard' },
  ];

  const handleNavigate = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className={`min-h-screen flex overflow-hidden transition-colors duration-500 ${theme === 'dark' ? 'bg-gray-900' : ''}`} style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#F2F4F6' }}>

      <header
        className="bg-white border-b fixed z-[60] transition-colors duration-500"
        style={{
          backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
          borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
          height: '64px', left: 0, right: 0,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        }}
      >
        <div className="h-full px-2 sm:px-4 lg:px-6 flex items-center justify-between gap-1 sm:gap-2 lg:gap-4">
          <div className="flex items-center gap-1 sm:gap-2 lg:gap-4 flex-shrink-0 min-w-0">
            <button
              className="md:hidden p-1.5 sm:p-2 rounded-lg flex-shrink-0 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <img src={wlhLogo} alt="Webinar Leads Hub Logo" className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 object-contain flex-shrink-0" />
              <div className="hidden md:flex flex-col leading-tight">
                <h1 className="tracking-wide" style={{ color: theme === 'dark' ? '#f8fafc' : '#000000', fontFamily: 'Inter, sans-serif', fontSize: '15px', fontWeight: 600, letterSpacing: '0.5px' }}>
                  <span className="block min-[800px]:inline">WEBINAR</span>
                  <span className="block min-[800px]:inline min-[800px]:ml-1">LEADS <span style={{ color: '#21913c', fontWeight: 800 }}>HUB</span></span>
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4 flex-shrink min-w-0 overflow-x-auto custom-scrollbar-hide py-3 px-2 -my-3 -mx-2">
            <button
              onClick={() => navigate('/dashboard')}
              className={`relative flex flex-col items-center justify-center px-3 md:px-6 py-2 md:py-2.5 rounded-xl transition-all duration-300 ${activeTab === 'dashboard'
                ? (theme === 'dark' ? 'bg-orange-500/10 ring-1 ring-orange-500/50' : 'bg-gradient-to-br from-white to-orange-50 ring-1 ring-orange-500/30')
                : (theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-orange-50')
                }`}
              style={{
                boxShadow: activeTab === 'dashboard' && theme === 'light' ? 'inset 2px 2px 5px rgba(0, 0, 0, 0.05), inset -2px -2px 5px rgba(255, 255, 255, 0.9), 0 4px 15px rgba(249, 115, 22, 0.25), 0 0 0 1px rgba(249, 115, 22, 0.1)' : 'none',
              }}
            >
              <LayoutDashboard className="w-5 h-5 sm:w-6 sm:h-6 mb-0 md:mb-1.5" style={{ color: activeTab === 'dashboard' ? '#f97316' : '#64748b', strokeWidth: 1.5 }} />
              <span className="hidden md:block" style={{ color: activeTab === 'dashboard' ? '#f97316' : '#64748b', fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: activeTab === 'dashboard' ? 600 : 500 }}>Dashboard</span>
              {activeTab === 'dashboard' && <div className="absolute top-1 md:top-1.5 right-1 md:right-1.5 w-1.5 h-1.5 md:w-2 md:h-2 bg-orange-500 rounded-full animate-pulse" />}
            </button>

            <button
              onClick={() => navigate('/whatsapp')}
              className={`relative flex flex-col items-center justify-center px-3 md:px-6 py-2 md:py-2.5 rounded-xl transition-all duration-300 ${activeTab === 'whatsapp'
                ? (theme === 'dark' ? 'bg-green-500/10 ring-1 ring-green-500/50' : 'bg-gradient-to-br from-white to-green-50 ring-1 ring-green-500/30')
                : (theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-green-50')
                }`}
              style={{
                boxShadow: activeTab === 'whatsapp' && theme === 'light' ? 'inset 2px 2px 5px rgba(0, 0, 0, 0.05), inset -2px -2px 5px rgba(255, 255, 255, 0.9), 0 4px 15px rgba(34, 197, 94, 0.25), 0 0 0 1px rgba(34, 197, 94, 0.1)' : 'none',
              }}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-0 md:mb-1.5" viewBox="0 0 24 24" fill="none"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" fill={activeTab === 'whatsapp' ? '#22c55e' : '#64748b'} /></svg>
              <span className="hidden md:block" style={{ color: activeTab === 'whatsapp' ? '#22c55e' : '#64748b', fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: activeTab === 'whatsapp' ? 600 : 500 }}>WhatsApp</span>
              {activeTab === 'whatsapp' && <div className="absolute top-1 md:top-1.5 right-1 md:right-1.5 w-1.5 h-1.5 md:w-2 md:h-2 bg-green-500 rounded-full animate-pulse" />}
            </button>

            <button
              onClick={() => navigate('/zoom')}
              className={`relative flex flex-col items-center justify-center px-3 md:px-6 py-2 md:py-2.5 rounded-xl transition-all duration-300 ${activeTab === 'zoom'
                ? (theme === 'dark' ? 'bg-blue-500/10 ring-1 ring-blue-500/50' : 'bg-gradient-to-br from-white to-blue-50 ring-1 ring-blue-500/30')
                : (theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-blue-50')
                }`}
              style={{
                boxShadow: activeTab === 'zoom' && theme === 'light' ? 'inset 2px 2px 5px rgba(0, 0, 0, 0.05), inset -2px -2px 5px rgba(255, 255, 255, 0.9), 0 4px 15px rgba(59, 130, 246, 0.25), 0 0 0 1px rgba(59, 130, 246, 0.1)' : 'none',
              }}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-0 md:mb-1.5" viewBox="0 0 24 24" fill="none"><path d="M3 10c0-1.886 0-2.828.586-3.414C4.172 6 5.114 6 7 6h6c1.886 0 2.828 0 3.414.586C17 7.172 17 8.114 17 10v4c0 1.886 0 2.828-.586 3.414C15.828 18 14.886 18 13 18H7c-1.886 0-2.828 0-3.414-.586C3 16.828 3 15.886 3 14v-4z" stroke={activeTab === 'zoom' ? '#3b82f6' : '#64748b'} strokeWidth="1.5" fill="none" /><path d="M17 9.5l2.371-1.581c.779-.52 1.168-.779 1.398-.678.23.1.23.507.23 1.32v6.878c0 .813 0 1.22-.23 1.32-.23.1-.619-.158-1.398-.678L17 14.5" stroke={activeTab === 'zoom' ? '#3b82f6' : '#64748b'} strokeWidth="1.5" strokeLinecap="round" fill="none" /></svg>
              <span className="hidden md:block" style={{ color: activeTab === 'zoom' ? '#3b82f6' : '#64748b', fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: activeTab === 'zoom' ? 600 : 500 }}>Zoom</span>
              {activeTab === 'zoom' && <div className="absolute top-1 md:top-1.5 right-1 md:right-1.5 w-1.5 h-1.5 md:w-2 md:h-2 bg-blue-500 rounded-full animate-pulse" />}
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 flex-shrink-0">
            <button onClick={toggleTheme} className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-all" style={{ backgroundColor: theme === 'dark' ? '#1f2937' : '#f9fafb', border: theme === 'dark' ? '1px solid #374151' : '1px solid #e5e7eb' }}>
              {theme === 'light' ? <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500" /> : <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />}
            </button>
            <button className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-all" style={{ backgroundColor: theme === 'dark' ? '#1f2937' : '#f9fafb', border: theme === 'dark' ? '1px solid #374151' : '1px solid #e5e7eb' }}><Download className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: activeTab === 'dashboard' ? '#FF6B35' : activeTab === 'whatsapp' ? '#22B573' : '#3b82f6' }} /></button>
            <button className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-all" style={{ backgroundColor: theme === 'dark' ? '#1f2937' : '#f9fafb', border: theme === 'dark' ? '1px solid #374151' : '1px solid #e5e7eb' }}><MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: activeTab === 'dashboard' ? '#FF6B35' : activeTab === 'whatsapp' ? '#22B573' : '#3b82f6' }} /></button>
            <button className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-all relative" style={{ backgroundColor: theme === 'dark' ? '#1f2937' : '#f9fafb', border: theme === 'dark' ? '1px solid #374151' : '1px solid #e5e7eb' }}>
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: activeTab === 'dashboard' ? '#FF6B35' : activeTab === 'whatsapp' ? '#22B573' : '#3b82f6' }} />
              <div className="absolute top-1 right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full animate-pulse" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 top-[64px] bg-black/60 z-[40] backdrop-blur-sm" />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }} className={`fixed left-0 bottom-0 top-[64px] w-[260px] z-[50] flex flex-col ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
              <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button key={item.id} onClick={() => handleNavigate(item.path)} className={`w-full flex items-center gap-3 py-3 px-3 rounded-xl transition-colors ${isActive ? (theme === 'dark' ? 'bg-orange-500/15 text-orange-500' : 'bg-orange-50 text-orange-600') : (theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-50')}`}>
                      <Icon className="w-5 h-5" />
                      <span className="font-medium text-sm">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t space-y-1" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
                <button onClick={() => handleNavigate('/settings')} className={`w-full flex items-center gap-3 py-3 px-3 rounded-xl transition-colors ${activePage === 'settings' ? (theme === 'dark' ? 'bg-orange-500/15 text-orange-500' : 'bg-orange-50 text-orange-600') : (theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-50')}`}>
                  <Settings className="w-5 h-5" />
                  <span className="font-medium text-sm">Settings</span>
                </button>
                <button onClick={onLogout} className={`w-full flex items-center gap-3 py-3 px-3 rounded-xl transition-colors ${theme === 'dark' ? 'text-red-400 hover:bg-red-500/15' : 'text-red-600 hover:bg-red-50'}`}>
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium text-sm">Sign Out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {activeTab !== 'whatsapp' && activeTab !== 'zoom' && (
        <>
          <aside className={`border-r flex flex-col fixed left-0 z-30 hidden md:flex shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`} style={{ width: '80px', top: '64px', bottom: 0 }} onMouseEnter={() => !isPinned && setSidebarCollapsed(false)} onMouseLeave={() => !isPinned && setSidebarCollapsed(true)}>
            <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
              <button onClick={() => { setIsPinned(!isPinned); if (!isPinned) setSidebarCollapsed(false); }} className="w-full flex items-center justify-center rounded-lg py-2.5 transition-colors" style={{ backgroundColor: isPinned ? (theme === 'dark' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(249, 115, 22, 0.1)') : 'transparent' }}>
                {isPinned ? <Pin className="w-5 h-5 text-orange-500 fill-orange-500" /> : <PinOff className={`w-5 h-5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`} />}
              </button>
            </div>
            <nav className="flex-1 py-4 overflow-hidden"><div className="space-y-2 px-3">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button key={item.id} onClick={() => handleNavigate(item.path)} className="w-full flex items-center justify-center rounded-lg py-2.5 relative hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ backgroundColor: isActive ? (theme === 'dark' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(249, 115, 22, 0.1)') : '' }}>
                    {isActive && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-orange-500 rounded-r-sm" />}
                    <Icon className="w-5 h-5" style={{ color: isActive ? '#f97316' : (theme === 'dark' ? '#94a3b8' : '#64748b') }} />
                  </button>
                );
              })}
              <button onClick={() => setImportantLinksOpen(!importantLinksOpen)} className="w-full flex items-center justify-center rounded-lg py-2.5 hover:bg-black/5 dark:hover:bg-white/5"><Link2 className="w-5 h-5" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} /></button>
              <button onClick={() => handleNavigate('/settings')} className="w-full flex items-center justify-center rounded-lg py-2.5 relative hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ backgroundColor: activePage === 'settings' ? (theme === 'dark' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(249, 115, 22, 0.1)') : '' }}>
                {activePage === 'settings' && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-orange-500 rounded-r-sm" />}
                <Settings className="w-5 h-5" style={{ color: activePage === 'settings' ? '#f97316' : (theme === 'dark' ? '#94a3b8' : '#64748b') }} />
              </button>
              <button onClick={onLogout} className="w-full flex items-center justify-center rounded-lg py-2.5 group hover:bg-red-50 dark:hover:bg-red-500/10"><LogOut className="w-5 h-5 group-hover:text-red-500" style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} /></button>
            </div></nav>
          </aside>

          <aside className={`border-r flex flex-col fixed z-20 hidden md:flex shadow-sm ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`} style={{ width: sidebarCollapsed ? '0px' : '200px', left: '80px', top: '64px', bottom: 0, opacity: sidebarCollapsed ? 0 : 1, overflow: 'hidden', transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }} onMouseEnter={() => !isPinned && setSidebarCollapsed(false)} onMouseLeave={() => !isPinned && setSidebarCollapsed(true)}>
            <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
              <button onClick={() => { setIsPinned(!isPinned); if (!isPinned) setSidebarCollapsed(false); }} className="w-full flex items-center gap-2 py-2.5 text-left rounded-lg px-2 hover:bg-black/5 dark:hover:bg-white/5"><span className="text-sm font-medium" style={{ color: isPinned ? '#f97316' : (theme === 'dark' ? '#e2e8f0' : '#1e293b'), fontFamily: 'Inter, sans-serif' }}>{isPinned ? 'Pinned' : 'Pin Sidebar'}</span></button>
            </div>
            <nav className="flex-1 py-4 overflow-hidden"><div className="space-y-2 px-3">
              {menuItems.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button key={item.id} onClick={() => handleNavigate(item.path)} className="w-full flex items-center py-2.5 text-left rounded-lg px-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <span className="text-sm font-medium" style={{ color: isActive ? '#f97316' : (theme === 'dark' ? '#e2e8f0' : '#1e293b'), fontFamily: 'Inter, sans-serif' }}>{item.label}</span>
                  </button>
                );
              })}
              <button onClick={() => setImportantLinksOpen(!importantLinksOpen)} className="w-full flex items-center justify-between py-2.5 text-left rounded-lg px-2 hover:bg-black/5 dark:hover:bg-white/5"><span className="text-sm font-medium" style={{ color: theme === 'dark' ? '#e2e8f0' : '#1e293b', fontFamily: 'Inter, sans-serif' }}>Important Links</span><ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform ${importantLinksOpen ? 'rotate-180' : ''}`} style={{ color: theme === 'dark' ? '#94a3b8' : '#64748b' }} /></button>
              <button onClick={() => handleNavigate('/settings')} className="w-full flex items-center py-2.5 text-left rounded-lg px-2 hover:bg-black/5 dark:hover:bg-white/5"><span className="text-sm font-medium" style={{ color: activePage === 'settings' ? '#f97316' : (theme === 'dark' ? '#e2e8f0' : '#1e293b'), fontFamily: 'Inter, sans-serif' }}>Settings</span></button>
              <button onClick={onLogout} className="w-full flex items-center py-2.5 text-left rounded-lg px-2 group hover:bg-red-50 dark:hover:bg-red-500/10"><span className="text-sm font-medium group-hover:text-red-500" style={{ color: theme === 'dark' ? '#e2e8f0' : '#1e293b', fontFamily: 'Inter, sans-serif' }}>Sign Out</span></button>
            </div></nav>
          </aside>
        </>
      )}

      <div className="flex-1 flex flex-col transition-all duration-300 ease-in-out w-full" style={{ marginLeft: activeTab === 'whatsapp' || activeTab === 'zoom' ? '0px' : getSidebarWidth() }}>
        <main className="flex-1 relative w-full" style={{ marginTop: '64px', height: 'calc(100vh - 64px)' }}>
          <AnimatePresence>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute inset-0 overflow-y-auto transition-colors duration-500"
              style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#F2F4F6' }}
            >
              <Routes>
                {/* Dashboard Tab Routes */}
                <Route path="/dashboard" element={<Dashboard isSidebarCollapsed={sidebarCollapsed} onNavigateToLogs={() => navigate('/logs')} onNavigateToCalendar={() => navigate('/calendar')} />} />
                <Route path="/webinars" element={<WebinarPage isSidebarCollapsed={sidebarCollapsed} />} />
                <Route path="/attendees" element={<AttendeesPage isSidebarCollapsed={sidebarCollapsed} />} />
                <Route path="/employees" element={<EmployeesPage isSidebarCollapsed={sidebarCollapsed} />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/products" element={<ProductsPage isSidebarCollapsed={sidebarCollapsed} />} />
                <Route path="/noticeboard" element={<div className="p-10 text-center text-gray-500">Notice Board Content Coming Soon</div>} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/logs" element={<AdminActivityLogs onBack={() => navigate('/dashboard')} />} />

                {/* WhatsApp Tab Routes */}
                <Route path="/whatsapp" element={<WhatsAppProjects onProjectSelect={(id) => navigate(`/whatsapp/${id}`)} isSidebarCollapsed={sidebarCollapsed} />} />
                <Route path="/whatsapp/:projectId" element={<WhatsAppProjectDetailWrapper onBack={() => navigate('/whatsapp')} isSidebarCollapsed={sidebarCollapsed} />} />

                {/* Zoom Tab Routes */}
                <Route path="/zoom" element={<ZoomProjects onProjectSelect={(id, name) => navigate(`/zoom/${id}?name=${encodeURIComponent(name)}`)} isSidebarCollapsed={sidebarCollapsed} />} />
                <Route path="/zoom/:projectId" element={<ZoomProjectDetailWrapper onBack={() => navigate('/zoom')} isSidebarCollapsed={sidebarCollapsed} />} />

                {/* Default/Redirects */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        
        .custom-scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .custom-scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        @media (max-width: 768px) {
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
        }
      `}</style>
    </div>
  );
}

// Wrapper for WhatsApp Detail to extract ID from params
import { useParams, useSearchParams } from 'react-router';
function WhatsAppProjectDetailWrapper({ onBack, isSidebarCollapsed }: { onBack: () => void, isSidebarCollapsed: boolean }) {
  const { projectId } = useParams();
  return <WhatsAppProjectDetail projectId={projectId || ''} onBack={onBack} isSidebarCollapsed={isSidebarCollapsed} />;
}

// Wrapper for Zoom Detail to extract ID and name from params
function ZoomProjectDetailWrapper({ onBack, isSidebarCollapsed }: { onBack: () => void, isSidebarCollapsed: boolean }) {
  const { projectId } = useParams();
  const [searchParams] = useSearchParams();
  const projectName = searchParams.get('name') || '';
  return <ZoomProjectDetail projectId={projectId || ''} projectName={projectName} onBack={onBack} isSidebarCollapsed={isSidebarCollapsed} />;
}