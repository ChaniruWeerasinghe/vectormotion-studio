import { Check } from 'lucide-react';

interface CustomCheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function CustomCheckbox({
  label,
  checked,
  onChange,
}: CustomCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between py-0.5 text-left text-xs focus:outline-none"
    >
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors"
        style={{
          backgroundColor: checked ? 'var(--accent-primary)' : 'var(--bg-input)',
          borderColor: checked ? 'var(--accent-primary)' : 'var(--border-strong)',
          color: 'var(--accent-contrast)',
        }}
      >
        {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
      </span>
    </button>
  );
}
