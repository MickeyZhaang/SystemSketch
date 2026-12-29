import { StrictMode } from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('coordinates insertion, selection, editing and cancellation', () => {
  const view = render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Insert' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Client' }));
  const node = view.container.querySelector('.react-flow__node')!;
  fireEvent.click(node);
  fireEvent.doubleClick(node);
  expect(screen.getByRole('dialog')).toBeDefined();
  fireEvent.change(screen.getByLabelText('Label'), {
    target: { value: 'Browser' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
  expect(JSON.parse(localStorage.getItem('systemsketch')!).nodes[0].label).toBe(
    'Browser',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Insert' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Boundary' }));
  expect(screen.getByText('Drag to draw · Esc to cancel')).toBeDefined();
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByText('Drag to draw · Esc to cancel')).toBeNull();
  expect(view.container.querySelectorAll('.react-flow__node')).toHaveLength(1);
});

it('keeps typing and cancelled drafts out of document commands', () => {
  const view = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Insert' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Server' }));
  fireEvent.doubleClick(view.container.querySelector('.react-flow__node')!);
  const saved = localStorage.getItem('systemsketch');
  fireEvent.change(screen.getByLabelText('Label'), {
    target: { value: 'Draft' },
  });
  fireEvent.keyDown(screen.getByLabelText('Label'), { key: 'Backspace' });
  expect(localStorage.getItem('systemsketch')).toBe(saved);
  fireEvent.keyDown(screen.getByRole('button', { name: 'Apply' }), {
    key: 'Delete',
  });
  expect(localStorage.getItem('systemsketch')).toBe(saved);
  expect(screen.getByRole('dialog')).toBeDefined();
  fireEvent.keyDown(screen.getByLabelText('Label'), { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(localStorage.getItem('systemsketch')).toBe(saved);
});

it('shows the compact toolbar on the canvas without document controls', () => {
  const view = render(<App />);
  const toolbar = screen.getByRole('banner', { name: 'Canvas toolbar' });
  expect(within(toolbar).getByRole('button', { name: 'Insert' })).toBeDefined();
  expect(
    within(toolbar)
      .getByRole('button', { name: 'Pointer mode' })
      .getAttribute('aria-pressed'),
  ).toBe('true');
  expect(screen.queryByRole('menu', { name: 'Insert component' })).toBeNull();
  fireEvent.click(within(toolbar).getByRole('button', { name: 'Insert' }));
  expect(screen.getByRole('menuitem', { name: 'Client' })).toBeDefined();
  const saved = localStorage.getItem('systemsketch');
  fireEvent.click(within(toolbar).getByRole('button', { name: 'Hand mode' }));
  expect(screen.queryByRole('menu', { name: 'Insert component' })).toBeNull();
  expect(
    within(toolbar)
      .getByRole('button', { name: 'Hand mode' })
      .getAttribute('aria-pressed'),
  ).toBe('true');
  expect(localStorage.getItem('systemsketch')).toBe(saved);
  expect(screen.queryByLabelText('Diagram name')).toBeNull();
  expect(screen.queryByRole('button', { name: 'New' })).toBeNull();
  const zoomControls = screen.getByLabelText('Zoom controls');
  const centerControl = screen.getByLabelText('Center control');
  expect(zoomControls.classList.contains('horizontal')).toBe(true);
  expect(zoomControls.classList.contains('left')).toBe(true);
  expect(within(zoomControls).getByLabelText('Zoom level').textContent).toBe(
    '100%',
  );
  expect(centerControl.classList.contains('right')).toBe(true);
  expect(toolbar.closest('main')).toBe(view.container.querySelector('main'));
  expect(view.container.querySelector('aside')).toBeNull();
  expect(view.container.querySelector('.react-flow__attribution')).toBeNull();
});
