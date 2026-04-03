import React from 'react';
import { Lock, Crown } from 'lucide-react';
import { motion } from 'motion/react';

interface PremiumLockProps {
  children: React.ReactNode;
  isLocked: boolean;
  title?: string;
  description?: string;
  onUpgrade?: () => void;
}

export const PremiumLock: React.FC<PremiumLockProps> = ({ 
  children, 
  isLocked, 
  title = "Premium Feature", 
  description = "Upgrade to PRO to unlock this content.",
  onUpgrade 
}) => {
  if (!isLocked) return <>{children}</>;

  return (
    <div className="relative group">
      {/* Blurred Content */}
      <div className="filter blur-sm select-none pointer-events-none opacity-40">
        {children}
      </div>

      {/* Lock Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white/10 backdrop-blur-[2px] rounded-3xl border border-white/20">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-pink-600 p-4 rounded-full shadow-xl mb-4"
        >
          <Lock className="h-6 w-6 text-white" />
        </motion.div>
        
        <h4 className="font-serif text-xl text-pink-600 mb-2">{title}</h4>
        <p className="text-sm text-gray-600 mb-6 max-w-[200px]">{description}</p>
        
        <button 
          onClick={onUpgrade}
          className="bg-pink-600 text-white px-6 py-2 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg shadow-pink-200 hover:scale-105 transition-transform"
        >
          <Crown className="h-3 w-3" /> UPGRADE TO PRO
        </button>
      </div>
    </div>
  );
};
