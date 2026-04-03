import { supabase } from '../lib/supabase';
import { Subscription } from '../types';

/**
 * SUBSCRIPTION SERVICE
 */

export const getSubscriptionStatus = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return { data: data as Subscription | null, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};
