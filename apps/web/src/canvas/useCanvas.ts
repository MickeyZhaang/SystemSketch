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
import { regroup } from '../model/diagram';
import { capture, renderNodes } from './adapter';

function renderEdges(document: Document, theme: DefaultTheme): Edge[] {
  return document.edges.map((edge) => ({
    ...edge,
    markerEnd: { type: MarkerType.ArrowClosed, color: theme.color.edge },
    style: { stroke: theme.color.edge, strokeWidth: 1.6 },
    labelStyle: { fill: theme.color.text },
    labelBgStyle: { fill: theme.color.surface },
  }));
}

export function useCanvas(
  document: Document,
  commit: (document: Document) => void,
) {
  const theme = useTheme();
  const [nodes, setNodes] = useState(() => renderNodes(document));
  const [edges, setEdges] = useState(() => renderEdges(document, theme));
  const [selected, setSelected] = useState<string[]>([]);
  const nodesRef = useRef(nodes);
  const selectionRef = useRef(selected);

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
        commit(regroup(capture(document, next)));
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
      selectionRef.current = next;
      setSelected((previous) =>
        previous.length === next.length &&
        previous.every((id, index) => id === next[index])
          ? previous
          : next,
      );
    },
    [],
  );

  const clearSelection = useCallback(() => {
    selectionRef.current = [];
    setSelected([]);
    const next = nodesRef.current.map((node) => ({ ...node, selected: false }));
    nodesRef.current = next;
    setNodes(next);
    setEdges((previous) =>
      previous.map((edge) => ({ ...edge, selected: false })),
    );
  }, []);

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
