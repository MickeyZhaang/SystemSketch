import { useCallback, useRef, useState } from 'react';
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
import type { Document, Item } from '../model/diagram';
import { item, regroup, remove, uid } from '../model/diagram';
import { ComponentPalette } from '../components/ComponentPalette';
import { componentIcons } from '../components/componentIcons';
import { LabelEditor } from '../components/LabelEditor';
import { SelectionToolbar } from '../components/SelectionToolbar';
import { useEditorShortcuts } from '../editor/useEditorShortcuts';
import { DiagramNode } from './DiagramNode';
import { BoundaryTool } from './BoundaryTool';
import { useCanvas } from './useCanvas';
import styled, { useTheme } from 'styled-components';

const nodeTypes = { element: DiagramNode };
const panButtons = [1, 2];
const fitOptions = { padding: 0.2 };

interface Props {
  document: Document;
  commit: (document: Document) => void;
}
function ZoomLevel() {
  const { zoom } = useViewport();
  return <ZoomReadout>{Math.round(zoom * 100)}%</ZoomReadout>;
}
export function DiagramCanvas({ document, commit }: Props) {
  const theme = useTheme();
  const canvas = useCanvas(document, commit);
  const { screenToFlowPosition } = useReactFlow();
  const container = useRef<HTMLElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const selectedIds = new Set(canvas.selected);
  const chosen = document.nodes.find((node) => selectedIds.has(node.id));
  const chosenEdge = document.edges.find((edge) => selectedIds.has(edge.id));
  const editing =
    document.nodes.find((node) => node.id === editingId) ??
    document.edges.find((edge) => edge.id === editingId);

  const add = useCallback(
    (node: Item) =>
      commit(regroup({ ...document, nodes: [...document.nodes, node] })),
    [document, commit],
  );
  const addFromPalette = useCallback(
    (type: Item['type']) => {
      if (type === 'boundary') {
        setDrawing(true);
        return;
      }
      const bounds = container.current!.getBoundingClientRect();
      const position = screenToFlowPosition({
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
      });
      add(item(type, position.x, position.y));
    },
    [screenToFlowPosition, add],
  );
  const clearSelection = canvas.clearSelection;
  const deleteSelection = useCallback(() => {
    commit(remove(document, new Set(canvas.selected)));
    clearSelection();
  }, [document, canvas.selected, commit, clearSelection]);
  const cancel = useCallback(() => {
    setEditingId(null);
    setDrawing(false);
    clearSelection();
  }, [clearSelection]);
  useEditorShortcuts({ remove: deleteSelection, cancel });

  const onConnect = useCallback(
    (connection: Connection) =>
      commit({
        ...document,
        edges: [
          ...document.edges,
          {
            ...connection,
            id: uid(),
            sourceHandle: connection.sourceHandle ?? 'out',
            targetHandle: connection.targetHandle ?? 'in',
            label: '',
          },
        ],
      }),
    [document, commit],
  );
  const onNodeDoubleClick = useCallback<NodeMouseHandler>(
    (_, node) => setEditingId(node.id),
    [],
  );
  const onEdgeDoubleClick = useCallback<EdgeMouseHandler>(
    (_, edge) => setEditingId(edge.id),
    [],
  );
  const rename = (label: string) => {
    commit({
      ...document,
      nodes: document.nodes.map((node) =>
        node.id === editingId ? { ...node, label } : node,
      ),
      edges: document.edges.map((edge) =>
        edge.id === editingId ? { ...edge, label } : edge,
      ),
    });
    setEditingId(null);
  };

  return (
    <>
      <ComponentPalette onAdd={addFromPalette} />
      <CanvasSurface
        ref={container}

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
          fitView
          fitViewOptions={fitOptions}
          minZoom={0.2}
          maxZoom={2.5}
        >
          <Background color={theme.color.grid} gap={22} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
        <ZoomLevel />
        {drawing && (
          <BoundaryTool
            onCreate={(boundary) => {
              add(boundary);
              setDrawing(false);
            }}
          />
        )}
        {(chosen || chosenEdge) && (
          <SelectionToolbar
            item={chosen}
            onRename={() => setEditingId((chosen ?? chosenEdge)!.id)}
            onColor={(color) =>
              commit({
                ...document,
                nodes: document.nodes.map((node) =>
                  node.id === chosen?.id ? { ...node, color } : node,
                ),
              })
            }
            onDelete={deleteSelection}
          />
        )}
      </CanvasSurface>
      {editing && (
        <LabelEditor
          key={editing.id}
          label={editing.label}
          onSave={rename}
          onClose={() => setEditingId(null)}
        />
      )}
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
