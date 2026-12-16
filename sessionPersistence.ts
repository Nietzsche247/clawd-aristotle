/**
 * Session Persistence Utility
 * 
 * Provides robust session persistence for indefinite login by:
 * 1. Backing up session to localStorage as fallback
 * 2. Proactively refreshing tokens before expiry
 * 3. Restoring sessions on app startup
 */

import { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

const SESSION_BACKUP_KEY = 'omni_session_backup';
const REFRESH_MARGIN_MS = 5 * 60 * 1000; // Refresh 5 minutes before expiry

interface SessionBackup {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user_id: string;
  backed_up_at: number;
}

/**
 * Backup session to localStorage for redundancy
 */
export function backupSession(session: Session | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_BACKUP_KEY);
    return;
  }

  const backup: SessionBackup = {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: session.expires_at ?? 0,
    user_id: session.user.id,
    backed_up_at: Date.now(),
  };

  try {
    localStorage.setItem(SESSION_BACKUP_KEY, JSON.stringify(backup));
  } catch (e) {
    console.warn('[SessionPersistence] Failed to backup session:', e);
  }
}

/**
 * Retrieve backed-up session from localStorage
 */
export function getSessionBackup(): SessionBackup | null {
  try {
    const stored = localStorage.getItem(SESSION_BACKUP_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as SessionBackup;
  } catch {
    return null;
  }
}

/**
 * Clear session backup
 */
export function clearSessionBackup(): void {
  localStorage.removeItem(SESSION_BACKUP_KEY);
}

/**
 * Attempt to restore session using the refresh token from backup
 * Called when Supabase's built-in restoration fails
 */
export async function tryRestoreFromBackup(): Promise<boolean> {
  const backup = getSessionBackup();
  if (!backup?.refresh_token) {
    return false;
  }

  try {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: backup.refresh_token,
    });

    if (error || !data.session) {
      console.warn('[SessionPersistence] Backup restoration failed:', error?.message);
      clearSessionBackup();
      return false;
    }

    console.log('[SessionPersistence] Session restored from backup');
    backupSession(data.session);
    return true;
  } catch (e) {
    console.warn('[SessionPersistence] Unexpected backup restoration error:', e);
    clearSessionBackup();
    return false;
  }
}

/**
 * Calculate when to proactively refresh the token
 */
export function getNextRefreshTime(session: Session | null): number | null {
  if (!session?.expires_at) return null;
  
  const expiresAtMs = session.expires_at * 1000;
  const refreshAtMs = expiresAtMs - REFRESH_MARGIN_MS;
  const now = Date.now();
  
  if (refreshAtMs <= now) {
    // Already past refresh time, refresh immediately
    return 0;
  }
  
  return refreshAtMs - now;
}

/**
 * Schedule proactive token refresh
 */
let refreshTimeoutId: ReturnType<typeof setTimeout> | null = null;

export function scheduleProactiveRefresh(session: Session | null): void {
  // Clear any existing scheduled refresh
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
    refreshTimeoutId = null;
  }

  const delayMs = getNextRefreshTime(session);
  if (delayMs === null) return;

  refreshTimeoutId = setTimeout(async () => {
    console.log('[SessionPersistence] Proactively refreshing session...');
    
    const { data, error } = await supabase.auth.refreshSession();
    
    if (error) {
      console.warn('[SessionPersistence] Proactive refresh failed:', error.message);
      // Try backup restoration as fallback
      await tryRestoreFromBackup();
    } else if (data.session) {
      console.log('[SessionPersistence] Session proactively refreshed');
      backupSession(data.session);
      // Schedule next refresh
      scheduleProactiveRefresh(data.session);
    }
  }, Math.max(delayMs, 1000)); // Minimum 1 second delay
}

/**
 * Initialize session persistence system
 * Call this once on app startup
 */
export async function initSessionPersistence(): Promise<void> {
  // Get current session
  const { data: { session } } = await supabase.auth.getSession();
  
  if (session) {
    // We have a session - back it up and schedule refresh
    backupSession(session);
    scheduleProactiveRefresh(session);
  } else {
    // No session - try to restore from backup
    const restored = await tryRestoreFromBackup();
    if (restored) {
      const { data: { session: restoredSession } } = await supabase.auth.getSession();
      if (restoredSession) {
        scheduleProactiveRefresh(restoredSession);
      }
    }
  }

  // Listen for auth changes to keep backup in sync
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
      backupSession(session);
      scheduleProactiveRefresh(session);
    } else if (event === 'SIGNED_OUT') {
      clearSessionBackup();
      if (refreshTimeoutId) {
        clearTimeout(refreshTimeoutId);
        refreshTimeoutId = null;
      }
    }
  });
}

/**
 * Cleanup function for unmounting
 */
export function cleanupSessionPersistence(): void {
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
    refreshTimeoutId = null;
  }
}
