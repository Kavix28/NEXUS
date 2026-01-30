/**
 * Room page component that provides collaborative coding environment.
 * Features:
 * - Real-time code synchronization
 * - Multi-cursor support
 * - Resizable panels for editor, terminal, preview
 * - Room-based collaboration
 * 
 * Rebranded to Nexus Workspace.
 */
'use client';

import {
  memo,
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Monaco } from '@monaco-editor/react';
import type * as monaco from 'monaco-editor';
import { CodeServiceMsg, RoomServiceMsg, WorkspaceServiceMsg } from '@nexus/types/message';
import type { ExecutionResult } from '@nexus/types/terminal';
import type { User } from '@nexus/types/user';
import type { NexusFile } from '@nexus/types/workspace';

import { initEditorTheme } from '@/lib/init-editor-theme';
import { userMap } from '@/lib/services/user-map';
import { getSocket } from '@/lib/socket';
import { cn, leaveRoom } from '@/lib/utils';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { CodeEditor } from '@/components/code-editor';
import { FollowUser } from '@/components/follow-user';
import { LeaveButton } from '@/components/leave-button';
import { LivePreview } from '@/components/live-preview';
import { Notepad } from '@/components/notepad';
import { RemotePointers } from '@/components/remote-pointers';
import { RunButton } from '@/components/run-button';
import { SettingsButton } from '@/components/settings-button';
import { ShareButton } from '@/components/share-button';
import { Spinner } from '@/components/spinner';
import {
  StatusBar,
  type StatusBarCursorPosition,
} from '@/components/status-bar';
import { Terminal } from '@/components/terminal';
import { Toolbar } from '@/components/toolbar';
import { UserList } from '@/components/user-list';
import { WebcamStream } from '@/components/webcam-stream';
import { WorkspaceLayout } from '@/components/workspace-layout';
import { useNexusActions } from '@/hooks/use-nexus-actions';
import { AIPanelPro } from '@/components/ai/ai-panel-pro';
import { FileTree } from '@/components/workspace/file-tree';
import { useWorkspaceStore } from '@/lib/store/workspace-store';



const MemoizedToolbar = memo(function MemoizedToolbar({
  monaco,
  editor,
  roomId,
  users,
  setOutput,
  actions,
  showNotepad,
  showTerminal,
  showWebcam,
  showLivePreview,
  setShowNotepad,
  setShowTerminal,
  setShowWebcam,
  setShowLivePreview,
}: {
  monaco: Monaco;
  editor: monaco.editor.IStandaloneCodeEditor;
  roomId: string;
  users: User[];
  setOutput: Dispatch<SetStateAction<ExecutionResult[]>>;
  actions: ReturnType<typeof useNexusActions>;
  showNotepad: boolean;
  showTerminal: boolean;
  showWebcam: boolean;
  showLivePreview: boolean;
  setShowNotepad: Dispatch<SetStateAction<boolean>>;
  setShowTerminal: Dispatch<SetStateAction<boolean>>;
  setShowWebcam: Dispatch<SetStateAction<boolean>>;
  setShowLivePreview: Dispatch<SetStateAction<boolean>>;
}) {
  return (
    <div
      className="fixed flex w-full items-center justify-between gap-x-2
        bg-[color:var(--toolbar-bg-secondary)] p-1 z-10"
    >
      <div
        className="animate-fade-in-top"
        role="group"
        aria-label="Editor Toolbar"
      >
        <Toolbar
          monaco={monaco}
          editor={editor}
          setShowNotepad={setShowNotepad}
          setShowTerminal={setShowTerminal}
          setShowWebcam={setShowWebcam}
          setShowLivePreview={setShowLivePreview}
          showNotepad={showNotepad}
          showTerminal={showTerminal}
          showWebcam={showWebcam}
          showLivePreview={showLivePreview}
          fileTree={actions.isLeftPanelOpen}
          ai={actions.isRightPanelOpen}
          toggleFileTreePanel={actions.toggleLeftPanel}
          toggleAIPanel={actions.toggleRightPanel}
        />
      </div>
      <RunButton monaco={monaco} editor={editor} setOutput={setOutput} />
      <nav aria-label="Collaboration Tools">
        <div className="flex items-center gap-x-1 sm:gap-x-2">
          <UserList users={users} />
          <ShareButton roomId={roomId} />
          <FollowUser users={users} />
          <SettingsButton monaco={monaco} editor={editor} />
          <LeaveButton />
        </div>
      </nav>
    </div>
  );
});

