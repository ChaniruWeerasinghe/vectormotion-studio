import { useMemo, useState } from 'react';
import { Copy, Download, X, Image as ImageIcon } from 'lucide-react';
import { generatePhysicsHtmlBundle } from '../../engine/export/bundleGenerator';
import { toReactComponent } from '../../engine/export/jsxTransformer';
import { exportRasterImage } from '../../engine/export/rasterExporter';
import {
  serializeStudioSvg,
  toCssDataUri,
} from '../../engine/export/svgSerializer';
import type { StudioState } from '../../types/studio';

type ExportTab = 'svg' | 'tsx' | 'css' | 'html' | 'raster';

interface ExportModalProps {
  state: StudioState;
  onUpdate: (updater: (prev: StudioState) => StudioState) => void;
  onClose: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export function ExportModal({
  state,
  onUpdate,
  onClose,
  onNotify,
}: ExportModalProps) {
  const [tab, setTab] = useState<ExportTab>('svg');
  const [rasterScale, setRasterScale] = useState<1 | 2 | 4>(2);

  const svgCode = useMemo(() => serializeStudioSvg(state), [state]);
  const tsxCode = useMemo(
    () => toReactComponent(svgCode, state.projectName),
    [svgCode, state.projectName]
  );
  const cssCode = useMemo(() => toCssDataUri(svgCode), [svgCode]);
  const htmlCode = useMemo(() => generatePhysicsHtmlBundle(state), [state]);

  const activeCode =
    tab === 'svg'
      ? svgCode
      : tab === 'tsx'
        ? tsxCode
        : tab === 'css'
          ? cssCode
          : htmlCode;

  const safeSlug =
    state.projectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'vectormotion';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      onNotify('Copied to clipboard');
    } catch {
      onNotify('Clipboard access denied', 'error');
    }
  };

  const handleDownloadFile = () => {
    const ext =
      tab === 'svg' ? 'svg' : tab === 'tsx' ? 'tsx' : tab === 'html' ? 'html' : 'css';
    const mime =
      tab === 'svg'
        ? 'image/svg+xml'
        : tab === 'html'
          ? 'text/html'
          : 'text/plain';
    const blob = new Blob([activeCode], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${safeSlug}.${ext}`);
  };

  const handleRasterDownload = async (format: 'png' | 'webp') => {
    try {
      await exportRasterImage(
        svgCode,
        state.viewport.viewBoxWidth,
        state.viewport.viewBoxHeight,
        rasterScale,
        format,
        `${safeSlug}-${rasterScale}x`
      );
      onNotify(`Downloaded ${safeSlug}-${rasterScale}x.${format}`);
    } catch {
      onNotify(`Failed to export ${format.toUpperCase()}`, 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-strong)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 className="text-sm font-semibold">Export & Optimize</h2>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Production-ready SVG, React TSX, CSS Data URI, Physics HTML & Raster
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-lg p-1.5 opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optimizer Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2">
            <span style={{ color: 'var(--text-secondary)' }}>Precision:</span>
            {([1, 2, 3] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    optimizer: { ...prev.optimizer, precision: p },
                  }))
                }
                className="rounded px-2 py-0.5 font-mono text-[11px]"
                style={{
                  backgroundColor:
                    state.optimizer.precision === p
                      ? 'var(--accent-primary)'
                      : 'var(--bg-input)',
                  color:
                    state.optimizer.precision === p
                      ? 'var(--accent-contrast)'
                      : 'var(--text-primary)',
                }}
              >
                {p}dp
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={state.optimizer.pruneDefs}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    optimizer: { ...prev.optimizer, pruneDefs: e.target.checked },
                  }))
                }
                className="h-3.5 w-3.5 accent-indigo-600"
              />
              <span>Prune unused &lt;defs&gt;</span>
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={state.optimizer.minified}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    optimizer: { ...prev.optimizer, minified: e.target.checked },
                  }))
                }
                className="h-3.5 w-3.5 accent-indigo-600"
              />
              <span>Minify</span>
            </label>
          </div>
        </div>

        {/* Tabs */}
        <div
          className="flex gap-1 border-b px-5 pt-2"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {(
            [
              ['svg', 'SVG'],
              ['tsx', 'React / TSX'],
              ['css', 'CSS Data URI'],
              ['html', 'HTML Physics'],
              ['raster', 'PNG / WebP'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className="border-b-2 px-3 py-2 text-xs font-medium transition-colors"
              style={{
                borderColor: tab === id ? 'var(--accent-primary)' : 'transparent',
                color: tab === id ? 'var(--accent-primary)' : 'var(--text-muted)',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-5">
          {tab === 'raster' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-xs">
                <span style={{ color: 'var(--text-secondary)' }}>Resolution Scale:</span>
                {([1, 2, 4] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRasterScale(s)}
                    className="rounded-lg border px-3 py-1 font-mono text-xs"
                    style={{
                      backgroundColor:
                        rasterScale === s ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor:
                        rasterScale === s
                          ? 'var(--accent-primary)'
                          : 'var(--border-subtle)',
                      color:
                        rasterScale === s
                          ? 'var(--accent-primary)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {s}x ({state.viewport.viewBoxWidth * s}×{state.viewport.viewBoxHeight * s})
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleRasterDownload('png')}
                  className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  <ImageIcon className="h-4 w-4" />
                  Download PNG ({rasterScale}x)
                </button>
                <button
                  type="button"
                  onClick={() => handleRasterDownload('webp')}
                  className="flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <ImageIcon className="h-4 w-4" />
                  Download WebP ({rasterScale}x)
                </button>
              </div>
            </div>
          ) : (
            <pre
              className="max-h-80 overflow-auto rounded-xl border p-4 font-mono text-[11px] leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <code>{activeCode}</code>
            </pre>
          )}
        </div>

        {/* Footer */}
        {tab !== 'raster' && (
          <div
            className="flex items-center justify-end gap-2 border-t px-5 py-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Code
            </button>
            <button
              type="button"
              onClick={handleDownloadFile}
              className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Download className="h-3.5 w-3.5" />
              Download File
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
