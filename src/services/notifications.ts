import { supabase } from '../lib/supabase';
import { NotificationPreferences } from '../types';

export const getNotificationPreferences = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    
    if (error) throw error;
    return { data: data as NotificationPreferences | null, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const updateNotificationPreferences = async (userId: string, updates: Partial<NotificationPreferences>) => {
  try {
    const { data, error } = await supabase
      .from('notification_preferences')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return { data: data as NotificationPreferences, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};

export const createNotificationPreferences = async (preferences: Omit<NotificationPreferences, 'id' | 'created_at' | 'updated_at'>) => {
  try {
    const { data, error } = await supabase
      .from('notification_preferences')
      .insert([preferences])
      .select()
      .single();
    
    if (error) throw error;
    return { data: data as NotificationPreferences, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};
