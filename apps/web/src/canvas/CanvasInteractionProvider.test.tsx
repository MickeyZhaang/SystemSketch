import { act, cleanup, renderHook } from '@testing-library/react';
import { ReactFlowProvider } from '@xyflow/react';
import type { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { EditorProvider } from '../editor/EditorProvider';
import { useEditor } from '../editor/EditorProvider';
import { item } from '../model/diagram';
import {
  CanvasInteractionProvider,
  useCanvasInteraction,
} from './CanvasInteractionProvider';

afterEach(cleanup);

function wrapper({ children }: PropsWithChildren) {
  return (
    <EditorProvider>
      <ReactFlowProvider>
        <CanvasInteractionProvider>{children}</CanvasInteractionProvider>
      </ReactFlowProvider>
    </EditorProvider>
  );
}

it('lets two-finger navigation cancel boundary drawing and releases ownership', () => {
  const { result } = renderHook(useCanvasInteraction, { wrapper });
  const cancelBoundary = vi.fn();
  const cancelPan = vi.fn();

  act(() => {
    expect(result.current.claimGesture('boundary', cancelBoundary)).toBe(true);
    expect(result.current.claimGesture('boundary', cancelBoundary)).toBe(false);
    expect(result.current.claimGesture('touch-pan', cancelPan)).toBe(true);
  });
  expect(cancelBoundary).toHaveBeenCalledTimes(1);
  expect(result.current.claimGesture('boundary', cancelBoundary)).toBe(false);

  act(() => result.current.releaseGesture('touch-pan'));
  expect(result.current.claimGesture('boundary', cancelBoundary)).toBe(true);
  act(() => result.current.cancel());
  expect(cancelBoundary).toHaveBeenCalledTimes(2);
});

it('keeps an unfinished arrow after dismissing the chooser', () => {
  localStorage.clear();
  const { result } = renderHook(
    () => ({ interaction: useCanvasInteraction(), editor: useEditor() }),
    { wrapper },
  );
  const source = item('client', 0, 0);
  act(() => result.current.editor.add(source));
  let arrowId = '';
  act(() => {
    arrowId = result.current.editor.addLooseArrow(source.id, {
      x: 500,
      y: 200,
    });
    result.current.interaction.beginConnection(arrowId, { x: 400, y: 300 });
  });
  expect(result.current.interaction.mode.type).toBe('connect');
  expect(
    JSON.parse(localStorage.getItem('systemsketch')!).edges[0],
  ).toMatchObject({
    id: arrowId,
    target: null,
  });

  act(() => result.current.interaction.close());
  expect(result.current.editor.document.edges[0].target).toBeNull();

  act(() =>
    result.current.interaction.beginConnection(arrowId, { x: 400, y: 300 }),
  );
  act(() => result.current.interaction.chooseConnection('server'));
  expect(result.current.interaction.mode.type).toBe('idle');
  expect(result.current.editor.document.nodes).toHaveLength(2);
  expect(result.current.editor.document.edges).toHaveLength(1);
});

it('tracks the selected canvas tool outside the saved diagram', () => {
  localStorage.clear();
  const { result } = renderHook(
    () => ({ interaction: useCanvasInteraction(), editor: useEditor() }),
    { wrapper },
  );
  const saved = localStorage.getItem('systemsketch');
  expect(result.current.interaction.activeTool).toBe('select');
  act(() => result.current.interaction.setActiveTool('hand'));
  expect(result.current.interaction.activeTool).toBe('hand');
  act(() => result.current.interaction.addFromPalette('boundary'));
  expect(result.current.interaction.mode.type).toBe('boundary');
  act(() => result.current.interaction.setActiveTool('draw'));
  expect(result.current.interaction.activeTool).toBe('draw');
  expect(result.current.interaction.mode.type).toBe('idle');
  expect(localStorage.getItem('systemsketch')).toBe(saved);
});
