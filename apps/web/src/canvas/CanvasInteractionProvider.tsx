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
import type { Item } from '../model/diagram';

type Mode =
  { type: 'idle' } | { type: 'boundary' } | { type: 'label'; id: string };
function useInteractionValue() {
  const editor = useEditor();
  const { screenToFlowPosition } = useReactFlow();
  const container = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>({ type: 'idle' });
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
  const close = useCallback(() => setMode({ type: 'idle' }), []);
  const beginLabelEdit = useCallback(
    (id: string) => setMode({ type: 'label', id }),
    [],
  );
  const cancel = useCallback(() => {
    setMode({ type: 'idle' });
    setSelected([]);
  }, []);
  const deleteSelection = useCallback(() => {
    if (mode.type === 'label') return;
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
      mode,
      close,
      beginLabelEdit,
      cancel,
      deleteSelection,
      addFromPalette,
    }),
    [
      selected,
      select,
      mode,
      close,
      beginLabelEdit,
      cancel,
      deleteSelection,
      addFromPalette,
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
