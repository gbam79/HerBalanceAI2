import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, Globe } from 'lucide-react';
import { AppLanguage } from '../../types';
import { TRANSLATIONS } from '../../constants/translations';

interface LandingScreenProps {
  onLogin: () => void;
  onSignUp: () => void;
  onGuest: (lang: AppLanguage) => void;
  onLanguageChange: (lang: AppLanguage) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onLogin, onSignUp, onGuest, onLanguageChange }) => {
  const [selectedLang, setSelectedLang] = useState<AppLanguage>('en');

  const languages: { code: AppLanguage; name: string; flag: string }[] = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
  ];

  const handleLanguageSelect = (lang: AppLanguage) => {
    setSelectedLang(lang);
    onLanguageChange(lang);
  };

  const t = TRANSLATIONS[selectedLang];

  return (
    <div className="flex flex-col min-h-screen bg-warm-beige relative overflow-hidden">
      {/* Language Selection at Top */}
      <div className="absolute top-6 left-0 right-0 z-20 flex justify-center px-4">
        <div className="bg-white/80 backdrop-blur-md rounded-full p-1 shadow-sm border border-soft-pink flex gap-1">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageSelect(lang.code)}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold transition-all flex items-center gap-2 uppercase tracking-wider ${
                selectedLang === lang.code
                  ? 'bg-primary-pink text-white shadow-sm'
                  : 'text-text-light hover:bg-soft-pink/20'
              }`}
            >
              <span>{lang.flag}</span>
              <span>{lang.code}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-72 h-72 bg-soft-pink/20 rounded-full blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute bottom-[-5%] left-[-5%] w-96 h-96 bg-lilac/20 rounded-full blur-3xl opacity-40 pointer-events-none" />
      
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center z-10 py-12 pt-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center space-y-4 mb-12"
        >
          <div className="w-24 h-24 bg-primary-pink rounded-[2.5rem] flex items-center justify-center shadow-xl shadow-primary-pink/20">
            <Sparkles className="text-white h-12 w-12" />
          </div>
          <h1 className="title-large">
            {t.landing.appTitle}
          </h1>
          <p className="font-serif text-lg text-text-light italic">
            Your cycle, understood.
          </p>
        </motion.div>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="font-serif text-xl text-text-dark leading-snug max-w-xs mx-auto mb-12"
        >
          {t.landing.welcome}
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="w-full max-w-xs space-y-4"
        >
          <button
            type="button"
            onClick={onSignUp}
            className="btn-primary w-full"
          >
            {t.landing.createAccount}
            <ArrowRight className="h-5 w-5" />
          </button>
          
          <button
            type="button"
            onClick={onLogin}
            className="btn-secondary w-full"
          >
            {t.landing.login}
          </button>

          <button
            type="button"
            onClick={() => onGuest(selectedLang)}
            className="w-full bg-transparent text-text-light rounded-2xl flex items-center justify-center gap-3 text-sm py-2 font-medium hover:text-primary-pink transition-all active:scale-[0.97] cursor-pointer select-none"
          >
            {t.landing.continueGuest}
          </button>

          <div className="pt-8">
            <p className="caption-text text-center uppercase tracking-widest font-bold opacity-40">
              {t.landing.premium}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

