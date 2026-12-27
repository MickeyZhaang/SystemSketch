import { Button } from './components/Controls';
import { ReactFlowProvider } from '@xyflow/react';
import { DiagramCanvas } from './canvas/DiagramCanvas';
import { Toolbar } from './components/Toolbar';
import { useDiagram } from './editor/useDiagram';
import styled from 'styled-components';
import { AppThemeProvider } from './themes';

export default function App() {
  return (
    <AppThemeProvider>
      <Editor />
    </AppThemeProvider>
  );
}

function Editor() {
  const diagram = useDiagram();
  return (
    <Page>
      <Toolbar
        name={diagram.document.name}
        onRename={diagram.rename}
        onNew={diagram.create}
      />
      <ReactFlowProvider>
        <DiagramCanvas document={diagram.document} commit={diagram.commit} />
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
  display: grid;
  grid-template-columns: 190px 1fr;
  grid-template-rows: 64px 1fr;
`;
const StorageNotice = styled.div`
  position: fixed;
  bottom: 24px;
  left: 210px;
  background: ${({ theme }) => theme.color.notice};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.panel};
  padding: ${({ theme }) => theme.space.lg};
  z-index: 20;

  & button {
    margin-left: ${({ theme }) => theme.space.lg};
  }
`;
