import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// Leaflet touches `window` at module load time, so stub it in this Node-based shell test.
vi.mock('leaflet', () => ({
  default: {
    divIcon: (options: unknown) => options,
  },
}));

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  TileLayer: () => null,
  Marker: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Popup: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

import App from './App';

describe('App shell and 5-tab routing', () => {
  it('renders the application heading and hides Admin tab for student role', () => {
    const html = renderToStaticMarkup(<App initialPath="/explore" initialRole="student" />);
    expect(html).toContain('CampusQuest: Jhalwa Edition');
    expect(html).toContain('Explore Jhalwa');
    expect(html).toContain('/map');
    expect(html).toContain('/eats');
    expect(html).toContain('/profile');
    expect(html).not.toContain('href="/admin"');
  });

  it('shows Admin tab and renders Moderator Console when role is moderator', () => {
    const html = renderToStaticMarkup(<App initialPath="/admin" initialRole="moderator" />);
    expect(html).toContain('href="/admin"');
    expect(html).toContain('Moderator Console');
  });

  it('redirects non-moderator /admin route safely to Explore', () => {
    const html = renderToStaticMarkup(<App initialPath="/admin" initialRole="student" />);
    expect(html).toContain('Explore Jhalwa');
    expect(html).not.toContain('Moderator Console');
  });

  it('renders Map, Eats, and Profile routes cleanly', () => {
    expect(renderToStaticMarkup(<App initialPath="/map" />)).toContain('Interactive Campus Map');
    expect(renderToStaticMarkup(<App initialPath="/eats" />)).toContain('Campus &amp; Jhalwa Eats');
    expect(renderToStaticMarkup(<App initialPath="/profile" />)).toContain('Explorer Profile');
  });
});
