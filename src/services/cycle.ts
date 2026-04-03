import { supabase } from '../lib/supabase';
import { CycleLog } from '../types';

/**
 * CYCLE TRACKER SERVICE
 */

export const saveCycleLog = async (log: Omit<CycleLog, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const { data, error } = await supabase
      .from('cycle_logs')
      .insert([log])
      .select()
      .single();
    
    if (error) throw error;
    return { data: data as CycleLog, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const getLatestCycleLog = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('cycle_logs')
      .select('*')
      .eq('user_id', userId)
      .order('period_start_date', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows returned"
    return { data: data as CycleLog | null, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const getCycleLogs = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('cycle_logs')
      .select('*')
      .eq('user_id', userId)
      .order('period_start_date', { ascending: false });
    
    if (error) throw error;
    return { data: data as CycleLog[], error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};
