import { useCallback, useMemo } from 'react';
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
  Edge,
  EdgeMouseHandler,
  NodeMouseHandler,
  OnConnectEnd,
} from '@xyflow/react';
import type { Item } from '../model/diagram';
import { canConnect, connectableIds, item } from '../model/diagram';
import { useEditor } from '../editor/EditorProvider';
import { useCanvasInteraction } from './CanvasInteractionProvider';
import { componentIcons } from '../components/componentIcons';
import { DiagramNode } from './DiagramNode';
import { LooseEdge } from './LooseEdge';
import { useCanvas } from './useCanvas';
import { useTouchPan } from './useTouchPan';
import { sourceForConnectionMenu } from './connectionDrop';
import styled, { useTheme } from 'styled-components';

const nodeTypes = { element: DiagramNode };
const edgeTypes = { loose: LooseEdge };
const panButtons = [1, 2];
const fitOptions = { padding: 0.2 };
const proOptions = { hideAttribution: true };

function diagramConnection(connection: Connection | Edge) {
  return {
    source: connection.source,
    target: connection.target,
    sourceHandle: connection.sourceHandle ?? '',
    targetHandle: connection.targetHandle ?? '',
  };
}

function ZoomLevel() {
  const { zoom } = useViewport();
  return (
    <ZoomReadout aria-label="Zoom level">{Math.round(zoom * 100)}%</ZoomReadout>
  );
}

