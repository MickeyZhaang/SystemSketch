import { act, cleanup, renderHook } from '@testing-library/react';
import { ReactFlowProvider } from '@xyflow/react';
import type { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { EditorProvider } from '../editor/EditorProvider';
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
