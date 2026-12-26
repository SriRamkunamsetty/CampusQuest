// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DevAuthSwitcher from './DevAuthSwitcher';

afterEach(cleanup);

describe('DevAuthSwitcher', () => {
  it('marks the active role with aria-pressed and calls onRoleChange on click', async () => {
    const user = userEvent.setup();
    const onRoleChange = vi.fn();
    render(<DevAuthSwitcher role="student" busy={false} onRoleChange={onRoleChange} />);

    const group = screen.getByRole('group', { name: 'Development authentication' });
    expect(group.getAttribute('aria-busy')).toBe('false');

    const studentBtn = screen.getByRole('button', { name: 'Student' });
    const modBtn = screen.getByRole('button', { name: 'Moderator' });

    expect(studentBtn.getAttribute('aria-pressed')).toBe('true');
    expect(modBtn.getAttribute('aria-pressed')).toBe('false');

    await user.click(modBtn);
    expect(onRoleChange).toHaveBeenCalledWith('moderator');
  });

  it('sets neither button pressed when role is null', () => {
    render(<DevAuthSwitcher role={null} busy={false} onRoleChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Student' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    expect(screen.getByRole('button', { name: 'Moderator' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
  });

  it('disables both buttons and blocks callbacks while busy', async () => {
    const user = userEvent.setup();
    const onRoleChange = vi.fn();
    render(<DevAuthSwitcher role="student" busy onRoleChange={onRoleChange} />);

    const group = screen.getByRole('group', { name: 'Development authentication' });
    expect(group.getAttribute('aria-busy')).toBe('true');

    const studentBtn = screen.getByRole('button', { name: 'Student' }) as HTMLButtonElement;
    const modBtn = screen.getByRole('button', { name: 'Moderator' }) as HTMLButtonElement;
    expect(studentBtn.disabled).toBe(true);
    expect(modBtn.disabled).toBe(true);

    await user.click(modBtn);
    expect(onRoleChange).not.toHaveBeenCalled();
  });
});
