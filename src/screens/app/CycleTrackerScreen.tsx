import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Save, Loader2, AlertCircle, ChevronLeft, ChevronRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { saveCycleLog, getLatestCycleLog } from '../../services/cycle';
import { calculateCyclePhase } from '../../logic/engine';
import { refreshUserRecommendations } from '../../services/ai';
import { CycleLog } from '../../types';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { TRANSLATIONS } from '../../constants/translations';

export const CycleTrackerScreen = () => {
  const { user, profile } = useAuth();
  const [lastPeriodDate, setLastPeriodDate] = useState(new Date().toISOString().split('T')[0]);
  const [cycleLength, setCycleLength] = useState(profile?.cycle_length?.toString() || '28');
  const [latestLog, setLatestLog] = useState<CycleLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const t = TRANSLATIONS[profile?.language || 'en'];

  const fetchData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    
    // Timeout for loading (2 seconds max)
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve('timeout'), 2000));

    try {
      const fetchPromise = getLatestCycleLog(user.id);
      const result: any = await Promise.race([fetchPromise, timeoutPromise]);

      if (result === 'timeout') {
        console.warn("Cycle data fetch timed out, using fallbacks");
      } else {
        const { data, error: fetchError } = result;
        if (fetchError) throw new Error(fetchError);
        if (data) {
          setLatestLog(data);
          setLastPeriodDate(data.period_start_date);
          setCycleLength(data.cycle_length.toString());
        }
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

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    setSuccess(false);

    const { phase, day } = calculateCyclePhase(lastPeriodDate, parseInt(cycleLength));

    try {
      const { data, error: saveError } = await saveCycleLog({
        user_id: user.id,
        period_start_date: lastPeriodDate,
        cycle_length: parseInt(cycleLength),
        current_day_of_cycle: day,
        current_phase: phase,
      });

      if (saveError) throw new Error(saveError);

      setLatestLog(data);
      setSuccess(true);
      
      // Trigger AI refresh in background
      refreshUserRecommendations(user.id);
      
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading message={t.log.loading} />;

  const currentInfo = calculateCyclePhase(lastPeriodDate, parseInt(cycleLength));

  return (
    <div className="flex flex-col min-h-screen bg-warm-beige p-6 space-y-8 pb-24">
      <div className="space-y-2">
        <h2 className="title-large text-primary-pink tracking-tight">{t.log.title}</h2>
        <p className="text-text-light text-sm italic">{t.log.subtitle}</p>
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchData} />}
      
      {success && (
        <div className="p-4 bg-soft-pink/20 border border-soft-pink/30 rounded-[20px] text-primary-pink text-sm font-bold flex items-center gap-2 italic">
          <CheckCircle2 className="h-4 w-4 text-primary-pink" /> {t.log.success}
        </div>
      )}

      {/* Current Estimation Card */}
      <div className="bg-primary-pink rounded-[24px] p-6 space-y-4 shadow-xl shadow-primary-pink/20 relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-2 text-soft-pink opacity-80">
          <Sparkles className="h-5 w-5" />
          <h3 className="font-bold uppercase tracking-widest text-[10px]">{t.log.estimation}</h3>
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[9px] text-soft-pink opacity-60 uppercase font-bold tracking-wider">{t.log.phase}</p>
            <p className="font-serif text-2xl text-white italic">{t.phases[currentInfo.phase as keyof typeof t.phases] || currentInfo.phase}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[9px] text-soft-pink opacity-60 uppercase font-bold tracking-wider">{t.log.day}</p>
            <p className="font-serif text-2xl text-white italic">{currentInfo.day}</p>
          </div>
        </div>
        <Sparkles className="absolute -right-8 -bottom-8 h-32 w-32 text-white opacity-10 pointer-events-none" />
      </div>

      {/* Form */}
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="label-premium flex items-center gap-2">
            <Calendar className="h-4 w-4 text-rose" /> {t.log.startDate}
          </label>
          <input
            type="date"
            value={lastPeriodDate}
            onChange={(e) => setLastPeriodDate(e.target.value)}
            className="input-premium"
          />
        </div>

        <div className="space-y-2">
          <label className="label-premium flex items-center gap-2">
            <Clock className="h-4 w-4 text-rose" /> {t.log.avgLength}
          </label>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCycleLength(prev => Math.max(20, parseInt(prev) - 1).toString())}
              className="w-12 h-12 rounded-[16px] bg-white shadow-sm flex items-center justify-center text-primary-pink hover:bg-soft-pink/10 transition-all border border-soft-pink/30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex-1 text-center py-3 rounded-[16px] bg-white shadow-sm font-bold text-lg text-primary-pink border border-soft-pink/30">
              {cycleLength} {t.log.days}
            </div>
            <button 
              onClick={() => setCycleLength(prev => Math.min(45, parseInt(prev) + 1).toString())}
              className="w-12 h-12 rounded-[16px] bg-white shadow-sm flex items-center justify-center text-primary-pink hover:bg-soft-pink/10 transition-all border border-soft-pink/30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary w-full py-4 text-[12px] tracking-widest flex items-center justify-center disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : (
            <>
              <Save className="mr-2 h-5 w-5" />
              {t.log.save}
            </>
          )}
        </button>
      </div>

      {/* History */}
      <div className="pt-4">
        <h4 className="font-serif text-xl text-text-dark italic font-bold mb-4">{t.log.history}</h4>
        <div className="space-y-3">
          {latestLog ? (
            <div className="card-premium flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-soft-pink/20 p-2 rounded-[12px]">
                  <Calendar className="h-4 w-4 text-primary-pink" />
                </div>
                <div>
                  <p className="text-sm font-bold text-text-dark uppercase tracking-wider">{new Date(latestLog.period_start_date).toLocaleDateString()}</p>
                  <p className="text-[10px] text-text-light font-medium italic">{latestLog.cycle_length} {t.log.days}</p>
                </div>
              </div>
              <span className="text-[9px] font-bold text-primary-pink bg-soft-pink/20 px-3 py-1 rounded-full uppercase tracking-widest border border-soft-pink/30">{t.log.latest}</span>
            </div>
          ) : (
            <p className="text-sm text-text-light italic">{t.log.noHistory}</p>
          )}
        </div>
      </div>
    </div>
  );
};
