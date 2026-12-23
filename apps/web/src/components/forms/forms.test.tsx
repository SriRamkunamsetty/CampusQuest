import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TagSelector, TextArea, TextInput, TimePicker, formatTimeValue, parseTimeValue } from './index';

describe('TextInput', () => {
  it('wires label htmlFor/id, helperText, value, and disabled attributes', () => {
    const html = renderToStaticMarkup(
      <TextInput
        id="spot-name"
        label="Spot Name"
        defaultValue="Night Canteen"
        helperText="Keep it short"
        disabled
      />,
    );

    expect(html).toContain('for="spot-name"');
    expect(html).toContain('id="spot-name"');
    expect(html).toContain('value="Night Canteen"');
    expect(html).toContain('aria-describedby="spot-name-helper"');
    expect(html).toContain('disabled=""');
  });

  it('sets aria-invalid and links error message via aria-describedby', () => {
    const html = renderToStaticMarkup(
      <TextInput id="spot-price" label="Avg Cost" error="Cost must be positive" />,
    );

    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="spot-price-error"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('Cost must be positive');
  });
});

describe('TextArea', () => {
  it('renders multiline input with label, helperText, and error wiring', () => {
    const html = renderToStaticMarkup(
      <TextArea
        id="spot-notes"
        label="Notes"
        defaultValue="Best chai after midnight"
        helperText="Optional"
        error="Too short"
      />,
    );

    expect(html).toContain('<textarea');
    expect(html).toContain('for="spot-notes"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="spot-notes-error spot-notes-helper"');
    expect(html).toContain('Best chai after midnight');
  });
});

describe('TagSelector', () => {
  const options = [
    { value: 'late-night', label: 'Late Night' },
    { value: 'budget', label: 'Budget' },
    { value: 'wifi', label: 'Wi-Fi' },
  ];

  it('renders aria-pressed states for multi-select and enforces maxSelected disabling', () => {
    const html = renderToStaticMarkup(
      <TagSelector
        id="spot-tags"
        label="Tags"
        options={options}
        selected={['late-night', 'budget']}
        maxSelected={2}
        onChange={() => {}}
      />,
    );

    expect(html).toContain('role="group"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('disabled=""');
  });

  it('supports single-select mode without disabling other options', () => {
    const html = renderToStaticMarkup(
      <TagSelector
        id="spot-category"
        label="Category"
        options={options}
        selected={['budget']}
        selectionMode="single"
        onChange={() => {}}
      />,
    );

    expect(html).toContain('aria-pressed="true"');
    expect(html).not.toContain('disabled=""');
  });
});

describe('TimePicker', () => {
  it('parses and formats strict 24-hour HH:MM values', () => {
    expect(parseTimeValue('09:30')).toEqual({ hour: '09', minute: '30' });
    expect(parseTimeValue('25:00')).toEqual({ hour: '', minute: '' });
    expect(formatTimeValue(24, 5)).toBe('00:05');
    expect(formatTimeValue(-1, 30)).toBe('23:30');
  });

  it('renders controlled HH:MM inputs without native time input popup', () => {
    const html = renderToStaticMarkup(
      <TimePicker
        id="open-time"
        label="Opening Time"
        value="23:30"
        error="Invalid time"
        onChange={() => {}}
      />,
    );

    expect(html).not.toContain('type="time"');
    expect(html).toContain('value="23"');
    expect(html).toContain('value="30"');
    expect(html).toContain('data-invalid="true"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('Clear Opening Time');
  });

  it('disables hour, minute, and clear controls when disabled', () => {
    const html = renderToStaticMarkup(
      <TimePicker
        id="close-time"
        label="Closing Time"
        value="04:00"
        disabled
        onChange={() => {}}
      />,
    );

    expect(html).toContain('data-disabled="true"');
    expect(html.match(/disabled=""/g)?.length).toBe(3);
  });
});
