import React, { useState } from 'react';
import { 
  CreditCard, Package, Tag, History, Key, Settings, 
  Users, Layers, Table, ChevronRight, Check, Search, 
  Plus, ExternalLink, Shield, Zap, Info, Clock, 
  AlertCircle, DollarSign, Filter, MoreVertical, Pencil, Trash2, X, Cloud, MessageCircle, Bell, Moon, Sun, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './ui/button';

// Add these missing icons/components for the snippets to work
const Edit = ({ size, className }: { size?: number, className?: string }) => <Pencil size={size} className={className} />;

type SettingSection = 
  | 'plans' 
  | 'addons' 
  | 'tags' 
  | 'billing' 
  | 'api' 
  | 'custom' 
  | 'leads' 
  | 'levels' 
  | 'masked';

export function SettingsPage() {
  const { theme } = useTheme();
  const [activeSection, setActiveSection] = useState<SettingSection | null>(null);

  // Auto-select 'plans' on desktop if nothing selected
  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
  const currentSection = activeSection || (isDesktop ? 'plans' : null);

  const sections = [
    { id: 'plans', label: 'Plans', icon: Zap, description: 'Manage your subscription and usage limits' },
    { id: 'addons', label: 'Buy Addons', icon: Package, description: 'Purchase additional features and capacity' },
    { id: 'tags', label: 'Tags', icon: Tag, description: 'Configure global lead and product tags' },
    { id: 'billing', label: 'Billing History', icon: History, description: 'View and download your past invoices' },
    { id: 'api', label: 'External API Token', icon: Key, description: 'Generate tokens for API integrations' },
    { id: 'custom', label: 'Custom Options', icon: Settings, description: 'Personalize your hub experience' },
    { id: 'leads', label: 'Lead Types', icon: Users, description: 'Define and categorize your lead segments' },
    { id: 'levels', label: 'Product Level', icon: Layers, description: 'Configure hierarchy levels for products' },
    { id: 'masked', label: 'Masked Tables', icon: Table, description: 'Control data visibility and privacy' },
  ];

  const renderSectionContent = (section: SettingSection) => {
    switch (section) {
      case 'plans': return <PlansSettings />;
      case 'addons': return <AddonsSettings />;
      case 'tags': return <TagsSettings />;
      case 'billing': return <BillingSettings />;
      case 'api': return <ApiSettings />;
      case 'leads': return <LeadTypesSettings />;
      case 'levels': return <ProductLevelSettings />;
      case 'masked': return <MaskedTablesSettings />;
      case 'custom': return <CustomOptionsSettings />;
      default: return <div className="p-8 text-center text-gray-500 italic">Content for {section} is coming soon...</div>;
    }
  };

  return (
    <div className="flex h-full overflow-hidden flex-col md:flex-row" style={{ backgroundColor: theme === 'dark' ? '#0f172a' : '#F2F4F6' }}>
      {/* Settings Sidebar - Hidden on mobile when section is active */}
      <div 
        className={`${currentSection && !isDesktop ? 'hidden' : 'flex'} w-full md:w-72 border-r flex flex-col flex-shrink-0 h-full`}
        style={{ 
          backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.5)' : '#ffffff',
          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
        }}
      >
        <div className="p-6 border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
          <h2 className="text-xl font-bold tracking-tight" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>Settings</h2>
          <p className="text-xs mt-1 text-gray-500 font-medium">Manage your hub preferences</p>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = currentSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id as SettingSection)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                  isActive 
                    ? (theme === 'dark' ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-600') 
                    : (theme === 'dark' ? 'text-gray-400 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-50')
                }`}
              >
                {isActive && isDesktop && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full"
                  />
                )}
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-300'}`} />
                <div className="text-left flex-1">
                  <div className="text-sm font-semibold">{section.label}</div>
                  {!isDesktop && <div className="text-[10px] text-gray-500 font-medium">{section.description}</div>}
                </div>
                <ChevronRight className={`w-3.5 h-3.5 ml-auto transition-opacity ${isActive ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`} />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content Area - Full screen on mobile when section is active */}
      <div className={`${!currentSection && !isDesktop ? 'hidden' : 'flex'} flex-1 flex-col h-full overflow-hidden`}>
        {/* Mobile Header with Back Button */}
        {!isDesktop && currentSection && (
          <div 
            className="p-4 border-b flex items-center gap-3 bg-white dark:bg-slate-900 sticky top-0 z-10"
            style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}
          >
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-9 h-9 rounded-full"
              onClick={() => setActiveSection(null)}
            >
              <ChevronRight className="w-5 h-5 rotate-180" />
            </Button>
            <div>
              <h3 className="font-bold text-sm leading-none" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
                {sections.find(s => s.id === currentSection)?.label}
              </h3>
              <p className="text-[10px] text-gray-500 font-medium mt-1">Settings Overview</p>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            {currentSection && (
              <motion.div
                key={currentSection}
                initial={{ opacity: 0, x: isDesktop ? 0 : 20, y: isDesktop ? 10 : 0 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, x: isDesktop ? 0 : -20, y: isDesktop ? -10 : 0 }}
                transition={{ duration: 0.2 }}
                className="p-4 sm:p-8 max-w-5xl mx-auto w-full"
              >
                <div className="mb-6 sm:mb-8 hidden sm:block">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight mb-2" style={{ color: theme === 'dark' ? '#f8fafc' : '#071028' }}>
                    {sections.find(s => s.id === currentSection)?.label}
                  </h1>
                  <p className="text-sm sm:text-base text-gray-500 font-medium">
                    {sections.find(s => s.id === currentSection)?.description}
                  </p>
                </div>
                
                {renderSectionContent(currentSection)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS FOR EACH SECTION ---

function PlansSettings() {
  const { theme } = useTheme();
  return (
    <div className="space-y-6">
      <div 
        className="p-6 rounded-3xl border relative overflow-hidden"
        style={{ 
          backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
        }}
      >
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Zap size={120} />
        </div>
        
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-bold uppercase tracking-wider mb-2 inline-block">Current Plan</span>
            <h3 className="text-2xl font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>Professional Monthly</h3>
            <p className="text-gray-500 text-sm">Your next billing date is May 15, 2026</p>
          </div>
          <Button variant="outline" className="rounded-xl border-2 font-bold text-[10px] sm:text-xs h-8 sm:h-10 px-2 sm:px-4">MANAGE BILLING</Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: 'Webinars', usage: 42, limit: 100, color: '#3b82f6' },
            { label: 'Attendees', usage: 12450, limit: 25000, color: '#22B573' },
            { label: 'Cloud Storage', usage: 1.2, limit: 5, unit: 'GB', color: '#f59e0b' }
          ].map(stat => (
            <div key={stat.label} className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-900/50">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</span>
                <span className="text-sm font-bold" style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b' }}>
                  {stat.usage}{stat.unit || ''} / {stat.limit}{stat.unit || ''}
                </span>
              </div>
              <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(stat.usage/stat.limit)*100}%` }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: stat.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <h4 className="text-base sm:text-lg font-bold mt-6 sm:mt-8 mb-4">Available Plans</h4>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {[
          { name: 'Starter', price: '₹4,999', features: ['Up to 10 Webinars', '5,000 Attendees', 'Email Support'] },
          { name: 'Professional', price: '₹12,499', features: ['Up to 100 Webinars', '25,000 Attendees', 'Priority Support', 'API Access'], current: true },
          { name: 'Enterprise', price: 'Custom', features: ['Unlimited Webinars', 'Unlimited Attendees', 'Dedicated Manager', 'Custom Integration'] }
        ].map(plan => (
          <div 
            key={plan.name}
            className={`p-6 rounded-3xl border transition-all duration-300 hover:scale-[1.02] ${plan.current ? 'ring-2 ring-blue-500' : ''}`}
            style={{ 
              backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
              borderColor: theme === 'dark' ? (plan.current ? '#3b82f6' : '#334155') : (plan.current ? '#3b82f6' : '#e2e8f0')
            }}
          >
            <h5 className="font-bold text-lg mb-1">{plan.name}</h5>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-2xl font-black">{plan.price}</span>
              <span className="text-gray-500 text-xs font-medium">/ month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                  <Check className="w-4 h-4 text-green-500" /> {f}
                </li>
              ))}
            </ul>
            <Button 
              className="w-full rounded-xl font-bold py-5"
              style={{ 
                backgroundColor: plan.current ? '#22B573' : 'transparent',
                color: plan.current ? 'white' : (theme === 'dark' ? '#cbd5e1' : '#475569'),
                border: plan.current ? 'none' : `2px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`
              }}
              disabled={plan.current}
            >
              {plan.current ? 'CURRENT PLAN' : 'UPGRADE'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AddonsSettings() {
  const { theme } = useTheme();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {[
        { title: 'Extra Storage', icon: Cloud, price: '₹999', desc: 'Add 10GB more storage for your recordings', unit: 'per 10GB' },
        { title: 'WhatsApp Automation', icon: MessageCircle, price: '₹2,499', desc: 'Enable automated messaging for all webinars', unit: 'per month' },
        { title: 'AI Insights', icon: Zap, price: '₹4,999', desc: 'Advanced behavioral analysis for your attendees', unit: 'per month' },
        { title: 'Custom Branding', icon: Shield, price: '₹1,999', desc: 'Remove our logo and use your own domain', unit: 'one-time' }
      ].map(addon => (
        <div 
          key={addon.title}
          className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border flex gap-3 sm:gap-5 hover:shadow-xl transition-all group"
          style={{ 
            backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
            borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
          }}
        >
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <addon.icon className="w-7 h-7 text-blue-500" />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start mb-1">
              <h4 className="font-bold text-lg">{addon.title}</h4>
              <span className="font-black text-blue-500">{addon.price}</span>
            </div>
            <p className="text-gray-500 text-sm mb-4">{addon.desc}</p>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{addon.unit}</span>
              <Button className="rounded-lg h-8 px-4 text-xs font-bold bg-blue-500 hover:bg-blue-600 text-white border-none shadow-lg shadow-blue-500/20">ADD TO PLAN</Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function TagsSettings() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<'lead' | 'product'>('lead');
  const [tags, setTags] = useState({
    lead: ['Hot Lead', 'Warm Lead', 'Cold Lead', 'VIP', 'Re-engaged', 'Unresponsive'],
    product: ['Best Seller', 'New Arrival', 'Discounted', 'High Ticket', 'Limited Edition']
  });

  const colors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 p-1 rounded-2xl w-fit" style={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#e2e8f0' }}>
        <button 
          onClick={() => setActiveTab('lead')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'lead' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}
          style={activeTab === 'lead' && theme === 'dark' ? { backgroundColor: '#334155', color: '#60a5fa' } : {}}
        >Lead Tags</button>
        <button 
          onClick={() => setActiveTab('product')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'product' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}
          style={activeTab === 'product' && theme === 'dark' ? { backgroundColor: '#334155', color: '#60a5fa' } : {}}
        >Product Tags</button>
      </div>

      <div 
        className="p-6 rounded-3xl border min-h-[300px]"
        style={{ 
          backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
        }}
      >
        <div className="flex justify-between items-center mb-6">
          <h4 className="font-bold uppercase text-xs tracking-widest text-gray-400">Global {activeTab} tags</h4>
          <Button className="rounded-xl h-9 px-4 bg-blue-500 text-white font-bold text-xs flex items-center gap-2 border-none shadow-lg shadow-blue-500/20">
            <Plus size={14} /> ADD NEW TAG
          </Button>
        </div>

        <div className="flex flex-wrap gap-3">
          {tags[activeTab].map((tag, i) => (
            <motion.div 
              key={tag}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="px-4 py-2 rounded-xl border flex items-center gap-3 group transition-all hover:shadow-md"
              style={{ 
                backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.5)' : '#f8fafc',
                borderColor: theme === 'dark' ? '#334155' : '#e5e7eb'
              }}
            >
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
              <span className="text-sm font-semibold">{tag}</span>
              <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded-md text-red-400 transition-all">
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BillingSettings() {
  const { theme } = useTheme();
  return (
    <div 
      className="rounded-2xl sm:rounded-3xl border overflow-hidden shadow-sm overflow-x-auto custom-scrollbar"
      style={{ 
        backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
        borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
      }}
    >
      <table className="w-full text-left border-collapse min-w-[600px]">
        <thead>
          <tr className="border-b" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0', backgroundColor: theme === 'dark' ? 'rgba(15,23,42,0.5)' : '#F9FAFB' }}>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-500">Invoice ID</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-500">Date</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-500">Plan</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-500">Amount</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-500 text-right">Status</th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-500 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
          {[
            { id: 'INV-2026-004', date: 'Apr 15, 2026', plan: 'Professional Monthly', amount: '₹12,499', status: 'Paid' },
            { id: 'INV-2026-003', date: 'Mar 15, 2026', plan: 'Professional Monthly', amount: '₹12,499', status: 'Paid' },
            { id: 'INV-2026-002', date: 'Feb 15, 2026', plan: 'Professional Monthly', amount: '₹12,499', status: 'Paid' },
            { id: 'INV-2026-001', date: 'Jan 15, 2026', plan: 'Professional Monthly', amount: '₹12,499', status: 'Paid' }
          ].map((inv) => (
            <tr key={inv.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              <td className="px-6 py-4 text-sm font-bold font-mono text-blue-500">{inv.id}</td>
              <td className="px-6 py-4 text-sm font-medium text-gray-500">{inv.date}</td>
              <td className="px-6 py-4 text-sm font-semibold">{inv.plan}</td>
              <td className="px-6 py-4 text-sm font-black">{inv.amount}</td>
              <td className="px-6 py-4 text-right">
                <span className="px-2 py-1 rounded-md bg-green-500/10 text-green-500 text-[10px] font-bold">PAID</span>
              </td>
              <td className="px-6 py-4 text-right">
                <button className="p-2 hover:bg-blue-500/10 rounded-lg text-blue-500 transition-all">
                  <Download size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ApiSettings() {
  const { theme } = useTheme();
  return (
    <div className="space-y-6">
      <div 
        className="p-6 rounded-3xl border bg-gradient-to-br"
        style={{ 
          backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
          backgroundImage: theme === 'dark' ? 'linear-gradient(to bottom right, #1e293b, #0f172a)' : 'linear-gradient(to bottom right, #ffffff, #f8fafc)'
        }}
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center">
            <Key className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h4 className="font-bold text-lg">Your API Token</h4>
            <p className="text-gray-500 text-sm italic">Never share this token with anyone!</p>
          </div>
        </div>

        <div className="relative group">
          <input 
            type="password" 
            readOnly 
            value="sk_live_51MszSFK4p8v2Xq6y7uB2t4..." 
            className="w-full p-4 pr-32 rounded-2xl border-2 font-mono text-sm tracking-wider"
            style={{ 
              backgroundColor: theme === 'dark' ? '#111827' : '#f1f5f9',
              borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
              color: theme === 'dark' ? '#cbd5e1' : '#475569'
            }}
          />
          <div className="absolute right-1 top-1 bottom-1 flex gap-1 sm:right-2 sm:top-2 sm:bottom-2">
            <Button variant="ghost" className="h-full rounded-lg sm:rounded-xl px-2 sm:px-4 text-blue-500 font-bold text-[10px] sm:text-xs">REVEAL</Button>
            <Button className="h-full rounded-lg sm:rounded-xl px-2 sm:px-4 bg-blue-500 text-white font-bold text-[10px] sm:text-xs border-none shadow-md shadow-blue-500/20">COPY</Button>
          </div>
        </div>

        <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl border bg-black/5 flex items-center gap-4" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <ExternalLink size={18} className="text-blue-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Documentation</p>
              <a href="#" className="text-sm font-bold text-blue-500 hover:underline">API Reference Guide</a>
            </div>
          </div>
          <div className="p-4 rounded-2xl border bg-black/5 flex items-center gap-4" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
              <Shield size={18} className="text-red-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Security</p>
              <button className="text-sm font-bold text-red-500 hover:underline">Revoke All Tokens</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LeadTypesSettings() {
  const { theme } = useTheme();
  return (
    <div className="space-y-4">
      {[
        { name: 'Hot Lead', color: '#ef4444', desc: 'Highly interested, ready for sales call', icon: Zap },
        { name: 'Warm Lead', color: '#f59e0b', desc: 'Showed interest, needs nurturing', icon: Clock },
        { name: 'Cold Lead', color: '#3b82f6', desc: 'Attended but no engagement', icon: AlertCircle },
        { name: 'VIP', color: '#8b5cf6', desc: 'High ticket customer potential', icon: Shield }
      ].map(lead => (
        <div 
          key={lead.name}
          className="p-4 rounded-3xl border flex items-center gap-5 hover:bg-black/5 transition-all"
          style={{ 
            backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
            borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
          }}
        >
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${lead.color}20`, color: lead.color }}>
            <lead.icon size={22} />
          </div>
          <div className="flex-1">
            <h5 className="font-bold">{lead.name}</h5>
            <p className="text-gray-500 text-xs">{lead.desc}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl hover:bg-blue-500/10"><Edit size={16} className="text-blue-500" /></Button>
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl hover:bg-red-500/10"><Trash2 size={16} className="text-red-500" /></Button>
          </div>
        </div>
      ))}
      <Button className="w-full py-4 sm:py-6 rounded-2xl border-2 border-dashed font-bold text-gray-400 hover:text-blue-500 hover:border-blue-500 hover:bg-blue-50/50 transition-all text-xs sm:text-base">
        <Plus size={18} className="mr-2" /> ADD NEW LEAD TYPE
      </Button>
    </div>
  );
}

