// ==========================================================
// useIntakeSessions.ts
// Hook for saving/loading intake sessions to Supabase
// Location: src/hooks/useIntakeSessions.ts
// ==========================================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Json } from '@/integrations/supabase/types';

// ──────────────────────────────────────────────────────────
// TYPES
// ──────────────────────────────────────────────────────────

type SessionStatus = 'draft' | 'complete' | 'submitted' | 'archived';

export interface SyncHistoryEntry {
  id: string;
  timestamp: string;
  sessionName: string;
  durationMs: number;
  success: boolean;
  type: 'manual' | 'auto';
}

export interface IntakeSession {
  id: string;
  name: string;
  description?: string | null;
  tags?: string[] | null;
  status: SessionStatus;
  
  // Denormalized fields for display
  client_name?: string | null;
  client_phone?: string | null;
  address_raw?: string | null;
  city?: string | null;
  pool_gallons?: number | null;
  has_spa?: boolean | null;
  has_salt?: boolean | null;
  project_type?: string | null;
  
  // Parser completion
  crm_parsed?: boolean | null;
  panel_parsed?: boolean | null;
  pool_stats_parsed?: boolean | null;
  equipment_parsed?: boolean | null;
  site_intel_complete?: boolean | null;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface IntakeSessionFull extends IntakeSession {
  state_json: Json;
}

// ──────────────────────────────────────────────────────────
// DEVICE FINGERPRINT (for anonymous users)
// ──────────────────────────────────────────────────────────

function getDeviceFingerprint(): string {
  const STORAGE_KEY = 'omni-device-id';
  
  let deviceId = localStorage.getItem(STORAGE_KEY);
  
  if (!deviceId) {
    // Generate a simple fingerprint
    const nav = window.navigator;
    const screen = window.screen;
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    
    const components = [
      nav.userAgent,
      nav.language,
      screen.width,
      screen.height,
      screen.colorDepth,
      new Date().getTimezoneOffset(),
      timestamp,
      random
    ].join('|');
    
    // Simple hash
    let hash = 0;
    for (let i = 0; i < components.length; i++) {
      const char = components.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    
    deviceId = `device_${Math.abs(hash).toString(36)}_${timestamp}`;
    localStorage.setItem(STORAGE_KEY, deviceId);
  }
  
  return deviceId;
}

// ──────────────────────────────────────────────────────────
// LOCAL STORAGE HELPERS
// ──────────────────────────────────────────────────────────

const INTAKE_STORAGE_KEY = 'omni-intake-v1';
const SESSION_ID_STORAGE_KEY = 'omni-current-session-id';

function getLocalIntakeState(): Json | null {
  try {
    const stored = localStorage.getItem(INTAKE_STORAGE_KEY);
    return stored ? JSON.parse(stored) as Json : null;
  } catch {
    console.error('Failed to parse localStorage intake state');
    return null;
  }
}

function setLocalIntakeState(state: Json): void {
  try {
    localStorage.setItem(INTAKE_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

function getStoredSessionId(): string | null {
  return localStorage.getItem(SESSION_ID_STORAGE_KEY);
}

function setStoredSessionId(id: string | null): void {
  if (id) {
    localStorage.setItem(SESSION_ID_STORAGE_KEY, id);
  } else {
    localStorage.removeItem(SESSION_ID_STORAGE_KEY);
  }
}

// Helper to cast Supabase response to our types
function mapToIntakeSession(row: {
  id: string;
  name: string;
  description: string | null;
  tags: string[] | null;
  status: string;
  client_name: string | null;
  client_phone: string | null;
  address_raw: string | null;
  city: string | null;
  pool_gallons: number | null;
  has_spa: boolean | null;
  has_salt: boolean | null;
  project_type: string | null;
  crm_parsed: boolean | null;
  panel_parsed: boolean | null;
  pool_stats_parsed: boolean | null;
  equipment_parsed: boolean | null;
  site_intel_complete: boolean | null;
  created_at: string;
  updated_at: string;
}): IntakeSession {
  return {
    ...row,
    status: (row.status as SessionStatus) || 'draft',
  };
}

// ──────────────────────────────────────────────────────────
// MAIN HOOK
// ──────────────────────────────────────────────────────────

export function useIntakeSessions() {
  const [sessions, setSessions] = useState<IntakeSession[]>([]);
  const [currentSessionId, setCurrentSessionIdState] = useState<string | null>(() => getStoredSessionId());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncHistory, setSyncHistory] = useState<SyncHistoryEntry[]>([]);
  const { toast } = useToast();
  
  const deviceFingerprint = getDeviceFingerprint();
  
  // Add entry to sync history (max 5 entries)
  const addSyncHistoryEntry = useCallback((entry: Omit<SyncHistoryEntry, 'id'>) => {
    setSyncHistory(prev => {
      const newEntry: SyncHistoryEntry = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      return [newEntry, ...prev].slice(0, 5);
    });
  }, []);
  
  // Wrapper to persist session ID to localStorage
  const setCurrentSessionId = useCallback((id: string | null) => {
    setCurrentSessionIdState(id);
    setStoredSessionId(id);
  }, []);
  
  // ────────────────────────────────────────────────────────
  // GET CURRENT USER (or null if anonymous)
  // ────────────────────────────────────────────────────────
  
  const getCurrentUserId = useCallback(async (): Promise<string | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  }, []);
  
  // ────────────────────────────────────────────────────────
  // LIST SESSIONS
  // ────────────────────────────────────────────────────────
  
  const listSessions = useCallback(async (): Promise<IntakeSession[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const userId = await getCurrentUserId();
      
      let query = supabase
        .from('intake_sessions')
        .select(`
          id, name, description, tags, status,
          client_name, client_phone, address_raw, city,
          pool_gallons, has_spa, has_salt, project_type,
          crm_parsed, panel_parsed, pool_stats_parsed, 
          equipment_parsed, site_intel_complete,
          created_at, updated_at
        `)
        .neq('status', 'archived')
        .order('updated_at', { ascending: false });
      
      if (userId) {
        query = query.eq('user_id', userId);
      } else {
        query = query.eq('device_fingerprint', deviceFingerprint);
      }
      
      const { data, error: queryError } = await query;
      
      if (queryError) throw queryError;
      
      const mappedSessions = (data || []).map(mapToIntakeSession);
      setSessions(mappedSessions);
      return mappedSessions;
      
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to list sessions';
      setError(message);
      console.error('listSessions error:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [getCurrentUserId, deviceFingerprint]);
  
  // ────────────────────────────────────────────────────────
  // SAVE SESSION (create or update)
  // ────────────────────────────────────────────────────────
  
  const saveSession = useCallback(async (
    name: string,
    sessionId?: string,
    syncType: 'manual' | 'auto' = 'manual'
  ): Promise<string | null> => {
    setSaving(true);
    setError(null);
    const startTime = Date.now();
    
    try {
      const userId = await getCurrentUserId();
      const stateJson = getLocalIntakeState();
      
      if (!stateJson) {
        throw new Error('No intake state found in localStorage');
      }
      
      const sessionData = {
        name,
        state_json: stateJson,
        state_version: 'v1',
        user_id: userId,
        device_fingerprint: userId ? null : deviceFingerprint,
        last_synced_at: new Date().toISOString()
      };
      
      let result;
      const getDuration = () => Date.now() - startTime;
      
      if (sessionId) {
        // Update existing
        const { data, error: updateError } = await supabase
          .from('intake_sessions')
          .update(sessionData)
          .eq('id', sessionId)
          .select('id')
          .single();
        
        if (updateError) throw updateError;
        result = data;
        
        const duration = getDuration();
        
        // Record in sync history
        addSyncHistoryEntry({
          timestamp: new Date().toISOString(),
          sessionName: name,
          durationMs: duration,
          success: true,
          type: syncType,
        });
        
        toast({
          title: '✓ Session Synced',
          description: `"${name}" saved (${duration}ms)`,
        });
        
      } else {
        // Create new
        const { data, error: insertError } = await supabase
          .from('intake_sessions')
          .insert(sessionData)
          .select('id')
          .single();
        
        if (insertError) throw insertError;
        result = data;
        
        // Record in sync history
        addSyncHistoryEntry({
          timestamp: new Date().toISOString(),
          sessionName: name,
          durationMs: getDuration(),
          success: true,
          type: 'manual',
        });
        
        toast({
          title: '✓ Session Created',
          description: `"${name}" saved successfully`,
        });
      }
      
      setCurrentSessionId(result.id);
      await listSessions(); // Refresh list
      
      return result.id;
      
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save session';
      setError(message);
      console.error('saveSession error:', err);
      
      // Record failed sync in history
      addSyncHistoryEntry({
        timestamp: new Date().toISOString(),
        sessionName: name,
        durationMs: Date.now() - startTime,
        success: false,
        type: syncType,
      });
      
      toast({
        title: 'Save Failed',
        description: message,
        variant: 'destructive',
      });
      
      return null;
    } finally {
      setSaving(false);
    }
  }, [getCurrentUserId, deviceFingerprint, listSessions, toast, addSyncHistoryEntry]);
  
  // ────────────────────────────────────────────────────────
  // LOAD SESSION (restore to localStorage + hydrate React)
  // ────────────────────────────────────────────────────────
  
  const loadSession = useCallback(async (
    sessionId: string
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: queryError } = await supabase
        .from('intake_sessions')
        .select('id, name, state_json')
        .eq('id', sessionId)
        .single();
      
      if (queryError) throw queryError;
      
      if (!data?.state_json) {
        throw new Error('Session has no state data');
      }
      
      // Restore to localStorage
      setLocalIntakeState(data.state_json as Json);
      setCurrentSessionId(sessionId);
      
      // Emit custom event for useIntake to hydrate React state directly
      window.dispatchEvent(new CustomEvent('omni-session-loaded', {
        detail: { sessionId, state: data.state_json }
      }));
      
      toast({
        title: 'Session Loaded',
        description: `"${data.name}" restored`,
      });
      
      return true;
      
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load session';
      setError(message);
      console.error('loadSession error:', err);
      
      toast({
        title: 'Load Failed',
        description: message,
        variant: 'destructive',
      });
      
      return false;
    } finally {
      setLoading(false);
    }
  }, [toast]);
  
  // ────────────────────────────────────────────────────────
  // DELETE SESSION
  // ────────────────────────────────────────────────────────
  
  const deleteSession = useCallback(async (
    sessionId: string
  ): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('intake_sessions')
        .update({ status: 'archived' })
        .eq('id', sessionId);
      
      if (deleteError) throw deleteError;
      
      if (currentSessionId === sessionId) {
        setCurrentSessionId(null);
      }
      
      await listSessions();
      
      toast({
        title: 'Session Archived',
        description: 'Session moved to archive',
      });
      
      return true;
      
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete session';
      setError(message);
      console.error('deleteSession error:', err);
      return false;
    }
  }, [currentSessionId, listSessions, toast]);
  
  // ────────────────────────────────────────────────────────
  // DUPLICATE SESSION
  // ────────────────────────────────────────────────────────
  
  const duplicateSession = useCallback(async (
    sessionId: string,
    newName: string
  ): Promise<string | null> => {
    try {
      const { data: original, error: fetchError } = await supabase
        .from('intake_sessions')
        .select('state_json')
        .eq('id', sessionId)
        .single();
      
      if (fetchError) throw fetchError;
      
      const userId = await getCurrentUserId();
      
      const { data: newSession, error: insertError } = await supabase
        .from('intake_sessions')
        .insert({
          name: newName,
          state_json: original.state_json,
          state_version: 'v1',
          user_id: userId,
          device_fingerprint: userId ? null : deviceFingerprint,
        })
        .select('id')
        .single();
      
      if (insertError) throw insertError;
      
      await listSessions();
      
      toast({
        title: 'Session Duplicated',
        description: `Created "${newName}"`,
      });
      
      return newSession.id;
      
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to duplicate session';
      setError(message);
      console.error('duplicateSession error:', err);
      return null;
    }
  }, [getCurrentUserId, deviceFingerprint, listSessions, toast]);
  
  // ────────────────────────────────────────────────────────
  // RENAME SESSION
  // ────────────────────────────────────────────────────────
  
  const renameSession = useCallback(async (
    sessionId: string,
    newName: string
  ): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('intake_sessions')
        .update({ name: newName.trim() })
        .eq('id', sessionId);
      
      if (updateError) throw updateError;
      
      await listSessions();
      
      toast({
        title: 'Session Renamed',
        description: `Updated to "${newName.trim()}"`,
      });
      
      return true;
      
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to rename session';
      setError(message);
      console.error('renameSession error:', err);
      
      toast({
        title: 'Rename Failed',
        description: message,
        variant: 'destructive',
      });
      
      return false;
    }
  }, [listSessions, toast]);
  
