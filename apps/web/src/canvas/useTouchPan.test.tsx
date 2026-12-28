import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { SetViewport, Viewport } from '@xyflow/react';
import { useTouchPan } from './useTouchPan';

afterEach(cleanup);

const touch = (identifier: number, clientX: number, clientY: number) => ({
  identifier,
  clientX,
  clientY,
});
const begin = () => true;
const end = () => {};

function Surface({
  getViewport,
  setViewport,
}: {
  getViewport: () => Viewport;
  setViewport: SetViewport;
}) {
  return (
    <main
      data-testid="surface"
      {...useTouchPan(getViewport, setViewport, begin, end)}
    />
  );
}

it('pans from the starting centroid without changing zoom or accumulating drift', () => {
  const getViewport = () => ({ x: 15, y: -20, zoom: 2 });
  const setViewport = vi.fn().mockResolvedValue(true);
  const { getByTestId } = render(
    <Surface getViewport={getViewport} setViewport={setViewport} />,
  );
  const surface = getByTestId('surface');

  fireEvent.touchStart(surface, {
    touches: [touch(1, 20, 40), touch(2, 60, 40)],
  });
  fireEvent.touchMove(surface, {
    touches: [touch(2, 80, 80), touch(1, 40, 80)],
  });
  expect(setViewport).toHaveBeenLastCalledWith({ x: 35, y: 20, zoom: 2 });

  fireEvent.touchMove(surface, {
    touches: [touch(1, 0, 40), touch(2, 80, 40)],
  });
  expect(setViewport).toHaveBeenLastCalledWith({ x: 15, y: -20, zoom: 2 });
});

it('ends the gesture when a touch ends, is replaced, or the window blurs', () => {
  const getViewport = () => ({ x: 0, y: 0, zoom: 1 });
  const setViewport = vi.fn().mockResolvedValue(true);
  const { getByTestId } = render(
    <Surface getViewport={getViewport} setViewport={setViewport} />,
  );
  const surface = getByTestId('surface');
  const start = () =>
    fireEvent.touchStart(surface, {
      touches: [touch(1, 0, 0), touch(2, 20, 0)],
    });
  const move = () =>
    fireEvent.touchMove(surface, {
      touches: [touch(1, 10, 0), touch(2, 30, 0)],
    });

  start();
  fireEvent.touchEnd(surface, { touches: [touch(1, 0, 0)] });
  move();
  expect(setViewport).not.toHaveBeenCalled();

  start();
  fireEvent.touchMove(surface, {
    touches: [touch(1, 10, 0), touch(3, 30, 0)],
  });
  move();
  expect(setViewport).not.toHaveBeenCalled();

  start();
  fireEvent.blur(window);
  move();
  expect(setViewport).not.toHaveBeenCalled();

  start();
  move();
  expect(setViewport).toHaveBeenCalledTimes(1);
});
