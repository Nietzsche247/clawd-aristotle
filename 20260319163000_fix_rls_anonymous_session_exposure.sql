-- DEF-A02 (partial): Fix RLS anonymous session exposure
-- 
-- Problem: SELECT policy "user_id = auth.uid() OR user_id IS NULL" allows
-- any authenticated user to read ALL anonymous sessions. This is a data
-- exposure vulnerability — real customer data in anonymous sessions is
-- visible to every logged-in user.
--
-- Fix: Split anonymous and authenticated access into separate policies.
-- Authenticated users see only their own sessions.
-- Unauthenticated users see only anonymous sessions (for their active use).
-- Admins see all via existing admin policy.
--
-- Note: This does NOT fix orphaned sessions (DEF-A02 full scope).
-- That requires migrateAnonymousSessions() to work, which is a frontend fix.

-- Drop the vulnerable combined policy
DROP POLICY IF EXISTS "Users see own sessions or anonymous sessions" ON intake_sessions;

-- Authenticated users see ONLY their own sessions
CREATE POLICY "Authenticated users see own sessions"
  ON intake_sessions
  FOR SELECT
  USING (auth.uid() IS NOT NULL AND user_id = auth.uid());

-- Unauthenticated users see ONLY anonymous sessions
-- This allows the app to work before sign-in (soft auth mode)
CREATE POLICY "Anonymous users see anonymous sessions"
  ON intake_sessions
  FOR SELECT
  USING (auth.uid() IS NULL AND user_id IS NULL);
