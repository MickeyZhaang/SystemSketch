import { createContext, useContext, useMemo } from 'react';
import type { PropsWithChildren } from 'react';
import type { Item, Kind, Link } from '../model/diagram';
import {
  canConnect,
  connectableIds,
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
      addConnected: (source: string, type: Kind, position: Item['position']) =>
        commit((previous) => {
          if (!connectableIds(previous).has(source)) return previous;
          const node = item(type, position.x, position.y);
          node.position = {
            x: position.x - node.size.width / 2,
            y: position.y - node.size.height / 2,
          };
          return regroup({
            ...previous,
            nodes: [...previous.nodes, node],
            edges: [
              ...previous.edges,
              {
                id: uid(),
                source,
                target: node.id,
                sourceHandle: 'out',
                targetHandle: 'in',
                label: '',
              },
            ],
          });
        }),
      connect: (connection: Omit<Link, 'id' | 'label'>) =>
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
