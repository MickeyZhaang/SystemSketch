import { createElement, useState } from 'react';
import type { Document } from '../model/diagram';
import type { Geometry } from '../editor/EditorProvider';
import type { PropsWithChildren } from 'react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../themes/theme';
import { AppThemeProvider } from '../themes';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { exampleDiagram } from '../model/diagram.fixture';
import { useCanvas } from './useCanvas';

afterEach(cleanup);

function useTestCanvas(
  document: Document,
  commit: (changes: Geometry[]) => void,
) {
  const [selected, select] = useState<string[]>([]);
  return useCanvas(document, commit, selected, select);
}

it('commits one completed drag with absolute coordinates and no transient state', () => {
  const document = exampleDiagram();
  const commit = vi.fn();
  const { result } = renderHook(() => useTestCanvas(document, commit), {
    wrapper: AppThemeProvider,
  });
  const node = result.current.nodes.find(
    (node) =>
      node.id === document.nodes.find((item) => item.type === 'client')!.id,
  )!;
  act(() =>
    result.current.onNodesChange([
      {
        type: 'position',
        id: node.id,
        position: { x: 100, y: 100 },
        dragging: true,
      },
    ]),
  );
  expect(commit).not.toHaveBeenCalled();
  act(() =>
    result.current.onNodesChange([
      {
        type: 'position',
        id: node.id,
        position: { x: 120, y: 100 },
        dragging: false,
      },
    ]),
  );
  expect(commit).toHaveBeenCalledTimes(1);
  const saved = commit.mock.calls[0][0];
  expect(
    saved.find((entry: { id: string }) => entry.id === node.id).position,
  ).toEqual({ x: 160, y: 190 });
  expect(
    saved.find((entry: { id: string }) => entry.id === node.id),
  ).not.toHaveProperty('dragging');
});

it('keeps node and edge selection out of the saved document', () => {
  const document = exampleDiagram();
  const commit = vi.fn();
  const { result } = renderHook(() => useTestCanvas(document, commit), {
    wrapper: AppThemeProvider,
  });
  const node = result.current.nodes[0],
    edge = result.current.edges[0];
  act(() => {
    result.current.onNodesChange([
      { type: 'select', id: node.id, selected: true },
    ]);
    result.current.onEdgesChange([
      { type: 'select', id: edge.id, selected: true },
    ]);
    result.current.onSelectionChange({ nodes: [node], edges: [edge] });
  });
  expect(result.current.nodes[0].selected).toBe(true);
  expect(result.current.edges[0].selected).toBe(true);
  expect(commit).not.toHaveBeenCalled();
  act(() => result.current.clearSelection());
  expect(result.current.selected).toEqual([]);
  expect(result.current.nodes[0].selected).toBe(false);
  expect(result.current.edges[0].selected).toBe(false);
});

it('moves a boundary and its contents in a single document commit', () => {
  const document = exampleDiagram();
  const commit = vi.fn();
  const { result } = renderHook(() => useTestCanvas(document, commit), {
    wrapper: AppThemeProvider,
  });
  const boundary = document.nodes[0];
  const client = document.nodes.find((node) => node.type === 'client')!;
  act(() =>
    result.current.onNodesChange([
      {
        type: 'position',
        id: boundary.id,
        position: { x: boundary.position.x + 20, y: boundary.position.y + 30 },
        dragging: false,
      },
    ]),
  );
  expect(commit).toHaveBeenCalledTimes(1);
  expect(
    commit.mock.calls[0][0].find(
      (node: { id: string }) => node.id === client.id,
    ).position,
  ).toEqual({ x: client.position.x + 20, y: client.position.y + 30 });
});

it('uses provider colors for canvas connections', () => {
  const activeTheme = {
    ...theme,
    color: { ...theme.color, edge: '#777777', text: '#eeeeee' },
  };
  const wrapper = ({ children }: PropsWithChildren) =>
    createElement(ThemeProvider, { theme: activeTheme, children });
  const document = exampleDiagram();
  const commit = vi.fn();
  const { result } = renderHook(() => useTestCanvas(document, commit), {
    wrapper,
  });
  expect(result.current.edges[0].style?.stroke).toBe(activeTheme.color.edge);
  expect(result.current.edges[0].labelStyle?.fill).toBe(activeTheme.color.text);
});

it('projects an unfinished arrow through its source handles without changing its saved endpoint', () => {
  const document = exampleDiagram();
  const source = document.nodes.find((node) => node.type === 'client')!;
  document.edges = [
    {
      id: 'unfinished',
      source: source.id,
      sourceHandle: 'out',
      target: null,
      targetHandle: null,
      targetPosition: { x: 600, y: 300 },
      label: '',
    },
  ];
  const { result } = renderHook(() => useTestCanvas(document, vi.fn()), {
    wrapper: AppThemeProvider,
  });
  expect(result.current.edges[0]).toMatchObject({
    id: 'unfinished',
    type: 'loose',
    source: source.id,
    target: source.id,
    sourceHandle: 'out',
    targetHandle: 'in',
    data: { targetPosition: { x: 600, y: 300 } },
  });
  expect(document.edges[0]).toMatchObject({
    target: null,
    targetPosition: { x: 600, y: 300 },
  });
});
