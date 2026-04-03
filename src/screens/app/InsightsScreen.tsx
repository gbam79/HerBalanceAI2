import React, { useEffect, useState } from 'react';
import { 
  Sparkles, 
  Lightbulb, 
  AlertCircle, 
  Activity,
  Calendar,
  Zap,
  Lock,
  Crown,
  Heart,
  Brain,
  Utensils
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getLatestRecommendations } from '../../services/recommendations';
import { Recommendation, AppLanguage } from '../../types';
import { Loading } from '../../components/common/Loading';
import { PremiumLock } from '../../components/premium/PremiumLock';
import { UpgradeCTA } from '../../components/premium/UpgradeCTA';
import { AdPlaceholder } from '../../components/ads/AdPlaceholder';
import { motion } from 'motion/react';
import { TRANSLATIONS } from '../../constants/translations';

// Local Error Boundary for Insights
class InsightsErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 bg-rose-50 rounded-3xl m-6 border border-rose-100">
          <AlertCircle className="h-12 w-12 text-rose-400" />
          <h3 className="font-serif text-xl text-rose-600">{TRANSLATIONS[window.localStorage.getItem('herbalance_lang') as AppLanguage || 'en'].insights.errorTitle}</h3>
          <p className="text-sm text-stone-500">{TRANSLATIONS[window.localStorage.getItem('herbalance_lang') as AppLanguage || 'en'].insights.errorDesc}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-rose-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg"
          >
            {TRANSLATIONS[window.localStorage.getItem('herbalance_lang') as AppLanguage || 'en'].insights.tryAgain}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const InsightsScreen = () => {
  const { user, profile } = useAuth();
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lang: AppLanguage = profile?.language || 'en';
  const t = TRANSLATIONS[lang];
  const isPro = profile?.is_pro || false;

  // Fallback Data
  const fallbackRecommendation: Recommendation = {
    id: 'fallback-rec',
    user_id: user?.id || 'guest',
    insight: t?.home?.defaultInsight || "Your cycle pattern is still being analyzed. Log more symptoms to unlock deeper insights.",
    possible_causes: ["Hormonal shift", "Phase transition"],
    supplements: [{ name: "Magnesium", benefit: "Your luteal phase may benefit from magnesium-rich foods" }],
    herbs: [{ name: "Raspberry Leaf", benefit: "Supports cycle regularity" }],
    foods: [{ name: "Leafy Greens", benefit: "Rich in iron" }],
    lifestyle: ["Gentle movement", "Prioritize sleep"],
    log_date: new Date().toISOString()
  };

  const fetchData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    // Strict 2-second timeout
    const timeoutPromise = new Promise(resolve => setTimeout(() => resolve('timeout'), 2000));

    try {
      const fetchPromise = getLatestRecommendations(user.id, 1);
      const result: any = await Promise.race([fetchPromise, timeoutPromise]);

      if (result === 'timeout') {
        console.warn("Insights data fetch timed out, using fallbacks");
        setRecommendation(fallbackRecommendation);
      } else {
        const { data, error: fetchError } = result;
        if (fetchError) {
          console.error("Insights fetch error:", fetchError);
          setRecommendation(fallbackRecommendation);
        } else {
          setRecommendation(data?.[0] || fallbackRecommendation);
        }
      }
    } catch (err: any) {
      console.error("Insights unexpected error:", err);
      setRecommendation(fallbackRecommendation);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FAF9F6]">
        <Loading message="Analyzing your data..." />
      </div>
    );
  }

  const rec = recommendation || fallbackRecommendation;

  return (
    <InsightsErrorBoundary>
    <div className="flex flex-col min-h-screen bg-warm-beige p-6 space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="title-large text-primary-pink tracking-tight">{t.insights.title}</h2>
          <p className="text-text-light text-sm italic">{t.insights.subtitle}</p>
        </div>
        {!isPro && (
          <div className="bg-soft-pink/20 p-2 rounded-full">
            <Crown className="h-6 w-6 text-primary-pink" />
          </div>
        )}
      </div>

      {/* Card 1: Hormonal Pattern */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-primary-pink rounded-[24px] p-8 text-white shadow-xl shadow-primary-pink/20 relative overflow-hidden"
      >
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-soft-pink opacity-60" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-soft-pink opacity-80">{t.insights.hormonalPattern}</span>
          </div>
          <h3 className="font-serif text-2xl font-medium leading-relaxed italic">
            "{rec?.insight || t.insights.noData}"
          </h3>
          
          {rec?.possible_causes && rec.possible_causes.length > 0 && (
            <div className="pt-2 flex flex-wrap gap-2">
              {rec.possible_causes.map((cause, i) => (
                <span key={i} className="bg-white/10 px-3 py-1 rounded-full text-[10px] border border-white/10 font-bold uppercase tracking-wider">
                  {cause}
                </span>
              ))}
            </div>
          )}
        </div>
        <Sparkles className="absolute -right-8 -bottom-8 h-40 w-40 text-white opacity-10 pointer-events-none" />
      </motion.div>

      {/* Card 2: Symptom Trends */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="card-premium space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="bg-soft-pink/20 p-2 rounded-[12px]">
            <Activity className="h-5 w-5 text-primary-pink" />
          </div>
          <h4 className="font-serif text-xl text-text-dark italic font-bold">{t.insights.symptomTrends}</h4>
        </div>
        <p className="text-sm text-text-light leading-relaxed">
          {profile?.onboarding_completed 
            ? t.insights.logMore
            : t.insights.noData}
        </p>
        <div className="flex items-center gap-2 text-[9px] font-bold text-primary-pink uppercase tracking-widest">
          <Zap className="h-3 w-3" /> {t.insights.updated}
        </div>
      </motion.div>

      {/* Card 3: Personalized Suggestions */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="card-premium space-y-6"
      >
        <div className="flex items-center gap-3">
          <div className="bg-soft-pink/20 p-2 rounded-[12px]">
            <Lightbulb className="h-5 w-5 text-primary-pink" />
          </div>
          <h4 className="font-serif text-xl text-text-dark italic font-bold">{t.insights.suggestions}</h4>
        </div>

        <div className="space-y-4">
          {/* Foods */}
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-warm-beige rounded-full flex items-center justify-center flex-shrink-0">
              <Utensils className="h-5 w-5 text-rose" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-text-dark uppercase tracking-wider">{t.insights.nourishment}</p>
              <p className="text-xs text-text-light leading-relaxed italic">
                {rec?.foods?.[0]?.benefit || t.insights.noData}
              </p>
            </div>
          </div>

          {/* Lifestyle */}
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-warm-beige rounded-full flex items-center justify-center flex-shrink-0">
              <Heart className="h-5 w-5 text-rose" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-text-dark uppercase tracking-wider">{t.insights.lifestyle}</p>
              <p className="text-xs text-text-light leading-relaxed italic">
                {rec?.lifestyle?.[0] || t.insights.noData}
              </p>
            </div>
          </div>
        </div>

        {!isPro && (
          <div className="pt-4 border-t border-soft-pink/30">
            <button 
              onClick={() => fetchData()}
              className="w-full flex items-center justify-center gap-2 py-2 text-[10px] font-bold text-primary-pink uppercase tracking-widest hover:opacity-70 transition-all"
            >
              <Lock className="h-3 w-3" /> {t.insights.unlock}
            </button>
          </div>
        )}
      </motion.div>

      {/* Ad Placeholder for Free Users */}
      <AdPlaceholder isPro={isPro} />

      {/* Upgrade CTA for Free Users */}
      {!isPro && (
        <UpgradeCTA 
          title={t.insights.upgradeTitle}
          benefits={[
            t.insights.upgradeBenefit1,
            t.insights.upgradeBenefit2,
            t.insights.upgradeBenefit3,
            t.insights.upgradeBenefit4
          ]}
        />
      )}
    </div>
    </InsightsErrorBoundary>
  );
};
