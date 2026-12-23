import { useId, useRef, type KeyboardEvent } from 'react';
import './forms.css';

export interface TagOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface TagSelectorProps {
  id?: string;
  label: string;
  options: readonly TagOption[];
  selected: readonly string[];
  onChange: (nextSelected: string[]) => void;
  selectionMode?: 'multiple' | 'single';
  maxSelected?: number;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  onPlayClick?: () => void;
  className?: string;
}

export function TagSelector({
  id,
  label,
  options,
  selected,
  onChange,
  selectionMode = 'multiple',
  maxSelected,
  helperText,
  error,
  disabled = false,
  onPlayClick,
  className,
}: TagSelectorProps) {
  const generatedId = useId();
  const groupId = id ?? `tag-selector-${generatedId}`;
  const labelId = `${groupId}-label`;
  const helperId = helperText ? `${groupId}-helper` : undefined;
  const errorId = error ? `${groupId}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const atLimit =
    selectionMode === 'multiple' && typeof maxSelected === 'number' && selected.length >= maxSelected;

  function toggleOption(value: string, optionDisabled?: boolean) {
    if (disabled || optionDisabled) return;

    const isSelected = selected.includes(value);
    if (selectionMode === 'single') {
      onPlayClick?.();
      onChange(isSelected ? [] : [value]);
      return;
    }

    if (isSelected) {
      onPlayClick?.();
      onChange(selected.filter((item) => item !== value));
      return;
    }

    if (atLimit) return;

    onPlayClick?.();
    onChange([...selected, value]);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const enabledIndices = options
      .map((opt, idx) => (!disabled && !opt.disabled ? idx : -1))
      .filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) return;

    const pos = enabledIndices.indexOf(index);
    let targetIndex: number | undefined;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      targetIndex = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      targetIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === 'Home') {
      targetIndex = enabledIndices[0];
    } else if (event.key === 'End') {
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex !== undefined) {
      event.preventDefault();
      buttonRefs.current[targetIndex]?.focus();
    }
  }

  return (
    <div className={['retro-field', className].filter(Boolean).join(' ')}>
      <span id={labelId} className="retro-field__label">
        {label}
      </span>
      <div
        id={groupId}
        role="group"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className="retro-tags"
      >
        {options.map((option, index) => {
          const isSelected = selected.includes(option.value);
          const isOptionDisabled = Boolean(
            disabled || option.disabled || (!isSelected && atLimit),
          );

          return (
            <button
              key={option.value}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              className="retro-tag"
              aria-pressed={isSelected}
              disabled={isOptionDisabled}
              onClick={() => toggleOption(option.value, option.disabled)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {option.label}
            </button>
          );
        })}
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

export default TagSelector;
