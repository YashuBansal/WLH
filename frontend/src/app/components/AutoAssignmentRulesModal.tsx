import { useState } from 'react';
import { X, Info, Plus, Trash2, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';

interface AutoAssignmentRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CustomRule {
  id: number;
  leadSource: string;
  assignTo: string;
  priority: 'High' | 'Medium' | 'Low';
}

interface TeamMember {
  id: number;
  name: string;
  avatar: string;
  excluded: boolean;
}

export function AutoAssignmentRulesModal({ isOpen, onClose }: AutoAssignmentRulesModalProps) {
  const { theme } = useTheme();
  const [isAutoAssignEnabled, setIsAutoAssignEnabled] = useState(true);
  const [assignmentMethod, setAssignmentMethod] = useState<'Round Robin' | 'Least Assigned' | 'Skill-Based' | 'Manual Override'>('Round Robin');
  const [isPermanentOwnershipEnabled, setIsPermanentOwnershipEnabled] = useState(true);
  const [showMethodDropdown, setShowMethodDropdown] = useState(false);
  
  const [customRules, setCustomRules] = useState<CustomRule[]>([
    { id: 1, leadSource: 'Facebook', assignTo: 'Team A', priority: 'High' },
  ]);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { id: 1, name: 'Rittik', avatar: 'R', excluded: false },
    { id: 2, name: 'Piyush', avatar: 'P', excluded: false },
    { id: 3, name: 'Neha', avatar: 'N', excluded: false },
    { id: 4, name: 'Rohit', avatar: 'R', excluded: false },
  ]);

  const handleAddCustomRule = () => {
    const newRule: CustomRule = {
      id: customRules.length + 1,
      leadSource: '',
      assignTo: '',
      priority: 'Medium',
    };
    setCustomRules([...customRules, newRule]);
  };

  const handleDeleteCustomRule = (id: number) => {
    setCustomRules(customRules.filter(rule => rule.id !== id));
  };

  const handleToggleExclude = (id: number) => {
    setTeamMembers(teamMembers.map(member => 
      member.id === id ? { ...member, excluded: !member.excluded } : member
    ));
  };

  const handleSaveSettings = () => {
    toast.success('Auto Assignment Rules saved successfully!', {
      style: {
        background: '#22B573',
        color: 'white',
      },
    });
    onClose();
  };

  const assignmentMethods = ['Round Robin', 'Least Assigned', 'Skill-Based', 'Manual Override'] as const;

  const excludedMembers = teamMembers.filter(m => m.excluded).map(m => m.name).join(', ') || 'None';
  const customRulesPreview = customRules.map(r => `${r.leadSource || 'New'} → ${r.assignTo || 'Unassigned'}`).join(' | ') || 'None';

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[640px] rounded-2xl shadow-2xl overflow-hidden"
        style={{
          backgroundColor: theme === 'dark' ? '#1f2937' : '#FFFFFF',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="px-6 py-5 border-b flex items-start justify-between"
          style={{
            borderColor: theme === 'dark' ? '#374151' : '#E5E7EB'
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '18px',
                fontWeight: 700,
                color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                marginBottom: '4px'
              }}
            >
              Auto Assignment Rules
            </h2>
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 500,
                color: '#6B7280'
              }}
            >
              Configure logic for assigning webinar leads and maintaining consistent ownership.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            style={{
              color: theme === 'dark' ? '#94a3b8' : '#64748b'
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div 
          className="flex-1 overflow-y-auto px-6 py-6"
          style={{
            backgroundColor: theme === 'dark' ? '#1f2937' : '#FFFFFF'
          }}
        >
          <div className="space-y-6">
            {/* Section 1 - Enable Auto Assignment */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '15px',
                      fontWeight: 700,
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                      marginBottom: '4px'
                    }}
                  >
                    Enable Auto Assignment
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: '#6B7280'
                    }}
                  >
                    Automatically distribute new webinar leads to available employees.
                  </p>
                </div>
                <button
                  onClick={() => setIsAutoAssignEnabled(!isAutoAssignEnabled)}
                  className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                  style={{
                    backgroundColor: isAutoAssignEnabled ? '#6C5CE7' : '#9CA3AF'
                  }}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isAutoAssignEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <div 
                style={{
                  height: '1px',
                  backgroundColor: theme === 'dark' ? '#374151' : '#E5E7EB'
                }}
              />
            </div>

            {/* Section 2 - Assignment Logic */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <h3
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                  }}
                >
                  Assignment Method
                </h3>
                <div className="group relative">
                  <Info className="w-4 h-4" style={{ color: '#6B7280' }} />
                  <div className="absolute left-0 top-6 hidden group-hover:block z-10 w-64 p-3 rounded-lg shadow-lg"
                    style={{
                      backgroundColor: theme === 'dark' ? '#374151' : '#f9fafb',
                      border: `1px solid ${theme === 'dark' ? '#4b5563' : '#e5e7eb'}`
                    }}
                  >
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '12px',
                        fontWeight: 500,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      Choose how new webinar leads are distributed.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <button
                  onClick={() => setShowMethodDropdown(!showMethodDropdown)}
                  className="w-full px-4 py-3 rounded-lg border flex items-center justify-between transition-all"
                  style={{
                    backgroundColor: theme === 'dark' ? '#111827' : 'white',
                    borderColor: theme === 'dark' ? '#374151' : '#E5E7EB',
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 600
                  }}
                >
                  {assignmentMethod}
                  <ChevronDown className={`w-4 h-4 transition-transform ${showMethodDropdown ? 'rotate-180' : ''}`} />
                </button>
                
                {showMethodDropdown && (
                  <div 
                    className="absolute top-full left-0 right-0 mt-2 rounded-lg border shadow-lg overflow-hidden z-20"
                    style={{
                      backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
                      borderColor: theme === 'dark' ? '#374151' : '#E5E7EB'
                    }}
                  >
                    {assignmentMethods.map((method) => (
                      <button
                        key={method}
                        onClick={() => {
                          setAssignmentMethod(method);
                          setShowMethodDropdown(false);
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                          backgroundColor: assignmentMethod === method 
                            ? (theme === 'dark' ? 'rgba(108, 92, 231, 0.1)' : 'rgba(108, 92, 231, 0.05)') 
                            : 'transparent'
                        }}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div 
                style={{
                  height: '1px',
                  backgroundColor: theme === 'dark' ? '#374151' : '#E5E7EB'
                }}
              />
            </div>

            {/* Section 3 - Permanent Lead Ownership (Email-based) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '15px',
                      fontWeight: 700,
                      color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                      marginBottom: '4px'
                    }}
                  >
                    Permanent Lead Ownership
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: '#6B7280',
                      marginBottom: '8px'
                    }}
                  >
                    Once a lead email is assigned, all future leads from <strong>same email</strong> will go to the same team member automatically.
                  </p>
                </div>
                <button
                  onClick={() => setIsPermanentOwnershipEnabled(!isPermanentOwnershipEnabled)}
                  className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                  style={{
                    backgroundColor: isPermanentOwnershipEnabled ? '#6C5CE7' : '#9CA3AF'
                  }}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isPermanentOwnershipEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              <div 
                className="p-3 rounded-lg"
                style={{
                  backgroundColor: theme === 'dark' ? 'rgba(108, 92, 231, 0.05)' : 'rgba(108, 92, 231, 0.03)',
                  border: `1px solid ${theme === 'dark' ? 'rgba(108, 92, 231, 0.2)' : 'rgba(108, 92, 231, 0.1)'}`
                }}
              >
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#6C5CE7'
                  }}
                >
                  📧 Email-based matching: System will track lead ownership based on email address only.
                </p>
              </div>
              
              <div 
                style={{
                  height: '1px',
                  backgroundColor: theme === 'dark' ? '#374151' : '#E5E7EB'
                }}
              />
            </div>

            {/* Section 4 - Custom Rules */}
            <div className="space-y-3">
              <h3
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                }}
              >
                Add Conditional Assignment Rules
              </h3>
              
              <div className="space-y-3">
                {/* Table Header */}
                <div className="grid grid-cols-[2fr_2fr_1fr_40px] gap-3">
                  <div
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#6B7280'
                    }}
                  >
                    Lead Source
                  </div>
                  <div
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#6B7280'
                    }}
                  >
                    Assign To
                  </div>
                  <div
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#6B7280'
                    }}
                  >
                    Priority
                  </div>
                  <div></div>
                </div>

                {/* Table Rows */}
                {customRules.map((rule) => (
                  <div key={rule.id} className="grid grid-cols-[2fr_2fr_1fr_40px] gap-3 items-center">
                    <input
                      type="text"
                      defaultValue={rule.leadSource}
                      placeholder="e.g., Facebook"
                      className="px-3 py-2 rounded-lg border outline-none focus:ring-2 focus:ring-violet-500"
                      style={{
                        backgroundColor: theme === 'dark' ? '#111827' : 'white',
                        borderColor: theme === 'dark' ? '#374151' : '#E5E7EB',
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px'
                      }}
                    />
                    <input
                      type="text"
                      defaultValue={rule.assignTo}
                      placeholder="e.g., Team A"
                      className="px-3 py-2 rounded-lg border outline-none focus:ring-2 focus:ring-violet-500"
                      style={{
                        backgroundColor: theme === 'dark' ? '#111827' : 'white',
                        borderColor: theme === 'dark' ? '#374151' : '#E5E7EB',
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px'
                      }}
                    />
                    <select
                      defaultValue={rule.priority}
                      className="px-3 py-2 rounded-lg border outline-none focus:ring-2 focus:ring-violet-500"
                      style={{
                        backgroundColor: theme === 'dark' ? '#111827' : 'white',
                        borderColor: theme === 'dark' ? '#374151' : '#E5E7EB',
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px'
                      }}
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                    <button
                      onClick={() => handleDeleteCustomRule(rule.id)}
                      className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                      style={{
                        color: '#ef4444'
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <button
                  onClick={handleAddCustomRule}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-all hover:border-violet-500"
                  style={{
                    borderColor: theme === 'dark' ? '#6C5CE7' : '#6C5CE7',
                    color: '#6C5CE7',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 700,
                    textAlign: 'center',
                    backgroundColor: 'transparent'
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Add New Rule
                </button>
              </div>
              
              <div 
                style={{
                  height: '1px',
                  backgroundColor: theme === 'dark' ? '#374151' : '#E5E7EB'
                }}
              />
            </div>

            {/* Section 5 - Exclude Employees */}
            <div className="space-y-3">
              <div>
                <h3
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '15px',
                    fontWeight: 700,
                    color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
                    marginBottom: '4px'
                  }}
                >
                  Exclude Employees
                </h3>
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: '#6B7280'
                  }}
                >
                  Selected members will not receive automatically assigned leads.
                </p>
              </div>
              
              <div className="space-y-2">
                {teamMembers.map((member) => (
                  <label
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={member.excluded}
                      onChange={() => handleToggleExclude(member.id)}
                      className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                      style={{
                        accentColor: '#6C5CE7'
                      }}
                    />
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: '#6C5CE7',
                        color: 'white',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 700
                      }}
                    >
                      {member.avatar}
                    </div>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      {member.name}
                    </span>
                  </label>
                ))}
              </div>
              
              <div 
                style={{
                  height: '1px',
                  backgroundColor: theme === 'dark' ? '#374151' : '#E5E7EB'
                }}
              />
            </div>

            {/* Section 6 - Preview Summary */}
            <div className="space-y-3">
              <h3
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                }}
              >
                Preview Summary
              </h3>
              
              <div
                className="p-4 rounded-lg"
                style={{
                  backgroundColor: theme === 'dark' ? '#111827' : '#F9FAFB',
                  border: `1px solid ${theme === 'dark' ? '#374151' : '#E5E7EB'}`
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        minWidth: '100px'
                      }}
                    >
                      Mode:
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      {assignmentMethod}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        minWidth: '100px'
                      }}
                    >
                      Ownership:
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      {isPermanentOwnershipEnabled ? 'Permanent (Email-based)' : 'Disabled'}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        minWidth: '100px'
                      }}
                    >
                      Excluded:
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      {excludedMembers}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: theme === 'dark' ? '#94a3b8' : '#64748b',
                        minWidth: '100px'
                      }}
                    >
                      Rules:
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: theme === 'dark' ? '#f1f5f9' : '#1e293b'
                      }}
                    >
                      {customRulesPreview}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div 
          className="px-6 py-4 border-t flex items-center gap-3"
          style={{
            borderColor: theme === 'dark' ? '#374151' : '#E5E7EB',
            backgroundColor: theme === 'dark' ? '#1f2937' : '#FFFFFF'
          }}
        >
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border transition-all hover:bg-gray-50 dark:hover:bg-gray-800"
            style={{
              borderColor: theme === 'dark' ? '#374151' : '#E5E7EB',
              color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
              fontWeight: 700,
              textAlign: 'center',
              backgroundColor: 'transparent'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSaveSettings}
            className="flex-1 px-4 py-2.5 rounded-lg transition-all hover:shadow-lg hover:scale-105"
            style={{
              backgroundColor: '#6C5CE7',
              color: 'white',
              fontFamily: 'Inter, sans-serif',
              fontSize: '14px',
              fontWeight: 700,
              textAlign: 'center'
            }}
          >
            Save Settings
          </button>
        </div>
      </motion.div>
    </div>
  );
}
