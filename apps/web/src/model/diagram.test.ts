import { exampleDiagram } from './diagram.fixture';
import { describe, expect, it } from 'vitest';
import {
  canConnect,
  connectableIds,
  isLooseLink,
  parse,
  regroup,
  remove,
  uid,
} from './diagram';
describe('diagram integrity', () => {
  it('round trips structure and stable IDs', () => {
    const d = exampleDiagram();
    expect(parse(JSON.stringify(d))).toEqual(d);
  });
  it('preserves components when deleting their boundary', () => {
    const d = exampleDiagram(),
      b = d.nodes[0];
    const result = remove(d, new Set([b.id]));
    expect(result.nodes).toHaveLength(4);
    expect(
      result.nodes.find((n) => n.type === 'client')?.boundaryId,
    ).toBeNull();
    expect(result.edges).toHaveLength(2);
  });
  it('removes connections with their component', () => {
    const d = exampleDiagram();
    expect(
      remove(d, new Set([d.nodes.find((n) => n.type === 'server')!.id])).edges,
    ).toHaveLength(0);
  });
  it('reparents after moving out', () => {
    const d = exampleDiagram();
    d.nodes.find((n) => n.type === 'client')!.position = { x: 2000, y: 2000 };
    expect(
      regroup(d).nodes.find((n) => n.type === 'client')!.boundaryId,
    ).toBeNull();
  });
  it('rejects dangling connections and duplicate IDs', () => {
    const d = exampleDiagram();
    d.edges[0].target = 'missing';
    expect(() => parse(JSON.stringify(d))).toThrow();
    d.nodes.push(d.nodes[0]);
    expect(() => parse(JSON.stringify(d))).toThrow();
  });
  it('uses the same connection rules for editing and loading', () => {
    const d = exampleDiagram();
    const ids = connectableIds(d);
    const edge = d.edges[0];
    if (isLooseLink(edge)) throw Error('Expected connected fixture edge.');
    expect(canConnect(ids, edge)).toBe(true);
    expect(canConnect(ids, { ...edge, target: d.nodes[0].id })).toBe(false);
    expect(canConnect(ids, { ...edge, target: 'missing' })).toBe(false);
    expect(canConnect(ids, { ...edge, targetHandle: 'out' })).toBe(false);
    d.edges[0] = { ...edge, target: d.nodes[0].id };
    expect(() => parse(JSON.stringify(d))).toThrow('Invalid connection.');
  });
  it('round trips unfinished arrows and removes them with their source', () => {
    const d = exampleDiagram();
    const source = d.nodes.find((node) => node.type === 'client')!;
    d.edges.push({
      id: uid(),
      source: source.id,
      sourceHandle: 'out',
      target: null,
      targetHandle: null,
      targetPosition: { x: 310, y: 460 },
      label: '',
    });
    expect(parse(JSON.stringify(d))).toEqual(d);
    expect(remove(d, new Set([source.id])).edges).toHaveLength(1);
    const loose = d.edges[2];
    if (!isLooseLink(loose)) throw Error('Expected unfinished arrow.');
    d.edges[2] = { ...loose, targetPosition: { x: Infinity, y: 460 } };
    expect(() => parse(JSON.stringify(d))).toThrow('Invalid connection.');
  });
  it('supports empty diagrams', () => {
    const d = { ...exampleDiagram(), nodes: [], edges: [] };
    expect(parse(JSON.stringify(d))).toEqual(d);
  });
});
