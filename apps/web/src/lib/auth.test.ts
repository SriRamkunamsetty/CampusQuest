import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  devLogin,
  getAuthConfig,
  getAuthProviders,
  getCurrentUser,
  logout,
  oauthLoginUrl,
  type AuthUser,
} from './auth';

const sampleUser: AuthUser = {
  id: 'user-1',
  email: 'student@iiita.ac.in',
  username: 'sriram',
  displayName: 'SriRam',
  avatarUrl: null,
  role: 'student',
};

function mockFetchResponse(body: unknown, init: { ok?: boolean; status?: number } = {}) {
  const ok = init.ok ?? true;
  const status = init.status ?? (ok ? 200 : 500);
  const fn = vi.fn().mockResolvedValue({
    ok,
    status,
    json: vi.fn().mockResolvedValue(body),
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('auth API helpers', () => {
  it('fetches auth config with credentials included and no-store cache', async () => {
    const fetchMock = mockFetchResponse({ devAuth: true });
    const config = await getAuthConfig();

    expect(config).toEqual({ devAuth: true });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/config$/),
      expect.objectContaining({ credentials: 'include', cache: 'no-store' }),
    );
  });

  it('fetches enabled OAuth providers and throws on HTTP failure', async () => {
    mockFetchResponse({ github: true, google: false });
    expect(await getAuthProviders()).toEqual({ github: true, google: false });

    mockFetchResponse({}, { ok: false, status: 503 });
    await expect(getAuthProviders()).rejects.toThrow('Authentication request failed (503)');
  });

  it('getCurrentUser returns null on 401, user on 200, and throws on 500', async () => {
    mockFetchResponse({}, { ok: false, status: 401 });
    expect(await getCurrentUser()).toBeNull();

    mockFetchResponse({ user: sampleUser }, { ok: true, status: 200 });
    expect(await getCurrentUser()).toEqual(sampleUser);

    mockFetchResponse({}, { ok: false, status: 500 });
    await expect(getCurrentUser()).rejects.toThrow('Unable to restore session');
  });

  it('devLogin posts JSON role payload and returns user', async () => {
    const fetchMock = mockFetchResponse({ user: { ...sampleUser, role: 'moderator' } });
    const user = await devLogin('moderator');

    expect(user.role).toBe('moderator');
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/dev-login$/),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'moderator' }),
      }),
    );
  });

  it('devLogin throws on forbidden response', async () => {
    mockFetchResponse({}, { ok: false, status: 403 });
    await expect(devLogin('moderator')).rejects.toThrow('Authentication request failed (403)');
  });

  it('logout posts to /api/auth/logout and surfaces server errors', async () => {
    const fetchMock = mockFetchResponse({ success: true });
    await expect(logout()).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/logout$/),
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );

    mockFetchResponse({}, { ok: false, status: 500 });
    await expect(logout()).rejects.toThrow('Authentication request failed (500)');
  });

  it('builds OAuth login URLs for github and google', () => {
    expect(oauthLoginUrl('github')).toMatch(/\/api\/auth\/github$/);
    expect(oauthLoginUrl('google')).toMatch(/\/api\/auth\/google$/);
  });
});
