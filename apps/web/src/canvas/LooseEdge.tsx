import { BaseEdge } from '@xyflow/react';
import type { Edge, EdgeProps, XYPosition } from '@xyflow/react';
import { useTheme } from 'styled-components';

type LooseCanvasEdge = Edge<{ targetPosition: XYPosition }, 'loose'>;

export function LooseEdge({
  id,
  sourceX,
  sourceY,
  data,
  markerEnd,
  style,
  selected,
  label,
  labelStyle,
  labelBgStyle,
}: EdgeProps<LooseCanvasEdge>) {
  const theme = useTheme();
  const end = data?.targetPosition;
  if (!end) return null;
  return (
    <BaseEdge
      id={id}
      path={`M ${sourceX} ${sourceY} L ${end.x} ${end.y}`}
      markerEnd={markerEnd}
      style={
        selected
          ? { ...style, stroke: theme.color.accent, strokeWidth: 2.2 }
          : style
      }
      label={label}
      labelX={(sourceX + end.x) / 2}
      labelY={(sourceY + end.y) / 2}
      labelStyle={labelStyle}
      labelBgStyle={labelBgStyle}
    />
  );
}
