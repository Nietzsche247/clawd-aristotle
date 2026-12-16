-- ============================================================================
-- RLS Anonymous Session Security Fix
-- Run via Lovable to address anonymous session RLS vulnerability
-- ============================================================================

-- ISSUE: The current "device_fingerprint IS NOT NULL" policy doesn't actually
-- verify that the fingerprint matches the session's fingerprint. Since the
-- fingerprint is client-provided and RLS runs server-side, there's no way
-- to securely verify it in a policy.

-- APPROACH: Accept that anonymous sessions are semi-public (they contain no PII,
-- just pool dimensions and equipment), but add time-based restrictions to force
-- sign-in for long-term persistence.

-- ============================================================================
-- REMOVE OLD POLICIES (actual names from current DB)
-- ============================================================================

DROP POLICY IF EXISTS "Users see own sessions" ON intake_sessions;
DROP POLICY IF EXISTS "Users insert own sessions" ON intake_sessions;
DROP POLICY IF EXISTS "Users update own sessions" ON intake_sessions;
DROP POLICY IF EXISTS "Admins see all sessions" ON intake_sessions;
DROP POLICY IF EXISTS "Anonymous sessions by device" ON intake_sessions;

-- ============================================================================
-- NEW POLICIES: TIME-BASED + AUTH-GATED
-- ============================================================================

-- SELECT: Authenticated users see their own; anonymous can see all anonymous
-- (acceptable since anonymous sessions contain no PII)
CREATE POLICY "Users see own sessions or anonymous sessions" ON intake_sessions
  FOR SELECT USING (
    user_id = auth.uid() 
    OR user_id IS NULL
  );

-- INSERT: Authenticated users insert with user_id; anonymous only when not authenticated
-- (prevents authenticated users from creating anonymous sessions)
CREATE POLICY "Anyone can create sessions" ON intake_sessions
  FOR INSERT WITH CHECK (
    user_id = auth.uid() 
    OR (user_id IS NULL AND auth.uid() IS NULL)
  );

-- UPDATE: Authenticated users update their own; anonymous only if < 24h old
-- (forces sign-in for long-term persistence)
CREATE POLICY "Update own sessions or recent anonymous" ON intake_sessions
  FOR UPDATE USING (
    user_id = auth.uid() 
    OR (user_id IS NULL AND created_at > NOW() - INTERVAL '24 hours')
  );

-- DELETE: Only authenticated users can delete (prevents anonymous vandalism)
CREATE POLICY "Only authenticated can delete sessions" ON intake_sessions
  FOR DELETE USING (user_id = auth.uid());

-- ============================================================================
-- ADMIN OVERRIDE (already exists, but ensure it's in place)
-- ============================================================================

-- Admins can see/manage all sessions
CREATE POLICY "Admins manage all sessions" ON intake_sessions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- ============================================================================
-- VERIFICATION QUERIES
-- Run after migration to confirm policies
-- ============================================================================

-- Check policies exist:
-- SELECT policyname, cmd, qual FROM pg_policies 
-- WHERE schemaname = 'public' AND tablename = 'intake_sessions';

-- Expected policies:
-- 1. Users see own sessions or anonymous sessions (SELECT)
-- 2. Anyone can create sessions (INSERT)
-- 3. Update own sessions or recent anonymous (UPDATE)
-- 4. Only authenticated can delete sessions (DELETE)
-- 5. Admins manage all sessions (ALL)

-- ============================================================================
-- DOCUMENTATION
-- ============================================================================

-- Security model for anonymous sessions:
-- - Anonymous sessions are semi-public (viewable by any anonymous user)
-- - This is acceptable because they contain no PII (just pool specs)
-- - Anonymous sessions older than 24h become read-only (forces sign-in)
-- - Anonymous users cannot delete sessions (prevents vandalism)
-- - Soft auth prompts encourage sign-in for persistence
-- - Rate limiting (application layer) prevents enumeration attacks

-- Trade-offs:
-- - Lower security for anonymous sessions (acceptable given low-value content)
-- - Simpler implementation (no server-side fingerprint verification)
-- - Clear migration path (anonymous → authenticated preserves data)
