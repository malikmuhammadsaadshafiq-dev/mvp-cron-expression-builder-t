'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Moon, User, Download, Trash2 } from 'lucide-react';

interface CronJob {
  id: string;
  name: string;
  expression: string;
  description: string;
  status: 'active' | 'paused';
  createdAt: string;
  timezone: string;
}

interface SettingsProps {
  jobs: CronJob[];
  setJobs: React.Dispatch<React.SetStateAction<CronJob[]>>;
  setToast: (toast: { message: string; type: 'success' | 'error' } | null) => void;
}

export function Settings({ jobs, setJobs, setToast }: SettingsProps) {
  const [darkMode, setDarkMode] = useState(true);
  const [userName, setUserName] = useState('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const saved = localStorage.getItem('cronUserName');
    if (saved) setUserName(saved);
  }, []);

  const handleExport = () => {
    const data = JSON.stringify(jobs, null, 2);
    navigator.clipboard.writeText(data);
    setToast({ message: 'Data copied to clipboard', type: 'success' });
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to delete all jobs?')) {
      setJobs([]);
      setToast({ message: 'All jobs cleared', type: 'success' });
    }
  };

  const handleSaveName = () => {
    localStorage.setItem('cronUserName', userName);
    setToast({ message: 'Settings saved', type: 'success' });
  };

  if (!isClient) return null;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-white tracking-tight">Settings</h1>
        <p className="text-[#a1a1a1] text-sm mt-1">Manage your preferences and data</p>
      </div>

      <div className="space-y-4">
        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-6">
          <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <User size={16} className="text-[#a78bfa]" />
            Profile
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#a1a1a1] mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g., Alex Chen"
                className="w-full h-9 bg-[#0a0a0a] border border-white/[0.08] rounded-md px-3 text-sm text-white placeholder:text-[#737373] focus:border-[#a78bfa] focus:outline-none focus:ring-2 focus:ring-[#a78bfa]/20"
              />
              <p className="text-xs text-[#737373] mt-1.5">
                This name will be associated with your exported configurations
              </p>
            </div>
            
            <button
              onClick={handleSaveName}
              className="h-9 px-4 bg-white text-black font-medium rounded-full text-sm hover:bg-gray-200 active:scale-95 transition-all"
            >
              Save Changes
            </button>
          </div>
        </div>

        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-6">
          <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <Moon size={16} className="text-[#a78bfa]" />
            Appearance
          </h2>
          
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-white font-medium">Dark Mode</div>
              <div className="text-xs text-[#737373] mt-0.5">Always on for this application</div>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={cn(
                "w-11 h-6 rounded-full transition-colors relative",
                darkMode ? "bg-[#a78bfa]" : "bg-[#2a2a2a]"
              )}
            >
              <div className={cn(
                "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                darkMode ? "left-6" : "left-1"
              )} />
            </button>
          </div>
        </div>

        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-6">
          <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <Download size={16} className="text-[#a78bfa]" />
            Data Management
          </h2>
          
          <div className="space-y-3">
            <button
              onClick={handleExport}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-[#0a0a0a] border border-white/[0.08] hover:border-white/[0.15] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Download size={16} className="text-[#a1a1a1] group-hover:text-white" />
                <span className="text-sm text-white">Export All Data</span>
              </div>
              <span className="text-xs text-[#737373]">JSON</span>
            </button>
            
            <button
              onClick={handleClear}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-[#0a0a0a] border border-[#e5484d]/20 hover:border-[#e5484d]/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Trash2 size={16} className="text-[#e5484d]" />
                <span className="text-sm text-[#e5484d]">Clear All Jobs</span>
              </div>
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-[#737373] pt-4">
          CronTool v1.0.0 • Local Storage Only
        </div>
      </div>
    </div>
  );
}