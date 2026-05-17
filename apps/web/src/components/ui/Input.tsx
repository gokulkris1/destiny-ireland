import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, className = '', id, ...rest }, ref
) {
  const inputId = id ?? rest.name;
  return (
    <div className="mb-3">
      {label && <label htmlFor={inputId} className="block text-xs font-semibold text-text-secondary mb-1">{label}</label>}
      <div className="relative">
        {leftIcon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light">{leftIcon}</span>}
        <input
          ref={ref}
          id={inputId}
          className={`w-full px-4 py-3 rounded-xl border bg-white text-dark placeholder-gray-400 focus:outline-none focus:ring-1 transition-colors ${error ? 'border-error focus:border-error focus:ring-error' : 'border-border focus:border-primary focus:ring-primary'} ${leftIcon ? 'pl-10' : ''} ${className}`}
          {...rest}
        />
      </div>
      {error && <p className="text-xs text-error mt-1">{error}</p>}
      {!error && hint && <p className="text-xs text-text-light mt-1">{hint}</p>}
    </div>
  );
});

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, error, className = '', id, ...rest }, ref
) {
  return (
    <div className="mb-3">
      {label && <label htmlFor={id} className="block text-xs font-semibold text-text-secondary mb-1">{label}</label>}
      <textarea
        ref={ref}
        id={id}
        className={`w-full px-4 py-3 rounded-xl border bg-white text-dark placeholder-gray-400 focus:outline-none focus:ring-1 ${error ? 'border-error focus:ring-error' : 'border-border focus:border-primary focus:ring-primary'} ${className}`}
        {...rest}
      />
      {error && <p className="text-xs text-error mt-1">{error}</p>}
    </div>
  );
});

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, options, className = '', id, ...rest }, ref
) {
  return (
    <div className="mb-3">
      {label && <label htmlFor={id} className="block text-xs font-semibold text-text-secondary mb-1">{label}</label>}
      <select
        ref={ref}
        id={id}
        className={`w-full px-4 py-3 rounded-xl border bg-white text-dark focus:outline-none focus:ring-1 focus:border-primary focus:ring-primary ${error ? 'border-error' : 'border-border'} ${className}`}
        {...rest}
      >
        <option value="">Select…</option>
        {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
      {error && <p className="text-xs text-error mt-1">{error}</p>}
    </div>
  );
});
