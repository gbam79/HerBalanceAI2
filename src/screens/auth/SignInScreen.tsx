import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { TRANSLATIONS } from '../../constants/translations';
import { AppLanguage } from '../../types';

export const SignInScreen = ({ 
  onToggleAuth,
  onBack,
  initialLanguage = 'en'
}: { 
  onToggleAuth: () => void;
  onBack: () => void;
  initialLanguage?: AppLanguage;
}) => {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[initialLanguage];

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(t.common.error);
      return;
    }

    setLoading(true);
    setError(null);

    // Simulate success login with a short delay (less than 1s)
    setTimeout(async () => {
      try {
        await signIn(email);
        // Success will be handled by AuthContext state change
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-warm-beige relative">
      <button 
        onClick={onBack}
        className="absolute top-6 left-6 p-2 text-primary-pink hover:bg-soft-pink/20 rounded-full transition-all"
      >
        <ArrowLeft className="h-6 w-6" />
      </button>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="title-large">{t.landing.appTitle}</h1>
          <p className="mt-2 text-text-light text-sm italic">{t.auth.welcomeBack}</p>
        </div>

        <form onSubmit={handleSignIn} className="mt-8 space-y-6">
          {error && <ErrorMessage message={error} />}
          
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="label-premium">{t.auth.email}</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-soft-pink" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-premium pl-12"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="label-premium">{t.auth.password}</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-soft-pink" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-premium pl-12"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
              <>
                {t.auth.signIn}
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <button
            onClick={onToggleAuth}
            className="text-sm text-text-light hover:text-primary-pink transition-colors font-medium"
          >
            {t.auth.noAccount}
          </button>
        </div>
      </div>
    </div>
  );
};
