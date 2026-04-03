import React, { useState } from 'react';
import { 
  Home, 
  Calendar, 
  Activity, 
  User, 
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { 
  Routes, 
  Route, 
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Loading } from './components/common/Loading';

// Screens
import { LandingScreen } from './screens/auth/LandingScreen';
import { SignInScreen } from './screens/auth/SignInScreen';
import { SignUpScreen } from './screens/auth/SignUpScreen';
import { OnboardingScreen } from './screens/onboarding/OnboardingScreen';
import { HomeScreen } from './screens/app/HomeScreen';
import { CycleTrackerScreen } from './screens/app/CycleTrackerScreen';
import { SymptomTrackerScreen } from './screens/app/SymptomTrackerScreen';
import { ProfileScreen } from './screens/app/ProfileScreen';
import { InsightsScreen } from './screens/app/InsightsScreen';
import { CalendarScreen } from './screens/app/CalendarScreen';
import { AppLanguage } from './types';
import { initializeProfile } from './services/profile';

import { TRANSLATIONS } from './constants/translations';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-warm-beige flex flex-col items-center justify-center p-6 text-center space-y-6">
          <div className="w-20 h-20 bg-soft-pink/20 rounded-full flex items-center justify-center text-primary-pink border border-soft-pink/30">
            <AlertCircle size={40} />
          </div>
          <h2 className="title-large text-primary-pink tracking-tight italic">Something went wrong</h2>
          <p className="text-sm text-text-light max-w-xs mx-auto italic">
            We encountered an unexpected error. Please try refreshing the page.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-primary px-8 py-3 text-[12px] tracking-widest"
          >
            Refresh App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const MainApp = () => {
  const { user, profile, loading, continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedLang, setSelectedLang] = useState<AppLanguage>('en');

  const lang = profile?.language || selectedLang || 'en';
  const t = TRANSLATIONS[lang];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-warm-beige">
        <Loading message={t?.home?.preparing || "Syncing your balance..."} />
      </div>
    );
  }

  // Auth Flow
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={
          <LandingScreen 
            onLogin={() => navigate('/signin')}
            onSignUp={() => navigate('/signup')}
            onGuest={(lang) => {
              continueAsGuest(lang);
              navigate('/onboarding');
            }}
            onLanguageChange={(lang) => setSelectedLang(lang)}
          />
        } />
        <Route path="/signin" element={<SignInScreen onToggleAuth={() => navigate('/signup')} onBack={() => navigate('/')} initialLanguage={lang} />} />
        <Route path="/signup" element={<SignUpScreen onToggleAuth={() => navigate('/signin')} onBack={() => navigate('/')} initialLanguage={lang} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // User exists but profile is missing or onboarding not complete
  if (!profile || !profile.onboarding_completed) {
    return (
      <Routes>
        <Route path="/onboarding" element={<OnboardingScreen />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  // Main App Layout
  return (
    <div className="flex flex-col min-h-screen bg-warm-beige max-w-md mx-auto relative shadow-2xl overflow-hidden">
      <main className="flex-1 overflow-y-auto pb-20">
        <Routes>
          <Route path="/home" element={<HomeScreen onNavigate={(tab: any) => navigate(`/${tab}`)} />} />
          <Route path="/insights" element={<InsightsScreen />} />
          <Route path="/calendar" element={<CalendarScreen />} />
          <Route path="/cycle" element={<CycleTrackerScreen />} />
          <Route path="/symptoms" element={<SymptomTrackerScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 backdrop-blur-lg border-t border-soft-pink/20 px-4 py-4 flex items-center justify-between z-50">
        <button 
          onClick={() => navigate('/home')}
          className={`flex flex-col items-center gap-1.5 transition-all ${location.pathname === '/home' ? 'text-primary-pink scale-110' : 'text-text-light opacity-60'}`}
        >
          <Home className="h-5 w-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">{t.common.home}</span>
        </button>

        <button 
          onClick={() => navigate('/insights')}
          className={`flex flex-col items-center gap-1.5 transition-all ${location.pathname === '/insights' ? 'text-primary-pink scale-110' : 'text-text-light opacity-60'}`}
        >
          <Sparkles className="h-5 w-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">{t.common.insights}</span>
        </button>

        <button 
          onClick={() => navigate('/calendar')}
          className={`flex flex-col items-center gap-1.5 transition-all ${location.pathname === '/calendar' ? 'text-primary-pink scale-110' : 'text-text-light opacity-60'}`}
        >
          <Calendar className="h-5 w-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">{t.common.calendar}</span>
        </button>

        <button 
          onClick={() => navigate('/cycle')}
          className={`flex flex-col items-center gap-1.5 transition-all ${location.pathname === '/cycle' ? 'text-primary-pink scale-110' : 'text-text-light opacity-60'}`}
        >
          <Activity className="h-5 w-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">{t.common.log}</span>
        </button>

        <button 
          onClick={() => navigate('/profile')}
          className={`flex flex-col items-center gap-1.5 transition-all ${location.pathname === '/profile' ? 'text-primary-pink scale-110' : 'text-text-light opacity-60'}`}
        >
          <User className="h-5 w-5" />
          <span className="text-[8px] font-bold uppercase tracking-widest">{t.common.profile}</span>
        </button>
      </nav>
    </div>
  );
};

const App = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
