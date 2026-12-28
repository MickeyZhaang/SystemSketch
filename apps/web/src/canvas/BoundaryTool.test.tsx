import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AppThemeProvider } from '../themes';
import { BoundaryTool } from './BoundaryTool';

const gestures = vi.hoisted(() => ({
  claimGesture: vi.fn(() => true),
  releaseGesture: vi.fn(),
}));

vi.mock('./CanvasInteractionProvider', () => ({
  useCanvasInteraction: () => gestures,
}));

vi.mock('@xyflow/react', () => ({
  useReactFlow: () => ({
    screenToFlowPosition: ({ x, y }: { x: number; y: number }) => ({
      x: (x - 100) / 2,
      y: (y - 50) / 2,
    }),
    flowToScreenPosition: ({ x, y }: { x: number; y: number }) => ({
      x: x * 2 + 100,
      y: y * 2 + 50,
    }),
  }),
}));

afterEach(cleanup);

function setup() {
  const onCreate = vi.fn();
  const { container, unmount } = render(
    <AppThemeProvider>
      <BoundaryTool onCreate={onCreate} />
    </AppThemeProvider>,
  );
  const surface = container.firstElementChild as HTMLDivElement;
  let captured: number | null = null;
  surface.setPointerCapture = vi.fn((id) => {
    captured = id;
  });
  surface.hasPointerCapture = vi.fn((id) => captured === id);
  surface.releasePointerCapture = vi.fn(() => {
    captured = null;
  });
  surface.getBoundingClientRect = () => ({ left: 100, top: 50 }) as DOMRect;
  return { surface, onCreate, unmount };
}

it('previews and commits one boundary in world coordinates after a captured drag', () => {
  const { surface, onCreate } = setup();
  fireEvent.pointerDown(surface, {
    pointerId: 1,
    button: 0,
    isPrimary: true,
    clientX: 140,
    clientY: 90,
  });
  fireEvent.pointerMove(surface, { pointerId: 1, clientX: 540, clientY: 390 });
  const preview = surface.querySelector('div');
  expect(preview?.style.left).toBe('40px');
  expect(preview?.style.top).toBe('40px');
  expect(preview?.style.width).toBe('400px');
  expect(preview?.style.height).toBe('300px');

  fireEvent.pointerUp(surface, { pointerId: 2, clientX: 540, clientY: 390 });
  expect(onCreate).not.toHaveBeenCalled();
  fireEvent.pointerUp(surface, { pointerId: 1, clientX: 540, clientY: 390 });
  expect(onCreate).toHaveBeenCalledTimes(1);
  expect(onCreate.mock.calls[0][0]).toMatchObject({
    type: 'boundary',
    position: { x: 20, y: 20 },
    size: { width: 200, height: 150 },
  });
  expect(surface.releasePointerCapture).toHaveBeenCalledWith(1);
});

it('discards clicks and interrupted gestures', () => {
  const { surface, onCreate, unmount } = setup();
  const down = () =>
    fireEvent.pointerDown(surface, {
      pointerId: 1,
      button: 0,
      isPrimary: true,
      clientX: 140,
      clientY: 90,
    });
  const up = () =>
    fireEvent.pointerUp(surface, {
      pointerId: 1,
      clientX: 142,
      clientY: 91,
    });

  down();
  up();
  expect(onCreate).not.toHaveBeenCalled();

  down();
  fireEvent.pointerCancel(surface, { pointerId: 1 });
  up();
  expect(onCreate).not.toHaveBeenCalled();

  down();
  fireEvent.lostPointerCapture(surface, { pointerId: 1 });
  up();
  expect(onCreate).not.toHaveBeenCalled();

  down();
  fireEvent.blur(window);
  up();
  expect(onCreate).not.toHaveBeenCalled();

  down();
  unmount();
  expect(surface.releasePointerCapture).toHaveBeenCalledWith(1);
});
