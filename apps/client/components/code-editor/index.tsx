import {
  memo,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import Editor, { type Monaco } from '@monaco-editor/react';
import type * as monaco from 'monaco-editor';
import { useTheme } from 'next-themes';
import {
  CodeServiceMsg,
  RoomServiceMsg,
  ScrollServiceMsg,
} from '@nexus/types/message';
import type { Cursor, EditOp } from '@nexus/types/operation';
import type { Scroll } from '@nexus/types/scroll';
import { getSocket } from '@/lib/socket';
import type { StatusBarCursorPosition } from '@/components/status-bar';
import { LoadingCard } from './components/loading-card';
import * as codeService from './service/code-service';
import * as cursorService from './service/cursor-service';
import * as editorService from './service/editor-service';
import * as scrollService from './service/scroll-service';
import { useWorkspaceStore } from '@/lib/store/workspace-store';
import { getEditorModelManager } from '@/lib/editor/model-manager';

interface CodeEditorProps {
  monacoRef: (monaco: Monaco) => void;
  editorRef: (editor: monaco.editor.IStandaloneCodeEditor) => void;
  cursorPosition: Dispatch<SetStateAction<StatusBarCursorPosition>>;
  defaultCode?: string;
  setCode: (code: string) => void;
}

const CodeEditor = memo(function CodeEditor({
  monacoRef,
  editorRef,
  cursorPosition,
  defaultCode,
  setCode,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const socket = getSocket();
  const { files, activeFileId, updateFileContent } = useWorkspaceStore();

  const editorInstanceRef =
    useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoInstanceRef = useRef<Monaco | null>(null);
  const modelManagerRef =
    useRef<ReturnType<typeof getEditorModelManager> | null>(null);
  const skipUpdateRef = useRef(false);
  const disposablesRef = useRef<monaco.IDisposable[]>([]);

  const [theme, setTheme] = useState('vs-dark');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTheme(resolvedTheme === 'dark' ? 'vs-dark' : 'light');
  }, [resolvedTheme]);

  useEffect(() => {
    if (!ready || !activeFileId || !modelManagerRef.current) return;

    const file = files.find((f) => f.fileId === activeFileId);
    if (!file) return;

    modelManagerRef.current.getOrCreateModel(
      file.fileId,
      file.content,
      file.language,
      file.name,
      'workspace-1',
    );

    modelManagerRef.current.switchToModel(file.fileId);
  }, [activeFileId, files, ready]);

  useEffect(() => {
    if (!ready) return;

    socket.on(CodeServiceMsg.UPDATE_CODE, (op: EditOp) =>
      codeService.updateCode(op, editorInstanceRef, skipUpdateRef),
    );
    socket.on(CodeServiceMsg.UPDATE_CURSOR, (id: string, cursor: Cursor) =>
      cursorService.updateCursor(id, cursor, editorInstanceRef, monacoInstanceRef),
    );
    socket.on(ScrollServiceMsg.UPDATE_SCROLL, (id: string, scroll: Scroll) =>
      scrollService.updateScroll(editorInstanceRef, id, scroll),
    );
    socket.on(RoomServiceMsg.LEAVE, (id: string) =>
      cursorService.removeCursor(id),
    );

    return () => {
      socket.removeAllListeners();
    };
  }, [ready, socket]);

  useEffect(() => {
    return () => {
      // Cleanup all disposables on unmount
      disposablesRef.current.forEach((disposable) => disposable.dispose());
      disposablesRef.current = [];
    };
  }, []);

  const handleMount = (
    editor: monaco.editor.IStandaloneCodeEditor,
    monaco: Monaco,
  ) => {
    editorInstanceRef.current = editor;
    monacoInstanceRef.current = monaco;

    editorRef(editor);
    monacoRef(monaco);

    editorService.handleOnMount(
      editor,
      monaco,
      disposablesRef,
      cursorPosition,
      defaultCode,
    );

    const manager = getEditorModelManager();
    manager.initialize(monaco, editor);
    modelManagerRef.current = manager;

    setReady(true);
  };

  return (
    <Editor
      theme={theme}
      loading={<LoadingCard />}
      beforeMount={editorService.handleBeforeMount}
      onMount={handleMount}
      onChange={(value) => {
        if (!activeFileId) return;
        updateFileContent(activeFileId, value ?? '');
        setCode(value ?? '');
      }}
    />
  );
});

export { CodeEditor };
