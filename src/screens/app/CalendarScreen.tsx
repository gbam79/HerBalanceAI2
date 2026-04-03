import React, { useEffect, useState } from 'react';
import { 
  Calendar, 
  Clock, 
  ChevronRight, 
  Loader2, 
  Target, 
  Sparkles, 
  Lock, 
  Crown, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getCalendar } from '../../services/recommendations';
import { CalendarDay } from '../../types';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { PremiumLock } from '../../components/premium/PremiumLock';
import { UpgradeCTA } from '../../components/premium/UpgradeCTA';
import { AdPlaceholder } from '../../components/ads/AdPlaceholder';
import { motion } from 'motion/react';
import { TRANSLATIONS } from '../../constants/translations';

export const CalendarScreen = () => {
  const { user, profile } = useAuth();
  const [calendar, setCalendar] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[profile?.language || 'en'];

  const isPro = profile?.is_pro || false;

  const fetchData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    // Timeout for loading (2 seconds max)
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve('timeout'), 2000));

    try {
      const fetchPromise = getCalendar(user.id);
      const result: any = await Promise.race([fetchPromise, timeoutPromise]);

      if (result === 'timeout') {
        console.warn("Calendar data fetch timed out, using fallbacks");
        // Mock calendar data
        setCalendar([
          { id: '1', day_number: 1, phase: 'menstrual', focus: 'Rest and nourish', tips: ['Warm tea', 'Rest'] },
          { id: '2', day_number: 2, phase: 'menstrual', focus: 'Gentle movement', tips: ['Yoga', 'Hydrate'] },
          { id: '3', day_number: 3, phase: 'menstrual', focus: 'Iron-rich foods', tips: ['Spinach', 'Steak'] },
          { id: '4', day_number: 4, phase: 'follicular', focus: 'Plan your week', tips: ['Journal', 'Organize'] },
          { id: '5', day_number: 5, phase: 'follicular', focus: 'Socialize', tips: ['Meet friends', 'Network'] },
          { id: '6', day_number: 6, phase: 'follicular', focus: 'High intensity workout', tips: ['HIIT', 'Running'] },
          { id: '7', day_number: 7, phase: 'follicular', focus: 'Creative projects', tips: ['Paint', 'Write'] },
        ] as CalendarDay[]);
      } else {
        const { data, error: fetchError } = result;
        if (fetchError) throw new Error(fetchError);
        setCalendar(data || []);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  if (loading) return <Loading message={t.guide.generating} />;

  if (error) return <ErrorMessage message={error} onRetry={fetchData} />;

  if (calendar.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-4 bg-pink-50">
        <div className="bg-pink-100 p-6 rounded-full">
          <Calendar className="h-12 w-12 text-pink-300" />
        </div>
        <h3 className="font-serif text-2xl text-pink-600">{t.guide.noCalendar}</h3>
        <p className="text-gray-600 text-sm max-w-xs">
          {t.guide.logPeriod}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-warm-beige p-6 space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="title-large text-primary-pink tracking-tight">{t.guide.title}</h2>
          <p className="text-text-light text-sm italic">{t.guide.subtitle}</p>
        </div>
        {!isPro && (
          <button className="bg-soft-pink/20 p-2 rounded-full">
            <Crown className="h-6 w-6 text-primary-pink" />
          </button>
        )}
      </div>

      {/* Current Day Highlight */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-primary-pink rounded-[24px] p-8 text-white shadow-xl shadow-primary-pink/20 relative overflow-hidden"
      >
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-soft-pink opacity-60" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-soft-pink opacity-80">{t.guide.todayFocus}</span>
          </div>
          <h3 className="font-serif text-2xl font-medium leading-relaxed italic">
            "{calendar[0]?.focus || "Focus on nourishment and rest."}"
          </h3>
          <div className="flex flex-wrap gap-2 pt-4">
            {calendar[0]?.tips.map((tip, i) => (
              <span key={i} className="bg-white/10 px-3 py-1 rounded-full text-[10px] border border-white/10 font-bold uppercase tracking-wider">
                {tip}
              </span>
            ))}
          </div>
        </div>
        <Sparkles className="absolute -right-8 -bottom-8 h-40 w-40 text-white opacity-10 pointer-events-none" />
      </motion.div>

      {/* Ad Placeholder for Free Users */}
      <AdPlaceholder isPro={isPro} />

      {/* Monthly Timeline */}
      <div className="space-y-4">
        <h4 className="font-serif text-xl text-text-dark italic font-bold px-2">{t.guide.fullCycle}</h4>
        
        <div className="space-y-4">
          {calendar.map((day, index) => {
            // Logic: Free users see only first 7 days
            const isLocked = !isPro && index >= 7;

            return (
              <div key={day.id} className="relative">
                <div className={`card-premium flex items-start gap-6 transition-all ${isLocked ? 'filter blur-[1px] opacity-40 select-none pointer-events-none' : ''}`}>
                  <div className="flex flex-col items-center justify-center w-12 h-12 rounded-[16px] bg-warm-beige border border-soft-pink/30">
                    <span className="text-[8px] font-bold text-text-light uppercase tracking-tighter">{t.guide.day}</span>
                    <span className="text-lg font-bold text-primary-pink">{day.day_number}</span>
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-primary-pink uppercase tracking-widest">{t.phases[day.phase as keyof typeof t.phases] || day.phase}</span>
                    </div>
                    <p className="text-sm font-bold text-text-dark leading-snug">{day.focus}</p>
                    
                    <div className="flex flex-wrap gap-2 pt-1">
                      {day.tips.map((tip, i) => (
                        <div key={i} className="flex items-center gap-1.5 bg-soft-pink/10 px-2 py-1 rounded-lg border border-soft-pink/20">
                          <CheckCircle2 className="h-2.5 w-2.5 text-primary-pink" />
                          <span className="text-[10px] text-primary-pink font-medium">{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {isLocked && index === 7 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-20">
                    <div className="bg-primary-pink p-3 rounded-full shadow-lg mb-3">
                      <Lock className="h-5 w-5 text-white" />
                    </div>
                    <h5 className="font-serif text-lg text-primary-pink font-bold italic">{t.guide.unlockTitle}</h5>
                    <p className="text-xs text-text-light mb-4 italic">{t.guide.unlockDesc}</p>
                    <button className="btn-primary px-6 py-2 text-[10px] tracking-widest">
                      {t.guide.upgradeBtn}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Upgrade CTA for Free Users at the end */}
      {!isPro && (
        <UpgradeCTA 
          title={t.guide.upgradeTitle}
          benefits={[
            t.guide.upgradeBenefit1,
            t.guide.upgradeBenefit2,
            t.guide.upgradeBenefit3,
            t.guide.upgradeBenefit4
          ]}
        />
      )}
    </div>
  );
};
