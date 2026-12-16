interface RangeSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

export function RangeSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: RangeSliderProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span
          className="font-mono text-[11px] tabular-nums"
          style={{ color: 'var(--text-primary)' }}
        >
          {Number.isInteger(step) ? value : value.toFixed(2).replace(/\.?0+$/, '')}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-lg accent-zinc-900 dark:accent-zinc-100"
        style={{ backgroundColor: 'var(--border-subtle)' }}
      />
    </div>
  );
}
