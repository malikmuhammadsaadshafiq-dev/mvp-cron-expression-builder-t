'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { formatCronToHuman, getNextRuns, validateCronExpression } from '@/lib/utils';
import { Clock, Calendar, Save, Play, RotateCcw } from 'lucide-react';
import { format, differenceInSeconds } from 'date-fns';

interface CronJob {
  id: string;
  name: string;
  expression: string;
  description: string;
  status: 'active' | 'paused';
  createdAt: string;
  timezone: string;
}

interface CronBuilderProps {
  jobs: CronJob[];
  setJobs: React.Dispatch<React.SetStateAction<CronJob[]>>;
  setToast: (toast: { message: string; type: 'success' | 'error' } | null) => void;
}

export function CronBuilder({ jobs, setJobs, setToast }: CronBuilderProps) {
  const [expression, setExpression] = useState('0 2 * * *');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nextRuns, setNextRuns] = useState<Date[]>([]);
  const [countdown, setCountdown] = useState<string>('');
  const [selectedMinutes, setSelectedMinutes] = useState<number[]>([0]);
  const [selectedHours, setSelectedHours] = useState<number[]>([2]);
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<number[]>([]);
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([]);
  const [activePreset, setActivePreset] = useState<string>('daily');

  const presets = [
    { id: 'hourly', label: 'Hourly', expr: '0 * * * *' },
    { id: 'daily', label: 'Daily', expr: '0 2 * * *' },
    { id: 'weekly', label: 'Weekly', expr: '0 2 * * 1' },
    { id: 'monthly', label: 'Monthly', expr: '0 2 1 * *' },
    { id: 'weekdays', label: 'Weekdays', expr: '0 9 * * 1-5' },
  ];

  useEffect(() => {
    if (validateCronExpression(expression)) {
      setNextRuns(getNextRuns(expression, 10));
    }
  }, [expression]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (nextRuns.length > 0) {
        const now = new Date();
        const next = nextRuns[0];
        const diff = differenceInSeconds(next, now);
        
        if (diff > 0) {
          const hours = Math.floor(diff / 3600);
          const minutes = Math.floor((diff % 3600) / 60);
          const seconds = diff % 60;
          setCountdown(`${hours}h ${minutes}m ${seconds}s`);
        } else {
          setCountdown('Executing...');
        }
      }
    }, 1000);
    
    return () => clearInterval(timer);
  }, [nextRuns]);

  const toggleSelection = (value: number, current: number[], setter: React.Dispatch<React.SetStateAction<number[]>>) => {
    if (current.includes(value)) {
      setter(current.filter(v => v !== value));
    } else {
      setter([...current, value]);
    }
  };

  const applyPreset = (preset: typeof presets[0]) => {
    setExpression(preset.expr);
    setActivePreset(preset.id);
    const [m, h, d, mo, w] = preset.expr.split(' ');
    setSelectedMinutes(m === '*' ? [] : m.split(',').map(Number));
    setSelectedHours(h === '*' ? [] : h.split(',').map(Number));
    setSelectedDays(d === '*' ? [] : d.split(',').map(Number));
    setSelectedMonths(mo === '*' ? [] : mo.split(',').map(Number));
    setSelectedWeekdays(w === '*' ? [] : w.split(',').map(Number));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setToast({ message: 'Job name is required', type: 'error' });
      return;
    }
    if (!validateCronExpression(expression)) {
      setToast({ message: 'Invalid cron expression', type: 'error' });
      return;
    }
    
    const newJob: CronJob = {
      id: crypto.randomUUID(),
      name: name.trim(),
      expression,
      description: description.trim(),
      status: 'active',
      createdAt: new Date().toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    
    setJobs(prev => [newJob, ...prev]);
    setName('');
    setDescription('');
    setToast({ message: 'Cron job saved successfully', type: 'success' });
  };

  const handleTest = () => {
    if (validateCronExpression(expression)) {
      setToast({ message: 'Expression is valid', type: 'success' });
    } else {
      setToast({ message: 'Invalid expression', type: 'error' });
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-white tracking-tight">Cron Expression Builder</h1>
        <p className="text-[#a1a1a1] text-sm mt-1">Construct and test scheduled tasks with visual precision</p>
      </div>

      <div className="bento-grid">
        <div className="feature bg-[#141414] rounded-[20px] border border-white/[0.08] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-white flex items-center gap-2">
              <Clock size={16} className="text-[#a78bfa]" />
              Expression
            </h2>
            <div className="flex gap-2">
              {presets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  className={cn(
                    "px-2 py-1 rounded-md text-xs font-medium transition-colors",
                    activePreset === preset.id
                      ? "bg-[#a78bfa] text-black"
                      : "bg-white/[0.08] text-[#a1a1a1] hover:text-white hover:bg-white/[0.12]"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 flex flex-col gap-4">
            <div className="relative">
              <input
                type="text"
                value={expression}
                onChange={(e) => {
                  setExpression(e.target.value);
                  setActivePreset('custom');
                }}
                className="w-full h-10 bg-[#0a0a0a] border border-white/[0.08] rounded-lg px-3 text-sm font-mono text-white focus:border-[#a78bfa] focus:outline-none focus:ring-2 focus:ring-[#a78bfa]/20 transition-all"
                placeholder="* * * * *"
              />
              <button 
                onClick={handleTest}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#737373] hover:text-[#a78bfa] transition-colors"
              >
                <Play size={14} />
              </button>
            </div>
            
            <div className="bg-[#0a0a0a] rounded-lg p-4 border border-white/[0.08]">
              <p className="text-xs text-[#737373] uppercase tracking-wider mb-2">Human Readable</p>
              <p className="text-sm text-[#a1a1a1] leading-relaxed">
                {formatCronToHuman(expression)}
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-3 mt-auto">
              <div>
                <label className="block text-xs font-medium text-[#a1a1a1] mb-1.5">Job Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Database Backup"
                  className="w-full h-9 bg-[#0a0a0a] border border-white/[0.08] rounded-md px-3 text-sm text-white placeholder:text-[#737373] focus:border-[#a78bfa] focus:outline-none focus:ring-2 focus:ring-[#a78bfa]/20"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#a1a1a1] mb-1.5">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Daily backup of production database"
                  className="w-full h-9 bg-[#0a0a0a] border border-white/[0.08] rounded-md px-3 text-sm text-white placeholder:text-[#737373] focus:border-[#a78bfa] focus:outline-none focus:ring-2 focus:ring-[#a78bfa]/20"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 h-9 bg-white text-black font-medium rounded-full text-sm hover:bg-gray-200 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Save size={14} />
                  Save Job
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(presets[1])}
                  className="h-9 px-4 bg-white/[0.08] text-white font-medium rounded-full text-sm hover:bg-white/[0.12] active:scale-95 transition-all flex items-center gap-2"
                >
                  <RotateCcw size={14} />
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="tall bg-[#141414] rounded-[20px] border border-white/[0.08] p-6 overflow-y-auto">
          <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
            <Calendar size={16} className="text-[#a78bfa]" />
            Visual Builder
          </h2>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#a1a1a1] font-medium">Hours</span>
                <button 
                  onClick={() => setSelectedHours([])}
                  className="text-[10px] text-[#737373] hover:text-[#a78bfa]"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {Array.from({ length: 24 }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => toggleSelection(i, selectedHours, setSelectedHours)}
                    className={cn(
                      "h-7 text-[10px] font-medium rounded transition-colors",
                      selectedHours.includes(i)
                        ? "bg-[#a78bfa] text-black"
                        : "bg-[#0a0a0a] text-[#737373] hover:text-white hover:bg-white/[0.08]"
                    )}
                  >
                    {i.toString().padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#a1a1a1] font-medium">Minutes</span>
                <button 
                  onClick={() => setSelectedMinutes([])}
                  className="text-[10px] text-[#737373] hover:text-[#a78bfa]"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-10 gap-1">
                {[0, 15, 30, 45].map(i => (
                  <button
                    key={i}
                    onClick={() => toggleSelection(i, selectedMinutes, setSelectedMinutes)}
                    className={cn(
                      "h-7 text-[10px] font-medium rounded transition-colors",
                      selectedMinutes.includes(i)
                        ? "bg-[#a78bfa] text-black"
                        : "bg-[#0a0a0a] text-[#737373] hover:text-white hover:bg-white/[0.08]"
                    )}
                  >
                    {i.toString().padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#a1a1a1] font-medium">Weekdays</span>
                <button 
                  onClick={() => setSelectedWeekdays([])}
                  className="text-[10px] text-[#737373] hover:text-[#a78bfa]"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
                  <button
                    key={i}
                    onClick={() => toggleSelection(i, selectedWeekdays, setSelectedWeekdays)}
                    className={cn(
                      "h-8 text-[10px] font-medium rounded transition-colors",
                      selectedWeekdays.includes(i)
                        ? "bg-[#a78bfa] text-black"
                        : "bg-[#0a0a0a] text-[#737373] hover:text-white hover:bg-white/[0.08]"
                    )}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="wide bg-[#141414] rounded-[20px] border border-white/[0.08] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-white">Next Executions</h2>
            {countdown && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#737373]">Next in:</span>
                <span className="text-[#a78bfa] font-mono font-medium">{countdown}</span>
              </div>
            )}
          </div>
          
          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2">
            {nextRuns.length > 0 ? (
              nextRuns.map((date, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-[#0a0a0a] border border-white/[0.04] hover:border-white/[0.08] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#737373] w-6">#{i + 1}</span>
                    <span className="text-sm text-white font-medium">
                      {format(date, 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <span className="text-xs text-[#a1a1a1] font-mono">
                    {format(date, 'HH:mm:ss')}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-[#737373] text-sm">
                Invalid expression
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#141414] rounded-[20px] border border-white/[0.08] p-6">
          <h2 className="text-sm font-medium text-white mb-4">Recent Jobs</h2>
          <div className="space-y-2">
            {jobs.slice(0, 5).map((job) => (
              <div 
                key={job.id}
                className="p-3 rounded-lg bg-[#0a0a0a] border border-white/[0.04] hover:border-white/[0.08] transition-colors group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-white truncate">{job.name}</span>
                  <span className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    job.status === 'active' ? "bg-[#30a46c]" : "bg-[#f0a000]"
                  )} />
                </div>
                <code className="text-[10px] text-[#737373] font-mono block truncate">
                  {job.expression}
                </code>
              </div>
            ))}
            {jobs.length === 0 && (
              <div className="text-center py-6 text-[#737373] text-xs">
                No saved jobs yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}