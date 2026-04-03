import { supabase } from '../lib/supabase';
import { SymptomLog } from '../types';

/**
 * SYMPTOM TRACKER SERVICE
 */

export const saveSymptoms = async (log: Omit<SymptomLog, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    // 1. Check if a log already exists for this user and date
    const { data: existingLog, error: fetchError } = await supabase
      .from('symptom_logs')
      .select('id')
      .eq('user_id', log.user_id)
      .eq('log_date', log.log_date)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    let result;
    if (existingLog) {
      // 2. Update existing log
      result = await supabase
        .from('symptom_logs')
        .update(log)
        .eq('id', existingLog.id)
        .select()
        .single();
    } else {
      // 3. Insert new log
      result = await supabase
        .from('symptom_logs')
        .insert([log])
        .select()
        .single();
    }
    
    if (result.error) throw result.error;
    return { data: result.data as SymptomLog, error: null };
  } catch (error: any) {
    console.error('Symptom save error:', error);
    return { data: null, error: "We couldn’t save your symptoms. Please try again." };
  }
};

export const getSymptomsByDate = async (userId: string, date: string) => {
  try {
    const { data, error } = await supabase
      .from('symptom_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('log_date', date)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return { data: data as SymptomLog | null, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const getSymptomLogs = async (userId: string, limit = 30) => {
  try {
    const { data, error } = await supabase
      .from('symptom_logs')
      .select('*')
      .eq('user_id', userId)
      .order('log_date', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return { data: data as SymptomLog[], error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};
