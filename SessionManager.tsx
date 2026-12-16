import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { FolderOpen, Plus, Loader2, Copy, Trash2, MoreVertical, Droplets, CircleDot, Pencil, Check, X } from 'lucide-react';
import { useIntakeSessions, IntakeSession } from '@/hooks/useIntakeSessions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

interface SessionManagerProps {
  onClose?: () => void;
}

export function SessionManager({ onClose }: SessionManagerProps) {
  const {
    sessions,
    currentSessionId,
    loading,
    loadSession,
    deleteSession,
    duplicateSession,
    renameSession,
  } = useIntakeSessions();

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [duplicatingSession, setDuplicatingSession] = useState<IntakeSession | null>(null);
  const [deletingSession, setDeletingSession] = useState<IntakeSession | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  // Focus input when editing starts
  useEffect(() => {
    if (editingSessionId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingSessionId]);

  const handleNewSession = () => {
    localStorage.removeItem('omni-intake-v1');
    window.location.reload();
  };

  const handleDuplicate = async (session: IntakeSession) => {
    const newName = `${session.name} (Copy)`;
    await duplicateSession(session.id, newName);
    setDuplicatingSession(null);
  };

  const handleDelete = async (session: IntakeSession) => {
    await deleteSession(session.id);
    setDeletingSession(null);
  };

  const startEditing = (session: IntakeSession) => {
    setEditingSessionId(session.id);
    setEditName(session.name);
  };

  const cancelEditing = () => {
    setEditingSessionId(null);
    setEditName('');
  };

  const saveEdit = async () => {
    if (!editingSessionId || !editName.trim()) {
      cancelEditing();
      return;
    }
    await renameSession(editingSessionId, editName.trim());
    cancelEditing();
  };

  const getStatusBadge = (status: IntakeSession['status']) => {
    switch (status) {
      case 'complete':
        return <Badge variant="default" className="bg-green-600/20 text-green-400 border-green-600/50">Complete</Badge>;
      case 'submitted':
        return <Badge variant="default" className="bg-blue-600/20 text-blue-400 border-blue-600/50">Submitted</Badge>;
      case 'archived':
        return <Badge variant="secondary">Archived</Badge>;
      default:
        return <Badge variant="outline" className="text-muted-foreground">Draft</Badge>;
    }
  };

  const getCompletionCount = (session: IntakeSession): string => {
    const total = 5;
    let completed = 0;
    if (session.crm_parsed) completed++;
    if (session.panel_parsed) completed++;
    if (session.pool_stats_parsed) completed++;
    if (session.equipment_parsed) completed++;
    if (session.site_intel_complete) completed++;
    return `${completed}/${total} sections`;
  };

  return (
    <>
      <Card className="w-full max-w-2xl bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FolderOpen className="h-5 w-5 text-primary" />
            My Sessions
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSaveDialog(true)}>
              Save Current
            </Button>
            <Button size="sm" onClick={handleNewSession}>
              <Plus className="h-4 w-4 mr-1" />
              New Session
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FolderOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No saved sessions yet</p>
              <p className="text-sm">Save your current work to access it later</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-2">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className={`p-3 rounded-lg border transition-colors ${
                      currentSessionId === session.id
                        ? 'bg-primary/10 border-primary/50'
                        : 'bg-muted/30 border-border hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {editingSessionId === session.id ? (
                            <div className="flex items-center gap-1 flex-1">
                              <Input
                                ref={editInputRef}
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEdit();
                                  if (e.key === 'Escape') cancelEditing();
                                }}
                                className="h-7 text-sm"
                              />
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={saveEdit}>
                                <Check className="h-4 w-4 text-green-500" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={cancelEditing}>
                                <X className="h-4 w-4 text-muted-foreground" />
                              </Button>
                            </div>
                          ) : (
                            <>
                              <span className="font-medium truncate">{session.name}</span>
                              {getStatusBadge(session.status)}
                              {currentSessionId === session.id && (
                                <Badge variant="outline" className="text-primary border-primary/50 text-[10px]">
                                  Active
                                </Badge>
                              )}
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {session.pool_gallons && (
                            <span className="flex items-center gap-1">
                              <Droplets className="h-3 w-3" />
                              {session.pool_gallons.toLocaleString()} gal
                            </span>
                          )}
                          {session.has_spa && (
                            <span className="flex items-center gap-1">
                              <CircleDot className="h-3 w-3" />
                              + Spa
                            </span>
                          )}
                          <span>•</span>
                          <span>{getCompletionCount(session)}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {session.client_name && <span className="mr-2">{session.client_name}</span>}
                          {session.city && <span className="mr-2">• {session.city}</span>}
                          <span>• Updated {format(new Date(session.updated_at), 'MMM d, h:mm a')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => loadSession(session.id)}
                          disabled={currentSessionId === session.id}
                        >
                          Load
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => startEditing(session)}>
                              <Pencil className="h-4 w-4 mr-2" />
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDuplicatingSession(session)}>
                              <Copy className="h-4 w-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => setDeletingSession(session)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <SaveSessionDialog 
        open={showSaveDialog} 
        onOpenChange={setShowSaveDialog}
      />

      {/* Duplicate Confirmation */}
      <AlertDialog open={!!duplicatingSession} onOpenChange={() => setDuplicatingSession(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Duplicate Session?</AlertDialogTitle>
            <AlertDialogDescription>
              Create a copy of "{duplicatingSession?.name}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => duplicatingSession && handleDuplicate(duplicatingSession)}>
              Duplicate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingSession} onOpenChange={() => setDeletingSession(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive Session?</AlertDialogTitle>
            <AlertDialogDescription>
              This will archive "{deletingSession?.name}". It can be restored later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deletingSession && handleDelete(deletingSession)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Archive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
