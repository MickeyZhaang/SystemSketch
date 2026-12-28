import { useCallback, useEffect, useRef, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import type { XYPosition } from '@xyflow/react';
import { item } from '../model/diagram';
import type { Item } from '../model/diagram';
import styled from 'styled-components';
import { useCanvasInteraction } from './CanvasInteractionProvider';

type Drawing = {
  pointerId: number;
  startClient: XYPosition;
  startWorld: XYPosition;
  surfaceOrigin: XYPosition;
};

function boundsBetween(start: XYPosition, end: XYPosition) {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(start.x - end.x),
    height: Math.abs(start.y - end.y),
  };
}

export function BoundaryTool({
  onCreate,
}: {
  onCreate: (boundary: Item) => void;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const drawing = useRef<Drawing | null>(null);
  const [endWorld, setEndWorld] = useState<XYPosition | null>(null);
  const { screenToFlowPosition, flowToScreenPosition } = useReactFlow();
  const { claimGesture, releaseGesture } = useCanvasInteraction();

  const cancel = useCallback(() => {
    const active = drawing.current;
    drawing.current = null;
    setEndWorld(null);
    releaseGesture('boundary');
    if (active && surface.current?.hasPointerCapture?.(active.pointerId)) {
      surface.current.releasePointerCapture(active.pointerId);
    }
  }, [releaseGesture]);

  useEffect(() => {
    window.addEventListener('blur', cancel);
    return () => {
      window.removeEventListener('blur', cancel);
      const active = drawing.current;
      drawing.current = null;
      releaseGesture('boundary');
      if (active && surface.current?.hasPointerCapture?.(active.pointerId)) {
        surface.current.releasePointerCapture(active.pointerId);
      }
    };
  }, [cancel, releaseGesture]);

  const preview =
    drawing.current && endWorld
      ? boundsBetween(drawing.current.startWorld, endWorld)
      : null;
  const startScreen = preview
    ? flowToScreenPosition({ x: preview.x, y: preview.y })
    : null;
  const endScreen = preview
    ? flowToScreenPosition({
        x: preview.x + preview.width,
        y: preview.y + preview.height,
      })
    : null;
  const surfaceOrigin = drawing.current?.surfaceOrigin;

  return (
    <DrawingSurface
      ref={surface}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary || drawing.current) return;
        if (!claimGesture('boundary', cancel)) return;
        const startClient = { x: event.clientX, y: event.clientY };
        const bounds = event.currentTarget.getBoundingClientRect();
        drawing.current = {
          pointerId: event.pointerId,
          startClient,
          startWorld: screenToFlowPosition(startClient),
          surfaceOrigin: { x: bounds.left, y: bounds.top },
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        setEndWorld(drawing.current.startWorld);
      }}
      onPointerMove={(event) => {
        if (drawing.current?.pointerId !== event.pointerId) return;
        setEndWorld(
          screenToFlowPosition({ x: event.clientX, y: event.clientY }),
        );
      }}
      onPointerUp={(event) => {
        const active = drawing.current;
        if (!active || active.pointerId !== event.pointerId) return;
        const endClient = { x: event.clientX, y: event.clientY };
        const end = screenToFlowPosition(endClient);
        cancel();
        if (
          Math.hypot(
            endClient.x - active.startClient.x,
            endClient.y - active.startClient.y,
          ) < 4
        )
          return;
        const bounds = boundsBetween(active.startWorld, end);
        const boundary = item('boundary', bounds.x, bounds.y);
        boundary.size = {
          width: Math.max(180, bounds.width),
          height: Math.max(120, bounds.height),
        };
        onCreate(boundary);
      }}
      onPointerCancel={(event) => {
        if (drawing.current?.pointerId === event.pointerId) cancel();
      }}
      onLostPointerCapture={(event) => {
        if (drawing.current?.pointerId === event.pointerId) cancel();
      }}
    >
      Drag to draw · Esc to cancel
      {preview && startScreen && endScreen && surfaceOrigin && (
        <Preview
          style={{
            left: startScreen.x - surfaceOrigin.x,
            top: startScreen.y - surfaceOrigin.y,
            width: endScreen.x - startScreen.x,
            height: endScreen.y - startScreen.y,
          }}
        />
      )}
    </DrawingSurface>
  );
}

const DrawingSurface = styled.div`
  position: absolute;
  inset: 0;
  cursor: crosshair;
  text-align: center;
  padding: 25px;
  color: ${({ theme }) => theme.color.accent};
  background: ${({ theme }) => theme.color.drawing};
  touch-action: none;
`;

const Preview = styled.div`
  position: absolute;
  border: 1px dashed ${({ theme }) => theme.color.accent};
  background: ${({ theme }) => theme.color.accent}18;
  pointer-events: none;
`;
