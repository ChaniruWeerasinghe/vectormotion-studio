import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { HeaderBar } from './components/layout/HeaderBar';
import { MotionSidebar } from './components/layout/MotionSidebar';
import { PhysicsStageOverlay } from './components/layout/PhysicsStageOverlay';
import { ShapeSidebar } from './components/layout/ShapeSidebar';
import { ViewportStage } from './components/layout/ViewportStage';
import { ExportModal } from './components/modals/ExportModal';
import { Toast, type ToastMessage } from './components/ui/Toast';
import {
  getInitialHistoryState,
  studioReducer,
} from './state/studioReducer';
import {
  encodeStateToHash,
  saveStateToStorage,
} from './state/urlSerializer';
import type { PresetId, StudioState } from './types/studio';

export function App() {
  const [history, dispatch] = useReducer(
    studioReducer,
    undefined,
    getInitialHistoryState
  );
  const state = history.present;

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vm_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [gustSignal, setGustSignal] = useState(0);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), text, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('vm_theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    saveStateToStorage(state);
  }, [state]);

  const updateState = useCallback(
    (updater: (prev: StudioState) => StudioState, recordHistory = true) => {
      dispatch({ type: 'UPDATE', updater, recordHistory });
    },
    []
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          dispatch({ type: 'REDO' });
        } else {
          dispatch({ type: 'UNDO' });
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        dispatch({ type: 'REDO' });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleShareUrl = async () => {
    try {
      const hash = encodeStateToHash(state);
      if (!hash) {
        showToast('Could not encode state to URL', 'error');
        return;
      }
      window.history.replaceState(null, '', hash);
      await navigator.clipboard.writeText(window.location.href);
      showToast('Shareable URL copied to clipboard');
    } catch {
      showToast('URL updated in address bar', 'success');
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      <HeaderBar
        projectName={state.projectName}
        onProjectNameChange={(name) =>
          updateState((prev) => ({ ...prev, projectName: name }))
        }
        onSelectPreset={(presetId: PresetId) => {
          dispatch({ type: 'LOAD_PRESET', presetId });
          showToast('Preset loaded');
        }}
        onReset={() => {
          dispatch({ type: 'RESET_CANVAS' });
          showToast('Canvas reset to default');
        }}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={() => dispatch({ type: 'UNDO' })}
        onRedo={() => dispatch({ type: 'REDO' })}
        onShareUrl={handleShareUrl}
        onOpenExport={() => setExportOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="grid flex-1 grid-cols-1 lg:grid-cols-[320px_1fr_320px] lg:overflow-hidden">
        <aside
          className="border-b p-4 lg:overflow-y-auto lg:border-b-0 lg:border-r"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <ShapeSidebar
            state={state}
            onUpdate={updateState}
            onNotify={showToast}
          />
        </aside>

        <section
          className="relative flex min-h-[420px] flex-col lg:overflow-hidden"
          style={{ backgroundColor: 'var(--bg-elevated)' }}
        >
          <ViewportStage
            state={state}
            svgRef={svgRef}
            onUpdate={updateState}
            physicsOverlay={
              <PhysicsStageOverlay state={state} gustSignal={gustSignal} />
            }
          />
        </section>

        <aside
          className="border-t p-4 lg:overflow-y-auto lg:border-t-0 lg:border-l"
          style={{
            backgroundColor: 'var(--bg-panel)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <MotionSidebar
            state={state}
            onUpdate={updateState}
            onTriggerGust={() => setGustSignal((g) => g + 1)}
          />
        </aside>
      </main>

      {exportOpen && (
        <ExportModal
          state={state}
          onUpdate={updateState}
          onClose={() => setExportOpen(false)}
          onNotify={showToast}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