function ProductLevelSettings() {
  const { theme } = useTheme();
  return (
    <div className="space-y-6">
      <div 
        className="p-4 sm:p-8 rounded-3xl border relative overflow-hidden"
        style={{ 
          backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
        }}
      >
        <div className="flex flex-col gap-8 relative">
          {[1, 2, 3, 4].map((level, i) => (
            <div key={level} className="flex items-center gap-3 sm:gap-6 relative">
              {i < 3 && <div className="absolute left-5 sm:left-6 top-8 sm:top-10 bottom-[-20px] w-0.5 bg-dashed border-l-2 border-dashed" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }} />}
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-blue-500 text-white flex items-center justify-center font-black shadow-lg shadow-blue-500/20 z-10 text-xs sm:text-base">L{level}</div>
              <div className="flex-1 p-3 sm:p-4 rounded-xl sm:rounded-2xl border bg-black/5" style={{ borderColor: theme === 'dark' ? '#334155' : '#e2e8f0' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-sm">Level {level} Configuration</h5>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{level === 1 ? 'Entry Level' : level === 4 ? 'Mastery Level' : 'Mid-Tier'}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-gray-400">Commission Rate</p>
                      <p className="text-sm font-black text-blue-500">{10 + level*5}%</p>
                    </div>
                    <Button variant="ghost" size="icon" className="w-8 h-8 rounded-lg"><Edit size={14} /></Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MaskedTablesSettings() {
  const { theme } = useTheme();
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl border flex items-center gap-4 mb-6" style={{ backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.1)' : '#eff6ff', borderColor: '#3b82f640' }}>
        <Info className="text-blue-500" size={20} />
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">Masked tables hide sensitive data (like phone numbers/emails) for specific user roles unless explicitly authorized.</p>
      </div>
      
      <div className="space-y-3">
        {[
          { table: 'Attendees Main List', fields: 'Email, Phone', status: true },
          { table: 'Billing History', fields: 'Transaction ID', status: false },
          { table: 'Employee Salaries', fields: 'Amount, Account No.', status: true },
          { table: 'Product Sales Detail', fields: 'Customer Identity', status: false }
        ].map(mask => (
          <div 
            key={mask.table}
            className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ 
              backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
              borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
            }}
          >
            <div>
              <h5 className="font-bold">{mask.table}</h5>
              <div className="flex gap-2 mt-1">
                {mask.fields.split(', ').map(f => (
                  <span key={f} className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-slate-900 text-[10px] font-bold text-gray-500 uppercase tracking-tighter">{f}</span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-[10px] font-black uppercase tracking-widest ${mask.status ? 'text-green-500' : 'text-gray-400'}`}>
                {mask.status ? 'Active' : 'Disabled'}
              </span>
              <div 
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${mask.status ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}
                onClick={() => {}}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${mask.status ? 'right-1' : 'left-1'}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomOptionsSettings() {
  const { theme } = useTheme();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      <div 
        className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border space-y-4"
        style={{ 
          backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
        }}
      >
        <h4 className="font-bold flex items-center gap-2"><Zap size={18} className="text-blue-500" /> UI Performance</h4>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Reduced Motion</span>
            <div className="w-10 h-5 rounded-full bg-gray-300 relative"><div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full"></div></div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Blur Effects (Glassmorphism)</span>
            <div className="w-10 h-5 rounded-full bg-green-500 relative"><div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div></div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">High Contrast Mode</span>
            <div className="w-10 h-5 rounded-full bg-gray-300 relative"><div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full"></div></div>
          </div>
        </div>
      </div>

      <div 
        className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border space-y-4"
        style={{ 
          backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0'
        }}
      >
        <h4 className="font-bold flex items-center gap-2"><Bell size={18} className="text-blue-500" /> Notification Defaults</h4>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Browser Notifications</span>
            <div className="w-10 h-5 rounded-full bg-green-500 relative"><div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div></div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Email Daily Digests</span>
            <div className="w-10 h-5 rounded-full bg-green-500 relative"><div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div></div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">WhatsApp Alerts</span>
            <div className="w-10 h-5 rounded-full bg-gray-300 relative"><div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full"></div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
