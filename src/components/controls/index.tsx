'use client';

import React, { useId } from 'react';

const LABEL_CLASS = 'block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2';

interface FieldProps {
  label: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}

/** Label + control wrapper. Associates the label with its control for a11y. */
export function Field({ label, htmlFor, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={LABEL_CLASS}>
        {label}
      </label>
      {children}
    </div>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Optional pure transform applied to the raw input before `onChange`. */
  transform?: (raw: string) => string;
  maxLength?: number;
  placeholder?: string;
  className?: string;
}

export function TextField({ label, value, onChange, transform, maxLength, placeholder, className }: TextFieldProps) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} className={className}>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(transform ? transform(e.target.value) : e.target.value)}
        className="modern-input"
        maxLength={maxLength}
        placeholder={placeholder}
      />
    </Field>
  );
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  className?: string;
  children: React.ReactNode;
}

export function SelectField<T extends string>({ label, value, onChange, className, children }: SelectFieldProps<T>) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} className={className}>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="modern-select"
      >
        {children}
      </select>
    </Field>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function ColorField({ label, value, onChange, placeholder, className }: ColorFieldProps) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} className={className}>
      <div className="flex gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="w-12 h-10 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer"
        />
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="modern-input flex-1"
          placeholder={placeholder}
        />
      </div>
    </Field>
  );
}

type CheckboxAccent = 'purple' | 'blue' | 'green';

const ACCENT_CLASSES: Record<CheckboxAccent, { box: string; hover: string }> = {
  purple: {
    box: 'text-purple-600 focus:ring-purple-500',
    hover: 'group-hover:text-purple-600 dark:group-hover:text-purple-400',
  },
  blue: {
    box: 'text-blue-600 focus:ring-blue-500',
    hover: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
  },
  green: {
    box: 'text-green-600 focus:ring-green-500',
    hover: 'group-hover:text-green-600 dark:group-hover:text-green-400',
  },
};

interface CheckboxFieldProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  accent?: CheckboxAccent;
}

export function CheckboxField({ checked, onChange, label, accent = 'purple' }: CheckboxFieldProps) {
  const accentClass = ACCENT_CLASSES[accent];
  return (
    <label className="flex items-center gap-3 text-gray-700 dark:text-gray-300 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={`w-5 h-5 rounded-lg ${accentClass.box} border-gray-300 dark:border-gray-600 transition-all`}
      />
      <span className={`${accentClass.hover} transition-colors`}>{label}</span>
    </label>
  );
}

interface CollapsibleSectionProps {
  open: boolean;
  onToggle: () => void;
  flag: string;
  title: string;
  children: React.ReactNode;
}

/** Collapsible options block used for the German / Austrian / Swiss extras. */
export function CollapsibleSection({ open, onToggle, flag, title, children }: CollapsibleSectionProps) {
  return (
    <div className="mt-6 border-t border-gray-200/50 dark:border-gray-700/50 pt-6">
      <button
        onClick={onToggle}
        className="flex items-center gap-3 text-lg font-medium text-gray-800 dark:text-white mb-4 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 group"
      >
        <span className={`transform transition-transform duration-300 ${open ? 'rotate-90' : ''} group-hover:text-purple-500`}>▶</span>
        <span className="flex items-center gap-2">
          <span className="text-2xl">{flag}</span>
          {title}
        </span>
      </button>
      {open && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-in slide-in-from-top-2 duration-300">
          {children}
        </div>
      )}
    </div>
  );
}
