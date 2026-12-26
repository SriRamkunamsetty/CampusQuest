import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AVATARS,
  AVATAR_STORAGE_KEY,
  DEFAULT_AVATAR_ID,
  getAvatarById,
  getStoredAvatarId,
  isValidAvatarId,
  saveStoredAvatarId,
} from './avatars';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('avatars helpers', () => {
  it('validates known avatar IDs and rejects null, undefined, or unknown values', () => {
    for (const avatar of AVATARS) {
      expect(isValidAvatarId(avatar.id)).toBe(true);
    }
    expect(isValidAvatarId(null)).toBe(false);
    expect(isValidAvatarId(undefined)).toBe(false);
    expect(isValidAvatarId('')).toBe(false);
    expect(isValidAvatarId('unknown-hero')).toBe(false);
  });

  it('returns the matching avatar or falls back to the default avatar', () => {
    expect(getAvatarById('night-coder').id).toBe('night-coder');
    expect(getAvatarById('non-existent').id).toBe(DEFAULT_AVATAR_ID);
    expect(getAvatarById(null).id).toBe(DEFAULT_AVATAR_ID);
    expect(getAvatarById(undefined).id).toBe(DEFAULT_AVATAR_ID);
  });

  it('reads stored avatar ID when valid and falls back when invalid or missing', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'library-mage', setItem: vi.fn() });
    expect(getStoredAvatarId()).toBe('library-mage');

    vi.stubGlobal('localStorage', { getItem: () => 'deleted-avatar', setItem: vi.fn() });
    expect(getStoredAvatarId()).toBe(DEFAULT_AVATAR_ID);

    vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() });
    expect(getStoredAvatarId()).toBe(DEFAULT_AVATAR_ID);
  });

  it('ignores invalid IDs on save and persists valid IDs under the storage key', () => {
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', { getItem: () => null, setItem });

    saveStoredAvatarId('not-real');
    expect(setItem).not.toHaveBeenCalled();

    saveStoredAvatarId('chai-explorer');
    expect(setItem).toHaveBeenCalledWith(AVATAR_STORAGE_KEY, 'chai-explorer');
  });

  it('recovers gracefully when localStorage throws', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota exceeded');
      },
    });

    expect(getStoredAvatarId()).toBe(DEFAULT_AVATAR_ID);
    expect(() => saveStoredAvatarId('campus-knight')).not.toThrow();
  });
});
