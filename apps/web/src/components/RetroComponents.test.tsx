// @vitest-environment jsdom
import { createRef } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RetroButton from './RetroButton';
import RetroCard from './RetroCard';

afterEach(cleanup);

describe('RetroButton', () => {
  it('defaults to a neutral button that does not submit forms', () => {
    const html = renderToStaticMarkup(<RetroButton>Explore</RetroButton>);
    expect(html).toContain('type="button"');
    expect(html).toContain('class="nes-btn retro-button"');
    expect(html).toContain('>Explore</button>');
  });

  it('combines NES variants and custom classes with native button attributes', () => {
    const html = renderToStaticMarkup(
      <RetroButton type="submit" variant="primary" className="w-full" disabled>
        Save
      </RetroButton>,
    );
    expect(html).toContain('type="submit"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('class="nes-btn retro-button is-primary is-disabled w-full"');
  });

  it('disables interaction for the disabled variant', () => {
    const html = renderToStaticMarkup(<RetroButton variant="disabled">Locked</RetroButton>);
    expect(html).toContain('disabled=""');
    expect(html).toContain('is-disabled');
  });
});

describe('RetroCard', () => {
  it('defaults to a neutral container', () => {
    const html = renderToStaticMarkup(<RetroCard />);
    expect(html).toContain('<div');
    expect(html).toContain('data-variant="default"');
  });

  it('preserves semantic markup, accessibility attributes and custom classes', () => {
    const html = renderToStaticMarkup(
      <RetroCard as="article" variant="success" className="grow" aria-label="Quest">
        <h2>Completed</h2>
      </RetroCard>,
    );
    expect(html).toContain('<article');
    expect(html).toContain('aria-label="Quest"');
    expect(html).toContain('data-variant="success"');
    expect(html).toContain('class="nes-container retro-card grow"');
    expect(html).toContain('<h2>Completed</h2></article>');
  });

  it('supports ref forwarding in the DOM', () => {
    const ref = createRef<HTMLDivElement>();
    render(<RetroCard ref={ref}>Body</RetroCard>);
    expect(ref.current?.tagName).toBe('DIV');
    expect(ref.current?.textContent).toBe('Body');
  });
});

describe('RetroButton interactions', () => {
  it('calls onClick on mouse click and keyboard Enter/Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<RetroButton onClick={onClick}>Go</RetroButton>);

    const button = screen.getByRole('button', { name: 'Go' });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    button.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('blocks onClick when disabled or using the disabled variant', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <RetroButton disabled onClick={onClick}>
        Locked
      </RetroButton>,
    );

    await user.click(screen.getByRole('button', { name: 'Locked' }));
    expect(onClick).not.toHaveBeenCalled();

    rerender(
      <RetroButton variant="disabled" onClick={onClick}>
        Locked
      </RetroButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Locked' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('forwards ref to the underlying button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<RetroButton ref={ref}>Focus me</RetroButton>);
    expect(ref.current?.tagName).toBe('BUTTON');
  });
});
