import { forwardRef, useId, type ComponentPropsWithoutRef } from 'react';
import './forms.css';

export interface TextAreaProps extends ComponentPropsWithoutRef<'textarea'> {
  label: string;
  helperText?: string;
  error?: string;
  wrapperClassName?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    id,
    label,
    helperText,
    error,
    disabled = false,
    rows = 4,
    className,
    wrapperClassName,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? `text-area-${generatedId}`;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={['retro-field', wrapperClassName].filter(Boolean).join(' ')}>
      <label className="retro-field__label" htmlFor={inputId}>
        {label}
      </label>
      <textarea
        {...props}
        ref={ref}
        id={inputId}
        rows={rows}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={['retro-field__control retro-field__textarea', className]
          .filter(Boolean)
          .join(' ')}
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

export default TextArea;
