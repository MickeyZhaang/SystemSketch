import { useTheme } from 'styled-components';
import type { DefaultTheme } from 'styled-components';
import { useCallback, useEffect, useRef, useState } from 'react';
import { applyEdgeChanges, applyNodeChanges, MarkerType } from '@xyflow/react';
import type {
  Edge,
  EdgeChange,
  NodeChange,
  OnSelectionChangeParams,
} from '@xyflow/react';
import type { Document } from '../model/diagram';
import { isLooseLink } from '../model/diagram';
import type { Geometry } from '../editor/EditorProvider';
import { capture, renderNodes } from './adapter';

function renderEdges(document: Document, theme: DefaultTheme): Edge[] {
  return document.edges.map((edge) => {
    const presentation = {
      id: edge.id,
      source: edge.source,
      sourceHandle: edge.sourceHandle,
      label: edge.label,
      markerEnd: { type: MarkerType.ArrowClosed, color: theme.color.edge },
      style: { stroke: theme.color.edge, strokeWidth: 1.6 },
      labelStyle: { fill: theme.color.text },
      labelBgStyle: { fill: theme.color.surface },
    };
    return isLooseLink(edge)
      ? {
          ...presentation,
          target: edge.source,
          targetHandle: 'in',
          type: 'loose',
          data: { targetPosition: edge.targetPosition },
          reconnectable: false,
          ariaLabel: 'Unfinished arrow',
        }
      : {
          ...presentation,
          target: edge.target,
          targetHandle: edge.targetHandle,
        };
  });
}

export function useCanvas(
  document: Document,
  commit: (geometry: Geometry[]) => void,
  selected: string[],
  select: (ids: string[]) => void,
) {
  const theme = useTheme();
  const [nodes, setNodes] = useState(() => renderNodes(document));
  const [edges, setEdges] = useState(() => renderEdges(document, theme));
  const nodesRef = useRef(nodes);
  const selectionRef = useRef(selected);
  selectionRef.current = selected;

  useEffect(() => {
    const ids = new Set(selectionRef.current);
    const next = renderNodes(document).map((node) => ({
      ...node,
      selected: ids.has(node.id),
    }));
    nodesRef.current = next;
    setNodes(next);
    setEdges(
      renderEdges(document, theme).map((edge) => ({
        ...edge,
        selected: ids.has(edge.id),
      })),
    );
  }, [document, theme]);

  useEffect(() => {
    const ids = new Set(selected);
    const next = nodesRef.current.map((node) => ({
      ...node,
      selected: ids.has(node.id),
    }));
    nodesRef.current = next;
    setNodes(next);
    setEdges((previous) =>
      previous.map((edge) => ({ ...edge, selected: ids.has(edge.id) })),
    );
  }, [selected]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const next = applyNodeChanges(changes, nodesRef.current);
      nodesRef.current = next;
      setNodes(next);
      if (
        changes.some(
          (change) =>
            (change.type === 'position' && change.dragging === false) ||
            (change.type === 'dimensions' && change.resizing === false),
        )
      ) {
        const before = new Map(document.nodes.map((node) => [node.id, node]));
        commit(
          capture(document, next)
            .nodes.filter((node) => {
              const original = before.get(node.id)!;
              return (
                node.position.x !== original.position.x ||
                node.position.y !== original.position.y ||
                node.size.width !== original.size.width ||
                node.size.height !== original.size.height
              );
            })
            .map(({ id, position, size }) => ({ id, position, size })),
        );
      }
    },
    [document, commit],
  );

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges((previous) => applyEdgeChanges(changes, previous));
  }, []);

  const onSelectionChange = useCallback(
    ({ nodes, edges }: OnSelectionChangeParams) => {
      const next = [...nodes, ...edges].map((element) => element.id);
      select(next);
    },
    [select],
  );

  const clearSelection = useCallback(() => {
    select([]);
    const next = nodesRef.current.map((node) => ({ ...node, selected: false }));
    nodesRef.current = next;
    setNodes(next);
    setEdges((previous) =>
      previous.map((edge) => ({ ...edge, selected: false })),
    );
  }, [select]);

  return {
    nodes,
    edges,
    selected,
    onNodesChange,
    onEdgesChange,
    onSelectionChange,
    clearSelection,
  };
}
