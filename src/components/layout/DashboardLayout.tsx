import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { AgencyProfile, AuthUser } from '../../types';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  Settings,
  Bell,
  MessageSquare,
  Activity,
  DollarSign,
  Menu,
  ShieldCheck,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  onLogout: () => void;
  isAdmin?: boolean;
  agencyProfile?: AgencyProfile;
  currentUser?: AuthUser;
}

export function Sidebar({ activeTab, setActiveTab, isMobileMenuOpen, setIsMobileMenuOpen, onLogout, isAdmin, agencyProfile, currentUser }: SidebarProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'finance', label: 'Finance', icon: DollarSign },
    { id: 'tasks', label: 'Tasks', icon: Activity },
    { id: 'team', label: 'Team', icon: Briefcase },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
  ];

  if (isAdmin) {
    allNavItems.push({ id: 'admin', label: 'Pending Users', icon: ShieldCheck });
  }
  
  allNavItems.push({ id: 'settings', label: 'Settings', icon: Settings });

  let allowedTabs: string[] = [];
  if (currentUser?.accountType === 'freelancer') {
    allowedTabs = ['dashboard', 'clients', 'invoices', 'finance', 'tasks', 'settings'];
  } else if (currentUser?.accountType === 'agency') {
    allowedTabs = ['dashboard', 'clients', 'invoices', 'finance', 'tasks', 'team', 'messages', 'settings'];
  } else if (currentUser?.accountType === 'team') {
    if (currentUser?.teamRole === 'cofounder') {
      allowedTabs = ['dashboard', 'clients', 'invoices', 'finance', 'tasks', 'team', 'messages', 'settings'];
    } else if (currentUser?.teamRole === 'finance') {
      allowedTabs = ['clients', 'invoices', 'finance', 'tasks', 'team', 'messages', 'settings'];
    } else {
      allowedTabs = ['tasks', 'team', 'messages', 'settings'];
    }
  } else {
    allowedTabs = ['dashboard', 'clients', 'invoices', 'finance', 'tasks', 'team', 'messages', 'settings']; // fallback
  }

  const navItems = allNavItems.filter(item => allowedTabs.includes(item.id) || item.id === 'admin');

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-30 transition-opacity duration-300 md:hidden",
          isMobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsMobileMenuOpen(false)}
      />
      
      <aside className={cn(
        "w-64 h-screen border-r border-white/10 bg-[#011017] text-white flex flex-col fixed left-0 top-0 overflow-y-auto z-40 transition-transform duration-300 ease-in-out md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight text-white">unmanage</span>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden text-gray-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 mt-2 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-300 w-full text-left overflow-hidden border border-transparent",
                  isActive 
                    ? "text-white bg-[#0ca3e5]/10 border-[#0ca3e5]/30 shadow-[inset_0_0_20px_rgba(12,163,229,0.05),0_0_15px_rgba(12,163,229,0.15)]" 
                    : "text-gray-400 font-medium hover:text-white hover:bg-white/5 hover:border-white/10"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#0ca3e5] rounded-r-md shadow-[0_0_8px_#0ca3e5]" />
                )}
                <Icon 
                  size={18} 
                  className={cn(
                    "transition-all duration-300 ease-out", 
                    !isActive && "group-hover:-translate-y-[1px] group-hover:scale-110 group-hover:text-white group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]",
                    isActive && "text-[#0ca3e5] drop-shadow-[0_0_8px_rgba(12,163,229,0.4)]"
                  )} 
                  strokeWidth={isActive ? 2.5 : 2} 
                />
                <span className={cn("transition-all duration-300 ease-out", !isActive && "group-hover:translate-x-1", isActive && "tracking-wide font-semibold")}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 flex flex-col justify-between border-t border-white/10 gap-3">
           <div className="flex items-center gap-3">
            {agencyProfile?.logo ? (
              <img src={agencyProfile.logo} alt="Agency Logo" className="w-8 h-8 rounded-full border border-white/10 object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#0ca3e5]/20 border border-[#0ca3e5]/30 flex items-center justify-center text-xs font-bold text-[#0ca3e5]">
                {agencyProfile?.name ? agencyProfile.name.substring(0, 2).toUpperCase() : 'AG'}
              </div>
            )}
            <div className="flex flex-col text-left flex-1">
              <span className="text-xs font-semibold text-white whitespace-nowrap overflow-hidden text-ellipsis max-w-[120px]">{currentUser?.name || agencyProfile?.name || 'User'}</span>
              <span className="text-[10px] text-gray-400 capitalize">{currentUser?.accountType || 'Workspace'}</span>
            </div>
          </div>
          
          {showLogoutConfirm ? (
            <div className="w-full bg-white/5 border border-white/10 rounded-md p-3 text-center">
              <p className="text-xs text-white mb-3">Confirm logout?</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 py-1 px-2 border border-white/10 rounded text-xs text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setShowLogoutConfirm(false);
                    onLogout();
                  }}
                  className="flex-1 py-1 px-2 bg-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/30 transition-colors"
                >
                  Confirm
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setShowLogoutConfirm(true)}
              className="w-full py-1.5 px-3 bg-white/5 text-gray-300 border border-white/10 rounded-md hover:bg-white/10 hover:text-white transition-colors text-xs flex justify-between items-center"
            >
              Logout
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

interface HeaderProps {
  onMenuClick: () => void;
  title: string;
  onFeedbackClick?: () => void;
}

export function Header({ onMenuClick, title, onFeedbackClick }: HeaderProps) {
  return (
    <header className="h-[72px] border-b border-white/5 bg-[#011017]/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-4 text-white">
        <button 
          onClick={onMenuClick}
          className="md:hidden p-2 -ml-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-xl font-semibold tracking-tight capitalize hidden sm:block">{title}</h1>
      </div>
      
      <div className="flex items-center gap-3 sm:gap-4">
        <button 
          onClick={onFeedbackClick}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-xs text-gray-300 border border-white/10 rounded-md hover:bg-white/5 transition-colors"
        >
          <MessageSquare size={14} /> Feedback
        </button>
        <div className="relative cursor-pointer flex items-center justify-center w-8 h-8 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
            <Bell size={16} className="text-gray-300" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#0ca3e5] rounded-full border border-sidebar"></span>
        </div>
      </div>
    </header>
  );
}
