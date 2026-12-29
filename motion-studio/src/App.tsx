import React, { useEffect } from 'react';
import { TopBar } from './studio/TopBar';
import { StylesView } from './studio/StylesView';
import { MotionsView } from './studio/MotionsView';
import { LibraryView } from './studio/LibraryView';
import { EditorView } from './studio/EditorView';
import { ProjectModal } from './studio/ProjectModal';
import { useStudioStore } from './studio/store';

export const App: React.FC = () => {
  const {
    mode,
    playing,
    setPlaying,
    undo,
    redo,
    deleteSelected,
    loadInitial,
    applyExternalUpdate,
    toast,
    clearToast,
  } = useStudioStore();

  useEffect(() => {
    loadInitial();

    const es = new EventSource('/api/project/events');
    es.addEventListener('external-update', (ev) => {
      try {
        const data = JSON.parse((ev as MessageEvent).data);
        applyExternalUpdate(data);
      } catch {
        // ignore
      }
    });
    return () => {
      es.close();
    };
  }, [loadInitial, applyExternalUpdate]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      if (isInput) return;

      if (e.code === 'Space' && mode === 'editor') {
        e.preventDefault();
        setPlaying(!playing);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && mode === 'editor') {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, playing, setPlaying, undo, redo, deleteSelected]);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <TopBar />
      {mode === 'styles' ? (
        <StylesView />
      ) : mode === 'motions' ? (
        <MotionsView />
      ) : mode === 'library' ? (
        <LibraryView />
      ) : (
        <EditorView />
      )}
      <ProjectModal />

      {toast ? (
        <div
          onClick={clearToast}
          style={{
            position: 'fixed',
            top: 66,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '8px 16px',
            borderRadius: 999,
            background:
              toast.kind === 'error'
                ? 'rgba(248, 113, 113, 0.94)'
                : toast.kind === 'warn'
                ? 'rgba(245, 184, 46, 0.94)'
                : toast.kind === 'success'
                ? 'rgba(45, 212, 191, 0.95)'
                : 'rgba(32, 38, 48, 0.95)',
            color: toast.kind === 'info' ? '#f4f6fa' : '#0b1116',
            fontWeight: 800,
            fontSize: 12,
            border: '1px solid rgba(255,255,255,0.2)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
            cursor: 'pointer',
            zIndex: 200,
          }}
        >
          {toast.message}
        </div>
      ) : null}
    </div>
  );
};

export default App;
