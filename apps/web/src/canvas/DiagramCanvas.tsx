import { useCallback, useRef } from 'react';
import type { PropsWithChildren } from 'react';
import {
  Background,
  Controls,
  ReactFlow,
  useReactFlow,
  useViewport,
} from '@xyflow/react';
import type {
  Connection,
  EdgeMouseHandler,
  NodeMouseHandler,
} from '@xyflow/react';
import type { Item } from '../model/diagram';
import { item } from '../model/diagram';
import { useEditor } from '../editor/EditorProvider';
import { useCanvasInteraction } from './CanvasInteractionProvider';
import { componentIcons } from '../components/componentIcons';
import { DiagramNode } from './DiagramNode';
import { useCanvas } from './useCanvas';
import styled, { useTheme } from 'styled-components';

const nodeTypes = { element: DiagramNode };
const panButtons = [1, 2];
const fitOptions = { padding: 0.2 };

function ZoomLevel() {
  const { zoom } = useViewport();
  return <ZoomReadout>{Math.round(zoom * 100)}%</ZoomReadout>;
}
export function DiagramCanvas({ children }: PropsWithChildren) {
  const editor = useEditor();
  const { document, add } = editor;
  const interaction = useCanvasInteraction();
  const { container, selected, select, beginLabelEdit } = interaction;
  const theme = useTheme();
  const canvas = useCanvas(document, editor.updateGeometry, selected, select);
  const { screenToFlowPosition } = useReactFlow();
  const { getViewport, setViewport } = useReactFlow();
  const touchCenter = useRef<{ x: number; y: number } | null>(null);

  const onConnect = useCallback(
    (connection: Connection) =>
      editor.connect({
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle ?? 'out',
        targetHandle: connection.targetHandle ?? 'in',
      }),
    [editor.connect],
  );
  const onNodeDoubleClick = useCallback<NodeMouseHandler>(
    (_, node) => beginLabelEdit(node.id),
    [beginLabelEdit],
  );
  const onEdgeDoubleClick = useCallback<EdgeMouseHandler>(
    (_, edge) => beginLabelEdit(edge.id),
    [beginLabelEdit],
  );

  return (
    <>
      <CanvasSurface
        ref={container}
        onTouchStartCapture={(event) => {
          if (event.touches.length === 2) {
            touchCenter.current = getTouchCenter(event.touches);
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onTouchMoveCapture={(event) => {
          if (event.touches.length < 2 || !touchCenter.current) return;
          const nextCenter = getTouchCenter(event.touches);
          const previousCenter = touchCenter.current;
          const viewport = getViewport();
          touchCenter.current = nextCenter;
          event.preventDefault();
          event.stopPropagation();
          void setViewport({
            x: viewport.x + nextCenter.x - previousCenter.x,
            y: viewport.y + nextCenter.y - previousCenter.y,
            zoom: viewport.zoom,
          });
        }}
        onTouchEndCapture={(event) => {
          if (event.touches.length < 2) touchCenter.current = null;
        }}
        onTouchCancelCapture={() => {
          touchCenter.current = null;
        }}

        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const type = event.dataTransfer.getData(
            'application/systemsketch',
          ) as Item['type'];
          if (!Object.hasOwn(componentIcons, type)) return;
          const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          });
          add(item(type, position.x, position.y));
        }}
      >
        <ReactFlow
          nodes={canvas.nodes}
          edges={canvas.edges}
          nodeTypes={nodeTypes}
          onNodesChange={canvas.onNodesChange}
          onEdgesChange={canvas.onEdgesChange}
          onSelectionChange={canvas.onSelectionChange}
          onConnect={onConnect}
          onNodeDoubleClick={onNodeDoubleClick}
          onEdgeDoubleClick={onEdgeDoubleClick}
          deleteKeyCode={null}
          multiSelectionKeyCode="Shift"
          panActivationKeyCode="Space"
          selectionOnDrag
          panOnDrag={panButtons}
          panOnScroll
          zoomOnScroll={false}
          zoomOnPinch={false}
          fitView
          fitViewOptions={fitOptions}
          minZoom={0.2}
          maxZoom={2.5}
        >
          <Background color={theme.color.grid} gap={22} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
        <ZoomLevel />
        {children}
      </CanvasSurface>
    </>
  );
}

const ZoomReadout = styled.div`
  position: absolute;
  bottom: 20px;
  left: 64px;
  color: ${({ theme }) => theme.color.textMuted};
  font-size: 11px;
  pointer-events: none;
`;

function getTouchCenter(touches: {
  length: number;
  [index: number]: { clientX: number; clientY: number };
}) {
  return {
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2,
  };
}
const CanvasSurface = styled.main`
  --xy-background-color: ${({ theme }) => theme.color.canvas};
  --xy-controls-button-background-color: ${({ theme }) => theme.color.surface};
  --xy-controls-button-background-color-hover: ${({ theme }) => theme.color.hover};
  --xy-controls-button-color: ${({ theme }) => theme.color.text};
  --xy-controls-button-border-color: ${({ theme }) => theme.color.border};
  --xy-resize-background-color-default: ${({ theme }) => theme.color.accent};
  --xy-selection-background-color: ${({ theme }) => theme.color.accent}18;
  --xy-selection-border: 1px solid ${({ theme }) => theme.color.accent};
  .react-flow__handle {
    background: ${({ theme }) => theme.color.accent};
    border: 2px solid ${({ theme }) => theme.color.raised};
    width: 10px;
    height: 10px;
  }

  position: relative;
  min-width: 0;
  min-height: 0;
`;
