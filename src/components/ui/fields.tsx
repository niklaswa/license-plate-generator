import { useId, type ReactNode } from 'react';

const CONTROL =
  'h-11 w-full rounded-lg border border-line bg-field px-3 text-base text-ink transition-colors duration-200 ' +
  'placeholder:text-muted/60 hover:border-muted focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent/30';

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm text-muted">{label}</label>
      {children}
    </div>
  );
}

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  numeric?: boolean;
  /** Shown in capitals, like on the plate. */
  capitals?: boolean;
}

export function TextInput({ label, value, onChange, placeholder, maxLength, numeric, capitals }: TextInputProps) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={numeric ? 'numeric' : 'text'}
        autoComplete="off"
        autoCapitalize={capitals ? 'characters' : 'sentences'}
        spellCheck={false}
        className={`${CONTROL} ${capitals ? 'font-bold tracking-wide tabular-nums' : ''}`}
      />
    </Field>
  );
}

interface SelectProps<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function Select<T extends string | number>({ label, value, options, onChange }: SelectProps<T>) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(options[event.target.selectedIndex].value)}
        className={`${CONTROL} select-arrow cursor-pointer appearance-none truncate pr-9`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </Field>
  );
}

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Checkbox({ label, checked, onChange }: CheckboxProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-5 shrink-0 cursor-pointer accent-accent"
      />
      {label}
    </label>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** A few short options side by side. */
export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm text-muted">{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-lg bg-track p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-md px-3 py-1.5 text-center text-sm transition-colors duration-200 hover:text-accent has-checked:bg-field has-checked:font-bold has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  presets: string[];
  onChange: (value: string) => void;
}

export function ColorField({ label, value, presets, onChange }: ColorFieldProps) {
  const id = useId();
  const isActive = (preset: string) => preset.toUpperCase() === value.toUpperCase();
  // A lone preset only helps to get back to it.
  const shownPresets = presets.length === 1 && isActive(presets[0]) ? [] : presets;
  return (
    <Field id={id} label={label}>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="h-11 w-16 shrink-0 cursor-pointer rounded-lg border border-line bg-field p-1"
        />
        {shownPresets.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-label={`${label}: ${preset}`}
            aria-pressed={isActive(preset)}
            onClick={() => onChange(preset)}
            style={{ backgroundColor: preset }}
            className="size-9 cursor-pointer rounded-full border border-line transition-transform duration-200 hover:scale-105 active:scale-95 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-accent"
          />
        ))}
      </div>
    </Field>
  );
}
