import { createContext, useContext, useMemo } from 'react';
import type { PropsWithChildren } from 'react';
import type { ConnectedLink, Item, Kind } from '../model/diagram';
import {
  canConnect,
  connectableIds,
  isLooseLink,
  item,
  regroup,
  remove,
  uid,
} from '../model/diagram';
import { useDiagram } from './useDiagram';

export type Geometry = Pick<Item, 'id' | 'position' | 'size'>;

function useEditorValue() {
  const diagram = useDiagram();
  const { commit } = diagram;
  const commands = useMemo(
    () => ({
      add: (node: Item) =>
        commit((previous) =>
          regroup({ ...previous, nodes: [...previous.nodes, node] }),
        ),
      addLooseArrow: (source: string, targetPosition: Item['position']) => {
        const id = uid();
        commit((previous) =>
          connectableIds(previous).has(source) &&
          Number.isFinite(targetPosition.x) &&
          Number.isFinite(targetPosition.y)
            ? {
                ...previous,
                edges: [
                  ...previous.edges,
                  {
                    id,
                    source,
                    sourceHandle: 'out',
                    target: null,
                    targetHandle: null,
                    targetPosition,
                    label: '',
                  },
                ],
              }
            : previous,
        );
        return id;
      },
      completeLooseArrow: (id: string, type: Kind) => {
        const node = item(type, 0, 0);
        commit((previous) => {
          const arrow = previous.edges.find((edge) => edge.id === id);
          if (!arrow || !isLooseLink(arrow)) return previous;
          const placed = {
            ...node,
            position: {
              x: arrow.targetPosition.x - node.size.width / 2,
              y: arrow.targetPosition.y - node.size.height / 2,
            },
          };
          const connected: ConnectedLink = {
            id: arrow.id,
            source: arrow.source,
            sourceHandle: arrow.sourceHandle,
            target: placed.id,
            targetHandle: 'in',
            label: arrow.label,
          };
          return regroup({
            ...previous,
            nodes: [...previous.nodes, placed],
            edges: previous.edges.map((edge) =>
              edge.id === id ? connected : edge,
            ),
          });
        });
      },
      connect: (connection: Omit<ConnectedLink, 'id' | 'label'>) =>
        commit((previous) =>
          canConnect(connectableIds(previous), connection)
            ? {
                ...previous,
                edges: [
                  ...previous.edges,
                  { ...connection, id: uid(), label: '' },
                ],
              }
            : previous,
        ),
      updateGeometry: (changes: Geometry[]) => {
        const index = new Map(changes.map((change) => [change.id, change]));
        commit((previous) =>
          regroup({
            ...previous,
            nodes: previous.nodes.map((node) => ({
              ...node,
              ...index.get(node.id),
            })),
          }),
        );
      },
      renameLabel: (id: string, label: string) =>
        commit((previous) => ({
          ...previous,
          nodes: previous.nodes.map((node) =>
            node.id === id ? { ...node, label } : node,
          ),
          edges: previous.edges.map((edge) =>
            edge.id === id ? { ...edge, label } : edge,
          ),
        })),
      colorBoundary: (id: string, color: string) =>
        commit((previous) => ({
          ...previous,
          nodes: previous.nodes.map((node) =>
            node.id === id && node.type === 'boundary'
              ? { ...node, color }
              : node,
          ),
        })),
      deleteElements: (ids: string[]) =>
        commit((previous) => remove(previous, new Set(ids))),
    }),
    [commit],
  );
  return {
    document: diagram.document,
    rename: diagram.rename,
    create: diagram.create,
    error: diagram.error,
    recoveryRequired: diagram.recoveryRequired,
    retrySave: diagram.retrySave,
    ...commands,
  };
}

const EditorContext = createContext<ReturnType<typeof useEditorValue> | null>(
  null,
);
export function EditorProvider({ children }: PropsWithChildren) {
  const value = useEditorValue();
  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}
export function useEditor() {
  const value = useContext(EditorContext);
  if (!value) throw new Error('useEditor requires EditorProvider');
  return value;
}
