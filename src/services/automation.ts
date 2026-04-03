import { supabase } from '../lib/supabase';
import { calculateCurrentCycleDay, getCyclePhase, getPhaseSupportMessage } from '../logic/cycle';
import { generateAIRecommendations, refreshUserRecommendations } from './ai';
import { UserProfile, CycleLog, SymptomLog } from '../types';

/**
 * AUTOMATION SERVICE
 * Handles daily updates, insights, and notification preparation.
 */

export const runDailyWellnessAutomation = async (userId: string) => {
  try {
    // 1. Fetch latest user data
    const [profileRes, cycleRes, symptomRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('cycle_logs').select('*').eq('user_id', userId).order('period_start_date', { ascending: false }).limit(1).single(),
      supabase.from('symptom_logs').select('*').eq('user_id', userId).order('log_date', { ascending: false }).limit(1).single()
    ]);

    if (profileRes.error) throw profileRes.error;
    const profile = profileRes.data as UserProfile;
    const cycle = cycleRes.data as CycleLog | null;
    const symptoms = symptomRes.data as SymptomLog | null;

    if (!cycle) return { success: false, error: "No cycle data found" };

    // 2. Calculate current cycle day and phase
    const currentDay = calculateCurrentCycleDay(cycle.period_start_date);
    const currentPhase = getCyclePhase(currentDay, profile.cycle_length);

    // 3. Update cycle log if day or phase changed
    if (cycle.current_day_of_cycle !== currentDay || cycle.current_phase !== currentPhase) {
      await supabase.from('cycle_logs').update({
        current_day_of_cycle: currentDay,
        current_phase: currentPhase
      }).eq('id', cycle.id);
    }

    // 4. Generate daily insight
    const dailyInsight = getPhaseSupportMessage(currentPhase, profile.language);

    // 5. Save daily insight (if table exists)
    // For now, we'll just return it for the UI
    
    // 6. Check if we should refresh recommendations
    // Logic: Refresh if symptoms were logged today but recommendations are older
    const today = new Date().toISOString().split('T')[0];
    const shouldRefresh = symptoms?.log_date === today;
    
    if (shouldRefresh) {
      await refreshUserRecommendations(userId);
    }

    return {
      success: true,
      data: {
        currentDay,
        currentPhase,
        dailyInsight,
        notifications: buildDailyNotification(currentPhase, profile.language)
      },
      error: null
    };
  } catch (error: any) {
    console.error("Automation Error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Builds notification content based on phase and language.
 */
export const buildDailyNotification = (phase: string, language: string = 'en') => {
  const notifications: Record<string, Record<string, { title: string; body: string }>> = {
    en: {
      Menstrual: { title: "Gentle Reminder", body: "Today is a rest-focused day. Nourish your body gently." },
      Follicular: { title: "Rising Energy", body: "Your energy may be rising. A fresh routine can feel good today." },
      Ovulation: { title: "Peak Phase", body: "This may be a high-energy phase. Stay hydrated and grounded." },
      Luteal: { title: "Calm Rhythm", body: "A calmer rhythm may support you today. Magnesium-rich foods may help." }
    },
    pt: {
      Menstrual: { title: "Lembrete Suave", body: "Hoje é um dia focado no descanso. Nutra seu corpo gentilmente." },
      Follicular: { title: "Energia em Alta", body: "Sua energia pode estar subindo. Uma nova rotina pode ser boa hoje." },
      Ovulation: { title: "Fase de Pico", body: "Esta pode ser uma fase de alta energia. Mantenha-se hidratada." },
      Luteal: { title: "Ritmo Calmo", body: "Um ritmo mais calmo pode te apoiar hoje. Alimentos ricos em magnésio podem ajudar." }
    },
    es: {
      Menstrual: { title: "Recordatorio Suave", body: "Hoy es un día centrado en el descanso. Nutre tu cuerpo suavemente." },
      Follicular: { title: "Energía en Aumento", body: "Tu energía puede estar subiendo. Una nueva rutina puede sentar bien hoy." },
      Ovulation: { title: "Fase Máxima", body: "Esta puede ser una fase de mucha energía. Mantente hidratada." },
      Luteal: { title: "Ritmo Tranquilo", body: "Un ritmo más tranquilo puede apoyarte hoy. Los alimentos ricos en magnesio pueden ayudar." }
    }
  };

  return notifications[language]?.[phase] || notifications['en'][phase];
};
