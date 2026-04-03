import React from 'react';
import { Crown, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface UpgradeCTAProps {
  title?: string;
  benefits?: string[];
  onUpgrade?: () => void;
}

const DEFAULT_BENEFITS = [
  "Full hormone insights",
  "Full supplement, herb, and food guidance",
  "Full monthly cycle calendar",
  "No ads"
];

export const UpgradeCTA: React.FC<UpgradeCTAProps> = ({ 
  title = "Unlock your full potential", 
  benefits = DEFAULT_BENEFITS,
  onUpgrade 
}) => {
  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-pink-600 rounded-3xl p-8 text-white shadow-xl shadow-pink-200 relative overflow-hidden"
    >
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Crown className="h-6 w-6 text-pink-100" />
          <span className="text-xs font-bold uppercase tracking-widest text-pink-100">Go Pro</span>
        </div>
        
        <h3 className="font-serif text-3xl font-light mb-6 leading-tight">{title}</h3>
        
        <div className="space-y-3 mb-8">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 text-pink-100 opacity-80" />
              <span className="text-sm opacity-90">{benefit}</span>
            </div>
          ))}
        </div>
        
        <button 
          onClick={onUpgrade}
          className="w-full bg-white text-pink-600 py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
        >
          <Sparkles className="h-4 w-4" /> UPGRADE TO PRO
        </button>
      </div>
      
      {/* Decorative Elements */}
      <Sparkles className="absolute -right-4 -bottom-4 h-32 w-32 opacity-10" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
    </motion.div>
  );
};
