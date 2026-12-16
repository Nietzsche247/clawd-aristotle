import { useState, useEffect, useRef, useCallback } from 'react';
import { formatDistanceToNow, format } from 'date-fns';
import { Save, FolderOpen, Loader2, X, Check, CloudOff, History, CheckCircle, XCircle } from 'lucide-react';
import { useIntakeSessions } from '@/hooks/useIntakeSessions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { SaveSessionDialog } from './SaveSessionDialog';

const AUTO_SAVE_INTERVAL_MS = 120000; // 2 minutes - reduced frequency to avoid interruptions

interface SessionIndicatorProps {
  onOpenSessions?: () => void;
}

export function SessionIndicator({ onOpenSessions }: SessionIndicatorProps) {
  const { 
    currentSessionId, 
    sessions, 
    saving, 
    autoSync, 
    lastSyncedAt,
    clearCurrentSession,
    saveSession,
    syncHistory
  } = useIntakeSessions();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [syncStatusText, setSyncStatusText] = useState<string | null>(null);
  const lastSyncRef = useRef<string | null>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  // Track localStorage changes to detect unsaved changes
  useEffect(() => {
    const checkForChanges = () => {
      const currentState = localStorage.getItem('omni-intake-v1');
      if (currentSessionId && currentState !== lastSyncRef.current) {
        setHasUnsavedChanges(true);
      }
    };

    // Check periodically - reduced frequency to avoid UI interruptions
    const interval = setInterval(checkForChanges, 30000);
    
    // Also listen for storage events
    window.addEventListener('storage', checkForChanges);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', checkForChanges);
    };
  }, [currentSessionId]);

  // Reset unsaved changes after sync
  useEffect(() => {
    if (!saving && currentSessionId) {
      lastSyncRef.current = localStorage.getItem('omni-intake-v1');
      setHasUnsavedChanges(false);
    }
  }, [saving, currentSessionId]);

  // Update sync status text
  useEffect(() => {
    if (saving) {
      setSyncStatusText('Syncing...');
      return;
    }
    
    if (lastSyncedAt) {
      const updateText = () => {
        try {
          const distance = formatDistanceToNow(new Date(lastSyncedAt), { addSuffix: true });
          setSyncStatusText(`Synced ${distance}`);
        } catch {
          setSyncStatusText('Synced');
        }
      };
      
      updateText();
      const interval = setInterval(updateText, 60000); // Update every minute
      return () => clearInterval(interval);
    } else if (currentSessionId && !hasUnsavedChanges) {
      setSyncStatusText('Synced');
    } else {
      setSyncStatusText(null);
    }
  }, [saving, lastSyncedAt, currentSessionId, hasUnsavedChanges]);

  // Auto-save every 30 seconds when a session is active
  const performAutoSave = useCallback(async () => {
    if (currentSessionId && hasUnsavedChanges && !saving) {
      console.log('[SessionIndicator] Auto-saving session...');
      await autoSync();
    }
  }, [currentSessionId, hasUnsavedChanges, saving, autoSync]);

  useEffect(() => {
    // Clear any existing timer
    if (autoSaveTimerRef.current) {
      clearInterval(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }

    // Only set up auto-save when there's an active session
    if (currentSessionId) {
      autoSaveTimerRef.current = setInterval(() => {
        performAutoSave();
      }, AUTO_SAVE_INTERVAL_MS);
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearInterval(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [currentSessionId, performAutoSave]);

  const handleQuickSave = async () => {
    if (currentSession) {
      const success = await autoSync();
      if (success) {
        setHasUnsavedChanges(false);
      }
    } else {
      setShowSaveDialog(true);
    }
  };

  const handleClearClick = () => {
    if (hasUnsavedChanges) {
      setShowClearConfirm(true);
    } else {
      clearCurrentSession();
    }
  };

  const handleConfirmClear = () => {
    setShowClearConfirm(false);
    clearCurrentSession();
  };

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        {/* Session Name Badge with Sync Status */}
        {currentSession ? (
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge 
                  variant="outline" 
                  className={`relative flex items-center gap-1.5 px-2 py-1 cursor-pointer hover:bg-muted/50 ${
                    hasUnsavedChanges ? 'border-amber-500/50 text-amber-400' : 'border-primary/30'
                  }`}
                  onClick={onOpenSessions}
                >
                  {/* Pulsing unsaved indicator dot */}
                  {hasUnsavedChanges && !saving && (
                    <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
                    </span>
                  )}
                  {saving ? (
                    <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
                  ) : hasUnsavedChanges ? (
                    <CloudOff className="h-3 w-3 text-amber-400" />
                  ) : (
                    <Check className="h-3 w-3 text-green-400" />
                  )}
                  <span className="max-w-[120px] truncate text-xs">{currentSession.name}</span>
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-xs">
                  <div className="font-medium">{currentSession.name}</div>
                  {syncStatusText && (
                    <div className="text-muted-foreground">{syncStatusText}</div>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
            
            {/* Clear Session Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 text-muted-foreground hover:text-foreground"
                  onClick={handleClearClick}
                >
                  <X className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Start fresh (keeps saved session)</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <Badge 
            variant="outline" 
            className="flex items-center gap-1.5 px-2 py-1 text-muted-foreground cursor-pointer hover:bg-muted/50"
            onClick={onOpenSessions}
          >
            <FolderOpen className="h-3 w-3" />
            <span className="text-xs">Unsaved</span>
          </Badge>
        )}

        {/* Sync Now / Save Button - More prominent when unsaved changes exist */}
        {currentSession && hasUnsavedChanges ? (
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2.5 gap-1.5 text-xs border-amber-500/50 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300"
            onClick={handleQuickSave}
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <Save className="h-3 w-3" />
                Sync Now
              </>
            )}
          </Button>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={handleQuickSave}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {currentSession ? 'Save changes' : 'Save session'}
            </TooltipContent>
          </Tooltip>
        )}

        {/* Open Sessions Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onOpenSessions}
            >
              <FolderOpen className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Open sessions</TooltipContent>
        </Tooltip>

        {/* Sync History Popover */}
        {syncHistory.length > 0 && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
              >
                <History className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-0" align="end">
              <div className="px-3 py-2 border-b border-border">
                <h4 className="text-sm font-medium">Sync History</h4>
                <p className="text-xs text-muted-foreground">Last 5 sync operations</p>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {syncHistory.map((entry) => (
                  <div 
                    key={entry.id} 
                    className="flex items-start gap-2 px-3 py-2 border-b border-border/50 last:border-0"
                  >
                    {entry.success ? (
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium truncate">
                          {entry.sessionName}
                        </span>
                        <Badge 
                          variant="outline" 
                          className={`text-[10px] px-1 py-0 h-4 ${
                            entry.type === 'auto' 
                              ? 'bg-blue-500/10 text-blue-500 border-blue-500/30' 
                              : 'bg-primary/10 text-primary border-primary/30'
                          }`}
                        >
                          {entry.type}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>{format(new Date(entry.timestamp), 'h:mm:ss a')}</span>
                        <span>{entry.durationMs}ms</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}

        <SaveSessionDialog
          open={showSaveDialog}
          onOpenChange={setShowSaveDialog}
        />

        {/* Clear Session Confirmation Dialog */}
        <AlertDialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
              <AlertDialogDescription>
                You have unsaved changes that will be lost. The session "{currentSession?.name}" will remain saved in the cloud, but your recent changes won't be included.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col sm:flex-row gap-2">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  setShowClearConfirm(false);
                  if (currentSession) {
                    await saveSession(currentSession.name, currentSession.id);
                  }
                  clearCurrentSession();
                }}
                className="bg-primary"
              >
                Save & Clear
              </AlertDialogAction>
              <AlertDialogAction 
                onClick={handleConfirmClear}
                className="bg-destructive hover:bg-destructive/90"
              >
                Clear Anyway
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}
