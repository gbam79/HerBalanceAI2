export type AppLanguage = 'en' | 'pt' | 'es';

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export type Symptom = 
  | 'cramps' 
  | 'bloating' 
  | 'irritability'
  | 'anxiety' 
  | 'mood_swings' 
  | 'fatigue' 
  | 'breast_tenderness' 
  | 'headache'
  | 'acne'
  | 'cravings'
  | 'lower_back_pain'
  | 'insomnia'
  | 'sadness'
  | 'water_retention'
  | 'pelvic_discomfort';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  age: number;
  cycle_length: number;
  language: AppLanguage;
  is_pro: boolean;
  theme_preference: AppTheme;
  goals?: string[];
  onboarding_started?: boolean;
  onboarding_completed?: boolean;
  selected_plan?: 'free' | 'pro';
  is_guest?: boolean;
}

export type AppTheme = 'feminine_wine' | 'violet_plum' | 'soft_rose';

export interface CycleLog {
  id: string;
  user_id: string;
  period_start_date: string;
  cycle_length: number;
  current_day_of_cycle: number;
  current_phase: CyclePhase;
}

export interface SymptomLog {
  id: string;
  user_id: string;
  date?: string;
  log_date?: string;
  symptoms: Symptom[];
  notes?: string | null;
}

export interface RecommendationItem {
  name: string;
  benefit: string;
  timing?: string;
  use?: string;
  caution?: string;
  phase?: string;
}

export interface Recommendation {
  id: string;
  user_id: string;
  log_date: string;
  insight: string;
  possible_causes: string[];
  supplements: RecommendationItem[];
  herbs: RecommendationItem[];
  foods: RecommendationItem[];
  lifestyle: string[];
  created_at?: string;
  updated_at?: string;
}

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  possible_imbalance?: string;
  suggested_focus?: string;
  is_premium: boolean;
}

export interface CalendarDay {
  id: string;
  day_number: number;
  phase: CyclePhase;
  focus: string;
  tips: string[];
}

export interface NotificationPreferences {
  user_id: string;
  daily_reminders_enabled: boolean;
  supplement_reminders_enabled: boolean;
  pms_reminders_enabled: boolean;
  preferred_time: string;
  language: AppLanguage;
}

export interface Subscription {
  id: string;
  user_id: string;
  status: 'active' | 'canceled' | 'expired';
  plan: 'pro_monthly' | 'pro_yearly';
  current_period_end: string;
}

export interface DailyInsight {
  id: string;
  user_id: string;
  insight_date: string;
  message: string;
  phase: CyclePhase;
}

export interface MasterRecommendation {
  name: string;
  benefits: string[];
  symptoms: string[];
  is_premium: boolean;
}

export interface AnalysisResult {
  insight: string;
  possible_causes: string[];
  recommendations: {
    supplements: { name: string; benefit: string }[];
    herbs: { name: string; benefit: string }[];
    foods: { name: string; benefit: string }[];
    lifestyle: string[];
  };
  cycle_calendar: {
    day: number;
    phase: CyclePhase;
    focus: string;
    tips: string[];
  }[];
  cycle_phase: CyclePhase;
}
