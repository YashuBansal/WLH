import { useState } from 'react';
import { Search, Plus, Trash2, Video, Pencil, Power } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { useTheme } from '../contexts/ThemeContext';

interface ZoomProject {
  id: string;
  name: string;
  accountId: string;
  clientId: string;
  clientSecret: string;
  webhookToken?: string;
  createdDate: string;
}

interface ZoomProjectsProps {
  onProjectSelect: (projectId: string, projectName: string) => void;
  isSidebarCollapsed: boolean;
}

export function ZoomProjects({ onProjectSelect, isSidebarCollapsed }: ZoomProjectsProps) {
  const { theme } = useTheme();
  const [connectionStatus, setConnectionStatus] = useState(true); // Toggle for connection status
  const [projects, setProjects] = useState<ZoomProject[]>([
    {
      id: '1',
      name: 'WLH Application Main Live',
      accountId: 'Lv2BsP2FTsS0xMqt_6LD0g',
      clientId: 'HRZTXvaSRPK5ZMVxZRajfQ',
      clientSecret: '3GxOdj3cQmWZOiDz6CilOnTSomgJ1rEd',
      webhookToken: 'webhook_token_123',
      createdDate: 'Oct 15, 2025'
    },
    {
      id: '2',
      name: 'Webinar Series 2025',
      accountId: 'Abc123XyZQwE4RtYu_9PL1w',
      clientId: 'XyZ789AbCdEfGhIjKlMnOp',
      clientSecret: 'SeC9ReT2kEy4XaMpLe7TeXt',
      createdDate: 'Oct 20, 2025'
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
    accountId: '',
    clientId: '',
    clientSecret: '',
    webhookToken: ''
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
          background: '#3b82f6',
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

  const handleSubmit = () => {
    if (!formData.name || !formData.accountId || !formData.clientId || !formData.clientSecret) {
      toast.error('Please fill all required fields');
      return;
    }

    const newProject: ZoomProject = {
      id: Date.now().toString(),
      name: formData.name,
      accountId: formData.accountId,
      clientId: formData.clientId,
      clientSecret: formData.clientSecret,
      webhookToken: formData.webhookToken,
      createdDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    setProjects([...projects, newProject]);
    setIsModalOpen(false);
    setFormData({
      name: '',
      accountId: '',
      clientId: '',
      clientSecret: '',
      webhookToken: ''
    });

    toast.success('Project created successfully! 🎉', {
      style: {
        background: '#3b82f6',
        color: 'white',
      },
    });
  };

  const handleSelectProject = (projectId: string, projectName: string) => {
    onProjectSelect(projectId, projectName);
    toast.success(`Opening ${projectName}...`, {
      style: {
        background: '#3b82f6',
        color: 'white',
      },
    });
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.accountId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
      className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 transition-colors duration-500 ${
        theme === 'dark' ? 'bg-gray-900' : ''
      }`}
      style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#F8F9FB' }}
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
            Zoom Projects
          </h1>
          <p 
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: 'clamp(12px, 2vw, 14px)',
              color: theme === 'dark' ? '#94a3b8' : '#64748b'
            }}
          >
            Manage your Zoom projects
          </p>
        </div>

        {/* NEW PROJECT BUTTON - CHANGED FROM "Configure Project" */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 text-white rounded-full transition-all duration-300 w-full sm:w-auto hover:scale-105 whitespace-nowrap"
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 'clamp(13px, 2vw, 15px)',
            fontWeight: 500,
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
            minWidth: '160px'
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
            placeholder="Search projects by name or account ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-12 pr-4 py-3.5 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 text-gray-100' 
                : 'bg-white border-gray-200 text-gray-900'
            }`}
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '15px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className={`absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full transition-all duration-200 ${
                theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
              }`}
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
              color: theme === 'dark' ? '#94a3b8' : '#64748b'
            }}
          >
            Found {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
          </p>
        )}
      </div>

      {/* Projects Grid - Responsive for large screens */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
        <AnimatePresence>
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05, ease: "easeOut" }}
              onClick={() => handleSelectProject(project.id, project.name)}
              className={`rounded-2xl p-4 sm:p-6 border hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex flex-col cursor-pointer ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-700 hover:border-blue-500'
                  : 'bg-white border-gray-200'
              }`}
              style={{ 
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
              }}
            >
              {/* Project Header */}
              <div className="flex items-start gap-2 sm:gap-3 mb-4">
                {/* 3D Status Dot - Blue if connected, Red if disconnected */}
                <div 
                  className="relative flex-shrink-0"
                  style={{ width: '12px', height: '12px', marginTop: '4px' }}
                >
                  <div 
                    className="absolute inset-0 rounded-full animate-pulse"
                    style={{ 
                      backgroundColor: connectionStatus ? '#3b82f6' : '#ef4444',
                      opacity: 0.2
                    }}
                  />
                  <div 
                    className="absolute inset-0 rounded-full"
                    style={{ 
                      background: connectionStatus 
                        ? 'radial-gradient(circle at 30% 30%, #60a5fa, #3b82f6 40%, #2563eb)'
                        : 'radial-gradient(circle at 30% 30%, #f87171, #ef4444 40%, #dc2626)',
                      boxShadow: connectionStatus 
                        ? '0 0 8px rgba(59, 130, 246, 0.6), inset -1px -1px 2px rgba(0, 0, 0, 0.2), inset 1px 1px 2px rgba(255, 255, 255, 0.5)'
                        : '0 0 8px rgba(239, 68, 68, 0.6), inset -1px -1px 2px rgba(0, 0, 0, 0.2), inset 1px 1px 2px rgba(255, 255, 255, 0.5)'
                    }}
                  />
                </div>

                <div 
                  className="p-2 sm:p-3 rounded-lg flex-shrink-0"
                  style={{ backgroundColor: '#DBEAFE' }}
                >
                  <Video 
                    className="w-4 h-4 sm:w-5 sm:h-5" 
                    style={{ color: '#3b82f6' }}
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
                      fontSize: 'clamp(11px, 2vw, 12px)',
                      color: '#94a3b8',
                      wordWrap: 'break-word',
                      overflowWrap: 'break-word'
                    }}
                  >
                    {project.accountId}
                  </p>
                </div>
              </div>

              {/* Created Date and Delete */}
              <div className={`mt-auto pt-4 border-t flex items-center justify-between gap-2 ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
              }`}>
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
                  {/* Rename Icon */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openRenameModal(project.id, project.name);
                    }}
                    className={`p-1.5 rounded-lg transition-all duration-300 flex-shrink-0 ${
                      theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                    }`}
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
                    className={`p-1.5 rounded-lg transition-all duration-300 flex-shrink-0 ${
                      theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                    }`}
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
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-16"
        >
          <div 
            className="p-6 rounded-full mb-4"
            style={{ backgroundColor: '#DBEAFE' }}
          >
            <Video className="w-12 h-12" style={{ color: '#3b82f6' }} />
          </div>
          <p 
            className="mb-2"
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: '18px',
              fontWeight: 600,
              color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
            }}
          >
            No projects found
          </p>
          <p 
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
              color: theme === 'dark' ? '#94a3b8' : '#64748b'
            }}
          >
            Try adjusting your search or create a new project
          </p>
        </motion.div>
      )}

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
              Add a new Zoom project by filling in the details below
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
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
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

              {/* Account ID */}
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
                  Account ID <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter account ID"
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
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

              {/* Client ID */}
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
                  Client ID <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter client ID"
                  value={formData.clientId}
                  onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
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

              {/* Client Secret */}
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
                  Client Secret <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter client secret"
                  value={formData.clientSecret}
                  onChange={(e) => setFormData({ ...formData, clientSecret: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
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

              {/* Webhook Token */}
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
                  Webhook Secret Token <span style={{ color: '#9CA3AF', fontStyle: 'italic', fontSize: '10px' }}>(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter webhook token (optional)"
                  value={formData.webhookToken}
                  onChange={(e) => setFormData({ ...formData, webhookToken: e.target.value })}
                  className={`w-full h-10 px-3 rounded-lg border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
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
            className="px-6 py-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end"
            style={{ borderTop: '1px solid #F3F4F6' }}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="h-10 px-5 rounded-lg border-2 border-gray-300 bg-transparent hover:bg-gray-50 transition-all duration-300"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '13px',
                fontWeight: 500,
                color: '#6B7280'
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!formData.name || !formData.accountId || !formData.clientId || !formData.clientSecret}
              className="h-10 px-5 rounded-lg transition-all duration-300 hover:scale-105 disabled:hover:scale-100 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '13px',
                fontWeight: 500,
                backgroundColor: (formData.name && formData.accountId && formData.clientId && formData.clientSecret) ? '#22B573' : '#9CA3AF',
                color: 'white',
                boxShadow: (formData.name && formData.accountId && formData.clientId && formData.clientSecret) ? '0 4px 12px rgba(34, 181, 115, 0.3)' : 'none'
              }}
            >
              Validate & Create Project
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Project Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={closeDeleteModal}>
        <DialogContent className={`sm:max-w-[380px] rounded-2xl p-4 sm:p-5 ${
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
                color: '#64748b'
              }}
            >
              Are you sure you want to delete <strong style={{ color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>{projectToDelete?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4">
            {/* Verification Code Display */}
            <div 
              className="p-3 rounded-xl mb-3 text-center"
              style={{ backgroundColor: '#FEF2F2', border: '2px dashed #ef4444' }}
            >
              <p 
                className="mb-1"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(10px, 2vw, 11px)',
                  color: '#64748b',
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
                    ? 'border-gray-600 bg-gray-700 text-gray-100' 
                    : 'border-gray-200 bg-white text-gray-900'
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
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-300' 
                  : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-600'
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

      {/* Rename Project Modal */}
      <Dialog open={isRenameModalOpen} onOpenChange={closeRenameModal}>
        <DialogContent className={`sm:max-w-[380px] rounded-2xl p-4 sm:p-5 ${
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
                color: '#64748b'
              }}
            >
              Are you sure you want to rename <strong style={{ color: theme === 'dark' ? '#f1f5f9' : '#1e293b' }}>{projectToRename?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4">
            {/* Verification Code Display */}
            <div 
              className="p-3 rounded-xl mb-3 text-center"
              style={{ backgroundColor: '#FEF2F2', border: '2px dashed #ef4444' }}
            >
              <p 
                className="mb-1"
                style={{ 
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 'clamp(10px, 2vw, 11px)',
                  color: '#64748b',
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
                    ? 'border-gray-600 bg-gray-700 text-gray-100' 
                    : 'border-gray-200 bg-white text-gray-900'
                }`}
                style={{
                  fontFamily: 'monospace',
                  fontSize: 'clamp(14px, 3vw, 16px)',
                  fontWeight: 600,
                  letterSpacing: '2px'
                }}
              />
            </div>

            {/* New Project Name */}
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
                className={`w-full px-3 py-2.5 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
                  theme === 'dark' 
                    ? 'border-gray-600 bg-gray-700 text-gray-100' 
                    : 'border-gray-200 bg-white text-gray-900'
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
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-gray-300' 
                  : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-600'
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
                backgroundColor: (userInputRenameCode === renameVerificationCode && userInputRenameCode.length === 6 && newProjectName.trim() !== '') ? '#2196F3' : '#9CA3AF',
                color: 'white',
                boxShadow: (userInputRenameCode === renameVerificationCode && userInputRenameCode.length === 6 && newProjectName.trim() !== '') ? '0 4px 12px rgba(33, 150, 243, 0.3)' : 'none'
              }}
            >
              Rename Project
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
                background: connectionStatus ? '#ef4444' : '#3b82f6',
                color: 'white',
              },
            });
          }}
          className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl border-2 transition-all duration-300 hover:scale-105 group ${
            theme === 'dark' ? 'bg-gray-800' : 'bg-white'
          }`}
          style={{ 
            borderColor: connectionStatus ? '#3b82f6' : '#ef4444',
            boxShadow: connectionStatus 
              ? '0 4px 16px rgba(59, 130, 246, 0.3), 0 0 0 4px rgba(59, 130, 246, 0.1)'
              : '0 4px 16px rgba(239, 68, 68, 0.3), 0 0 0 4px rgba(239, 68, 68, 0.1)'
          }}
        >
          <Power 
            className="w-5 h-5 transition-all duration-300 group-hover:rotate-180" 
            style={{ 
              color: connectionStatus ? '#3b82f6' : '#ef4444'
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
                color: connectionStatus ? '#3b82f6' : '#ef4444'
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