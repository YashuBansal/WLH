import { useState } from 'react';
import { Folder, Plus, Pencil, Search, Trash2, Power } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'motion/react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner';
import { useTheme } from '../contexts/ThemeContext';

interface Project {
  id: string;
  name: string;
  phone: string;
  createdDate: string;
}

interface WhatsAppProjectsProps {
  onProjectSelect: (projectId: string) => void;
  isSidebarCollapsed: boolean;
}

export function WhatsAppProjects({ onProjectSelect, isSidebarCollapsed }: WhatsAppProjectsProps) {
  const { theme } = useTheme();
  const [connectionStatus, setConnectionStatus] = useState(true); // Toggle for connection status
  const [projects, setProjects] = useState<Project[]>([
    {
      id: '1',
      name: '+91 7403212345',
      phone: '+91 74032 12345',
      createdDate: 'Oct 8, 2025'
    },
    {
      id: '2',
      name: 'Webinar Leads Hub main',
      phone: '+91 74044 39678',
      createdDate: 'Oct 12, 2025'
    },
    {
      id: '3',
      name: 'WhatsApp Ads',
      phone: '+91 90530 49530',
      createdDate: 'Oct 30, 2025'
    },
    {
      id: '4',
      name: 'Meta Ads + Business App',
      phone: '+91 90533 74945',
      createdDate: 'Oct 30, 2025'
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<{ id: string; name: string } | null>(null);
  const [projectToRename, setProjectToRename] = useState<{ id: string; name: string } | null>(null);
  const [deleteVerificationCode, setDeleteVerificationCode] = useState('');
  const [renameVerificationCode, setRenameVerificationCode] = useState('');
  const [userInputDeleteCode, setUserInputDeleteCode] = useState('');
  const [userInputRenameCode, setUserInputRenameCode] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phoneNumberId: '',
    accessToken: '',
    businessAccountId: '',
    webhookVerifyToken: ''
  });

  const handleRename = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (project) {
      openRenameModal(project.id, project.name);
    }
  };

  const openDeleteModal = (projectId: string, projectName: string) => {
    // Generate 6-digit random code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setDeleteVerificationCode(code);
    setProjectToDelete({ id: projectId, name: projectName });
    setUserInputDeleteCode('');
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (userInputDeleteCode === deleteVerificationCode && projectToDelete) {
      setProjects(projects.filter(p => p.id !== projectToDelete.id));
      toast.success('Project deleted successfully!', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
      closeDeleteModal();
    } else {
      toast.error('Invalid verification code!', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
    }
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setProjectToDelete(null);
    setDeleteVerificationCode('');
    setUserInputDeleteCode('');
  };

  const openRenameModal = (projectId: string, projectName: string) => {
    // Generate 6-digit random code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setRenameVerificationCode(code);
    setProjectToRename({ id: projectId, name: projectName });
    setUserInputRenameCode('');
    setNewProjectName(''); // Empty string so placeholder shows
    setIsRenameModalOpen(true);
  };

  const handleRenameConfirm = () => {
    if (userInputRenameCode === renameVerificationCode && projectToRename) {
      setProjects(projects.map(p => 
        p.id === projectToRename.id ? { ...p, name: newProjectName } : p
      ));
      toast.success('Project renamed successfully!', {
        style: {
          background: '#22B573',
          color: 'white',
        },
      });
      closeRenameModal();
    } else {
      toast.error('Invalid verification code!', {
        style: {
          background: '#ef4444',
          color: 'white',
        },
      });
    }
  };

  const closeRenameModal = () => {
    setIsRenameModalOpen(false);
    setProjectToRename(null);
    setRenameVerificationCode('');
    setUserInputRenameCode('');
    setNewProjectName('');
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.phone.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    // No Sidebar - Full Width Content
    <motion.div 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
      className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 transition-colors duration-500 ${
        theme === 'dark' ? 'bg-gray-900' : ''
      }`}
      style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#F2F4F6' }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 
            className="mb-2"
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: 'clamp(24px, 4vw, 32px)',
              fontWeight: 600,
              color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
            }}
          >
            Projects
          </h1>
          <p 
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: 'clamp(12px, 2vw, 14px)',
              color: theme === 'dark' ? '#94a3b8' : '#64748b'
            }}
          >
            Manage your WhatsApp Business projects
          </p>
        </div>

        {/* New Project Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className={`flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full transition-all duration-300 w-full sm:w-auto ${
            theme === 'dark' 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-black hover:bg-gray-800 text-white'
          }`}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 'clamp(12px, 2vw, 14px)',
            fontWeight: 500
          }}
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          New Project
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-2xl">
          <Search 
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" 
            style={{ color: '#94a3b8' }}
          />
          <input
            type="text"
            placeholder="Search projects by name or phone number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-200 bg-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '15px',
              color: '#1e293b',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-all duration-200"
              aria-label="Clear search"
            >
              <svg 
                className="w-4 h-4" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="#94a3b8"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        {searchQuery && (
          <p 
            className="mt-2 ml-1"
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: '13px',
              color: '#64748b'
            }}
          >
            Found {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          </p>
        )}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
        {filteredProjects.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.3 + index * 0.1, ease: "easeOut" }}
            className={`rounded-2xl p-4 sm:p-6 border hover:shadow-lg transition-all duration-300 cursor-pointer group flex flex-col ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 hover:border-green-500/50' 
                : 'bg-white border-gray-200'
            }`}
            onClick={() => onProjectSelect(project.id)}
            style={{ minHeight: 'auto' }}
          >
            {/* Project Header */}
            <div className="flex items-start gap-2 sm:gap-3 mb-4">
              {/* 3D Status Dot - Green if connected, Red if disconnected */}
              <div 
                className="relative flex-shrink-0"
                style={{ width: '12px', height: '12px', marginTop: '4px' }}
              >
                <div 
                  className="absolute inset-0 rounded-full animate-pulse"
                  style={{ 
                    backgroundColor: connectionStatus ? '#22c55e' : '#ef4444',
                    opacity: 0.2
                  }}
                />
                <div 
                  className="absolute inset-0 rounded-full"
                  style={{ 
                    background: connectionStatus 
                      ? 'radial-gradient(circle at 30% 30%, #4ade80, #22c55e 40%, #16a34a)'
                      : 'radial-gradient(circle at 30% 30%, #f87171, #ef4444 40%, #dc2626)',
                    boxShadow: connectionStatus 
                      ? '0 0 8px rgba(34, 197, 94, 0.6), inset -1px -1px 2px rgba(0, 0, 0, 0.2), inset 1px 1px 2px rgba(255, 255, 255, 0.5)'
                      : '0 0 8px rgba(239, 68, 68, 0.6), inset -1px -1px 2px rgba(0, 0, 0, 0.2), inset 1px 1px 2px rgba(255, 255, 255, 0.5)'
                  }}
                />
              </div>

              <div 
                className="p-2 sm:p-3 rounded-lg flex-shrink-0"
                style={{ backgroundColor: '#E3F2FD' }}
              >
                <Folder 
                  className="w-4 h-4 sm:w-5 sm:h-5" 
                  style={{ color: '#2196F3' }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 
                  className="mb-1 break-words"
                  style={{ 
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 'clamp(13px, 2vw, 15px)',
                    fontWeight: 600,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word'
                  }}
                >
                  {project.name}
                </h3>
                <p 
                  className="break-words"
                  style={{ 
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 'clamp(11px, 2vw, 13px)',
                    color: theme === 'dark' ? '#94a3b8' : '#64748b',
                    wordWrap: 'break-word',
                    overflowWrap: 'break-word'
                  }}
                >
                  {project.phone}
                </p>
              </div>
            </div>

            {/* Created Date with Edit Icon */}
            <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
              <p 
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(10px, 2vw, 12px)',
                  color: '#94a3b8'
                }}
              >
                Created: {project.createdDate}
              </p>
              
              {/* Icons Group */}
              <div className="flex items-center gap-1">
                {/* Edit Icon */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openRenameModal(project.id, project.name);
                  }}
                  className="p-1.5 rounded-lg transition-all duration-300 hover:bg-gray-100 flex-shrink-0"
                  title="Rename project"
                >
                  <Pencil 
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
                    style={{ color: '#64748b' }}
                  />
                </button>
                
                {/* Delete Icon */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openDeleteModal(project.id, project.name);
                  }}
                  className="p-1.5 rounded-lg transition-all duration-300 hover:bg-gray-100 flex-shrink-0"
                  title="Delete project"
                >
                  <Trash2 
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4" 
                    style={{ color: '#64748b' }}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={closeDeleteModal}>
        <DialogContent className={`sm:max-w-[380px] rounded-2xl p-4 sm:p-5 border ${
          theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <DialogHeader>
            <DialogTitle 
              style={{ 
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(16px, 3vw, 18px)',
                fontWeight: 600,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                marginBottom: '6px'
              }}
            >
              Delete Project
            </DialogTitle>
            <DialogDescription
              style={{ 
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(11px, 2vw, 13px)',
                color: theme === 'dark' ? '#94a3b8' : '#64748b'
              }}
            >
              Are you sure you want to delete <strong style={{ color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>{projectToDelete?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4">
            {/* Verification Code Display */}
            <div 
              className={`p-3 rounded-xl mb-3 text-center ${
                theme === 'dark' ? 'bg-red-950/30' : 'bg-red-50'
              }`}
              style={{ border: '2px dashed #ef4444' }}
            >
              <p 
                className="mb-1"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(10px, 2vw, 11px)',
                  color: '#94a3b8',
                  fontWeight: 500
                }}
              >
                Verification Code
              </p>
              <p 
                style={{ 
                  fontFamily: 'monospace',
                  fontSize: 'clamp(20px, 4vw, 24px)',
                  fontWeight: 700,
                  color: '#ef4444',
                  letterSpacing: '3px'
                }}
              >
                {deleteVerificationCode}
              </p>
            </div>

            {/* Input Field */}
            <div>
              <label 
                className="block mb-1.5"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(11px, 2vw, 12px)',
                  fontWeight: 500,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                }}
              >
                Enter code to confirm
              </label>
              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={userInputDeleteCode}
                onChange={(e) => setUserInputDeleteCode(e.target.value)}
                maxLength={6}
                className={`w-full px-3 py-2.5 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-center ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100' 
                    : 'bg-white border-gray-200 text-gray-900'
                }`}
                style={{
                  fontFamily: 'monospace',
                  fontSize: 'clamp(14px, 3vw, 16px)',
                  fontWeight: 600,
                  letterSpacing: '2px'
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-2 mt-4">
            <button
              onClick={closeDeleteModal}
              className={`flex-1 px-4 py-2.5 border-2 rounded-xl transition-all duration-300 flex items-center justify-center ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-100'
                  : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700'
              }`}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(12px, 2vw, 13px)',
                fontWeight: 500
              }}
            >
              Close
            </button>
            <button
              onClick={handleDeleteConfirm}
              disabled={userInputDeleteCode !== deleteVerificationCode || userInputDeleteCode.length !== 6}
              className="flex-1 px-4 py-2.5 rounded-xl transition-all duration-300 hover:scale-105 flex items-center justify-center disabled:hover:scale-100 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(12px, 2vw, 13px)',
                fontWeight: 500,
                backgroundColor: (userInputDeleteCode === deleteVerificationCode && userInputDeleteCode.length === 6) ? '#ef4444' : '#9CA3AF',
                color: 'white',
                boxShadow: (userInputDeleteCode === deleteVerificationCode && userInputDeleteCode.length === 6) ? '0 4px 12px rgba(239, 68, 68, 0.3)' : 'none'
              }}
            >
              Delete Project
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename Confirmation Modal */}
      <Dialog open={isRenameModalOpen} onOpenChange={closeRenameModal}>
        <DialogContent className={`sm:max-w-[380px] rounded-2xl p-4 sm:p-5 border ${
          theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <DialogHeader>
            <DialogTitle 
              style={{ 
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(16px, 3vw, 18px)',
                fontWeight: 600,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                marginBottom: '6px'
              }}
            >
              Rename Project
            </DialogTitle>
            <DialogDescription
              style={{ 
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(11px, 2vw, 13px)',
                color: theme === 'dark' ? '#94a3b8' : '#64748b'
              }}
            >
              Are you sure you want to rename <strong style={{ color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>{projectToRename?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4">
            {/* Verification Code Display */}
            <div 
              className={`p-3 rounded-xl mb-3 text-center ${
                theme === 'dark' ? 'bg-red-950/30' : 'bg-red-50'
              }`}
              style={{ border: '2px dashed #ef4444' }}
            >
              <p 
                className="mb-1"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(10px, 2vw, 11px)',
                  color: '#94a3b8',
                  fontWeight: 500
                }}
              >
                Verification Code
              </p>
              <p 
                style={{ 
                  fontFamily: 'monospace',
                  fontSize: 'clamp(20px, 4vw, 24px)',
                  fontWeight: 700,
                  color: '#ef4444',
                  letterSpacing: '3px'
                }}
              >
                {renameVerificationCode}
              </p>
            </div>

            {/* Input Field */}
            <div>
              <label 
                className="block mb-1.5"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(11px, 2vw, 12px)',
                  fontWeight: 500,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                }}
              >
                Enter code to confirm
              </label>
              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={userInputRenameCode}
                onChange={(e) => setUserInputRenameCode(e.target.value)}
                maxLength={6}
                className={`w-full px-3 py-2.5 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-center ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100' 
                    : 'bg-white border-gray-200 text-gray-900'
                }`}
                style={{
                  fontFamily: 'monospace',
                  fontSize: 'clamp(14px, 3vw, 16px)',
                  fontWeight: 600,
                  letterSpacing: '2px'
                }}
              />
            </div>

            {/* New Project Name Input */}
            <div className="mt-3">
              <label 
                className="block mb-1.5"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(11px, 2vw, 12px)',
                  fontWeight: 500,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                }}
              >
                New Project Name
              </label>
              <input
                type="text"
                placeholder={projectToRename?.name || "Enter new project name"}
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-gray-100' 
                    : 'bg-white border-gray-200 text-gray-900'
                }`}
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(12px, 2vw, 14px)',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-2 mt-4">
            <button
              onClick={closeRenameModal}
              className={`flex-1 px-4 py-2.5 border-2 rounded-xl transition-all duration-300 flex items-center justify-center ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-100'
                  : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700'
              }`}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(12px, 2vw, 13px)',
                fontWeight: 500
              }}
            >
              Close
            </button>
            <button
              onClick={handleRenameConfirm}
              disabled={userInputRenameCode !== renameVerificationCode || userInputRenameCode.length !== 6 || newProjectName.trim() === ''}
              className="flex-1 px-4 py-2.5 rounded-xl transition-all duration-300 hover:scale-105 flex items-center justify-center disabled:hover:scale-100 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 'clamp(12px, 2vw, 13px)',
                fontWeight: 500,
                backgroundColor: (userInputRenameCode === renameVerificationCode && userInputRenameCode.length === 6 && newProjectName.trim() !== '') ? '#22B573' : '#9CA3AF',
                color: 'white',
                boxShadow: (userInputRenameCode === renameVerificationCode && userInputRenameCode.length === 6 && newProjectName.trim() !== '') ? '0 4px 12px rgba(34, 181, 115, 0.3)' : 'none'
              }}
            >
              Rename Project
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Project Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className={`sm:max-w-[520px] rounded-2xl p-0 border ${
          theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <DialogHeader className={`px-6 pt-6 pb-3 border-b ${
            theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
          }`}>
            <DialogTitle
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '20px',
                fontWeight: 600,
                color: theme === 'dark' ? '#f1f5f9' : '#111827',
                marginBottom: '4px'
              }}
            >
              Configure Project
            </DialogTitle>
            <DialogDescription
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '12px',
                fontWeight: 400,
                color: theme === 'dark' ? '#94a3b8' : '#6B7280',
                lineHeight: '1.4'
              }}
            >
              Add a new WhatsApp Business project by filling in the details below
            </DialogDescription>
          </DialogHeader>

          {/* Form */}
          <div className="px-6 py-4">
            <div className="space-y-3">
              {/* Project Name */}
              <div>
                <label 
                  className="block mb-1.5"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme === 'dark' ? '#f1f5f9' : '#374151'
                  }}
                >
                  Project Name <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter project name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)'
                  }}
                />
              </div>

              {/* Phone Number ID */}
              <div>
                <label 
                  className="block mb-1.5"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme === 'dark' ? '#f1f5f9' : '#374151'
                  }}
                >
                  Phone Number ID <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter phone number ID"
                  value={formData.phoneNumberId}
                  onChange={(e) => setFormData({ ...formData, phoneNumberId: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)'
                  }}
                />
              </div>

              {/* WhatsApp Business Account ID */}
              <div>
                <label 
                  className="block mb-1.5"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme === 'dark' ? '#f1f5f9' : '#374151'
                  }}
                >
                  WhatsApp Business Account ID <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter business account ID"
                  value={formData.businessAccountId}
                  onChange={(e) => setFormData({ ...formData, businessAccountId: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)'
                  }}
                />
              </div>

              {/* Access Token */}
              <div>
                <label 
                  className="block mb-1.5"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme === 'dark' ? '#f1f5f9' : '#374151'
                  }}
                >
                  Access Token <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter access token"
                  value={formData.accessToken}
                  onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)'
                  }}
                />
              </div>

              {/* Webhook Verify Token */}
              <div>
                <label 
                  className="block mb-1.5"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '11px',
                    fontWeight: 500,
                    color: theme === 'dark' ? '#f1f5f9' : '#374151'
                  }}
                >
                  Webhook Verify Token <span style={{ color: '#9CA3AF', fontStyle: 'italic', fontSize: '10px' }}>(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter webhook verify token (optional)"
                  value={formData.webhookVerifyToken}
                  onChange={(e) => setFormData({ ...formData, webhookVerifyToken: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-gray-100'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div 
            className={`px-6 py-4 border-t flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end ${
              theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
            }`}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className={`h-10 px-5 rounded-lg border-2 transition-all duration-300 ${
                theme === 'dark'
                  ? 'border-gray-600 bg-gray-700 hover:bg-gray-600 text-gray-100'
                  : 'border-gray-300 bg-transparent hover:bg-gray-50 text-gray-700'
              }`}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '13px',
                fontWeight: 500
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                if (!formData.name || !formData.phoneNumberId || !formData.businessAccountId || !formData.accessToken) {
                  toast.error('Please fill all required fields');
                  return;
                }
                const newProject: Project = {
                  id: Date.now().toString(),
                  name: formData.name,
                  phone: formData.phoneNumberId,
                  createdDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                };
                setProjects([...projects, newProject]);
                setIsModalOpen(false);
                setFormData({
                  name: '',
                  phoneNumberId: '',
                  accessToken: '',
                  businessAccountId: '',
                  webhookVerifyToken: ''
                });
                toast.success('Project created successfully! 🎉', {
                  style: {
                    background: '#22B573',
                    color: 'white',
                  },
                });
              }}
              disabled={!formData.name || !formData.phoneNumberId || !formData.businessAccountId || !formData.accessToken}
              className="h-10 px-5 rounded-lg transition-all duration-300 hover:scale-105 disabled:hover:scale-100 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '13px',
                fontWeight: 500,
                backgroundColor: (formData.name && formData.phoneNumberId && formData.businessAccountId && formData.accessToken) ? '#22B573' : '#9CA3AF',
                color: 'white',
                boxShadow: (formData.name && formData.phoneNumberId && formData.businessAccountId && formData.accessToken) ? '0 4px 12px rgba(34, 181, 115, 0.3)' : 'none'
              }}
            >
              Validate & Create Project
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating Status Toggle - Bottom Right */}
      <div 
        className="fixed bottom-8 right-8 z-50"
        style={{
          filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.15))'
        }}
      >
        <button
          onClick={() => {
            setConnectionStatus(!connectionStatus);
            toast.success(connectionStatus ? 'Connection Status: Disconnected' : 'Connection Status: Connected', {
              style: {
                background: connectionStatus ? '#ef4444' : '#22c55e',
                color: 'white',
              },
            });
          }}
          className="flex items-center gap-3 px-5 py-3.5 bg-white rounded-2xl border-2 transition-all duration-300 hover:scale-105 group"
          style={{
            borderColor: connectionStatus ? '#22c55e' : '#ef4444',
            boxShadow: connectionStatus 
              ? '0 4px 16px rgba(34, 197, 94, 0.3), 0 0 0 4px rgba(34, 197, 94, 0.1)'
              : '0 4px 16px rgba(239, 68, 68, 0.3), 0 0 0 4px rgba(239, 68, 68, 0.1)'
          }}
        >
          <Power 
            className="w-5 h-5 transition-all duration-300 group-hover:rotate-180" 
            style={{ 
              color: connectionStatus ? '#22c55e' : '#ef4444'
            }}
          />
          <div className="flex flex-col items-start">
            <p 
              style={{ 
                fontFamily: 'Inter, sans-serif',
                fontSize: '10px',
                fontWeight: 500,
                color: '#64748b',
                marginBottom: '2px'
              }}
            >
              Connection Status
            </p>
            <p 
              style={{ 
                fontFamily: 'Inter, sans-serif',
                fontSize: '13px',
                fontWeight: 600,
                color: connectionStatus ? '#22c55e' : '#ef4444'
              }}
            >
              {connectionStatus ? 'Connected' : 'Disconnected'}
            </p>
          </div>
        </button>
      </div>
    </motion.div>
  );
}