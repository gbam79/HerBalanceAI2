import { supabase } from '../lib/supabase';
import { Subscription } from '../types';

export const getSubscription = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (error) throw error;
    return { data: data as Subscription | null, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
};
