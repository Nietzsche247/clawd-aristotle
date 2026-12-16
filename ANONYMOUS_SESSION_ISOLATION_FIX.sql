-- ============================================================================
-- Anonymous Session Isolation Fix
-- Addresses security issue found by Empiricus: any anonymous user can modify
-- any other anonymous user's session if < 24h old
-- ============================================================================

-- ISSUE: Current policy allows ANY anonymous user to modify ANY anonymous session
-- under 24h old. Device fingerprints are client-provided and can't be verified
-- server-side in RLS policies.

-- SOLUTION: Reduce the modification window from 24h to 1h. This limits the
-- attack window while still allowing reasonable edit time for legitimate users.

-- ============================================================================
-- TIGHTEN ANONYMOUS UPDATE WINDOW: 24h → 1h
-- ============================================================================

-- Drop the current permissive policy
DROP POLICY IF EXISTS "Update own sessions or recent anonymous" ON intake_sessions;

-- Create a stricter policy with 1h window
CREATE POLICY "Update own sessions or recent anonymous (1h)" ON intake_sessions
  FOR UPDATE USING (
    user_id = auth.uid() 
    OR (user_id IS NULL AND created_at > NOW() - INTERVAL '1 hour')
  );

-- ============================================================================
-- DOCUMENTATION
-- ============================================================================

-- Security model after fix:
-- - Anonymous sessions can be modified by ANY anonymous user for 1h after creation
-- - After 1h, anonymous sessions become read-only (forces sign-in for persistence)
-- - 1h window limits attack surface while preserving demo functionality
-- - Authenticated users are still fully isolated by user_id

-- Trade-offs:
-- - Still allows anonymous session cross-contamination within 1h window
-- - Much shorter attack window (1h vs 24h)
-- - Preserves demo/trial user experience
-- - Encourages faster sign-in for data protection

-- Alternative approaches considered but rejected:
-- - Server-side fingerprint verification: complex, requires edge functions
-- - Remove anonymous persistence: breaks demo experience
-- - Full auth requirement: too aggressive for trial users