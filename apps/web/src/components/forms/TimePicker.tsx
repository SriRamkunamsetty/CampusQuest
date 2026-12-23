import { useId, type ChangeEvent, type KeyboardEvent } from 'react';
import { formatTimeValue, parseTimeValue } from './timeUtils';
import './forms.css';

export interface TimePickerProps {
  id?: string;
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  clearable?: boolean;
  minuteStep?: number;
  className?: string;
}

export function TimePicker({
  id,
  label,
  value,
  onChange,
  helperText,
  error,
  disabled = false,
  clearable = true,
  minuteStep = 1,
  className,
}: TimePickerProps) {
  const generatedId = useId();
  const groupId = id ?? `time-picker-${generatedId}`;
  const labelId = `${groupId}-label`;
  const hourId = `${groupId}-hour`;
  const minuteId = `${groupId}-minute`;
  const helperId = helperText ? `${groupId}-helper` : undefined;
  const errorId = error ? `${groupId}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  const { hour, minute } = parseTimeValue(value);

  function commitParts(rawHour: string, rawMinute: string) {
    if (rawHour === '' && rawMinute === '') {
      onChange('');
      return;
    }

    const parsedHour = Number.parseInt(rawHour === '' ? '0' : rawHour, 10);
    const parsedMinute = Number.parseInt(rawMinute === '' ? '0' : rawMinute, 10);
    if (Number.isNaN(parsedHour) || Number.isNaN(parsedMinute)) return;
    if (parsedHour < 0 || parsedHour > 23 || parsedMinute < 0 || parsedMinute > 59) return;

    onChange(formatTimeValue(parsedHour, parsedMinute));
  }

  function handleHourChange(event: ChangeEvent<HTMLInputElement>) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 2);
    if (digits === '') {
      commitParts('', minute);
      return;
    }
    const num = Number.parseInt(digits, 10);
    if (num >= 0 && num <= 23) {
      commitParts(digits, minute || '00');
    }
  }

  function handleMinuteChange(event: ChangeEvent<HTMLInputElement>) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 2);
    if (digits === '') {
      commitParts(hour, '');
      return;
    }
    const num = Number.parseInt(digits, 10);
    if (num >= 0 && num <= 59) {
      commitParts(hour || '00', digits);
    }
  }

  function handleHourKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;
    const currentHour = hour === '' ? 0 : Number.parseInt(hour, 10);
    const currentMinute = minute === '' ? 0 : Number.parseInt(minute, 10);

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      onChange(formatTimeValue(currentHour + 1, currentMinute));
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      onChange(formatTimeValue(currentHour - 1, currentMinute));
    }
  }

  function handleMinuteKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;
    const currentHour = hour === '' ? 0 : Number.parseInt(hour, 10);
    const currentMinute = minute === '' ? 0 : Number.parseInt(minute, 10);
    const step = minuteStep > 0 ? minuteStep : 1;

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      onChange(formatTimeValue(currentHour, currentMinute + step));
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      onChange(formatTimeValue(currentHour, currentMinute - step));
    }
  }

  return (
    <div className={['retro-field', className].filter(Boolean).join(' ')}>
      <label id={labelId} htmlFor={hourId} className="retro-field__label">
        {label}
      </label>
      <div
        id={groupId}
        role="group"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        data-invalid={error ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        className="retro-timepicker"
      >
        <div className="retro-timepicker__group">
          <input
            id={hourId}
            type="text"
            inputMode="numeric"
            placeholder="HH"
            aria-label={`${label} hour (00-23)`}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            value={hour}
            disabled={disabled}
            onChange={handleHourChange}
            onKeyDown={handleHourKeyDown}
            className="retro-timepicker__segment"
            maxLength={2}
          />
          <span className="retro-timepicker__colon" aria-hidden="true">
            :
          </span>
          <input
            id={minuteId}
            type="text"
            inputMode="numeric"
            placeholder="MM"
            aria-label={`${label} minute (00-59)`}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            value={minute}
            disabled={disabled}
            onChange={handleMinuteChange}
            onKeyDown={handleMinuteKeyDown}
            className="retro-timepicker__segment"
            maxLength={2}
          />
        </div>
        {clearable && (
          <button
            type="button"
            className="retro-timepicker__clear"
            aria-label={`Clear ${label}`}
            disabled={disabled || value === ''}
            onClick={() => onChange('')}
          >
            Clear
          </button>
        )}
      </div>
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
}

export default TimePicker;
