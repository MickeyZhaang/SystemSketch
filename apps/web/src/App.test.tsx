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

it('coordinates selection, editing, cancellation and new document state', () => {
  const view = render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Client' }));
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
  fireEvent.click(screen.getByRole('button', { name: 'Boundary' }));
  expect(screen.getByText('Drag to draw · Esc to cancel')).toBeDefined();
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByText('Drag to draw · Esc to cancel')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Boundary' }));
  fireEvent.click(screen.getByRole('button', { name: 'New' }));
  expect(screen.queryByText('Drag to draw · Esc to cancel')).toBeNull();
  expect(view.container.querySelectorAll('.react-flow__node')).toHaveLength(0);
});

it('keeps typing and cancelled drafts out of document commands', () => {
  const view = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Server' }));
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

it('keeps insertion controls on the canvas without the React Flow badge', () => {
  const view = render(<App />);
  const toolbar = screen.getByRole('banner', { name: 'Canvas toolbar' });
  expect(within(toolbar).getByRole('button', { name: 'Client' })).toBeDefined();
  expect(toolbar.closest('main')).toBe(view.container.querySelector('main'));
  expect(view.container.querySelector('aside')).toBeNull();
  expect(view.container.querySelector('.react-flow__attribution')).toBeNull();
});
