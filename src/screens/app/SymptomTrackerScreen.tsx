import React, { useEffect, useState } from 'react';
import { Activity, Calendar, Save, Loader2, Check, Plus, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { saveSymptoms, getSymptomsByDate } from '../../services/symptoms';
import { refreshUserRecommendations } from '../../services/ai';
import { SYMPTOMS } from '../../constants/translations';
import { SymptomLog } from '../../types';
import { Loading } from '../../components/common/Loading';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { TRANSLATIONS } from '../../constants/translations';

export const SymptomTrackerScreen = () => {
  const { user, profile } = useAuth();
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<any[]>([]);
  const [notes, setNotes] = useState('');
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
    try {
      const { data, error: fetchError } = await getSymptomsByDate(user.id, logDate);
      if (fetchError) throw new Error(fetchError);
      if (data) {
        setSelectedSymptoms(data.symptoms);
        setNotes(data.notes || '');
      } else {
        setSelectedSymptoms([]);
        setNotes('');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, logDate]);

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const { error: saveError } = await saveSymptoms({
        user_id: user.id,
        log_date: logDate,
        symptoms: selectedSymptoms as any,
        notes: notes || null,
      });

      if (saveError) throw new Error(saveError);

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

  if (loading) return <Loading message={t.home.preparing} />;

  return (
    <div className="flex flex-col min-h-screen bg-warm-beige p-6 space-y-8 pb-24">
      <div className="space-y-2">
        <h2 className="title-large text-primary-pink tracking-tight">{t.symptoms.title}</h2>
        <p className="text-text-light text-sm italic">{t.symptoms.subtitle}</p>
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchData} />}
      
      {success && (
        <div className="p-4 bg-soft-pink/20 border border-soft-pink/30 rounded-[20px] text-primary-pink text-sm font-bold flex items-center gap-2 italic">
          <Check className="h-4 w-4 text-primary-pink" /> {t.symptoms.success}
        </div>
      )}

      {/* Date Picker */}
      <div className="space-y-2">
        <label className="label-premium flex items-center gap-2">
          <Calendar className="h-4 w-4 text-rose" /> {t.symptoms.logDate}
        </label>
        <input
          type="date"
          value={logDate}
          onChange={(e) => setLogDate(e.target.value)}
          className="input-premium"
        />
      </div>

      {/* Symptoms Grid */}
      <div className="space-y-4">
        <label className="label-premium flex items-center gap-2">
          <Activity className="h-4 w-4 text-rose" /> {t.symptoms.selectSymptoms}
        </label>
        <div className="grid grid-cols-2 gap-3">
          {SYMPTOMS.map((symptom) => {
            const isSelected = selectedSymptoms.includes(symptom.key);
            const label = symptom.label[profile?.language || 'en'];
            return (
              <button
                key={symptom.key}
                onClick={() => toggleSymptom(symptom.key)}
                className={`flex items-center justify-between p-4 rounded-[20px] border-2 transition-all ${
                  isSelected 
                    ? 'bg-soft-pink/20 border-primary-pink text-primary-pink shadow-sm' 
                    : 'bg-white border-transparent shadow-sm hover:border-soft-pink/30'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
                {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4 opacity-30" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label className="label-premium flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-rose" /> {t.symptoms.notes}
        </label>
        <textarea
          placeholder={t.symptoms.notes}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="input-premium min-h-[120px] resize-none py-4"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-primary w-full flex items-center justify-center py-4 text-[12px] tracking-widest"
      >
        {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : (
          <>
            <Save className="mr-2 h-5 w-5" />
            {t.symptoms.saveLog}
          </>
        )}
      </button>
    </div>
  );
};
