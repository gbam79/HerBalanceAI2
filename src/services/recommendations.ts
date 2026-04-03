import { supabase } from '../lib/supabase';
import { Recommendation, CalendarDay } from '../types';

/**
 * RECOMMENDATION SERVICE
 */

export const saveRecommendations = async (rec: Omit<Recommendation, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const { data, error } = await supabase
      .from('recommendations')
      .insert([rec])
      .select()
      .single();
    
    if (error) throw error;
    return { data: data as Recommendation, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const getLatestRecommendations = async (userId: string, limit = 1) => {
  try {
    const { data, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .order('log_date', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return { data: data as Recommendation[], error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const saveCalendar = async (userId: string, days: { day: number; phase: string; focus: string; tips: string[] }[]) => {
  try {
    // First, clear existing calendar for user
    await supabase.from('cycle_calendar').delete().eq('user_id', userId);
    
    const calendarData = days.map(day => ({ 
      user_id: userId,
      day_number: day.day,
      phase: day.phase,
      focus: day.focus,
      tips: day.tips
    }));

    const { data, error } = await supabase
      .from('cycle_calendar')
      .insert(calendarData)
      .select();
    
    if (error) throw error;
    return { data: data as CalendarDay[], error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const getCalendar = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('cycle_calendar')
      .select('*')
      .eq('user_id', userId)
      .order('day_number', { ascending: true });
    
    if (error) throw error;
    return { data: data as CalendarDay[], error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};
