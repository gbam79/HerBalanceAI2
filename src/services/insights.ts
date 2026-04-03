import { supabase } from '../lib/supabase';
import { DailyInsight } from '../types';

export const getLatestDailyInsight = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('daily_insights')
      .select('*')
      .eq('user_id', userId)
      .order('insight_date', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (error) throw error;
    return { data: data as DailyInsight | null, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};
