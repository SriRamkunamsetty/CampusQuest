import { forwardRef, useId, type ComponentPropsWithoutRef } from 'react';
import './forms.css';

export interface TextInputProps extends ComponentPropsWithoutRef<'input'> {
  label: string;
  helperText?: string;
  error?: string;
  wrapperClassName?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  {
    id,
    label,
    helperText,
    error,
    disabled = false,
    className,
    wrapperClassName,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? `text-input-${generatedId}`;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={['retro-field', wrapperClassName].filter(Boolean).join(' ')}>
      <label className="retro-field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...props}
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={['retro-field__control', className].filter(Boolean).join(' ')}
      />
      {helperText && (
        <p id={helperId} className="retro-field__helper">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="retro-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

export default TextInput;
