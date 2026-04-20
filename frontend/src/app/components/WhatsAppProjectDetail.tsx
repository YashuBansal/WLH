import { useState } from 'react';
import { ArrowLeft, Phone, MessageSquare, Users, Clock, User, FileText, Send, Megaphone, Video, Image, Tag, Pin, PinOff } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';

interface WhatsAppProjectDetailProps {
  projectId: string;
  onBack: () => void;
  isSidebarCollapsed: boolean;
}

export function WhatsAppProjectDetail({ projectId, onBack, isSidebarCollapsed }: WhatsAppProjectDetailProps) {
  const { theme } = useTheme();
  const [activeMenuItem, setActiveMenuItem] = useState('Profile');
  const [localSidebarCollapsed, setLocalSidebarCollapsed] = useState(true); // 🔒 Local collapsed state
  const [isPinned, setIsPinned] = useState(false); // 📌 PIN STATE - BY DEFAULT UNPINNED

  const menuItems = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'templates', label: 'Templates', icon: FileText },
    { id: 'send-message', label: 'Send Message', icon: Send },
    { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
    { id: 'auto-message', label: 'Auto Message', icon: Clock },
    { id: 'zoom-templates', label: 'Zoom Templates', icon: Video },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'media-files', label: 'Media Files', icon: Image },
    { id: 'tags', label: 'Tags', icon: Tag }
  ];

  // Mock project data
  const projectData = {
    '1': { name: '+91 7403212345', phone: '+91 74032 12345' },
    '2': { name: 'Webinar Leads Hub main', phone: '+91 74044 39678' },
    '3': { name: 'WhatsApp Ads', phone: '+91 90530 49530' },
    '4': { name: 'Meta Ads + Business App', phone: '+91 90533 74945' }
  };

  const project = projectData[projectId as keyof typeof projectData];

  return (
    <div className="flex h-full" style={{ height: 'calc(100vh - 80px)' }}>
      {/* DUAL-LAYER SIDEBAR SYSTEM - Dashboard Style */}
      
      {/* LAYER 1: ICON NAV - Always Fixed at 80px - NEVER MOVES */}
      <aside 
        className={`border-r flex flex-col flex-shrink-0 ${
          theme === 'dark' 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white border-gray-200'
        }`}
        style={{ 
          width: '80px',
          height: 'calc(100vh - 80px)',
          position: 'sticky',
          top: '80px',
          alignSelf: 'flex-start',
          overflowY: 'hidden',
          overflowX: 'hidden',
          zIndex: 10,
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
                ? (theme === 'dark' ? 'rgba(34, 181, 115, 0.15)' : 'rgba(34, 181, 115, 0.1)')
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
                  color: '#22B573',
                  transition: 'color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  fill: '#22B573',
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
                      ? (theme === 'dark' ? 'rgba(34, 181, 115, 0.15)' : 'rgba(34, 181, 115, 0.1)')
                      : 'transparent',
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
                  {/* Green Border Indicator */}
                  {isActive && (
                    <div 
                      style={{
                        position: 'absolute',
                        left: '0',
                        top: '0',
                        bottom: '0',
                        width: '3px',
                        backgroundColor: '#22B573',
                        borderRadius: '0 2px 2px 0',
                      }}
                    />
                  )}
                  
                  {/* Icon - Always Centered */}
                  <Icon 
                    className="w-5 h-5" 
                    style={{ 
                      color: isActive ? '#22B573' : (theme === 'dark' ? '#94a3b8' : '#64748b'),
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
        className={`border-r flex flex-col flex-shrink-0 ${
          theme === 'dark' 
            ? 'bg-gray-800 border-gray-700' 
            : 'bg-white border-gray-200'
        }`}
        style={{ 
          width: localSidebarCollapsed ? '0px' : '200px',
          height: 'calc(100vh - 80px)',
          position: 'sticky',
          top: '80px',
          alignSelf: 'flex-start',
          marginLeft: '-1px', // Overlap the border
          opacity: localSidebarCollapsed ? 0 : 1,
          transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
          zIndex: 5,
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
                color: isPinned ? '#22B573' : (theme === 'dark' ? '#e2e8f0' : '#1e293b'),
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
                      color: isActive ? '#22B573' : (theme === 'dark' ? '#e2e8f0' : '#1e293b'),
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
        className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 transition-colors duration-500`}
        style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#F8F9FB' }}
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
          <p 
            className="flex items-center gap-2"
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: 'clamp(12px, 2vw, 16px)',
              color: theme === 'dark' ? '#94a3b8' : '#64748b'
            }}
          >
            <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
            {project.phone}
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {[
            { label: 'Total Messages', value: '1,234', icon: MessageSquare, bg: '#E8F5E9', color: '#22c55e' },
            { label: 'Active Contacts', value: '456', icon: Users, bg: '#E3F2FD', color: '#2196F3' },
            { label: 'Response Time', value: '2.5m', icon: Clock, bg: '#FFF3E0', color: '#FF9800' }
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={stat.label}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.4 + index * 0.1, ease: "easeOut" }}
                className={`rounded-2xl p-4 sm:p-6 border ${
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
                      color: theme === 'dark' ? '#94a3b8' : '#64748b',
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

        {/* Recent Activity */}
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.7, ease: "easeOut" }}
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
            Recent Activity
          </h2>
          
          <div className="space-y-3 sm:space-y-4">
            {[1, 2, 3, 4, 5].map((item, index) => (
              <motion.div 
                key={item}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.8 + index * 0.05, ease: "easeOut" }}
                className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl transition-all duration-300 ${
                  theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                }`}
              >
                <div 
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#E8F5E9' }}
                >
                  <MessageSquare 
                    className="w-4 h-4 sm:w-5 sm:h-5" 
                    style={{ color: '#22c55e' }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p 
                    className="truncate"
                    style={{ 
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 'clamp(12px, 2vw, 14px)',
                      fontWeight: 500,
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                    }}
                  >
                    New message received
                  </p>
                  <p 
                    style={{ 
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 'clamp(10px, 2vw, 12px)',
                      color: '#94a3b8'
                    }}
                  >
                    2 minutes ago
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}