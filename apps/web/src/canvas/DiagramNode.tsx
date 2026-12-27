import { Handle, NodeResizer, Position, useReactFlow } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { Item } from '../model/diagram';
import { componentIcons } from '../components/componentIcons';
import styled, { useTheme } from 'styled-components';
import { diagramColor } from '../themes';
export function DiagramNode({ data, selected }: NodeProps) {
  const theme = useTheme();
  const { getNodes } = useReactFlow();
  const n = data.item as Item,
    Icon = componentIcons[n.type];
  return (
    <NodeSurface
      $boundary={n.type === 'boundary'}
      $selected={!!selected}
      $color={diagramColor(n.color, theme)}
    >
      <NodeResizer
        color={theme.color.accent}
        isVisible={selected}
        minWidth={120}
        minHeight={70}
        shouldResize={(_, params) =>
          n.type !== 'boundary' ||
          getNodes()
            .filter((child) => child.parentId === n.id)
            .every(
              (child) =>
                child.position.x >= 0 &&
                child.position.y >= 0 &&
                child.position.x + (child.measured?.width ?? 180) <=
                  params.width &&
                child.position.y + (child.measured?.height ?? 100) <=
                  params.height,
            )
        }
      />
      {n.type !== 'boundary' && (
        <Handle type="target" position={Position.Left} id="in" />
      )}
      <NodeTitle>
        <Icon size={18} />
        <span>{n.label}</span>
      </NodeTitle>
      {n.type !== 'boundary' && (
        <Handle type="source" position={Position.Right} id="out" />
      )}
    </NodeSurface>
  );
}

const NodeSurface = styled.div<{
  $boundary: boolean;
  $selected: boolean;
  $color: string;
}>`
  width: 100%;
  height: 100%;
  border: 1px ${({ $boundary }) => ($boundary ? 'dashed' : 'solid')};
  border-color: ${({ $selected, $color, theme }) => ($selected ? theme.color.accent : $color)};
  border-radius: ${({ $boundary, theme }) => ($boundary ? theme.radius.boundary : theme.radius.node)};
  background: ${({ $boundary, $color, theme }) => ($boundary ? $color + '12' : theme.color.raised)};
  display: flex;
  flex-direction: column;
  justify-content: ${({ $boundary }) => ($boundary ? 'flex-start' : 'center')};
  padding: ${({ $boundary, theme }) => ($boundary ? theme.space.lg : theme.space.xl)};
  color: ${({ theme }) => theme.color.text};
  box-shadow: ${({ $boundary, theme }) => ($boundary ? 'none' : '0 5px 16px ' + theme.color.shadow)};
`;

const NodeTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: ${({ theme }) => theme.font.body};
  overflow: hidden;
  svg {
    flex-shrink: 0;
    color: ${({ theme }) => theme.color.textMuted};
  }
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
