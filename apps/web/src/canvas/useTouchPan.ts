import { useCallback, useEffect, useRef } from 'react';
import type { TouchEvent, TouchList } from 'react';
import type { SetViewport, Viewport } from '@xyflow/react';

type Point = { x: number; y: number };
type TouchPan = {
  ids: [number, number];
  center: Point;
  viewport: Viewport;
};

function centerOf(touches: TouchList, ids: [number, number]): Point | null {
  if (touches.length !== 2) return null;
  const first = touches[0];
  const second = touches[1];
  if (!(
    (first.identifier === ids[0] && second.identifier === ids[1]) ||
    (first.identifier === ids[1] && second.identifier === ids[0])
  ))
    return null;
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
  };
}

export function useTouchPan(
  getViewport: () => Viewport,
  setViewport: SetViewport,
  begin: (cancel: () => void) => boolean,
  end: () => void,
) {
  const gesture = useRef<TouchPan | null>(null);
  const reset = useCallback(() => {
    gesture.current = null;
    end();
  }, [end]);

  useEffect(() => {
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('blur', reset);
      reset();
    };
  }, [reset]);

  const onTouchStartCapture = useCallback(
    (event: TouchEvent<HTMLElement>) => {
      if (event.touches.length !== 2) {
        reset();
        return;
      }
      const ids: [number, number] = [
        event.touches[0].identifier,
        event.touches[1].identifier,
      ];
      if (gesture.current) reset();
      if (!begin(reset)) return;
      gesture.current = {
        ids,
        center: centerOf(event.touches, ids)!,
        viewport: getViewport(),
      };
      event.preventDefault();
      event.stopPropagation();
    },
    [begin, getViewport, reset],
  );

  const onTouchMoveCapture = useCallback(
    (event: TouchEvent<HTMLElement>) => {
      const start = gesture.current;
      if (!start) return;
      const center = centerOf(event.touches, start.ids);
      if (!center) {
        reset();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      void setViewport({
        x: start.viewport.x + center.x - start.center.x,
        y: start.viewport.y + center.y - start.center.y,
        zoom: start.viewport.zoom,
      });
    },
    [reset, setViewport],
  );

  const onTouchEndCapture = useCallback(
    (event: TouchEvent<HTMLElement>) => {
      if (event.touches.length !== 2) reset();
    },
    [reset],
  );

  return {
    onTouchStartCapture,
    onTouchMoveCapture,
    onTouchEndCapture,
    onTouchCancelCapture: reset,
  };
}