  // ────────────────────────────────────────────────────────
  // AUTO-SYNC (optional - call periodically)
  // ────────────────────────────────────────────────────────
  
  const autoSync = useCallback(async (): Promise<boolean> => {
    if (!currentSessionId) return false;
    
    const session = sessions.find(s => s.id === currentSessionId);
    if (!session) return false;
    
    const result = await saveSession(session.name, currentSessionId);
    return result !== null;
  }, [currentSessionId, sessions, saveSession]);
  
  // ────────────────────────────────────────────────────────
  // MIGRATE ANONYMOUS TO USER (after login)
  // ────────────────────────────────────────────────────────
  
  const migrateAnonymousSessions = useCallback(async (): Promise<number> => {
    const userId = await getCurrentUserId();
    if (!userId) return 0;
    
    try {
      const { data, error: updateError } = await supabase
        .from('intake_sessions')
        .update({ 
          user_id: userId, 
          device_fingerprint: null 
        })
        .eq('device_fingerprint', deviceFingerprint)
        .is('user_id', null)
        .select('id');
      
      if (updateError) throw updateError;
      
      const count = data?.length || 0;
      
      if (count > 0) {
        toast({
          title: 'Sessions Migrated',
          description: `${count} session(s) linked to your account`,
        });
        await listSessions();
      }
      
      return count;
      
    } catch (err) {
      console.error('migrateAnonymousSessions error:', err);
      return 0;
    }
  }, [getCurrentUserId, deviceFingerprint, listSessions, toast]);
  
