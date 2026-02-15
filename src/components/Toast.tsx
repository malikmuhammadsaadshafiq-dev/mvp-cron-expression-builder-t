'use client';

import { useEffect } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ToastProps {
  message: string;
  type?: 'success' | 'error';
  onClose: () => void;
}

export function Toast({ message, type = 'success', onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-2 fade-in duration-150">
      <div className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg",
        type === 'success' 
          ? "bg-[#141414] border-[#30a46c]/30 text-white" 
          : "bg-[#141414] border-[#e5484d]/30 text-white"
      )}>
        {type === 'success' ? (
          <CheckCircle size={16} className="text-[#30a46c]" />
        ) : (
          <AlertCircle size={16} className="text-[#e5484d]" />
        )}
        <span className="text-sm font-medium">{message}</span>
        <button 
          onClick={onClose}
          className="ml-2 text-[#737373] hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}