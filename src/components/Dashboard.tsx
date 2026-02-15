'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Activity, Clock, CheckCircle, AlertCircle, TrendingUp, Calendar } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface CronJob {
  id: string;
  name: string;
  expression: string;
  description: string;
  status: 'active' | 'paused';
  createdAt: string;
  timezone: string;
}

interface DashboardProps {
  jobs: CronJob[];
}

export function Dashboard({ jobs }: DashboardProps) {
  const stats = useMemo(() => {
    const active = jobs.filter(j => j.status === 'active').length;
    const paused = jobs.filter(j => j.status === 'paused').length;
    const total = jobs.length;
    const activeRate = total > 0 ? Math.round((active / total) * 100) : 0;
    
    return { active, paused, total, activeRate };
  }, [jobs]);

  const recentJobs = useMemo(() => {
    return [...jobs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [jobs]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-white tracking-tight">Dashboard</h1>
        <p className="text-[#a1a1a1] text-sm mt-1">Overview of your scheduled tasks</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#a1a1a1] text-xs font-medium">Total Jobs</span>
            <Clock size={14} className="text-[#a78bfa]" />
          </div>
          <div className="text-2xl font-semibold text-white">{stats.total}</div>
          <div className="text-xs text-[#737373] mt-1">Across all schedules</div>
        </div>

        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#a1a1a1] text-xs font-medium">Active</span>
            <CheckCircle size={14} className="text-[#30a46c]" />
          </div>
          <div className="text-2xl font-semibold text-white">{stats.active}</div>
          <div className="text-xs text-[#30a46c] mt-1">{stats.activeRate}% of total</div>
        </div>

        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#a1a1a1] text-xs font-medium">Paused</span>
            <AlertCircle size={14} className="text-[#f0a000]" />
          </div>
          <div className="text-2xl font-semibold text-white">{stats.paused}</div>
          <div className="text-xs text-[#737373] mt-1">Awaiting activation</div>
        </div>

        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[#a1a1a1] text-xs font-medium">Success Rate</span>
            <TrendingUp size={14} className="text-[#a78bfa]" />
          </div>
          <div className="text-2xl font-semibold text-white">98.5%</div>
          <div className="text-xs text-[#737373] mt-1">Last 30 days</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#141414] rounded-xl border border-white/[0.08] p-6">
          <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <Activity size={16} className="text-[#a78bfa]" />
            Recent Activity
          </h2>
          
          {recentJobs.length > 0 ? (
            <div className="space-y-3">
              {recentJobs.map((job) => (
                <div 
                  key={job.id}
                  className="flex items-center justify-between py-3 px-4 rounded-lg bg-[#0a0a0a] border border-white/[0.04]"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      job.status === 'active' ? "bg-[#30a46c]" : "bg-[#f0a000]"
                    )} />
                    <div>
                      <div className="text-sm font-medium text-white">{job.name}</div>
                      <div className="text-xs text-[#737373] font-mono mt-0.5">{job.expression}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#a1a1a1]">
                      {format(parseISO(job.createdAt), 'MMM dd')}
                    </div>
                    <div className="text-[10px] text-[#737373] uppercase mt-0.5">
                      {job.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-[#737373]">
              <Calendar size={24} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">No jobs created yet</p>
              <p className="text-xs mt-1">Create your first cron job in the Builder</p>
            </div>
          )}
        </div>

        <div className="bg-[#141414] rounded-xl border border-white/[0.08] p-6">
          <h2 className="text-sm font-medium text-white mb-4">Status Breakdown</h2>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#a1a1a1]">Active</span>
                <span className="text-white font-medium">{stats.active}</span>
              </div>
              <div className="h-1.5 bg-[#0a0a0a] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#30a46c] rounded-full transition-all"
                  style={{ width: `${stats.total > 0 ? (stats.active / stats.total) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#a1a1a1]">Paused</span>
                <span className="text-white font-medium">{stats.paused}</span>
              </div>
              <div className="h-1.5 bg-[#0a0a0a] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#f0a000] rounded-full transition-all"
                  style={{ width: `${stats.total > 0 ? (stats.paused / stats.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/[0.08]">
            <h3 className="text-xs font-medium text-[#a1a1a1] mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left px-3 py-2 rounded-md text-sm text-white hover:bg-white/[0.08] transition-colors">
                Export all jobs
              </button>
              <button className="w-full text-left px-3 py-2 rounded-md text-sm text-white hover:bg-white/[0.08] transition-colors">
                Import configuration
              </button>
              <button className="w-full text-left px-3 py-2 rounded-md text-sm text-[#e5484d] hover:bg-[#e5484d]/10 transition-colors">
                Pause all jobs
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}