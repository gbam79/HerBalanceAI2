import React from 'react';
import { Loader2 } from 'lucide-react';

export const Loading = ({ message = 'Loading...' }: { message?: string }) => (
  <div className="flex flex-col items-center justify-center p-12 space-y-6">
    <div className="relative">
      <div className="w-12 h-12 rounded-full border-4 border-soft-pink border-t-primary-pink animate-spin" />
      <Loader2 className="w-6 h-6 text-primary-pink absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" />
    </div>
    <p className="text-sm font-medium text-text-light tracking-wide animate-pulse">{message}</p>
  </div>
);
