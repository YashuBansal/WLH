import { useState } from 'react';
import { ArrowLeft, Video, Users, Presentation, Settings, BarChart3, User, Calendar, FileText, Link2, Pin, PinOff } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';

interface ZoomProjectDetailProps {
  projectId: string;
  projectName: string;
  onBack: () => void;
  isSidebarCollapsed: boolean;
}

export function ZoomProjectDetail({ projectId, projectName, onBack, isSidebarCollapsed }: ZoomProjectDetailProps) {
  const { theme } = useTheme();
  const [activeMenuItem, setActiveMenuItem] = useState('Dashboard');
  const [localSidebarCollapsed, setLocalSidebarCollapsed] = useState(true); // 🔒 Local collapsed state
  const [isPinned, setIsPinned] = useState(false); // 📌 PIN STATE - BY DEFAULT UNPINNED

  // SIMPLE SIDEBAR - ONLY 5 OPTIONS
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'webinar', label: 'Webinar', icon: Presentation },
    { id: 'meeting', label: 'Meeting', icon: Video },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Mock project data
  const projectData = {
    '1': { 
      name: 'WLH Application Main Live', 
      accountId: 'Lv2BsP2FTsS0xMqt_6LD0g',
      clientId: 'HRZTXvaSRPK5ZMVxZRajfQ'
    },
    '2': { 
      name: 'Webinar Series 2025', 
      accountId: 'Abc123XyZQwE4RtYu_9PL1w',
      clientId: 'XyZ789AbCdEfGhIjKlMnOp'
    }
  };

  const project = projectData[projectId as keyof typeof projectData] || {
    name: projectName,
    accountId: 'N/A',
    clientId: 'N/A'
  };

  return (
    <div className="flex h-full" style={{ height: 'calc(100vh - 80px)' }}>
      {/* DUAL-LAYER SIDEBAR SYSTEM - BLUE THEME 🔵 */}
      
      {/* LAYER 1: ICON NAV - Always Fixed at 80px - NEVER MOVES */}
      <aside 
        className={`border-r flex flex-col fixed left-0 z-30 shadow-sm ${
          theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}
        style={{ 
          width: '80px',
          top: '80px',
          bottom: 0,
          height: 'calc(100vh - 80px)',
        }}
        onMouseEnter={() => !isPinned && setLocalSidebarCollapsed(false)}
        onMouseLeave={() => !isPinned && setLocalSidebarCollapsed(true)}
      >
        {/* PIN BUTTON - Top of Sidebar */}
        <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
          <button
            onClick={() => {
              setIsPinned(!isPinned);
              if (!isPinned) {
                setLocalSidebarCollapsed(false); // When pinning, expand sidebar
              }
            }}
            className="w-full flex items-center justify-center rounded-lg py-2.5 relative"
            title={isPinned ? 'Unpin Sidebar' : 'Pin Sidebar'}
            style={{
              backgroundColor: isPinned 
                ? (theme === 'dark' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)')
                : 'transparent',
              transition: 'background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            onMouseEnter={(e) => {
              if (!isPinned) {
                e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isPinned) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            {isPinned ? (
              <Pin 
                className="w-5 h-5" 
                style={{ 
                  color: '#3b82f6',
                  transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  fill: '#3b82f6',
                }} 
              />
            ) : (
              <PinOff 
                className="w-5 h-5" 
                style={{ 
                  color: theme === 'dark' ? '#94a3b8' : '#64748b',
                  transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                }} 
              />
            )}
          </button>
        </div>

        {/* Icon Menu Items */}
        <nav className="flex-1 py-4 overflow-hidden">
          <div className="space-y-2 px-3">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeMenuItem === item.label;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveMenuItem(item.label)}
                  className="w-full flex items-center justify-center rounded-lg py-2.5 relative"
                  style={{
                    backgroundColor: isActive 
                      ? (theme === 'dark' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)')
                      : 'transparent',
                    transition: 'background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  {/* Blue Border Indicator */}
                  {isActive && (
                    <div 
                      style={{
                        position: 'absolute',
                        left: '0',
                        top: '0',
                        bottom: '0',
                        width: '3px',
                        backgroundColor: '#3b82f6',
                        borderRadius: '0 2px 2px 0',
                      }}
                    />
                  )}
                  
                  {/* Icon - Always Centered */}
                  <Icon 
                    className="w-5 h-5" 
                    style={{ 
                      color: isActive ? '#3b82f6' : (theme === 'dark' ? '#94a3b8' : '#64748b'),
                      transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }} 
                  />
                </button>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* LAYER 2: LABEL NAV - Slides Out from Behind Icon Nav */}
      <aside 
        className={`border-r flex flex-col fixed z-20 shadow-sm ${
          theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}
        style={{ 
          width: localSidebarCollapsed ? '0px' : '200px',
          left: '80px',
          top: '80px',
          bottom: 0,
          height: 'calc(100vh - 80px)',
          opacity: localSidebarCollapsed ? 0 : 1,
          transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
        }}
        onMouseEnter={() => !isPinned && setLocalSidebarCollapsed(false)}
        onMouseLeave={() => !isPinned && setLocalSidebarCollapsed(true)}
      >
        {/* PIN LABEL - Top Section */}
        <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
          <button
            onClick={() => {
              setIsPinned(!isPinned);
              if (!isPinned) {
                setLocalSidebarCollapsed(false); // When pinning, expand sidebar
              }
            }}
            className="w-full flex items-center gap-2 py-2.5 text-left rounded-lg px-2"
            style={{
              opacity: localSidebarCollapsed ? 0 : 1,
              transform: localSidebarCollapsed ? 'translateX(-20px)' : 'translateX(0)',
              transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              transitionDelay: localSidebarCollapsed ? '0s' : '0.15s',
              pointerEvents: localSidebarCollapsed ? 'none' : 'auto',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => {
              if (!localSidebarCollapsed) {
                e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <span 
              className="text-sm whitespace-nowrap" 
              style={{ 
                color: isPinned ? '#3b82f6' : (theme === 'dark' ? '#e2e8f0' : '#1e293b'),
                fontWeight: isPinned ? 600 : 500,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {isPinned ? 'Pinned' : 'Pin Sidebar'}
            </span>
          </button>
        </div>

        {/* Label Menu Items */}
        <nav className="flex-1 py-4 overflow-hidden">
          <div className="space-y-2 px-3">
            {menuItems.map((item, index) => {
              const isActive = activeMenuItem === item.label;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveMenuItem(item.label)}
                  className="w-full flex items-center py-2.5 text-left rounded-lg px-2"
                  style={{
                    opacity: localSidebarCollapsed ? 0 : 1,
                    transform: localSidebarCollapsed ? 'translateX(-20px)' : 'translateX(0)',
                    transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    transitionDelay: localSidebarCollapsed ? '0s' : `${index * 0.03 + 0.15}s`,
                    pointerEvents: localSidebarCollapsed ? 'none' : 'auto',
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive && !localSidebarCollapsed) {
                      e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span 
                    className="text-sm whitespace-nowrap" 
                    style={{ 
                      color: isActive ? '#3b82f6' : (theme === 'dark' ? '#e2e8f0' : '#1e293b'),
                      fontWeight: isActive ? 600 : 500,
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Main Content - Animated */}
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
        className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 transition-colors duration-500"
        style={{ 
          backgroundColor: theme === 'dark' ? '#0f172a' : '#F8F9FB',
          marginLeft: localSidebarCollapsed ? '80px' : '280px',
          transition: 'margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Back Button */}
        <button
          onClick={onBack}
          className={`flex items-center gap-2 mb-4 sm:mb-6 px-3 sm:px-4 py-2 rounded-lg transition-all duration-300 ${
            theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          }`}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 'clamp(12px, 2vw, 14px)',
            color: theme === 'dark' ? '#94a3b8' : '#64748b',
            fontWeight: 500
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </button>

        {/* Project Header */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.3, ease: "easeOut" }}
          className={`rounded-2xl p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border ${
            theme === 'dark'
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}
        >
          <div className="flex items-start gap-3 mb-4">
            <div 
              className="p-3 rounded-lg flex-shrink-0"
              style={{ backgroundColor: '#DBEAFE' }}
            >
              <Video 
                className="w-6 h-6" 
                style={{ color: '#3b82f6' }}
              />
            </div>
            <div className="flex-1">
              <h1 
                className="mb-2"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(20px, 4vw, 28px)',
                  fontWeight: 600,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                }}
              >
                {project.name}
              </h1>
              <div className="space-y-1">
                <p 
                  style={{ 
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 'clamp(12px, 2vw, 14px)',
                    color: '#64748b'
                  }}
                >
                  <span style={{ fontWeight: 500, color: theme === 'dark' ? '#94a3b8' : '#475569' }}>Account ID:</span> {project.accountId}
                </p>
                <p 
                  style={{ 
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 'clamp(12px, 2vw, 14px)',
                    color: '#64748b'
                  }}
                >
                  <span style={{ fontWeight: 500, color: theme === 'dark' ? '#94a3b8' : '#475569' }}>Client ID:</span> {project.clientId}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {[
            { label: 'Total Webinars', value: '24', icon: Presentation, bg: '#DBEAFE', color: '#3b82f6' },
            { label: 'Total Participants', value: '1,856', icon: Users, bg: '#DCFCE7', color: '#22c55e' },
            { label: 'Total Recordings', value: '18', icon: Video, bg: '#FCE7F3', color: '#ec4899' },
            { label: 'Avg Duration', value: '45m', icon: Video, bg: '#FEF3C7', color: '#f59e0b' }
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={stat.label}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.4 + index * 0.1, ease: "easeOut" }}
                className={`rounded-2xl p-4 sm:p-6 border hover:shadow-lg transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-gray-800 border-gray-700'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-3 mb-3">
                  <div 
                    className="p-2 sm:p-3 rounded-lg"
                    style={{ backgroundColor: stat.bg }}
                  >
                    <Icon 
                      className="w-4 h-4 sm:w-5 sm:h-5" 
                      style={{ color: stat.color }}
                    />
                  </div>
                  <p 
                    style={{ 
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 'clamp(11px, 2vw, 13px)',
                      color: '#64748b',
                      fontWeight: 500
                    }}
                  >
                    {stat.label}
                  </p>
                </div>
                <p 
                  style={{ 
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 'clamp(24px, 5vw, 32px)',
                    fontWeight: 700,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                  }}
                >
                  {stat.value}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Recent Webinars */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.8, ease: "easeOut" }}
          className={`rounded-2xl p-4 sm:p-6 lg:p-8 border mb-4 sm:mb-6 ${
            theme === 'dark'
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}
        >
          <h2 
            className="mb-4 sm:mb-6"
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: 'clamp(16px, 3vw, 20px)',
              fontWeight: 600,
              color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
            }}
          >
            Recent Webinars
          </h2>

          <div className="space-y-3">
            {[
              { 
                title: 'Digital Marketing Masterclass',
                date: 'Nov 5, 2025',
                time: '2:00 PM - 3:30 PM',
                participants: 234,
                status: 'Completed',
                statusColor: '#22c55e'
              },
              { 
                title: 'Product Launch Webinar',
                date: 'Nov 3, 2025',
                time: '11:00 AM - 12:00 PM',
                participants: 189,
                status: 'Completed',
                statusColor: '#22c55e'
              },
              { 
                title: 'Q&A Session with Experts',
                date: 'Nov 10, 2025',
                time: '4:00 PM - 5:00 PM',
                participants: 0,
                status: 'Scheduled',
                statusColor: '#3b82f6'
              }
            ].map((webinar, index) => (
              <motion.div
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.9 + index * 0.1, ease: "easeOut" }}
                className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl transition-all duration-300 border ${
                  theme === 'dark'
                    ? 'hover:bg-gray-700 border-gray-700'
                    : 'hover:bg-gray-50 border-gray-100'
                }`}
              >
                <div className="flex-1">
                  <h3 
                    className="mb-1"
                    style={{ 
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 'clamp(13px, 2vw, 15px)',
                      fontWeight: 600,
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                    }}
                  >
                    {webinar.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <p 
                      className="flex items-center gap-1"
                      style={{ 
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 'clamp(11px, 2vw, 13px)',
                        color: '#64748b'
                      }}
                    >
                      <Calendar className="w-3 h-3" />
                      {webinar.date}
                    </p>
                    <p 
                      className="flex items-center gap-1"
                      style={{ 
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 'clamp(11px, 2vw, 13px)',
                        color: '#64748b'
                      }}
                    >
                      <Video className="w-3 h-3" />
                      {webinar.time}
                    </p>
                    {webinar.participants > 0 && (
                      <p 
                        className="flex items-center gap-1"
                        style={{ 
                          fontFamily: 'Inter, sans-serif',
                          fontSize: 'clamp(11px, 2vw, 13px)',
                          color: '#64748b'
                        }}
                      >
                        <Users className="w-3 h-3" />
                        {webinar.participants} participants
                      </p>
                    )}
                  </div>
                </div>
                <div 
                  className="px-3 py-1.5 rounded-full text-center"
                  style={{ 
                    backgroundColor: `${webinar.statusColor}15`,
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 'clamp(11px, 2vw, 12px)',
                    fontWeight: 500,
                    color: webinar.statusColor
                  }}
                >
                  {webinar.status}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 1.2, ease: "easeOut" }}
          className={`rounded-2xl p-4 sm:p-6 lg:p-8 border ${
            theme === 'dark'
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}
        >
          <h2 
            className="mb-4 sm:mb-6"
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: 'clamp(16px, 3vw, 20px)',
              fontWeight: 600,
              color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
            }}
          >
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: 'Schedule Webinar', icon: Calendar, color: '#3b82f6', bg: '#DBEAFE' },
              { label: 'View Recordings', icon: Video, color: '#ec4899', bg: '#FCE7F3' },
              { label: 'Export Reports', icon: FileText, color: '#8b5cf6', bg: '#EDE9FE' },
              { label: 'Manage Settings', icon: Settings, color: '#64748b', bg: '#f1f5f9' },
              { label: 'Integration Setup', icon: Link2, color: '#f59e0b', bg: '#FEF3C7' },
              { label: 'View Analytics', icon: BarChart3, color: '#22c55e', bg: '#DCFCE7' }
            ].map((action, index) => {
              const Icon = action.icon;
              return (
                <motion.button
                  key={action.label}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 1.3 + index * 0.05, ease: "easeOut" }}
                  className={`flex items-center gap-3 p-4 rounded-xl border hover:shadow-md transition-all duration-300 hover:scale-105 ${
                    theme === 'dark'
                      ? 'border-gray-700 hover:bg-gray-700'
                      : 'border-gray-200'
                  }`}
                >
                  <div 
                    className="p-2.5 rounded-lg"
                    style={{ backgroundColor: action.bg }}
                  >
                    <Icon 
                      className="w-5 h-5" 
                      style={{ color: action.color }}
                    />
                  </div>
                  <span 
                    style={{ 
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 'clamp(12px, 2vw, 14px)',
                      fontWeight: 500,
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                    }}
                  >
                    {action.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}