export type Kind = 'client' | 'server' | 'database' | 'queue' | 'service';
export interface Item {
  id: string;
  type: Kind | 'boundary';
  label: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  boundaryId: string | null;
  color: string;
}
interface LinkFields {
  id: string;
  source: string;
  sourceHandle: string;
  label: string;
}

export interface ConnectedLink extends LinkFields {
  target: string;
  targetHandle: string;
}

export interface LooseLink extends LinkFields {
  target: null;
  targetHandle: null;
  targetPosition: Item['position'];
}

export type Link = ConnectedLink | LooseLink;

export function isLooseLink(link: Link): link is LooseLink {
  return link.target === null;
}
export interface Document {
  version: 1;
  id: string;
  name: string;
  nodes: Item[];
  edges: Link[];
}

export function connectableIds(doc: Document): Set<string> {
  const ids = new Set<string>();
  for (const node of doc.nodes) {
    if (node.type !== 'boundary') ids.add(node.id);
  }
  return ids;
}

export function canConnect(
  ids: ReadonlySet<string>,
  connection: Pick<
    ConnectedLink,
    'source' | 'target' | 'sourceHandle' | 'targetHandle'
  >,
): boolean {
  return (
    ids.has(connection.source) &&
    ids.has(connection.target) &&
    connection.sourceHandle === 'out' &&
    connection.targetHandle === 'in'
  );
}

export const uid = () => crypto.randomUUID();
export function item(type: Item['type'], x: number, y: number): Item {
  return {
    id: uid(),
    type,
    label:
      type === 'boundary'
        ? 'System boundary'
        : type[0].toUpperCase() + type.slice(1),
    position: { x, y },
    size: {
      width: type === 'boundary' ? 360 : 180,
      height: type === 'boundary' ? 260 : 100,
    },
    boundaryId: null,
    color: 'default',
  };
}
export function emptyDiagram(): Document {
  return {
    version: 1,
    id: uid(),
    name: 'Untitled architecture',
    nodes: [],
    edges: [],
  };
}
export function regroup(doc: Document): Document {
  const boundaries = doc.nodes.filter((n) => n.type === 'boundary');
  return {
    ...doc,
    nodes: doc.nodes.map((n) => {
      if (n.type === 'boundary') return n;
      const x = n.position.x + n.size.width / 2,
        y = n.position.y + n.size.height / 2;
      let best: Item | undefined;
      for (const b of boundaries)
        if (
          x >= b.position.x &&
          y >= b.position.y &&
          x <= b.position.x + b.size.width &&
          y <= b.position.y + b.size.height &&
          (!best ||
            b.size.width * b.size.height < best.size.width * best.size.height)
        )
          best = b;
      return { ...n, boundaryId: best?.id ?? null };
    }),
  };
}
export function remove(doc: Document, ids: Set<string>): Document {
  return {
    ...doc,
    nodes: doc.nodes
      .filter((n) => !ids.has(n.id))
      .map((n) => ({
        ...n,
        boundaryId: n.boundaryId && ids.has(n.boundaryId) ? null : n.boundaryId,
      })),
    edges: doc.edges.filter(
      (e) =>
        !ids.has(e.id) &&
        !ids.has(e.source) &&
        (e.target === null || !ids.has(e.target)),
    ),
  };
}
export function parse(raw: string): Document {
  const d = JSON.parse(raw);
  if (
    d?.version !== 1 ||
    typeof d.id !== 'string' ||
    typeof d.name !== 'string' ||
    !Array.isArray(d.nodes) ||
    !Array.isArray(d.edges)
  )
    throw Error('Unsupported diagram format.');
  const ids = new Set<string>();
  for (const n of [...d.nodes, ...d.edges]) {
    if (
      typeof n.id !== 'string' ||
      !n.id ||
      ids.has(n.id) ||
      typeof n.label !== 'string'
    )
      throw Error('Invalid or duplicate element IDs.');
    ids.add(n.id);
  }
  const nodes = new Map<string, Item>(d.nodes.map((n: Item) => [n.id, n]));
  for (const n of d.nodes) {
    if (
      ![
        'client',
        'server',
        'database',
        'queue',
        'service',
        'boundary',
      ].includes(n.type) ||
      !Number.isFinite(n.position?.x) ||
      !Number.isFinite(n.position?.y) ||
      !Number.isFinite(n.size?.width) ||
      !Number.isFinite(n.size?.height) ||
      n.size.width <= 0 ||
      n.size.height <= 0 ||
      typeof n.color !== 'string'
    )
      throw Error('Invalid component geometry or type.');
    if (
      n.boundaryId !== null &&
      (typeof n.boundaryId !== 'string' ||
        nodes.get(n.boundaryId)?.type !== 'boundary' ||
        n.type === 'boundary')
    )
      throw Error('Invalid boundary membership.');
  }
  const validIds = connectableIds(d);
  for (const e of d.edges) {
    if (e.target === null) {
      if (
        !validIds.has(e.source) ||
        e.sourceHandle !== 'out' ||
        e.targetHandle !== null ||
        !Number.isFinite(e.targetPosition?.x) ||
        !Number.isFinite(e.targetPosition?.y)
      )
        throw Error('Invalid connection.');
    } else if (!canConnect(validIds, e)) {
      throw Error('Invalid connection.');
    }
  }
  return d;
}
