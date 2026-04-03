import React from 'react';
import { ExternalLink, Info } from 'lucide-react';

interface AdPlaceholderProps {
  isPro: boolean;
  onUpgrade?: () => void;
}

export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ isPro, onUpgrade }) => {
  if (isPro) return null;

  return (
    <div className="bg-pink-600/5 border border-pink-600/10 rounded-2xl p-6 space-y-4 relative overflow-hidden group">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold text-pink-600/40 uppercase tracking-widest flex items-center gap-1">
          <Info className="h-3 w-3" /> Advertisement
        </span>
        <button 
          onClick={onUpgrade}
          className="text-[10px] font-bold text-pink-600 hover:underline uppercase tracking-tighter"
        >
          Remove Ads
        </button>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-pink-600/10 rounded-xl flex items-center justify-center">
          <ExternalLink className="h-6 w-6 text-pink-600/20" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-pink-600">Discover Balance</h4>
          <p className="text-xs text-gray-600 leading-relaxed">Join thousands of women on their journey to hormonal harmony.</p>
        </div>
      </div>
      
      <div className="absolute top-0 right-0 w-16 h-16 bg-pink-600/5 rounded-full -mr-8 -mt-8 blur-2xl group-hover:bg-pink-600/10 transition-colors" />
    </div>
  );
};
