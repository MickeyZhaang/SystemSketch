import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useEditor } from '../editor/EditorProvider';
import { useEditorShortcuts } from '../editor/useEditorShortcuts';
import { item } from '../model/diagram';
import type { Item, Kind } from '../model/diagram';

type Point = { x: number; y: number };

type Mode =
  | { type: 'idle' }
  | { type: 'boundary' }
  | { type: 'label'; id: string }
  | { type: 'connect'; arrowId: string; client: Point };
type GestureOwner = 'boundary' | 'touch-pan';
export type CanvasTool = 'hand' | 'select' | 'draw';

function useInteractionValue() {
  const editor = useEditor();
  const { screenToFlowPosition } = useReactFlow();
  const container = useRef<HTMLElement>(null);
  const gesture = useRef<{
    owner: GestureOwner;
    cancel: () => void;
  } | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>({ type: 'idle' });
  const [activeTool, setTool] = useState<CanvasTool>('select');
  const releaseGesture = useCallback((owner: GestureOwner) => {
    if (gesture.current?.owner === owner) gesture.current = null;
  }, []);
  const claimGesture = useCallback(
    (owner: GestureOwner, cancel: () => void) => {
      if (gesture.current?.owner === owner) return false;
      if (gesture.current && owner !== 'touch-pan') return false;
      const previous = gesture.current;
      gesture.current = null;
      previous?.cancel();
      gesture.current = { owner, cancel };
      return true;
    },
    [],
  );
  const cancelGesture = useCallback(() => {
    const active = gesture.current;
    gesture.current = null;
    active?.cancel();
  }, []);
  const select = useCallback(
    (ids: string[]) =>
      setSelected((previous) =>
        previous.length === ids.length &&
        previous.every((id, index) => id === ids[index])
          ? previous
          : ids,
      ),
    [],
  );
  const close = useCallback(() => {
    cancelGesture();
    setMode({ type: 'idle' });
  }, [cancelGesture]);
  const setActiveTool = useCallback(
    (tool: CanvasTool) => {
      close();
      setTool(tool);
    },
    [close],
  );
  const beginLabelEdit = useCallback(
    (id: string) => setMode({ type: 'label', id }),
    [],
  );
  const beginConnection = useCallback(
    (arrowId: string, client: Point) => {
      close();
      setMode({ type: 'connect', arrowId, client });
    },
    [close],
  );
  const chooseConnection = useCallback(
    (type: Kind) => {
      if (mode.type !== 'connect') return;
      editor.completeLooseArrow(mode.arrowId, type);
      close();
    },
    [editor.completeLooseArrow, mode, close],
  );
  const cancel = useCallback(() => {
    close();
    setSelected([]);
  }, [close]);
  const deleteSelection = useCallback(() => {
    if (mode.type === 'label' || mode.type === 'connect') return;
    editor.deleteElements(selected);
    cancel();
  }, [editor.deleteElements, selected, cancel, mode.type]);
  useEditorShortcuts({ remove: deleteSelection, cancel });
  const addFromPalette = useCallback(
    (type: Item['type']) => {
      close();
      if (type === 'boundary') {
        setMode({ type: 'boundary' });
        return;
      }
      const bounds = container.current?.getBoundingClientRect();
      if (!bounds) return;
      const position = screenToFlowPosition({
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
      });
      editor.add(item(type, position.x, position.y));
    },
    [close, screenToFlowPosition, editor.add],
  );
  return useMemo(
    () => ({
      container,
      selected,
      select,
      activeTool,
      setActiveTool,
      mode,
      close,
      beginLabelEdit,
      beginConnection,
      chooseConnection,
      cancel,
      deleteSelection,
      addFromPalette,
      claimGesture,
      releaseGesture,
    }),
    [
      selected,
      select,
      activeTool,
      setActiveTool,
      mode,
      close,
      beginLabelEdit,
      beginConnection,
      chooseConnection,
      cancel,
      deleteSelection,
      addFromPalette,
      claimGesture,
      releaseGesture,
    ],
  );
}
const InteractionContext = createContext<ReturnType<
  typeof useInteractionValue
> | null>(null);
export function CanvasInteractionProvider({ children }: PropsWithChildren) {
  const value = useInteractionValue();
  return (
    <InteractionContext.Provider value={value}>
      {children}
    </InteractionContext.Provider>
  );
}
export function useCanvasInteraction() {
  const value = useContext(InteractionContext);
  if (!value)
    throw new Error('useCanvasInteraction requires CanvasInteractionProvider');
  return value;
}
