import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  Loader2, 
  Calendar, 
  User, 
  Target,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { updateProfile, initializeProfile } from '../../services/profile';
import { saveSymptoms } from '../../services/symptoms';
import { useAuth } from '../../context/AuthContext';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { Loading } from '../../components/common/Loading';
import { TRANSLATIONS, SYMPTOMS } from '../../constants/translations';
import { UserProfile, AppLanguage } from '../../types';

type OnboardingStep = 'age' | 'cycle' | 'symptoms' | 'goals' | 'subscription';

export const OnboardingScreen = () => {
  const navigate = useNavigate();
  const { user, profile, refreshProfile, setProfile } = useAuth();
  const [step, setStep] = useState<OnboardingStep>('age');
  const [age, setAge] = useState('');
  const [cycleLength, setCycleLength] = useState('28');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [plan, setPlan] = useState<'free' | 'pro'>('free');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[profile?.language || 'en'];

  const goalOptions = [
    { id: 'balance', label: t.onboarding?.goals?.balance || "Balance Hormones", icon: Sparkles },
    { id: 'track', label: t.onboarding?.goals?.track || "Track Cycle", icon: Calendar },
    { id: 'symptoms', label: t.onboarding?.goals?.symptoms || "Manage Symptoms", icon: Target },
  ];

  const handleNext = () => {
    if (step === 'age') {
      if (!age) {
        setError(t.common.error);
        return;
      }
      setStep('cycle');
    } else if (step === 'cycle') {
      if (!cycleLength) {
        setError(t.common.error);
        return;
      }
      setStep('symptoms');
    } else if (step === 'symptoms') {
      setStep('goals');
    } else if (step === 'goals') {
      if (goals.length === 0) {
        setError(t.common.error);
        return;
      }
      setStep('subscription');
    }
    setError(null);
  };

  const handleBack = () => {
    if (step === 'cycle') setStep('age');
    else if (step === 'symptoms') setStep('cycle');
    else if (step === 'goals') setStep('symptoms');
    else if (step === 'subscription') setStep('goals');
    setError(null);
  };

  const handlePlanSelect = async (selectedPlan: 'free' | 'pro') => {
    if (!user) return;
    setPlan(selectedPlan);
    setLoading(true);
    setError(null);

    const updatedProfileData: Partial<UserProfile> = {
      age: parseInt(age),
      cycle_length: parseInt(cycleLength),
      goals,
      onboarding_started: true,
      onboarding_completed: true,
      selected_plan: selectedPlan,
      is_pro: selectedPlan === 'pro'
    };

    // Ensure loading is visible but fast (1.5 seconds max)
    const loadingPromise = new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // Update local state directly
      const localProfile: UserProfile = {
        ...profile,
        ...updatedProfileData
      } as UserProfile;
      
      setProfile(localProfile);

      // Persist if guest
      if (profile?.is_guest) {
        localStorage.setItem('herbalance_guest_profile', JSON.stringify(localProfile));
      }

      // Try to update Supabase if not guest, but don't block
      if (!profile?.is_guest) {
        try {
          await updateProfile(user.id, updatedProfileData);
        } catch (e) {
          console.warn("Supabase update failed, continuing with local state", e);
        }
      }
      
      await loadingPromise;
      navigate('/home');
    } catch (err: any) {
      console.error("Onboarding error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 'age':
        return (
          <motion.div
            key="age"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-soft-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="text-primary-pink h-8 w-8" />
              </div>
              <h2 className="title-large text-primary-pink">
                {t.onboarding.step1Title}
              </h2>
            </div>
            <input
              type="number"
              placeholder="e.g. 25"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="input-premium text-center text-2xl font-bold py-6"
              autoFocus
            />
            <button
              onClick={handleNext}
              className="btn-primary w-full"
            >
              {t.common.next}
              <ArrowRight className="ml-2 h-6 w-6" />
            </button>
          </motion.div>
        );

      case 'cycle':
        return (
          <motion.div
            key="cycle"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-soft-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="text-primary-pink h-8 w-8" />
              </div>
              <h2 className="title-large text-primary-pink">
                {t.onboarding.step2Title}
              </h2>
            </div>
            <input
              type="number"
              placeholder="e.g. 28"
              value={cycleLength}
              onChange={(e) => setCycleLength(e.target.value)}
              className="input-premium text-center text-2xl font-bold py-6"
              autoFocus
            />
            <div className="flex gap-4">
              <button
                onClick={handleBack}
                className="btn-secondary flex-1"
              >
                <ArrowLeft className="mr-2 h-6 w-6" />
                {t.common.back}
              </button>
              <button
                onClick={handleNext}
                className="btn-primary flex-[2]"
              >
                {t.common.next}
                <ArrowRight className="ml-2 h-6 w-6" />
              </button>
            </div>
          </motion.div>
        );

      case 'symptoms':
        return (
          <motion.div
            key="symptoms"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-soft-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="text-primary-pink h-8 w-8" />
              </div>
              <h2 className="title-large text-primary-pink">
                {t.onboarding.stepSymptomsTitle}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 max-h-[40vh] overflow-y-auto p-2">
              {SYMPTOMS.map((symptom) => {
                const isSelected = selectedSymptoms.includes(symptom.key);
                return (
                  <button
                    key={symptom.key}
                    onClick={() => {
                      if (isSelected) setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom.key));
                      else setSelectedSymptoms([...selectedSymptoms, symptom.key]);
                    }}
                    className={`p-4 rounded-[20px] border-2 transition-all text-sm font-bold ${
                      isSelected 
                        ? 'border-primary-pink bg-soft-pink/20 text-primary-pink shadow-sm' 
                        : 'border-soft-pink/30 bg-white text-text-light hover:border-soft-pink'
                    }`}
                  >
                    {symptom.label[profile?.language || 'en']}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleBack}
                className="btn-secondary flex-1"
              >
                <ArrowLeft className="mr-2 h-6 w-6" />
                {t.common.back}
              </button>
              <button
                onClick={handleNext}
                className="btn-primary flex-[2]"
              >
                {t.common.next}
                <ArrowRight className="ml-2 h-6 w-6" />
              </button>
            </div>
          </motion.div>
        );

      case 'goals':
        return (
          <motion.div
            key="goals"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-soft-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="text-primary-pink h-8 w-8" />
              </div>
              <h2 className="title-large text-primary-pink">
                {t.onboarding.step3Title}
              </h2>
            </div>
            <div className="space-y-3">
              {goalOptions.map((goal) => {
                const Icon = goal.icon;
                const isSelected = goals.includes(goal.id);
                return (
                  <button
                    key={goal.id}
                    onClick={() => {
                      if (isSelected) setGoals(goals.filter(g => g !== goal.id));
                      else setGoals([...goals, goal.id]);
                    }}
                    className={`w-full p-5 rounded-[20px] border-2 transition-all flex items-center gap-4 ${
                      isSelected 
                        ? 'border-primary-pink bg-soft-pink/20 text-primary-pink shadow-sm' 
                        : 'border-soft-pink/30 bg-white text-text-light hover:border-soft-pink'
                    }`}
                  >
                    <Icon className={`h-6 w-6 ${isSelected ? 'text-primary-pink' : 'text-soft-pink'}`} />
                    <span className="font-bold text-lg">{goal.label}</span>
                    {isSelected && <CheckCircle2 className="ml-auto h-6 w-6 text-primary-pink" />}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleBack}
                className="btn-secondary flex-1"
              >
                <ArrowLeft className="mr-2 h-6 w-6" />
                {t.common.back}
              </button>
              <button
                onClick={handleNext}
                className="btn-primary flex-[2]"
              >
                {t.common.next}
                <ArrowRight className="ml-2 h-6 w-6" />
              </button>
            </div>
          </motion.div>
        );

      case 'subscription':
        return (
          <motion.div
            key="subscription"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-soft-pink rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="text-primary-pink h-8 w-8" />
              </div>
              <h2 className="title-large text-primary-pink">
                {t.subscription.title}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <button
                onClick={() => handlePlanSelect('free')}
                disabled={loading}
                className={`p-6 rounded-[24px] border-2 transition-all text-left relative overflow-hidden ${
                  plan === 'free' 
                    ? 'border-primary-pink bg-soft-pink/10 shadow-sm' 
                    : 'border-soft-pink/30 bg-white'
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-xl text-text-dark">{t.subscription.free}</h3>
                    <p className="text-text-light text-sm">{t.subscription.freeDesc}</p>
                  </div>
                  {plan === 'free' && !loading && <CheckCircle2 className="h-6 w-6 text-primary-pink" />}
                  {plan === 'free' && loading && <Loader2 className="h-6 w-6 animate-spin text-primary-pink" />}
                </div>
                <div className="text-2xl font-black text-primary-pink">$0<span className="text-sm font-normal text-text-light">/mo</span></div>
              </button>

              <button
                onClick={() => handlePlanSelect('pro')}
                disabled={loading}
                className={`p-6 rounded-[24px] border-2 transition-all text-left relative overflow-hidden ${
                  plan === 'pro' 
                    ? 'border-primary-pink bg-soft-pink/10 shadow-sm' 
                    : 'border-soft-pink/30 bg-white'
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="absolute top-0 right-0 bg-primary-pink text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                  {t.subscription.recommended}
                </div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-xl text-text-dark">{t.subscription.pro}</h3>
                    <p className="text-text-light text-sm">{t.subscription.proDesc}</p>
                  </div>
                  {plan === 'pro' && !loading && <CheckCircle2 className="h-6 w-6 text-primary-pink" />}
                  {plan === 'pro' && loading && <Loader2 className="h-6 w-6 animate-spin text-primary-pink" />}
                </div>
                <div className="text-2xl font-black text-primary-pink">$9.99<span className="text-sm font-normal text-text-light">/mo</span></div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-text-dark font-medium">
                    <ShieldCheck className="h-4 w-4 text-rose" /> {t.subscription.proFeature1}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-dark font-medium">
                    <ShieldCheck className="h-4 w-4 text-rose" /> {t.subscription.proFeature2}
                  </div>
                </div>
              </button>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleBack}
                disabled={loading}
                className="btn-secondary w-full"
              >
                <ArrowLeft className="mr-2 h-6 w-6" />
                {t.common.back}
              </button>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-warm-beige relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-72 h-72 bg-soft-pink/20 rounded-full blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute bottom-[-5%] left-[-5%] w-96 h-96 bg-lilac/20 rounded-full blur-3xl opacity-40 pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-12">
            <Loading message={t.home?.preparing || "Analyzing your data..."} />
          </div>
        ) : (
          <>
            {error && <ErrorMessage message={error} />}
            <AnimatePresence mode="wait">
              {renderStep()}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
};

