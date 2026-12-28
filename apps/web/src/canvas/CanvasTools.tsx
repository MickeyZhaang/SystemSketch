import { useEditor } from '../editor/EditorProvider';
import { LabelEditor } from '../components/LabelEditor';
import { SelectionToolbar } from '../components/SelectionToolbar';
import { BoundaryTool } from './BoundaryTool';
import { ConnectionMenu } from './ConnectionMenu';
import { useCanvasInteraction } from './CanvasInteractionProvider';

export function CanvasTools() {
  const editor = useEditor();
  const { selected, mode, close, beginLabelEdit, deleteSelection } =
    useCanvasInteraction();
  const ids = new Set(selected);
  const node = editor.document.nodes.find((node) => ids.has(node.id));
  const chosen = node ?? editor.document.edges.find((edge) => ids.has(edge.id));
  const editing =
    mode.type === 'label'
      ? (editor.document.nodes.find((node) => node.id === mode.id) ??
        editor.document.edges.find((edge) => edge.id === mode.id))
      : undefined;
  return (
    <>
      {mode.type === 'boundary' && (
        <BoundaryTool
          onCreate={(boundary) => {
            editor.add(boundary);
            close();
          }}
        />
      )}
      {mode.type === 'connect' && <ConnectionMenu />}
      {chosen && mode.type !== 'connect' && (
        <SelectionToolbar
          item={node}
          onRename={() => beginLabelEdit(chosen.id)}
          onColor={(color) => {
            if (node) editor.colorBoundary(node.id, color);
          }}
          onDelete={deleteSelection}
        />
      )}
      {editing && (
        <LabelEditor
          key={editing.id}
          label={editing.label}
          onSave={(label) => {
            editor.renameLabel(editing.id, label);
            close();
          }}
          onClose={close}
        />
      )}
    </>
  );
}
