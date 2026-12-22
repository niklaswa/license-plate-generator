import { PlateCanvas } from '@/components/PlateCanvas';
import type { PlateConfig } from '@/lib/plate/types';

interface Props {
  type: 'radio' | 'checkbox';
  name?: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** The plate as it would look with this option. */
  preview: PlateConfig;
  /** Shows a larger section instead of the whole plate, for small details. */
  zoomed?: boolean;
}

/** A choice with a picture of the result. */
export function PreviewOption({ type, name, label, checked, onChange, preview, zoomed }: Props) {
  return (
    <label className="cursor-pointer rounded-lg border border-line bg-field p-2 text-sm transition-colors duration-200 hover:border-muted has-checked:border-accent has-checked:outline-1 has-checked:outline-accent has-focus-visible:outline-3">
      {type === 'radio' && (
        <input type="radio" name={name} checked={checked} onChange={() => onChange(true)} className="sr-only" />
      )}
      <PlateCanvas
        config={preview}
        scale={zoomed ? 1.6 : 1}
        className={zoomed ? 'h-18 w-full rounded-r-sm mask-l-from-65% object-cover object-right' : 'h-12 w-full object-contain'}
      />
      <span className="mt-2 flex items-center gap-2">
        {type === 'checkbox' && (
          <input
            type="checkbox"
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            className="size-4 shrink-0 cursor-pointer accent-accent outline-none"
          />
        )}
        {label}
      </span>
    </label>
  );
}
