import React from 'react';
import { AlertCircle } from 'lucide-react';

export const ErrorMessage = ({ message, onRetry }: { message: string, onRetry?: () => void }) => (
  <div className="p-6 bg-white border border-soft-pink rounded-[20px] shadow-sm flex flex-col items-center text-center space-y-4">
    <div className="w-12 h-12 bg-warm-beige rounded-full flex items-center justify-center">
      <AlertCircle className="w-6 h-6 text-primary-pink opacity-60" />
    </div>
    <div className="space-y-1">
      <p className="text-sm font-medium text-text-dark">{message}</p>
      <p className="caption-text">We're here to help if this persists.</p>
    </div>
    {onRetry && (
      <button 
        onClick={onRetry}
        className="text-xs font-bold text-primary-pink uppercase tracking-widest hover:opacity-80 transition-all"
      >
        Retry
      </button>
    )}
  </div>
);
