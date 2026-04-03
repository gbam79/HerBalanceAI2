import { supabase } from '../lib/supabase';
import { UserProfile, AppLanguage } from '../types';

/**
 * PROFILE SERVICE
 */

// In-memory mock storage for profiles with localStorage persistence
const getMockProfiles = (): Record<string, UserProfile> => {
  const stored = localStorage.getItem('herbalance_mock_profiles');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Error parsing mock profiles:", e);
    }
  }
  return {
    'mock-user-id': {
      id: 'mock-user-id',
      email: 'mock@example.com',
      full_name: 'Mock User',
      age: 25,
      cycle_length: 28,
      language: 'en',
      onboarding_started: false,
      onboarding_completed: false,
      is_pro: false,
      theme_preference: 'feminine_wine',
      selected_plan: 'free'
    }
  };
};

const saveMockProfiles = (profiles: Record<string, UserProfile>) => {
  localStorage.setItem('herbalance_mock_profiles', JSON.stringify(profiles));
};

let mockProfiles = getMockProfiles();

const isValidUUID = (uuid: string) => {
  // Allow mock-user-id for testing
  if (uuid === 'mock-user-id' || uuid.startsWith('guest-')) return true;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

export const getProfile = async (userId: string): Promise<{ data: UserProfile | null; error: string | null }> => {
  if (!userId || !isValidUUID(userId)) {
    return { data: null, error: 'Invalid user session. Please sign in again.' };
  }

  // Mock profile success
  return new Promise((resolve) => {
    setTimeout(() => {
      mockProfiles = getMockProfiles();
      const profile = mockProfiles[userId] || {
        id: userId,
        email: 'mock@example.com',
        full_name: 'Mock User',
        age: 25,
        cycle_length: 28,
        language: 'en',
        onboarding_started: false,
        onboarding_completed: false,
        is_pro: false,
        theme_preference: 'feminine_wine',
        selected_plan: 'free'
      };
      resolve({ data: profile as UserProfile, error: null });
    }, 500);
  });
};

export const updateProfile = async (userId: string, updates: Partial<UserProfile>): Promise<{ data: UserProfile | null; error: string | null }> => {
  if (!userId || !isValidUUID(userId)) {
    return { data: null, error: 'Invalid user session. Please sign in again.' };
  }

  // Mock update success
  return new Promise((resolve) => {
    setTimeout(() => {
      mockProfiles = getMockProfiles();
      const existing = mockProfiles[userId] || {
        id: userId,
        email: 'mock@example.com',
        full_name: 'Mock User',
        age: 25,
        cycle_length: 28,
        language: 'en',
        onboarding_started: false,
        onboarding_completed: false,
        is_pro: false,
        theme_preference: 'feminine_wine',
        selected_plan: 'free'
      };
      
      const updated = { ...existing, ...updates };
      mockProfiles[userId] = updated as UserProfile;
      saveMockProfiles(mockProfiles);
      
      resolve({ data: updated as UserProfile, error: null });
    }, 500);
  });
};

export const initializeProfile = async (userId: string, language: AppLanguage): Promise<{ data: UserProfile | null; error: string | null }> => {
  if (!userId || !isValidUUID(userId)) {
    return { data: null, error: 'Invalid user session. Please sign in again.' };
  }

  // Mock initialize success
  return new Promise((resolve) => {
    setTimeout(() => {
      mockProfiles = getMockProfiles();
      const profile: UserProfile = {
        id: userId,
        email: 'mock@example.com',
        full_name: 'Mock User',
        age: 25,
        cycle_length: 28,
        is_pro: false,
        language,
        onboarding_started: true,
        onboarding_completed: false,
        theme_preference: 'feminine_wine',
        selected_plan: 'free'
      };
      mockProfiles[userId] = profile;
      saveMockProfiles(mockProfiles);
      resolve({ data: profile, error: null });
    }, 500);
  });
};

export const createProfile = async (profile: Omit<UserProfile, 'created_at' | 'updated_at' | 'role'>): Promise<{ data: UserProfile | null; error: string | null }> => {
  if (!profile.id || !isValidUUID(profile.id)) {
    return { data: null, error: 'Invalid user ID for profile creation.' };
  }

  // Mock create success
  return new Promise((resolve) => {
    setTimeout(() => {
      mockProfiles = getMockProfiles();
      const newProfile = { ...profile } as UserProfile;
      mockProfiles[profile.id] = newProfile;
      saveMockProfiles(mockProfiles);
      resolve({ data: newProfile, error: null });
    }, 500);
  });
};