  // ────────────────────────────────────────────────────────
  // CLEAR SESSION (disconnect from Supabase session without deleting)
  // ────────────────────────────────────────────────────────
  
  const clearCurrentSession = useCallback(() => {
    setCurrentSessionId(null);
    toast({
      title: 'Session Cleared',
      description: 'Started fresh. Your saved session is still in the cloud.',
    });
  }, [setCurrentSessionId, toast]);
  
  // ────────────────────────────────────────────────────────
  // AUTO-CREATE SESSION (when parser completes and no session exists)
  // ────────────────────────────────────────────────────────
  
  const autoCreateSession = useCallback(async (): Promise<string | null> => {
    // Don't create if session already exists
    if (currentSessionId) return currentSessionId;
    
    // Check if there's local state worth saving
    const localState = getLocalIntakeState();
    if (!localState) return null;
    
    // Generate auto name: "Session - Jan 3, 2026 3:45 PM"
    const now = new Date();
    const autoName = `Session - ${now.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    })} ${now.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })}`;
    
    console.log('[useIntakeSessions] Auto-creating session:', autoName);
    
    const sessionId = await saveSession(autoName);
    
    if (sessionId) {
      toast({
        title: 'Session Created',
        description: 'Auto-sync is now active',
      });
    }
    
    return sessionId;
  }, [currentSessionId, saveSession, toast]);
  
  // ────────────────────────────────────────────────────────
  // LOAD SESSIONS ON MOUNT + AUTO-SYNC
  // ────────────────────────────────────────────────────────
  
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  
  useEffect(() => {
    listSessions();
  }, [listSessions]);
  
  // NOTE: Auto-sync is handled by SessionIndicator component to avoid duplicate syncs
  // The SessionIndicator has visibility into hasUnsavedChanges state for smarter sync decisions
  
  // ────────────────────────────────────────────────────────
  // RETURN
  // ────────────────────────────────────────────────────────
  
  return {
    // State
    sessions,
    currentSessionId,
    loading,
    saving,
    error,
    lastSyncedAt,
    syncHistory,
    
    // Actions
    listSessions,
    saveSession,
    loadSession,
    deleteSession,
    duplicateSession,
    renameSession,
    autoSync,
    autoCreateSession,
    migrateAnonymousSessions,
    clearCurrentSession,
    
    // Setters
    setCurrentSessionId,
  };
}

export default useIntakeSessions;
