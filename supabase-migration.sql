-- ═══════════════════════════════════════════════════════════
-- Beacon Core — Supabase Migration
-- Run this in your Supabase SQL editor (Dashboard > SQL Editor)
-- ═══════════════════════════════════════════════════════════

-- 1. Profiles table (replaces profiles.json)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  username TEXT UNIQUE,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'superadmin')),
  is_admin BOOLEAN NOT NULL DEFAULT false,
  is_suspended BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Events table (replaces JSONL file — append-only audit)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT,
  resource_type TEXT,
  resource_id TEXT,
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
  ip TEXT,
  user_agent TEXT,
  metadata JSONB DEFAULT '{}',
  before_state JSONB,
  after_state JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Bug reports table
CREATE TABLE IF NOT EXISTS public.bug_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'general',
  severity TEXT DEFAULT 'low' CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'in_progress', 'fixed', 'closed')),
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reporter_email TEXT,
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_type ON public.events(type);
CREATE INDEX IF NOT EXISTS idx_events_actor ON public.events(actor_id);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON public.events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_events_severity ON public.events(severity);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_bugs_status ON public.bug_reports(status);
CREATE INDEX IF NOT EXISTS idx_bugs_assigned ON public.bug_reports(assigned_to);

-- 5. Row Level Security

-- Profiles: users can read/write own profile, service role can do anything
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Service role full access to profiles"
  ON public.profiles
  USING (auth.role() = 'service_role');

-- Events: service role only (append-only via API)
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access to events"
  ON public.events
  USING (auth.role() = 'service_role');

-- Bug reports: admins only
ALTER TABLE public.bug_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage bug reports"
  ON public.bug_reports
  USING (
    auth.role() = 'service_role' OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- 6. Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER bug_reports_updated_at
  BEFORE UPDATE ON public.bug_reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 7. Seed your admin user (run AFTER migration, with your UUID)
-- Uncomment and replace YOUR_UUID_HERE with your actual Supabase user ID:
-- INSERT INTO public.profiles (id, email, full_name, role, is_admin)
-- VALUES ('YOUR_UUID_HERE', 'arhangamern@gmail.com', 'Arhan', 'superadmin', true)
-- ON CONFLICT (id) DO UPDATE SET role = 'superadmin', is_admin = true;
