import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserProfile, AppLanguage } from '../types';
import { getProfile } from '../services/profile';

interface AuthContextType {
  user: { id: string; email: string } | null;
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;
  isPro: boolean;
  isGuest: boolean;
  loading: boolean;
  signIn: (email: string) => Promise<void>;
  signUp: (email: string, fullName: string, language: AppLanguage) => Promise<void>;
  continueAsGuest: (language: AppLanguage) => void;
  signOut: () => Promise<void>;
  updateLanguage: (lang: AppLanguage) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  const isPro = profile?.is_pro || profile?.selected_plan === 'pro' || false;

  const refreshProfile = async (userId?: string) => {
    const id = userId || user?.id;
    if (!id) return;

    try {
      const { data, error } = await getProfile(id);
      if (!error && data) {
        setProfile(data);
      } else if (error) {
        console.error("Profile fetch error:", error);
      }
    } catch (err) {
      console.error("Unexpected error in refreshProfile:", err);
    }
  };

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      // Safety timeout for initialization (2 seconds max)
      const initTimeout = setTimeout(() => {
        if (mounted && loading) {
          console.warn("Auth initialization timed out, forcing loading to false");
          setLoading(false);
        }
      }, 2000);

      try {
        const sessionPromise = supabase.auth.getSession();
        const sessionResult: any = await sessionPromise.catch(() => ({ data: { session: null } }));
        
        if (!mounted) return;

        if (sessionResult?.data?.session?.user) {
          const session = sessionResult.data.session;
          const authUser = { id: session.user.id, email: session.user.email || '' };
          setUser(authUser);
          setIsGuest(false);
          await refreshProfile(session.user.id);
        } else {
          // Check for guest state in local storage
          const guestProfileStr = localStorage.getItem('herbalance_guest_profile');
          if (guestProfileStr) {
            try {
              const guestProfile = JSON.parse(guestProfileStr);
              setProfile(guestProfile);
              setIsGuest(true);
              setUser({ id: guestProfile.id, email: guestProfile.email });
            } catch (e) {
              console.error("Error parsing guest profile:", e);
              localStorage.removeItem('herbalance_guest_profile');
            }
          } else {
            setUser(null);
            setProfile(null);
            setIsGuest(false);
          }
        }
      } catch (err) {
        console.error("Auth initialization error:", err);
      } finally {
        clearTimeout(initTimeout);
        if (mounted) setLoading(false);
      }
    };

    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setIsGuest(false);
        localStorage.removeItem('herbalance_guest_profile');
        setLoading(false);
        return;
      }

      if (session?.user) {
        const authUser = { id: session.user.id, email: session.user.email || '' };
        setUser(authUser);
        setIsGuest(false);
        localStorage.removeItem('herbalance_guest_profile');
        try {
          await refreshProfile(session.user.id);
        } catch (err) {
          console.error("Profile refresh error on auth change:", err);
        }
      }
      
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string) => {
    setLoading(true);
    try {
      const mockUser = { id: 'mock-user-id', email };
      setUser(mockUser);
      setIsGuest(false);
      localStorage.removeItem('herbalance_guest_profile');
      
      // Check for existing mock profile
      const { data: existingProfile } = await getProfile(mockUser.id);
      if (existingProfile && existingProfile.onboarding_completed) {
        setProfile(existingProfile);
      } else {
        // Mock profile
        const mockProfile: UserProfile = {
          id: mockUser.id,
          email: mockUser.email,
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
        setProfile(mockProfile);
      }
    } catch (err) {
      console.error("Sign in error:", err);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, fullName: string, language: AppLanguage) => {
    setLoading(true);
    try {
      const mockUser = { id: 'mock-user-id', email };
      setUser(mockUser);
      setIsGuest(false);
      localStorage.removeItem('herbalance_guest_profile');
      
      // For signup, we always start fresh
      const mockProfile: UserProfile = {
        id: mockUser.id,
        email: mockUser.email,
        full_name: fullName,
        age: 25,
        cycle_length: 28,
        language: language,
        onboarding_started: false,
        onboarding_completed: false,
        is_pro: false,
        theme_preference: 'feminine_wine',
        selected_plan: 'free'
      };
      setProfile(mockProfile);
    } catch (err) {
      console.error("Sign up error:", err);
    } finally {
      setLoading(false);
    }
  };

  const continueAsGuest = (language: AppLanguage) => {
    const guestId = 'guest-' + Math.random().toString(36).substr(2, 9);
    const guestProfile: UserProfile = {
      id: guestId,
      email: 'guest@herbalance.ai',
      full_name: 'Guest User',
      age: 25,
      cycle_length: 28,
      language: language,
      onboarding_started: false,
      onboarding_completed: false,
      is_pro: false,
      theme_preference: 'feminine_wine',
      selected_plan: 'free',
      is_guest: true
    };
    
    setIsGuest(true);
    setUser({ id: guestId, email: guestProfile.email });
    setProfile(guestProfile);
    localStorage.setItem('herbalance_guest_profile', JSON.stringify(guestProfile));
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error("Sign out error:", e);
    }
    setUser(null);
    setProfile(null);
    setIsGuest(false);
    localStorage.removeItem('herbalance_guest_profile');
  };

  const updateLanguage = async (lang: AppLanguage) => {
    if (profile && user) {
      const { error } = await supabase
        .from('profiles')
        .update({ language: lang })
        .eq('id', user.id);
      
      if (!error) {
        setProfile({ ...profile, language: lang });
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, setProfile, isPro, isGuest, loading, signIn, signUp, continueAsGuest, signOut, updateLanguage, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
