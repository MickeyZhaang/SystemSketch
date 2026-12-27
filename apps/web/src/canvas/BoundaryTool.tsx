import { useRef } from 'react';
import { useReactFlow } from '@xyflow/react';
import { item } from '../model/diagram';
import type { Item } from '../model/diagram';
import styled from 'styled-components';

export function BoundaryTool({
  onCreate,
}: {
  onCreate: (boundary: Item) => void;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const { screenToFlowPosition } = useReactFlow();
  return (
    <DrawingSurface
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onPointerUp={(event) => {
        if (!start.current) return;
        const end = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        const origin = start.current;
        const boundary = item(
          'boundary',
          Math.min(origin.x, end.x),
          Math.min(origin.y, end.y),
        );
        boundary.size = {
          width: Math.max(180, Math.abs(origin.x - end.x)),
          height: Math.max(120, Math.abs(origin.y - end.y)),
        };
        start.current = null;
        onCreate(boundary);
      }}
    >
      Drag to draw · Esc to cancel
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
