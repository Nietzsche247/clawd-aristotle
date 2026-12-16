import { useEffect, useRef } from 'react';
import { useIntakeSessions } from './useIntakeSessions';

// Accept any string status - we check for success/complete patterns
type StatusValue = string;

interface ParserStatuses {
  crmStatus: StatusValue;
  panelStatus: StatusValue;
  equipmentStatus: StatusValue;
  poolStatsStatus: StatusValue;
  siteIntelStatus: StatusValue;
}

// Check if a status indicates completion
const isCompleted = (status: StatusValue): boolean => {
  return status === 'success' || status === 'complete' || status === 'approved';
};

/**
 * Hook that automatically creates a session when any parser completes successfully
 * and no session currently exists. This enables auto-sync to start immediately.
 */
export function useAutoSessionCreation(statuses: ParserStatuses) {
  const { currentSessionId, autoCreateSession, saving } = useIntakeSessions();
  
  // Track previous statuses to detect transitions to 'success'/'complete'
  const prevStatusesRef = useRef<ParserStatuses | null>(null);
  const isCreatingRef = useRef(false);
  
  useEffect(() => {
    // Skip if already has a session or currently creating/saving
    if (currentSessionId || isCreatingRef.current || saving) {
      prevStatusesRef.current = statuses;
      return;
    }
    
    const prev = prevStatusesRef.current;
    
    // Check if any parser just transitioned to success/complete/approved
    const justCompleted = (
      // CRM parser completed
      (isCompleted(statuses.crmStatus) && !isCompleted(prev?.crmStatus || '')) ||
      // Panel parser completed
      (isCompleted(statuses.panelStatus) && !isCompleted(prev?.panelStatus || '')) ||
      // Equipment parser completed
      (isCompleted(statuses.equipmentStatus) && !isCompleted(prev?.equipmentStatus || '')) ||
      // Pool stats parser completed
      (isCompleted(statuses.poolStatsStatus) && !isCompleted(prev?.poolStatsStatus || '')) ||
      // Site intelligence completed
      (isCompleted(statuses.siteIntelStatus) && !isCompleted(prev?.siteIntelStatus || ''))
    );
    
    if (justCompleted) {
      console.log('[useAutoSessionCreation] Parser completed, auto-creating session...');
      isCreatingRef.current = true;
      
      autoCreateSession().finally(() => {
        isCreatingRef.current = false;
      });
    }
    
    // Update previous statuses
    prevStatusesRef.current = statuses;
  }, [
    statuses.crmStatus,
    statuses.panelStatus,
    statuses.equipmentStatus,
    statuses.poolStatsStatus,
    statuses.siteIntelStatus,
    currentSessionId,
    autoCreateSession,
    saving
  ]);
}