const MemoizedNotepad = memo(function MemoizedNotepad({
  markdown,
}: {
  markdown: string;
}) {
  return <Notepad markdown={markdown} />;
});

const MemoizedTerminal = memo(function MemoizedTerminal({
  results,
  setResults,
}: {
  results: ExecutionResult[];
  setResults: Dispatch<SetStateAction<ExecutionResult[]>>;
}) {
  return <Terminal results={results} setResults={setResults} />;
});

const MemoizedWebcamStream = memo(function MemoizedWebcamStream({
  users,
}: {
  users: User[];
}) {
  return <WebcamStream users={users} />;
});

const MemoizedLivePreview = memo(function MemoizedLivePreview({
  value,
}: {
  value: string;
}) {
  return <LivePreview value={value} />;
});

const MemoizedStatusBar = memo(function MemoizedStatusBar({
  monaco,
  editor,
  cursorPosition,
}: {
  monaco: Monaco;
  editor: monaco.editor.IStandaloneCodeEditor;
  cursorPosition: StatusBarCursorPosition;
}) {
  return (
    <StatusBar
      monaco={monaco}
      editor={editor}
      cursorPosition={cursorPosition}
    />
  );
});

export default function Room() {
  const params = useParams();
  const roomId = String(params.roomId);
  const router = useRouter();
  const socket = getSocket();
  const nexus = useNexusActions();

  useThemeColor();

  // Keep single-file legacy toggles for now to avoid breaking UI components
  // that rely on these setter props. 
  // TODO: Migration to NexusWorkspace actions.
  const [showNotepad, setShowNotepad] = useState(true);
  const [showTerminal, setShowTerminal] = useState(true);
  const [showWebcam, setShowWebcam] = useState(true);
  const [showLivePreview, setShowLivePreview] = useState(true);

  const [code, setCode] = useState<string | null>(null);
  const [monaco, setMonaco] = useState<Monaco | null>(null);
  const [editor, setEditor] =
    useState<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [cursorPosition, setCursorPosition] = useState<StatusBarCursorPosition>(
    {
      line: 1,
      column: 1,
      selected: 0,
    },
  );
  const [users, setUsers] = useState<User[]>([]);
  const [defaultCode, setDefaultCode] = useState<string | null>(null);
  const [mdContent, setMdContent] = useState<string | null>(null);
  const [output, setOutput] = useState<ExecutionResult[]>([]);

  // Room validation state
  const [roomError, setRoomError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const { setFiles, addFile } = useWorkspaceStore();

  const disconnect = useCallback(() => {

    leaveRoom();
    socket.disconnect();
  }, [socket]);

  // Memoized socket event handlers
  const handleUsersUpdate = useCallback((usersDict: Record<string, string>) => {
    userMap.clear();
    userMap.addBulk(usersDict);
    setUsers(userMap.getAll());
  }, []);

  const handleCodeReceive = useCallback((code: string) => {
    setDefaultCode(code);
  }, []);

  const handleMarkdownReceive = useCallback((md: string) => {
    setMdContent(md);
  }, []);

  const handleTerminalReceive = useCallback((result: ExecutionResult) => {
    setOutput((prev) => [...prev, result]);
  }, []);

  const handleFilesSync = useCallback((files: NexusFile[], activeId: string | null) => {
    setFiles(files);
    // If no code set yet, use the first file's content to satisfy legacy loading
    if (files.length > 0 && !defaultCode) {
      setDefaultCode(files[0].content);
      setMdContent(''); // Placeholder
    }
  }, [setFiles, defaultCode]);

  const handleFileCreate = useCallback((file: NexusFile) => {
    addFile(file);
  }, [addFile]);

  useEffect(() => {

    if (!socket.connected) {
      router.replace(`/?room=${roomId}`);
    }
    socket.emit(RoomServiceMsg.SYNC_USERS);
    socket.emit(CodeServiceMsg.SYNC_CODE);
    socket.emit(RoomServiceMsg.SYNC_MD);

    socket.on(RoomServiceMsg.SYNC_USERS, handleUsersUpdate);
    socket.on(CodeServiceMsg.SYNC_CODE, handleCodeReceive);
    socket.on(RoomServiceMsg.UPDATE_MD, handleMarkdownReceive);
    socket.on(CodeServiceMsg.UPDATE_TERM, handleTerminalReceive);
    socket.on(WorkspaceServiceMsg.SYNC_FILES, handleFilesSync);
    socket.on(WorkspaceServiceMsg.CREATE_FILE, handleFileCreate);

    // Handle room not found/expired
    socket.on(RoomServiceMsg.NOT_FOUND, () => {
      setRoomError('This room does not exist or has expired.');
      setIsValidating(false);
    });

    window.addEventListener('popstate', disconnect);

    initEditorTheme();

    return () => {
      window.removeEventListener('popstate', disconnect);
      socket.off(RoomServiceMsg.SYNC_USERS);
      socket.off(CodeServiceMsg.SYNC_CODE);
      socket.off(CodeServiceMsg.UPDATE_LANG);
      socket.off(RoomServiceMsg.UPDATE_MD);
      socket.off(CodeServiceMsg.UPDATE_TERM);
      socket.off(WorkspaceServiceMsg.SYNC_FILES);
      socket.off(WorkspaceServiceMsg.CREATE_FILE);
      socket.off(RoomServiceMsg.NOT_FOUND);
      userMap.clear();
    };

  }, [
    disconnect,
    roomId,
    router,
    socket,
    handleUsersUpdate,
    handleCodeReceive,
    handleMarkdownReceive,
    handleTerminalReceive,
  ]);

  const handleMonacoSetup = useCallback((monacoInstance: Monaco) => {
    setMonaco(monacoInstance);
  }, []);

  const handleEditorSetup = useCallback(
    (editorInstance: monaco.editor.IStandaloneCodeEditor) => {
      setEditor(editorInstance);
    },
    [],
  );

  const handleApplyAIDiff = useCallback((newCode: string) => {
    if (editor) {
      editor.setValue(newCode);
      // Editor onChange will trigger socket sync
    }
  }, [editor]);

  return (
    <main
      className="flex h-full min-w-[821px] flex-col overflow-hidden"
      aria-label="Nexus Workspace"
    >
      <RemotePointers />

      {/* TOOLBAR REGION */}
      <div
        className="h-9 flex-shrink-0 relative z-20"
        role="toolbar"
        aria-label="Nexus Controls"
      >
        {monaco && editor && (
          <MemoizedToolbar
            monaco={monaco}
            editor={editor}
            roomId={roomId || ''}
            setOutput={setOutput}
            users={users}
            actions={nexus}
            setShowNotepad={setShowNotepad}
            setShowTerminal={setShowTerminal}
            setShowWebcam={setShowWebcam}
            setShowLivePreview={setShowLivePreview}
            showNotepad={showNotepad}
            showTerminal={showTerminal}
            showWebcam={showWebcam}
            showLivePreview={showLivePreview}
          />
        )}
      </div>

      {/* WORKSPACE REGION */}
      <div className="flex-1 min-h-0 relative">
        {roomError ? (
          <div
            className="fixed left-0 top-0 flex size-full items-center justify-center p-2 z-50 bg-background/90 backdrop-blur-sm"
            role="alert"
            aria-live="assertive"
          >
            <Alert className="flex max-w-lg flex-col gap-4 border-destructive/50 bg-destructive/10">
              <div>
                <AlertTitle className="text-lg font-semibold">Room Not Available</AlertTitle>
                <AlertDescription className="text-sm text-muted-foreground mt-2">
                  {roomError}
                </AlertDescription>
              </div>
              <div className="flex gap-2 mt-2">
                <Button
                  onClick={() => router.push('/')}
                  className="flex-1"
                >
                  Create New Room
                </Button>
                <Button
                  onClick={() => router.back()}
                  variant="outline"
                  className="flex-1"
                >
                  Go Back
                </Button>
              </div>
            </Alert>
          </div>
        ) : isValidating ? (
          <div
            className="fixed left-0 top-0 flex size-full items-center justify-center p-2 z-50 bg-background/80 backdrop-blur-sm"
            role="status"
            aria-live="polite"
          >
            <Alert className="flex max-w-md gap-x-2">
              <Spinner className="size-6" />
              <div>
                <AlertTitle>Connecting to Room</AlertTitle>
                <AlertDescription>
                  Please wait while we connect you...
                </AlertDescription>
              </div>
            </Alert>
          </div>
        ) : defaultCode !== null && mdContent !== null ? (
          <WorkspaceLayout
            leftPanel={<FileTree />}
            centerPanel={
              <div className="flex h-full w-full flex-row">

                {/* Legacy Notepad integration as an overlay/side-car for now */}
                {showNotepad && (
                  <div className="w-[300px] flex-shrink-0 border-r border-border animate-fade-in-left">
                    <MemoizedNotepad markdown={mdContent} />
                  </div>
                )}

                <div className="flex-1 relative flex flex-col">
                  <div className="flex-1 relative border-t border-border">
                    <CodeEditor
                      monacoRef={handleMonacoSetup}
                      editorRef={handleEditorSetup}
                      cursorPosition={setCursorPosition}
                      defaultCode={defaultCode}
                      setCode={setCode}
                    />
                  </div>

                  {/* Webcam floating/docked inside editor region for now */}
                  {showWebcam && (
                    <div className="absolute right-4 bottom-4 w-48 z-10 animate-fade-in shadow-2xl rounded-lg overflow-hidden border border-border">
                      <MemoizedWebcamStream users={users} />
                    </div>
                  )}
                </div>

                {showLivePreview && editor && (
                  <div className="w-[400px] flex-shrink-0 border-l border-border animate-fade-in-right">
                    <MemoizedLivePreview value={code || defaultCode} />
                  </div>
                )}
              </div>
            }
            bottomPanel={
              showTerminal && (
                <MemoizedTerminal results={output} setResults={setOutput} />
              )
            }
            rightPanel={
              <AIPanelPro />
            }
          />
        ) : (
          <div
            className="fixed left-0 top-0 flex size-full items-center justify-center p-2 z-50 bg-background/80 backdrop-blur-sm"
            role="status"
            aria-live="polite"
          >
            <Alert className="flex max-w-md gap-x-2">
              <Spinner className="size-6" />
              <div>
                <AlertTitle>Initializing Nexus</AlertTitle>
                <AlertDescription>
                  Establishing collaborative environment. Please wait...
                </AlertDescription>
              </div>
            </Alert>
          </div>
        )}
      </div>

      {/* STATUS REGION */}
      {monaco && editor && (
        <div className="h-6 flex-shrink-0 border-t border-border bg-card/50">
          <MemoizedStatusBar
            monaco={monaco}
            editor={editor}
            cursorPosition={cursorPosition}
          />
        </div>
      )}
    </main>
  );
}
