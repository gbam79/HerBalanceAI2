# HerBalance AI+ Supabase Integration Guide

## 1. Project Architecture Overview

HerBalance AI+ uses a **Serverless Full-Stack Architecture** powered by Supabase:

- **Authentication**: Managed by Supabase Auth (Email/Password).
- **Database**: PostgreSQL with Row Level Security (RLS) for data isolation.
- **Automations**: PostgreSQL Triggers and Functions handle profile and subscription creation upon signup.
- **Frontend Integration**: `@supabase/supabase-js` provides a direct, typed connection to the backend.
- **Plan Gating**: Subscription status is stored in the database and checked on the client to enable/disable features.

---

## 2. Supabase SQL Schema

The schema is defined in `supabase_schema.sql`. Key tables:
- `profiles`: Core user data and settings.
- `cycle_logs`: Historical menstrual cycle data.
- `symptom_logs`: Daily symptom tracking.
- `recommendations`: AI-generated insights and advice.
- `cycle_calendar`: Personalized daily cycle guidance.
- `subscriptions`: Plan management (Free vs. PRO).
- `supplements`, `herbs`, `foods`: Master data for the recommendation engine.

---

## 3. RLS Policies

All user-related tables have RLS enabled with the following logic:
- **Select/Insert/Update/Delete**: `auth.uid() = user_id` (or `id` for profiles).
- **Master Data**: Publicly readable (`SELECT USING (true)`).

---

## 4. Trigger/Functions

- `handle_new_user()`: Automatically creates a profile and a 'free' subscription when a user signs up.
- `update_updated_at_column()`: Ensures `updated_at` timestamps are always current.

---

## 5. Frontend Integration Examples

Located in `src/services/supabaseService.ts`.

### Sign Up Example
```typescript
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'securepassword',
  options: {
    data: { full_name: 'Jane Doe' }
  }
});
```

### Save Symptoms Example
```typescript
const { data, error } = await saveSymptomLog({
  user_id: userId,
  log_date: '2026-03-29',
  symptoms: ['cramps', 'bloating'],
  notes: 'Feeling tired today.'
});
```

---

## 6. Free vs PRO Access Logic

Feature gating is handled by checking the `is_pro` field in the user's profile or the `plan_type` in their subscription.

```typescript
const { profile } = useAuth();

const isPro = profile?.is_pro;

// Example gating:
{isPro ? (
  <AdvancedInsights />
) : (
  <UpgradePrompt />
)}
```

---

## 7. Recommended Next Implementation Step

1. **Run the SQL Schema**: Copy the contents of `supabase_schema.sql` into the Supabase SQL Editor and run it.
2. **Configure Environment Variables**: Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your project's `.env` file.
3. **Initialize Supabase Client**: Ensure `src/services/supabaseService.ts` is correctly configured.
4. **Wrap App with AuthProvider**: Update your main entry point to use the `AuthProvider` from `src/useAuth.tsx`.
5. **Implement Onboarding**: Use `updateProfile` to save the user's age, language, and cycle length during the first-run experience.
