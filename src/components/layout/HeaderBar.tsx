import {
  Undo2,
  Redo2,
  RotateCcw,
  Share2,
  Download,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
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
  return (
    <header
      className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">
            VectorMotion
          </span>
        </div>

        <input
          type="text"
          value={projectName}
          onChange={(e) => onProjectNameChange(e.target.value)}
          aria-label="Project title"
          className="w-36 rounded-lg border px-2.5 py-1 text-xs font-medium focus:outline-none focus:ring-2 sm:w-44"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />

        <div className="w-40">
          <CustomSelect<PresetId>
            value="autumn-leaf"
            options={PRESET_OPTIONS}
            onChange={onSelectPreset}
            ariaLabel="Load preset"
          />
        </div>

        <button
          type="button"
          onClick={onReset}
          title="Reset Canvas"
          className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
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
          <span className="hidden sm:inline">Share</span>
        </button>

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