export function DiagramCanvas({ children }: PropsWithChildren) {
  const editor = useEditor();
  const { document, add } = editor;
  const interaction = useCanvasInteraction();
  const {
    container,
    selected,
    select,
    beginLabelEdit,
    beginConnection,
    claimGesture,
    releaseGesture,
  } = interaction;
  const theme = useTheme();
  const canvas = useCanvas(document, editor.updateGeometry, selected, select);
  const validIds = useMemo(() => connectableIds(document), [document]);
  const {
    screenToFlowPosition,
    flowToScreenPosition,
    getViewport,
    setViewport,
  } = useReactFlow();
  const beginTouchPan = useCallback(
    (cancel: () => void) => claimGesture('touch-pan', cancel),
    [claimGesture],
  );
  const endTouchPan = useCallback(
    () => releaseGesture('touch-pan'),
    [releaseGesture],
  );
  const touchPan = useTouchPan(
    getViewport,
    setViewport,
    beginTouchPan,
    endTouchPan,
  );

  const onConnect = useCallback(
    (connection: Connection) => editor.connect(diagramConnection(connection)),
    [editor.connect],
  );
  const isValidConnection = useCallback(
    (connection: Connection | Edge) =>
      canConnect(validIds, diagramConnection(connection)),
    [validIds],
  );
  const onConnectEnd = useCallback<OnConnectEnd>(
    (event, state) => {
      if (!state.from) return;
      const contact =
        'changedTouches' in event ? event.changedTouches.item(0) : event;
      if (!contact) return;
      const client = { x: contact.clientX, y: contact.clientY };
      const origin = flowToScreenPosition(state.from);
      const source = sourceForConnectionMenu(
        state,
        Math.hypot(client.x - origin.x, client.y - origin.y),
      );
      if (!source) return;
      if (!validIds.has(source)) return;
      const bounds = container.current?.getBoundingClientRect();
      if (
        !bounds ||
        client.x < bounds.left ||
        client.x > bounds.right ||
        client.y < bounds.top ||
        client.y > bounds.bottom
      )
        return;
      const beneath = window.document.elementFromPoint?.(client.x, client.y);
      if (beneath?.closest('[data-canvas-toolbar], .react-flow__controls'))
        return;
      const arrowId = editor.addLooseArrow(
        source,
        screenToFlowPosition(client),
      );
      beginConnection(arrowId, client);
    },
    [
      flowToScreenPosition,
      container,
      validIds,
      editor.addLooseArrow,
      beginConnection,
      screenToFlowPosition,
    ],
  );
  const onNodeDoubleClick = useCallback<NodeMouseHandler>(
    (_, node) => beginLabelEdit(node.id),
    [beginLabelEdit],
  );
  const onEdgeClick = useCallback<EdgeMouseHandler>(
    (event, edge) => {
      if (edge.type === 'loose')
        beginConnection(edge.id, { x: event.clientX, y: event.clientY });
    },
    [beginConnection],
  );
  const onEdgeContextMenu = useCallback<EdgeMouseHandler>(
    (event, edge) => {
      if (edge.type !== 'loose') return;
      event.preventDefault();
      onEdgeClick(event, edge);
    },
    [onEdgeClick],
  );
  const onEdgeDoubleClick = useCallback<EdgeMouseHandler>(
    (event, edge) => {
      if (edge.type === 'loose') onEdgeClick(event, edge);
      else beginLabelEdit(edge.id);
    },
    [onEdgeClick, beginLabelEdit],
  );

  return (
    <>
      <CanvasSurface
        ref={container}
        {...touchPan}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (
            event.target instanceof Element &&
            event.target.closest('[data-canvas-toolbar]')
          )
            return;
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
          edgeTypes={edgeTypes}
          onNodesChange={canvas.onNodesChange}
          onEdgesChange={canvas.onEdgesChange}
          onSelectionChange={canvas.onSelectionChange}
          onConnect={onConnect}
          onConnectEnd={onConnectEnd}
          isValidConnection={isValidConnection}
          onNodeDoubleClick={onNodeDoubleClick}
          onEdgeClick={onEdgeClick}
          onEdgeContextMenu={onEdgeContextMenu}
          onEdgeDoubleClick={onEdgeDoubleClick}
          deleteKeyCode={null}
          multiSelectionKeyCode="Shift"
          panActivationKeyCode="Space"
          selectionOnDrag
          panOnDrag={panButtons}
          panOnScroll
          zoomOnScroll={false}
          zoomOnPinch
          fitView
          fitViewOptions={fitOptions}
          minZoom={0.2}
          maxZoom={2.5}
          proOptions={proOptions}
        >
          <Background color={theme.color.grid} gap={22} size={1} />
          <Controls
            aria-label="Zoom controls"
            orientation="horizontal"
            showFitView={false}
            showInteractive={false}
            position="bottom-left"
          >
            <ZoomLevel />
          </Controls>
          <Controls
            aria-label="Center control"
            showZoom={false}
            showInteractive={false}
            fitViewOptions={fitOptions}
            position="bottom-right"
          />
        </ReactFlow>
        {children}
      </CanvasSurface>
    </>
  );
}

const ZoomReadout = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 26px;
  min-width: 48px;
  padding: 0 ${({ theme }) => theme.space.sm};
  margin-left: ${({ theme }) => theme.space.xs};
  color: ${({ theme }) => theme.color.textMuted};
  font-size: 11px;
`;

const CanvasSurface = styled.main`
  --xy-background-color: ${({ theme }) => theme.color.canvas};
  --xy-controls-box-shadow: none;
  --xy-controls-button-background-color: transparent;
  --xy-controls-button-background-color-hover: transparent;
  --xy-controls-button-color: ${({ theme }) => theme.color.text};
  --xy-controls-button-border-color: transparent;
  --xy-resize-background-color-default: ${({ theme }) => theme.color.accent};
  --xy-selection-background-color: ${({ theme }) => theme.color.accent}18;
  --xy-selection-border: 1px solid ${({ theme }) => theme.color.accent};
  .react-flow__controls.horizontal {
    gap: ${({ theme }) => theme.space.xs};
  }

  .react-flow__handle {
    background: ${({ theme }) => theme.color.accent};
    border: 2px solid ${({ theme }) => theme.color.raised};
    width: 10px;
    height: 10px;
  }

  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  touch-action: none;
`;
