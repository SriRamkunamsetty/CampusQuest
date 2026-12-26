// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const playSfxMock = vi.fn();

vi.mock('../lib/audio', () => ({
  isMuted: () => false,
  setMuted: vi.fn(),
  playSfx: (...args: unknown[]) => playSfxMock(...args),
}));

import Navbar from './Navbar';

beforeEach(() => {
  playSfxMock.mockClear();
  delete document.documentElement.dataset.theme;
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Navbar', () => {
  it('hides Admin link for students and shows it for moderators', () => {
    const { rerender } = render(
      <Navbar
        appName="CampusQuest: Jhalwa Edition"
        activeTab="explore"
        role="student"
        onNavigate={vi.fn()}
        onRoleChange={vi.fn()}
      />,
    );

    expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Explore' }).getAttribute('aria-current')).toBe('page');

    rerender(
      <Navbar
        appName="CampusQuest: Jhalwa Edition"
        activeTab="admin"
        role="moderator"
        onNavigate={vi.fn()}
        onRoleChange={vi.fn()}
      />,
    );

    const adminLink = screen.getByRole('link', { name: 'Admin' });
    expect(adminLink.getAttribute('aria-current')).toBe('page');
  });

  it('intercepts plain clicks for SPA navigation and leaves modifier clicks native', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <Navbar
        appName="CampusQuest: Jhalwa Edition"
        activeTab="explore"
        role="student"
        onNavigate={onNavigate}
        onRoleChange={vi.fn()}
      />,
    );

    const eatsLink = screen.getByRole('link', { name: 'Eats' });
    await user.click(eatsLink);
    expect(onNavigate).toHaveBeenCalledWith('/eats');
    expect(playSfxMock).toHaveBeenCalledWith('click');

    onNavigate.mockClear();
    playSfxMock.mockClear();
    fireEvent.click(eatsLink, { ctrlKey: true });
    expect(onNavigate).not.toHaveBeenCalled();
    expect(playSfxMock).not.toHaveBeenCalled();
  });

  it('toggles night mode, updates theme attribute and handles blocked localStorage', async () => {
    const user = userEvent.setup();
    render(
      <Navbar
        appName="CampusQuest: Jhalwa Edition"
        activeTab="explore"
        role="student"
        onNavigate={vi.fn()}
        onRoleChange={vi.fn()}
      />,
    );

    const toggle = screen.getByRole('button', { name: 'Night mode' });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    await user.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('night');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem('campusquest-theme')).toBe('night');

    // Simulate blocked storage (private browsing mode)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    await user.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('day');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });

  it('renders DevAuthSwitcher and Logout conditionally and respects busy state', async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn();
    const { rerender } = render(
      <Navbar
        appName="CampusQuest: Jhalwa Edition"
        activeTab="explore"
        role="student"
        onNavigate={vi.fn()}
        onRoleChange={vi.fn()}
      />,
    );

    expect(screen.queryByRole('group', { name: 'Development authentication' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Logout' })).toBeNull();

    rerender(
      <Navbar
        appName="CampusQuest: Jhalwa Edition"
        activeTab="explore"
        role="student"
        devAuth
        signedIn
        busy={false}
        onNavigate={vi.fn()}
        onRoleChange={vi.fn()}
        onLogout={onLogout}
      />,
    );

    expect(screen.getByRole('group', { name: 'Development authentication' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Logout' }));
    expect(onLogout).toHaveBeenCalledTimes(1);

    rerender(
      <Navbar
        appName="CampusQuest: Jhalwa Edition"
        activeTab="explore"
        role="student"
        devAuth
        signedIn
        busy
        onNavigate={vi.fn()}
        onRoleChange={vi.fn()}
        onLogout={onLogout}
      />,
    );

    expect((screen.getByRole('button', { name: 'Logout' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});
