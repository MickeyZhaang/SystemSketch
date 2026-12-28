import { Button } from './components/Controls';
import { ReactFlowProvider } from '@xyflow/react';
import { DiagramCanvas } from './canvas/DiagramCanvas';
import { Toolbar } from './components/Toolbar';
import { EditorProvider, useEditor } from './editor/EditorProvider';
import { CanvasInteractionProvider } from './canvas/CanvasInteractionProvider';
import { CanvasTools } from './canvas/CanvasTools';
import styled from 'styled-components';
import { AppThemeProvider } from './themes';

export default function App() {
  return (
    <AppThemeProvider>
      <EditorProvider>
        <Editor />
      </EditorProvider>
    </AppThemeProvider>
  );
}

function Editor() {
  const diagram = useEditor();
  return (
    <Page>
      <ReactFlowProvider>
        <CanvasInteractionProvider key={diagram.document.id}>
          <DiagramCanvas>
            <Toolbar
              name={diagram.document.name}
              onRename={diagram.rename}
              onNew={diagram.create}
            />
            <CanvasTools />
          </DiagramCanvas>
        </CanvasInteractionProvider>
      </ReactFlowProvider>
      {diagram.error && (
        <StorageNotice role="alert">
          {diagram.error}
          <Button onClick={diagram.retrySave}>
            {diagram.recoveryRequired ? 'Replace saved diagram' : 'Retry'}
          </Button>
        </StorageNotice>
      )}
    </Page>
  );
}

const Page = styled.div`
  height: 100dvh;
`;
const StorageNotice = styled.div`
  position: fixed;
  bottom: 24px;
  left: 16px;
  background: ${({ theme }) => theme.color.notice};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.panel};
  padding: ${({ theme }) => theme.space.lg};
  z-index: 20;

  & button {
    margin-left: ${({ theme }) => theme.space.lg};
  }
`;
