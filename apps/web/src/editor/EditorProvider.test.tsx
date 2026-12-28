import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { EditorProvider, useEditor } from './EditorProvider';
import { item } from '../model/diagram';

beforeEach(() => localStorage.clear());
afterEach(cleanup);
it('composes consecutive commands against the latest document and persists them', () => {
  const { result } = renderHook(useEditor, { wrapper: EditorProvider });
  const client = item('client', 0, 0),
    server = item('server', 300, 0);
  act(() => {
    result.current.add(client);
    result.current.add(server);
    result.current.connect({
      source: client.id,
      target: server.id,
      sourceHandle: 'out',
      targetHandle: 'in',
    });
    result.current.renameLabel(client.id, 'Browser');
  });
  expect(result.current.document.nodes).toHaveLength(2);
  expect(result.current.document.edges).toHaveLength(1);
  expect(result.current.document.nodes[0].label).toBe('Browser');
  expect(JSON.parse(localStorage.getItem('systemsketch')!)).toEqual(
    result.current.document,
  );
  act(() => result.current.deleteElements([server.id]));
  expect(result.current.document.edges).toEqual([]);
});

it('does not save a connection to a missing or boundary node', () => {
  const { result } = renderHook(useEditor, { wrapper: EditorProvider });
  const client = item('client', 0, 0);
  const boundary = item('boundary', 300, 0);
  act(() => {
    result.current.add(client);
    result.current.add(boundary);
  });
  const saved = localStorage.getItem('systemsketch');
  act(() => {
    result.current.connect({
      source: client.id,
      target: boundary.id,
      sourceHandle: 'out',
      targetHandle: 'in',
    });
    result.current.connect({
      source: client.id,
      target: 'missing',
      sourceHandle: 'out',
      targetHandle: 'in',
    });
  });
  expect(result.current.document.edges).toEqual([]);
  expect(localStorage.getItem('systemsketch')).toBe(saved);
});

it('persists an unfinished arrow and later attaches a component to the same edge', () => {
  const { result } = renderHook(useEditor, { wrapper: EditorProvider });
  const source = item('client', 0, 0);
  act(() => result.current.add(source));
  let arrowId = '';
  act(() => {
    arrowId = result.current.addLooseArrow(source.id, { x: 400, y: 200 });
  });
  expect(result.current.document.edges).toEqual([
    expect.objectContaining({
      id: arrowId,
      source: source.id,
      target: null,
      targetPosition: { x: 400, y: 200 },
    }),
  ]);
  expect(JSON.parse(localStorage.getItem('systemsketch')!).edges[0].id).toBe(
    arrowId,
  );

  act(() => result.current.completeLooseArrow(arrowId, 'server'));
  const { nodes, edges } = result.current.document;
  expect(nodes).toHaveLength(2);
  expect(edges).toHaveLength(1);
  expect(nodes[1]).toMatchObject({
    type: 'server',
    position: { x: 310, y: 150 },
  });
  expect(edges[0]).toMatchObject({
    id: arrowId,
    source: source.id,
    target: nodes[1].id,
    sourceHandle: 'out',
    targetHandle: 'in',
  });
  expect(JSON.parse(localStorage.getItem('systemsketch')!)).toEqual(
    result.current.document,
  );

  act(() => result.current.addLooseArrow('missing', { x: 700, y: 200 }));
  expect(result.current.document.nodes).toHaveLength(2);
  expect(result.current.document.edges).toHaveLength(1);
});
