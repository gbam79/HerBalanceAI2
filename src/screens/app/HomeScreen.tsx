import React, { useEffect, useState } from 'react';
import { 
  Activity, 
  Calendar, 
  Sparkles, 
  ChevronRight, 
  Crown, 
  AlertCircle,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getLatestCycleLog } from '../../services/cycle';
import { getSymptomLogs } from '../../services/symptoms';
import { getLatestDailyInsight } from '../../services/insights';
import { CycleLog, SymptomLog, DailyInsight } from '../../types';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { TRANSLATIONS } from '../../constants/translations';

export const HomeScreen = ({ onNavigate }: { onNavigate?: (tab: 'home' | 'insights' | 'calendar' | 'symptoms' | 'profile') => void }) => {
  const { profile, user, isPro } = useAuth();
  const [cycleLog, setCycleLog] = useState<CycleLog | null>(null);
  const [latestSymptom, setLatestSymptom] = useState<SymptomLog | null>(null);
  const [dailyInsight, setDailyInsight] = useState<DailyInsight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[profile?.language || 'en'];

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
      if (profile?.is_guest) {
        // Mock data for guest
        setCycleLog(null);
        setLatestSymptom(null);
        setDailyInsight({
          id: 'guest-insight',
          user_id: user.id,
          insight_date: new Date().toISOString().split('T')[0],
          title: t.home?.welcomeBack || 'Welcome, Guest!',
          content: 'Log your symptoms to get personalized insights.',
          phase: 'follicular',
          recommendations: ['Stay hydrated', 'Gentle exercise']
        } as any);
        await new Promise(resolve => setTimeout(resolve, 800));
      } else {
        const fetchPromise = Promise.all([
          getLatestCycleLog(user.id),
          getSymptomLogs(user.id, 1),
          getLatestDailyInsight(user.id)
        ]);

        const result = await Promise.race([fetchPromise, timeoutPromise]);

        if (result === 'timeout') {
          console.warn("Home data fetch timed out, using fallbacks");
          // Fallback data
          setDailyInsight({
            id: 'fallback-insight',
            user_id: user.id,
            insight_date: new Date().toISOString().split('T')[0],
            title: t.home?.welcomeBack || 'Welcome back',
            content: 'We are currently syncing your data. Please check back in a moment.',
            phase: 'follicular',
            recommendations: ['Stay hydrated']
          } as any);
        } else {
          const [cycleRes, symptomRes, insightRes]: any = result;
          setCycleLog(cycleRes?.data || null);
          setLatestSymptom(symptomRes?.data?.[0] || null);
          setDailyInsight(insightRes?.data || null);
        }
      }
    } catch (err: any) {
      console.error("Home fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  if (loading) return <Loading message={t.home.preparing} />;

  return (
    <div className="flex flex-col min-h-screen bg-warm-beige p-6 space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="title-large text-primary-pink italic">{t.home.hello}, {profile?.full_name?.split(' ')[0]}</h2>
          <p className="text-text-light text-sm">{t.home.welcomeBack}</p>
        </div>
        {isPro ? (
          <div className="bg-soft-pink/20 p-2 rounded-full">
            <Crown className="h-6 w-6 text-primary-pink" />
          </div>
        ) : (
          <button 
            onClick={() => onNavigate?.('profile')}
            className="btn-primary px-4 py-2 text-[10px] tracking-widest"
          >
            {t.home.goPro} <Sparkles className="h-3 w-3" />
          </button>
        )}
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchData} />}

      {/* Cycle Phase Card - Home Card Requirement */}
      <div className="card-premium relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-soft-pink/20 rounded-full flex items-center justify-center">
              <Calendar className="h-4 w-4 text-primary-pink" />
            </div>
            <span className="text-[10px] font-bold text-primary-pink uppercase tracking-widest">{t.home.currentPhase}</span>
          </div>
          
          <h3 className="title-large text-text-dark leading-tight">
            {t.home.youAreIn} <span className="text-primary-pink">{t.phases[cycleLog?.current_phase || 'luteal']}</span> {t.home.phase}
          </h3>
          
          <p className="text-sm text-text-light leading-relaxed italic">
            "{dailyInsight?.message || t.home.defaultInsight}"
          </p>
          
          <div className="flex items-center gap-3">
            <div className="bg-warm-beige/50 px-4 py-3 rounded-[16px] border border-soft-pink/30 flex-1">
              <p className="text-[9px] uppercase font-bold text-text-light tracking-wider mb-1">{t.home.dayOfCycle}</p>
              <p className="text-xl font-bold text-primary-pink">{cycleLog?.current_day_of_cycle || '--'}</p>
            </div>
            <div className="bg-warm-beige/50 px-4 py-3 rounded-[16px] border border-soft-pink/30 flex-1">
              <p className="text-[9px] uppercase font-bold text-text-light tracking-wider mb-1">{t.home.cycleLength}</p>
              <p className="text-xl font-bold text-primary-pink">{cycleLog?.cycle_length || profile?.cycle_length || '--'} {t.home.days}</p>
            </div>
          </div>
        </div>
        <Sparkles className="absolute -right-8 -bottom-8 h-40 w-40 text-soft-pink opacity-20 pointer-events-none" />
      </div>

      {/* Latest Symptom Log - Symptom Buttons Requirement */}
      <div className="card-premium space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary-pink" />
            <h4 className="font-serif text-xl text-text-dark italic">{t.home.latestSymptoms}</h4>
          </div>
          <span className="text-[9px] font-bold text-text-light flex items-center gap-1 uppercase tracking-wider">
            <Clock className="h-3 w-3" /> {latestSymptom ? new Date(latestSymptom.log_date).toLocaleDateString() : t.home.never}
          </span>
        </div>

        {latestSymptom ? (
          <div className="flex flex-wrap gap-2">
            {latestSymptom.symptoms.map((s, i) => (
              <span key={i} className="px-3 py-1.5 bg-soft-pink/20 text-primary-pink rounded-full text-[10px] font-bold uppercase tracking-wider border border-soft-pink/30">
                {t.symptoms[s as keyof typeof t.symptoms] || s}
              </span>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
            <div className="w-12 h-12 bg-warm-beige rounded-full flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-soft-pink opacity-40" />
            </div>
            <p className="text-xs text-text-light font-medium italic">{t.home.noSymptoms}</p>
          </div>
        )}
        
        <button 
          onClick={() => onNavigate?.('symptoms')}
          className="w-full flex items-center justify-center gap-2 py-2 text-[10px] font-bold text-primary-pink uppercase tracking-widest hover:opacity-70 transition-all"
        >
          {t.home.viewHistory} <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <div 
          onClick={() => onNavigate?.('calendar')}
          className="card-premium flex flex-col items-center text-center space-y-3 hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="bg-soft-pink/20 p-3 rounded-[16px] group-hover:bg-soft-pink/40 transition-colors">
            <Calendar className="h-6 w-6 text-primary-pink" />
          </div>
          <p className="text-[10px] font-bold text-primary-pink uppercase tracking-widest">{t.common.calendar}</p>
        </div>
        <div 
          onClick={() => onNavigate?.('insights')}
          className="card-premium flex flex-col items-center text-center space-y-3 hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="bg-soft-pink/20 p-3 rounded-[16px] group-hover:bg-soft-pink/40 transition-colors">
            <Sparkles className="h-6 w-6 text-primary-pink" />
          </div>
          <p className="text-[10px] font-bold text-primary-pink uppercase tracking-widest">{t.common.insights}</p>
        </div>
      </div>
    </div>
  );
};
