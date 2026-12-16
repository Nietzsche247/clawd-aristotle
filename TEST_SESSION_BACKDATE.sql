-- Create a test session with created_at > 24h ago for Empiricus testing
-- Run this in Lovable to support 24h restriction testing

INSERT INTO intake_sessions (
  id,
  user_id,
  device_fingerprint,
  session_data,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  NULL,  -- Anonymous session
  'test-fingerprint-24h-old',
  '{"test": "24h restriction test", "poolLength": 16, "poolWidth": 8}',
  NOW() - INTERVAL '25 hours',  -- 25 hours ago
  NOW() - INTERVAL '25 hours'
)
ON CONFLICT DO NOTHING;