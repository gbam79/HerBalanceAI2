import React, { useEffect, useState } from 'react';
import { 
  User, 
  Globe, 
  Calendar, 
  LogOut, 
  Save, 
  Loader2, 
  ChevronRight, 
  Crown, 
  ShieldCheck,
  Bell,
  HelpCircle,
  Palette,
  Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { updateProfile } from '../../services/profile';
import { signOut } from '../../services/auth';
import { getNotificationPreferences, updateNotificationPreferences, createNotificationPreferences } from '../../services/notifications';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { AppLanguage, AppTheme, NotificationPreferences } from '../../types';
import { TRANSLATIONS } from '../../constants/translations';

export const ProfileScreen = () => {
  const { profile, user, refreshProfile } = useAuth();
  const { setTheme: setAppTheme } = useTheme();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [age, setAge] = useState(profile?.age?.toString() || '25');
  const [language, setLanguage] = useState<AppLanguage>(profile?.language || 'en');
  const [cycleLength, setCycleLength] = useState(profile?.cycle_length?.toString() || '28');
  const [theme, setTheme] = useState<AppTheme>(profile?.theme_preference || 'feminine_wine');
  
  const t = TRANSLATIONS[profile?.language || 'en'];

  // Notification States
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences | null>(null);
  const [periodReminders, setPeriodReminders] = useState(true);
  const [dailyWellnessTips, setDailyWellnessTips] = useState(true);
  const [symptomTrackingReminders, setSymptomTrackingReminders] = useState(true);
  const [preferredTime, setPreferredTime] = useState('09:00');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchNotifPrefs = async () => {
      if (!user) return;
      const { data } = await getNotificationPreferences(user.id);
      if (data) {
        setNotifPrefs(data);
        setPeriodReminders(data.pms_reminders_enabled);
        setDailyWellnessTips(data.daily_reminders_enabled);
        setSymptomTrackingReminders(data.supplement_reminders_enabled);
        setPreferredTime(data.preferred_time);
      }
    };
    fetchNotifPrefs();
  }, [user]);

  const handleUpdate = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Apply theme locally immediately for feedback
      setAppTheme(theme);

      // 1. Update Profile
      const { error: profileError } = await updateProfile(user.id, {
        full_name: fullName,
        age: parseInt(age),
        language,
        cycle_length: parseInt(cycleLength),
        theme_preference: theme
      });

      if (profileError) throw profileError;

      // 2. Update or Create Notification Preferences
      if (notifPrefs) {
        const { error: notifError } = await updateNotificationPreferences(user.id, {
          daily_reminders_enabled: dailyWellnessTips,
          supplement_reminders_enabled: symptomTrackingReminders,
          pms_reminders_enabled: periodReminders,
          preferred_time: preferredTime,
          language
        });
        if (notifError) throw notifError;
      } else {
        const { error: notifError } = await createNotificationPreferences({
          user_id: user.id,
          daily_reminders_enabled: dailyWellnessTips,
          supplement_reminders_enabled: symptomTrackingReminders,
          pms_reminders_enabled: periodReminders,
          preferred_time: preferredTime,
          language
        });
        if (notifError) throw notifError;
      }

      await refreshProfile();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const themes: { id: AppTheme; name: string; color: string }[] = [
    { id: 'feminine_wine', name: t.profile.themeWine, color: 'bg-[#7A1E3A]' },
    { id: 'violet_plum', name: t.profile.themePlum, color: 'bg-[#8E4585]' },
    { id: 'soft_rose', name: t.profile.themeRose, color: 'bg-[#B76E79]' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-warm-beige p-6 space-y-8 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="title-large text-primary-pink tracking-tight">{t.profile.title}</h2>
        {profile?.is_pro && (
          <div className="bg-soft-pink/20 px-3 py-1 rounded-full flex items-center gap-1 border border-soft-pink/30">
            <Crown className="h-4 w-4 text-primary-pink" />
            <span className="text-[10px] font-bold text-primary-pink uppercase tracking-wider">PRO</span>
          </div>
        )}
      </div>

      {error && <ErrorMessage message={error} />}
      
      {success && (
        <div className="p-4 bg-soft-pink/20 border border-soft-pink/30 rounded-[20px] text-primary-pink text-sm font-bold flex items-center gap-2 italic">
          <ShieldCheck className="h-4 w-4" /> {t.profile.success}
        </div>
      )}

      {/* Profile Form */}
      <div className="card-premium space-y-6">
        {/* Full Name Field */}
        <div className="space-y-2">
          <label className="label-premium flex items-center gap-2">
            <User className="h-4 w-4 text-rose" /> {t.profile.fullName}
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="input-premium"
          />
        </div>

        {/* Language Selection */}
        <div className="space-y-2">
          <label className="label-premium flex items-center gap-2">
            <Globe className="h-4 w-4 text-rose" /> {t.profile.language}
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['en', 'pt', 'es'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`py-2 px-4 rounded-[16px] border-2 transition-all text-[10px] font-bold uppercase tracking-widest ${
                  language === lang 
                    ? 'bg-primary-pink text-white border-primary-pink shadow-sm' 
                    : 'bg-warm-beige border-transparent text-text-light hover:border-soft-pink/30'
                }`}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Selection */}
        <div className="space-y-2">
          <label className="label-premium flex items-center gap-2">
            <Palette className="h-4 w-4 text-rose" /> {t.profile.theme}
          </label>
          <div className="grid grid-cols-3 gap-3">
            {themes.map((t_item) => (
              <button
                key={t_item.id}
                onClick={() => setTheme(t_item.id)}
                className={`py-3 px-2 rounded-[16px] border-2 transition-all flex flex-col items-center gap-2 ${
                  theme === t_item.id 
                    ? 'bg-primary-pink text-white border-primary-pink shadow-sm' 
                    : 'bg-warm-beige border-transparent text-text-light hover:border-soft-pink/30'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border border-white/20 ${t_item.color}`} />
                <span className="text-[9px] font-bold uppercase tracking-tighter">{t_item.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Age Field */}
        <div className="space-y-2">
          <label className="label-premium flex items-center gap-2">
            <User className="h-4 w-4 text-rose" /> {t.profile.age} ({age})
          </label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="input-premium"
          />
        </div>

        {/* Cycle Length Field */}
        <div className="space-y-2">
          <label className="label-premium flex items-center gap-2">
            <Calendar className="h-4 w-4 text-rose" /> {t.profile.cycleLength}
          </label>
          <input
            type="number"
            value={cycleLength}
            onChange={(e) => setCycleLength(e.target.value)}
            className="input-premium"
          />
        </div>
      </div>

      {/* Notifications Section */}
      <div className="card-premium space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="h-5 w-5 text-rose" />
          <h4 className="font-serif text-xl text-text-dark italic font-bold">{t.profile.notifications}</h4>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-dark uppercase tracking-wider">{t.profile.periodReminders}</span>
            <button 
              onClick={() => setPeriodReminders(!periodReminders)}
              className={`w-12 h-6 rounded-full transition-colors relative ${periodReminders ? 'bg-primary-pink' : 'bg-soft-pink/20'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${periodReminders ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-dark uppercase tracking-wider">{t.profile.dailyWellnessTips}</span>
            <button 
              onClick={() => setDailyWellnessTips(!dailyWellnessTips)}
              className={`w-12 h-6 rounded-full transition-colors relative ${dailyWellnessTips ? 'bg-primary-pink' : 'bg-soft-pink/20'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${dailyWellnessTips ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-dark uppercase tracking-wider">{t.profile.symptomTrackingReminders}</span>
            <button 
              onClick={() => setSymptomTrackingReminders(!symptomTrackingReminders)}
              className={`w-12 h-6 rounded-full transition-colors relative ${symptomTrackingReminders ? 'bg-primary-pink' : 'bg-soft-pink/20'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${symptomTrackingReminders ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          <div className="space-y-2 pt-2">
            <label className="label-premium flex items-center gap-2">
              <Clock className="h-4 w-4 text-rose" /> {t.profile.reminderTime}
            </label>
            <input
              type="time"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="input-premium"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleUpdate}
        disabled={loading}
        className="btn-primary w-full py-4 text-[12px] tracking-widest flex items-center justify-center disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
          <>
            <Save className="mr-2 h-5 w-5" />
            {t.common.save}
          </>
        )}
      </button>

      {/* Sign Out */}
      <button
        onClick={handleSignOut}
        className="w-full flex items-center justify-center gap-2 py-4 text-[10px] font-bold text-primary-pink uppercase tracking-widest hover:bg-soft-pink/10 rounded-[20px] transition-all border border-soft-pink/30"
      >
        <LogOut className="h-5 w-5" />
        {t.profile.signOut}
      </button>

      <div className="text-center pb-8">
        <p className="text-[10px] font-bold text-primary-pink/30 uppercase tracking-widest">HerBalance AI+ v1.0.0</p>
        <p className="text-[10px] font-bold text-primary-pink/20 mt-1">{user?.email}</p>
      </div>
    </div>
  );
};
