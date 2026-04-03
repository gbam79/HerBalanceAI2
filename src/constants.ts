import { AppLanguage, CyclePhase, Recommendation, AIInsight, CalendarDay, MasterRecommendation, RecommendationItem } from './types';

export const LANGUAGES: { code: AppLanguage; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'pt', name: 'Português' },
  { code: 'es', name: 'Español' },
];

export const CYCLE_PHASES = [
  "menstrual",
  "follicular",
  "ovulation",
  "luteal"
];

export const CYCLE_PHASES_DATA: Record<CyclePhase, { name: Record<AppLanguage, string>; color: string }> = {
  menstrual: {
    name: { en: 'Menstrual', pt: 'Menstrual', es: 'Menstrual' },
    color: 'text-pink-600',
  },
  follicular: {
    name: { en: 'Follicular', pt: 'Folicular', es: 'Folicular' },
    color: 'text-pink-400',
  },
  ovulation: {
    name: { en: 'Ovulation', pt: 'Ovulação', es: 'Ovulación' },
    color: 'text-rose-500',
  },
  luteal: {
    name: { en: 'Luteal', pt: 'Lútea', es: 'Lútea' },
    color: 'text-pink-500',
  },
};

export const SYMPTOMS = [
  "cramps",
  "bloating",
  "anxiety",
  "mood swings",
  "fatigue",
  "acne",
  "headache",
  "breast tenderness"
];

export const SYMPTOMS_DATA: { id: string; weight: number; label: Record<AppLanguage, string> }[] = [
  { id: 'cramps', weight: 3, label: { en: 'Cramps', pt: 'Cãibras', es: 'Calambres' } },
  { id: 'bloating', weight: 2, label: { en: 'Bloating', pt: 'Inchaço', es: 'Hinchazón' } },
  { id: 'anxiety', weight: 3, label: { en: 'Anxiety', pt: 'Ansiedade', es: 'Ansiedad' } },
  { id: 'mood_swings', weight: 2, label: { en: 'Mood Swings', pt: 'Mudanças de Humor', es: 'Cambios de Humor' } },
  { id: 'acne', weight: 1, label: { en: 'Acne', pt: 'Acne', es: 'Acné' } },
  { id: 'fatigue', weight: 2, label: { en: 'Fatigue', pt: 'Fadiga', es: 'Fatiga' } },
  { id: 'breast_tenderness', weight: 1, label: { en: 'Breast Tenderness', pt: 'Sensibilidade nos Seios', es: 'Sensibilidad en los Senos' } },
  { id: 'headache', weight: 2, label: { en: 'Headache', pt: 'Dor de Cabeça', es: 'Dolor de Cabeza' } },
  { id: 'irritability', weight: 2, label: { en: 'Irritability', pt: 'Irritabilidade', es: 'Irritabilidad' } },
];

export const SYMPTOMS_LIST = SYMPTOMS_DATA;

export const SUPPLEMENTS: MasterRecommendation[] = [
  { name: 'Magnesium', benefits: ['Reduces cramps', 'Improves sleep'], symptoms: ['cramps', 'anxiety', 'headache'], is_premium: false },
  { name: 'Vitamin B6', benefits: ['PMS support', 'Mood balance'], symptoms: ['mood_swings', 'irritability'], is_premium: true },
  { name: 'Zinc', benefits: ['Skin health', 'Immune support'], symptoms: ['acne'], is_premium: false },
];

export const HERBS: MasterRecommendation[] = [
  { name: 'Vitex', benefits: ['Hormone regulation'], symptoms: ['mood_swings', 'acne', 'breast_tenderness'], is_premium: true },
  { name: 'Chamomile', benefits: ['Calming', 'Digestive aid'], symptoms: ['anxiety', 'bloating'], is_premium: false },
  { name: 'Ginger', benefits: ['Anti-inflammatory', 'Nausea relief'], symptoms: ['cramps', 'bloating'], is_premium: false },
];

export const FOODS: MasterRecommendation[] = [
  { name: 'Flaxseed', benefits: ['Estrogen balance'], symptoms: ['mood_swings', 'acne'], is_premium: false },
  { name: 'Avocado', benefits: ['Healthy fats', 'Hormone production'], symptoms: ['fatigue'], is_premium: false },
  { name: 'Dark Chocolate', benefits: ['Magnesium source', 'Mood booster'], symptoms: ['mood_swings', 'fatigue'], is_premium: false },
];

export const PHASE_ADVICE: Record<CyclePhase, { advice: string }> = {
  menstrual: { advice: 'Rest and iron-rich foods' },
  follicular: { advice: 'Energy rising, light exercise' },
  ovulation: { advice: 'Peak energy, social activities' },
  luteal: { advice: 'Calm routines, magnesium support' },
};

export const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: '1',
    user_id: '1',
    log_date: '2026-03-30',
    insight: 'Your body is preparing for its next phase.',
    possible_causes: ['Hormonal fluctuations'],
    supplements: [
      { name: 'Magnesium', benefit: 'Reduces cramps and anxiety', timing: 'Luteal phase' }
    ],
    herbs: [
      { name: 'Chamomile', benefit: 'Relaxation and anxiety relief', use: 'Tea' }
    ],
    foods: [
      { name: 'Flaxseed', benefit: 'Hormonal balance', phase: 'follicular' }
    ],
    lifestyle: ['Stay hydrated', 'Listen to your body']
  }
];

export const MOCK_INSIGHTS: AIInsight[] = [
  {
    id: '1',
    title: 'Possible low progesterone',
    description: 'Based on your symptoms and cycle phase, you might be experiencing low progesterone levels.',
    suggested_focus: 'Focus on magnesium and B6',
    is_premium: false,
  },
  {
    id: '2',
    title: 'Estrogen Dominance',
    description: 'Your PMS symptoms may be linked to high estrogen levels relative to progesterone.',
    is_premium: true,
  },
];

export const MOCK_CALENDAR: CalendarDay[] = [
  {
    id: '1',
    day_number: 1,
    phase: 'menstrual',
    focus: 'Rest and nourishment',
    tips: ['Iron-rich foods', 'Warm teas', 'Gentle stretching'],
  },
  {
    id: '2',
    day_number: 7,
    phase: 'follicular',
    focus: 'Detox and light foods',
    tips: ['Fresh vegetables', 'Light exercise'],
  },
  {
    id: '3',
    day_number: 14,
    phase: 'ovulation',
    focus: 'High energy and social activities',
    tips: ['Socialize', 'High energy foods'],
  },
  {
    id: '4',
    day_number: 21,
    phase: 'luteal',
    focus: 'Calming and magnesium support',
    tips: ['Magnesium-rich foods', 'Calming herbs'],
  },
];
