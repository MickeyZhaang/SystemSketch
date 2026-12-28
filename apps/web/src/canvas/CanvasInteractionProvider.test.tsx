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

it('keeps the pending arrow out of storage until a destination is chosen', () => {
  localStorage.clear();
  const { result } = renderHook(
    () => ({ interaction: useCanvasInteraction(), editor: useEditor() }),
    { wrapper },
  );
  const source = item('client', 0, 0);
  act(() => result.current.editor.add(source));
  const saved = localStorage.getItem('systemsketch');

  act(() =>
    result.current.interaction.beginConnection(
      source.id,
      { x: 400, y: 300 },
      { x: 500, y: 200 },
    ),
  );
  expect(result.current.interaction.mode.type).toBe('connect');
  expect(localStorage.getItem('systemsketch')).toBe(saved);

  act(() => result.current.interaction.chooseConnection('server'));
  expect(result.current.interaction.mode.type).toBe('idle');
  expect(result.current.editor.document.nodes).toHaveLength(2);
  expect(result.current.editor.document.edges).toHaveLength(1);
});
