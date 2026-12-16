import { useEffect, useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  RotateCcw,
  Share2,
  Download,
  Sun,
  Moon,
  Sparkles,
  MoreHorizontal,
} from 'lucide-react';
import { useContainerResponsive } from '../../hooks/useContainerResponsive';
import type { PresetId } from '../../types/studio';
import { CustomSelect, type SelectOption } from '../ui/CustomSelect';

const PRESET_OPTIONS: SelectOption<PresetId>[] = [
  { value: 'autumn-leaf', label: 'Autumn Leaf' },
  { value: 'organic-blob', label: 'Organic Blob' },
  { value: 'layered-wave', label: 'Layered Wave' },
  { value: 'geometric-badge', label: 'Geometric Badge' },
  { value: 'pulse-loader', label: 'Pulse Loader' },
];

interface HeaderBarProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  onSelectPreset: (preset: PresetId) => void;
  onReset: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onShareUrl: () => void;
  onOpenExport: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function HeaderBar({
  projectName,
  onProjectNameChange,
  onSelectPreset,
  onReset,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onShareUrl,
  onOpenExport,
  isDark,
  onToggleTheme,
}: HeaderBarProps) {
  const {
    containerRef,
    showSecondaryOnBar,
    showExtrasOnBar,
    isShortViewport,
    showMoreMenuButton,
  } = useContainerResponsive();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <header
      ref={containerRef}
      className="flex items-center justify-between gap-2 border-b px-4 py-2.5"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-2">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="hidden text-sm font-semibold tracking-tight sm:inline">
            VectorMotion
          </span>
        </div>

        <input
          type="text"
          value={projectName}
          onChange={(e) => onProjectNameChange(e.target.value)}
          aria-label="Project title"
          className="w-28 rounded-lg border px-2.5 py-1 text-xs font-medium focus:outline-none focus:ring-2 sm:w-40"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />

        {showSecondaryOnBar && (
          <div className="w-36 shrink-0">
            <CustomSelect<PresetId>
              value="autumn-leaf"
              options={PRESET_OPTIONS}
              onChange={onSelectPreset}
              ariaLabel="Load preset"
            />
          </div>
        )}

        {showExtrasOnBar && (
          <button
            type="button"
            onClick={onReset}
            title="Reset Canvas"
            className="flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {showSecondaryOnBar && (
          <div
            className="flex items-center rounded-lg border p-0.5"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="rounded-md p-1.5 transition-opacity disabled:opacity-35"
              style={{ color: 'var(--text-primary)' }}
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              className="rounded-md p-1.5 transition-opacity disabled:opacity-35"
              style={{ color: 'var(--text-primary)' }}
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {showExtrasOnBar && (
          <>
            <button
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
              className="rounded-lg border p-1.5 transition-colors"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onShareUrl}
              className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          </>
        )}

        {showMoreMenuButton && (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="More actions"
              aria-expanded={menuOpen}
              className="rounded-lg border p-1.5 transition-colors"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: menuOpen ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 z-50 mt-1.5 w-56 max-w-[calc(100vw-24px)] max-h-[calc(100vh-140px)] overflow-y-auto rounded-xl border p-2 shadow-xl space-y-1.5"
                style={{
                  backgroundColor: 'var(--bg-panel)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                {!showSecondaryOnBar && (
                  <>
                    <div className="px-1 py-1">
                      <CustomSelect<PresetId>
                        value="autumn-leaf"
                        options={PRESET_OPTIONS}
                        onChange={(p) => {
                          onSelectPreset(p);
                          setMenuOpen(false);
                        }}
                        ariaLabel="Load preset"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onUndo();
                          setMenuOpen(false);
                        }}
                        disabled={!canUndo}
                        className="flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs disabled:opacity-35"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        Undo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onRedo();
                          setMenuOpen(false);
                        }}
                        disabled={!canRedo}
                        className="flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs disabled:opacity-35"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <Redo2 className="h-3.5 w-3.5" />
                        Redo
                      </button>
                    </div>
                  </>
                )}

                {!showExtrasOnBar && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onShareUrl();
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:opacity-80"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      Share URL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleTheme();
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:opacity-80"
                    >
                      {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                      {isDark ? 'Light Mode' : 'Dark Mode'}
                    </button>
                    {!isShortViewport && (
                      <button
                        type="button"
                        onClick={() => {
                          onReset();
                          setMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:opacity-80"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset Canvas
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onOpenExport}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
          style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
