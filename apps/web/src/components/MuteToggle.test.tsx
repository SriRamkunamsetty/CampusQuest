// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

async function renderToggle(stored?: string) {
  vi.stubGlobal('localStorage', { getItem: () => stored ?? null, setItem: () => {} });
  vi.resetModules();
  const { default: MuteToggle } = await import('./MuteToggle');
  return renderToStaticMarkup(<MuteToggle />);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.doUnmock('../lib/audio');
});

describe('MuteToggle', () => {
  it('shows the sound-on state by default', async () => {
    const html = await renderToggle();
    expect(html).toContain('aria-label="Mute sound effects"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('title="Mute sound"');
  });

  it('shows the muted state saved from an earlier visit', async () => {
    const html = await renderToggle('true');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('title="Turn sound on"');
  });

  it('toggles mute state and plays click SFX only when unmuting', async () => {
    const setMuted = vi.fn();
    const playSfx = vi.fn();

    vi.resetModules();
    vi.doMock('../lib/audio', () => ({
      isMuted: () => false,
      setMuted,
      playSfx,
    }));

    const { default: MuteToggle } = await import('./MuteToggle');
    const user = userEvent.setup();
    render(<MuteToggle />);

    const button = screen.getByRole('button', { name: 'Mute sound effects' });
    expect(button.getAttribute('aria-pressed')).toBe('false');

    // Muting should NOT play a click sound.
    await user.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('title')).toBe('Turn sound on');
    expect(setMuted).toHaveBeenCalledWith(true);
    expect(playSfx).not.toHaveBeenCalled();

    // Unmuting SHOULD play a click sound immediately.
    await user.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.getAttribute('title')).toBe('Mute sound');
    expect(setMuted).toHaveBeenCalledWith(false);
    expect(playSfx).toHaveBeenCalledWith('click');
  });
});
