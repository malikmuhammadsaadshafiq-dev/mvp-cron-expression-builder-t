'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Clock, LayoutDashboard, Settings, ChevronLeft, ChevronRight } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { id: 'builder', label: 'Builder', icon: Clock },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div 
      className={cn(
        "h-screen bg-[#141414] border-r border-white/[0.08] flex flex-col transition-all duration-150",
        collapsed ? "w-12" : "w-60"
      )}
    >
      <div className="h-12 flex items-center justify-between px-3 border-b border-white/[0.08]">
        {!collapsed && (
          <span className="font-semibold text-white text-sm tracking-tight">CronTool</span>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md hover:bg-white/[0.08] text-[#a1a1a1] hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
      
      <nav className="flex-1 py-2 px-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-2 py-1.5 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-[#a78bfa]/10 text-[#a78bfa]" 
                  : "text-[#a1a1a1] hover:bg-white/[0.08] hover:text-white",
                collapsed && "justify-center"
              )}
            >
              <Icon size={16} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}