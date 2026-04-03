import { supabase } from '../lib/supabase';

import { AppLanguage } from '../types';

/**
 * AUTHENTICATION SERVICE
 */

export const signUp = async (email: string, password: string, fullName: string, language: AppLanguage = 'en') => {
  // Mock sign up success
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ 
        data: { 
          user: { id: 'mock-user-id', email, user_metadata: { full_name: fullName, language } } 
        }, 
        error: null 
      });
    }, 500);
  });
};

export const signIn = async (email: string, password: string) => {
  // Mock sign in success
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ 
        data: { 
          user: { id: 'mock-user-id', email } 
        }, 
        error: null 
      });
    }, 500);
  });
};

export const signOut = async () => {
  return { error: null };
};

export const resetPassword = async (email: string) => {
  return { data: {}, error: null };
};
