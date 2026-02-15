'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { CronBuilder } from '@/components/CronBuilder';
import { Dashboard } from '@/components/Dashboard';
import { Settings } from '@/components/Settings';
import { Toast } from '@/components/Toast';

export interface CronJob {
  id: string;
  name: string;
  expression: string;
  description: string;
  status: 'active' | 'paused';
  createdAt: string;
  timezone: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('builder');
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    const timer = setTimeout(() => {
      const saved = localStorage.getItem('cronJobs');
      if (saved) {
        setJobs(JSON.parse(saved));
      } else {
        setJobs([
          {
            id: '1',
            name: 'Database Backup',
            expression: '0 2 * * *',
            description: 'Daily backup of PostgreSQL production database to S3',
            status: 'active',
            createdAt: '2024-03-15T10:30:00Z',
            timezone: 'UTC'
          },
          {
            id: '2',
            name: 'Email Digest',
            expression: '0 9 * * 1',
            description: 'Weekly Monday morning summary of system metrics for stakeholders',
            status: 'active',
            createdAt: '2024-03-10T14:22:00Z',
            timezone: 'America/New_York'
          },
          {
            id: '3',
            name: 'Log Rotation',
            expression: '0 0 * * 0',
            description: 'Archive and compress application logs every Sunday midnight',
            status: 'active',
            createdAt: '2024-03-12T09:15:00Z',
            timezone: 'UTC'
          },
          {
            id: '4',
            name: 'Health Check',
            expression: '*/5 * * * *',
            description: 'Monitor API endpoints and alert on response time degradation',
            status: 'active',
            createdAt: '2024-03-18T16:45:00Z',
            timezone: 'UTC'
          },
          {
            id: '5',
            name: 'Report Generation',
            expression: '0 6 1 * *',
            description: 'Generate monthly analytics reports for executive review',
            status: 'paused',
            createdAt: '2024-03-01T08:00:00Z',
            timezone: 'America/Los_Angeles'
          },
          {
            id: '6',
            name: 'Cache Cleanup',
            expression: '0 */6 * * *',
            description: 'Purge expired Redis cache entries every 6 hours',
            status: 'active',
            createdAt: '2024-03-14T11:20:00Z',
            timezone: 'UTC'
          },
          {
            id: '7',
            name: 'User Sync',
            expression: '0 3 * * *',
            description: 'Synchronize user directory with external identity provider',
            status: 'active',
            createdAt: '2024-03-16T13:10:00Z',
            timezone: 'Europe/London'
          },
          {
            id: '8',
            name: 'Analytics Export',
            expression: '0 23 * * 5',
            description: 'Export weekly analytics data to data warehouse',
            status: 'active',
            createdAt: '2024-03-08T15:30:00Z',
            timezone: 'UTC'
          },
          {
            id: '9',
            name: 'SSL Renewal Check',
            expression: '0 12 * * 1',
            description: 'Verify SSL certificate expiration dates and alert if < 30 days',
            status: 'active',
            createdAt: '2024-03-11T10:00:00Z',
            timezone: 'UTC'
          },
          {
            id: '10',
            name: 'Database Optimization',
            expression: '0 4 1 * *',
            description: 'Run VACUUM and ANALYZE on PostgreSQL tables monthly',
            status: 'paused',
            createdAt: '2024-03-05T09:45:00Z',
            timezone: 'UTC'
          },
          {
            id: '11',
            name: 'Error Log Scan',
            expression: '0 */2 * * *',
            description: 'Scan error logs for critical patterns and notify on-call',
            status: 'active',
            createdAt: '2024-03-19T08:30:00Z',
            timezone: 'UTC'
          },
          {
            id: '12',
            name: 'Backup Verification',
            expression: '0 5 * * 0',
            description: 'Verify integrity of weekly backups through test restoration',
            status: 'active',
            createdAt: '2024-03-13T14:00:00Z',
            timezone: 'UTC'
          }
        ]);
      }
      setLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('cronJobs', JSON.stringify(jobs));
    }
  }, [jobs, loading]);

  const filteredJobs = jobs.filter(job => 
    job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.description.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (sortBy === 'date') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return 0;
  });

  if (loading) {
    return (
      <div className="flex h-screen bg-[#0a0a0a]">
        <div className="w-60 bg-[#141414] border-r border-white/[0.08]" />
        <div className="flex-1 flex items-center justify-center">
          <div className="space-y-4 w-96">
            <div className="h-8 bg-[#141414] rounded animate-pulse" />
            <div className="h-32 bg-[#141414] rounded-xl animate-pulse" />
            <div className="h-32 bg-[#141414] rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0a0a0a] overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'builder' && (
          <CronBuilder 
            jobs={filteredJobs} 
            setJobs={setJobs} 
            setToast={setToast}
          />
        )}
        {activeTab === 'dashboard' && (
          <Dashboard jobs={filteredJobs} />
        )}
        {activeTab === 'settings' && (
          <Settings 
            jobs={jobs} 
            setJobs={setJobs} 
            setToast={setToast}
          />
        )}
      </main>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}