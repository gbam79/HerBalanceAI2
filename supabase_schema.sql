-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Profiles Table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT,
    language TEXT DEFAULT 'en' CHECK (language IN ('en', 'pt', 'es')),
    age INTEGER,
    cycle_length INTEGER DEFAULT 28,
    is_pro BOOLEAN DEFAULT FALSE,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Subscriptions Table
CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan_type TEXT DEFAULT 'free' CHECK (plan_type IN ('free', 'pro')),
    status TEXT DEFAULT 'active',
    start_date TIMESTAMPTZ DEFAULT NOW(),
    end_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Cycle Logs Table
CREATE TABLE public.cycle_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    period_start_date DATE NOT NULL,
    cycle_length INTEGER NOT NULL,
    current_day_of_cycle INTEGER,
    current_phase TEXT CHECK (current_phase IN ('menstrual', 'follicular', 'ovulation', 'luteal')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Symptom Logs Table
CREATE TABLE public.symptom_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    symptoms JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, log_date)
);

-- 6. Create Supplements Table (Master Data)
CREATE TABLE public.supplements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    benefit TEXT,
    timing TEXT,
    category TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Create Herbs Table (Master Data)
CREATE TABLE public.herbs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    benefit TEXT,
    suggested_use TEXT,
    caution TEXT,
    cycle_phase TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Create Foods Table (Master Data)
CREATE TABLE public.foods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    key_nutrient TEXT,
    hormonal_benefit TEXT,
    best_phase TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Create Recommendations Table
CREATE TABLE public.recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    insight TEXT,
    possible_causes JSONB DEFAULT '[]'::jsonb,
    supplements JSONB DEFAULT '[]'::jsonb,
    herbs JSONB DEFAULT '[]'::jsonb,
    foods JSONB DEFAULT '[]'::jsonb,
    lifestyle JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Create Cycle Calendar Table
CREATE TABLE public.cycle_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL,
    phase TEXT,
    focus TEXT,
    tips JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_cycle_logs_updated_at BEFORE UPDATE ON public.cycle_logs FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_symptom_logs_updated_at BEFORE UPDATE ON public.symptom_logs FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_recommendations_updated_at BEFORE UPDATE ON public.recommendations FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_cycle_calendar_updated_at BEFORE UPDATE ON public.cycle_calendar FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 12. Trigger to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert into profiles
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email);

  -- Insert into subscriptions (default free)
  INSERT INTO public.subscriptions (user_id, plan_type, status)
  VALUES (NEW.id, 'free', 'active');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 13. Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cycle_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.herbs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cycle_calendar ENABLE ROW LEVEL SECURITY;

-- 14. Helper Functions
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT role = 'admin' 
    FROM public.profiles 
    WHERE id = auth.uid()
  ) OR (
    auth.jwt() ->> 'email' = 'giih.bg9@gmail.com' 
    AND (auth.jwt() -> 'email_confirmed_at') IS NOT NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 15. Define RLS Policies

-- Profiles: Users can only see and update their own profile, Admins can see all
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR is_admin());
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id OR is_admin());

-- Subscriptions: Users can only see their own subscription, Admins can see all
CREATE POLICY "Users can view their own subscription" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id OR is_admin());

-- Cycle Logs: Users can CRUD their own logs, Admins can see all
CREATE POLICY "Users can CRUD their own cycle logs" ON public.cycle_logs FOR ALL USING (auth.uid() = user_id OR is_admin());

-- Symptom Logs: Users can CRUD their own logs, Admins can see all
CREATE POLICY "Users can CRUD their own symptom logs" ON public.symptom_logs FOR ALL USING (auth.uid() = user_id OR is_admin());

-- Recommendations: Users can CRUD their own recommendations, Admins can see all
CREATE POLICY "Users can CRUD their own recommendations" ON public.recommendations FOR ALL USING (auth.uid() = user_id OR is_admin());

-- Cycle Calendar: Users can CRUD their own calendar, Admins can see all
CREATE POLICY "Users can CRUD their own cycle calendar" ON public.cycle_calendar FOR ALL USING (auth.uid() = user_id OR is_admin());

-- Master Data: Public read access, Admin write access
CREATE POLICY "Public read access for supplements" ON public.supplements FOR SELECT USING (true);
CREATE POLICY "Admin write access for supplements" ON public.supplements FOR ALL USING (is_admin());

CREATE POLICY "Public read access for herbs" ON public.herbs FOR SELECT USING (true);
CREATE POLICY "Admin write access for herbs" ON public.herbs FOR ALL USING (is_admin());

CREATE POLICY "Public read access for foods" ON public.foods FOR SELECT USING (true);
CREATE POLICY "Admin write access for foods" ON public.foods FOR ALL USING (is_admin());

-- 16. Initial Master Data
INSERT INTO public.supplements (name, benefit, timing, category) VALUES
('Magnesium Glycinate', 'Reduces cramps and improves sleep quality', 'Evening', 'Minerals'),
('Zinc', 'Supports skin health and hormone production', 'Morning with food', 'Minerals'),
('Omega-3', 'Reduces inflammation and supports mood', 'With meals', 'Fats'),
('Vitamin B6', 'Helps with PMS mood swings and bloating', 'Morning', 'Vitamins');

INSERT INTO public.herbs (name, benefit, suggested_use, caution, cycle_phase) VALUES
('Vitex (Chasteberry)', 'Regulates prolactin and supports progesterone', 'Morning on empty stomach', 'Do not use with hormonal contraceptives', 'Luteal'),
('Ashwagandha', 'Adaptogen for stress and cortisol balance', 'Tea or tincture', 'Avoid during pregnancy', 'All'),
('Chamomile', 'Calming and anti-spasmodic', 'Tea before bed', 'None', 'Menstrual'),
('Milk Thistle', 'Supports liver detoxification of estrogen', 'Capsule or tea', 'None', 'Follicular');

INSERT INTO public.foods (name, key_nutrient, hormonal_benefit, best_phase) VALUES
('Flaxseeds', 'Lignans', 'Helps balance estrogen levels', 'Follicular'),
('Avocado', 'Healthy Fats', 'Supports hormone synthesis', 'Ovulation'),
('Broccoli', 'DIM', 'Assists in estrogen metabolism', 'Follicular'),
('Pumpkin Seeds', 'Magnesium & Zinc', 'Supports progesterone production', 'Luteal'),
('Dark Chocolate', 'Magnesium', 'Improves mood and reduces cravings', 'Menstrual');
