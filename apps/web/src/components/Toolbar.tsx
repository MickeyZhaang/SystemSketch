import { Button, Input } from './Controls';
import { Plus, Workflow } from 'lucide-react';
import { useEffect, useState } from 'react';
import styled from 'styled-components';

interface Props {
  name: string;
  onRename: (name: string) => void;
  onNew: () => void;
}
export function Toolbar({ name, onRename, onNew }: Props) {
  const [draft, setDraft] = useState(name);
  useEffect(() => setDraft(name), [name]);
  return (
    <ToolbarRow>
      <Brand>
        <Workflow size={24} />
        SystemSketch
      </Brand>
      <Input
        aria-label="Diagram name"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => onRename(draft)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
          if (event.key === 'Escape') {
            setDraft(name);
            event.preventDefault();
          }
        }}
      />
      <Actions>
        <Button onClick={onNew}>
          <Plus size={17} />
          New
        </Button>
      </Actions>
    </ToolbarRow>
  );
}

const ToolbarRow = styled.header`
  grid-column: 1/-1;
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 0 24px;
  border-bottom: 1px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.surface};

  & > input {
    border-color: transparent;
    width: min(240px, 30vw);
    font-size: ${({ theme }) => theme.font.small};
  }

  @media (max-width: 700px) {
    gap: ${({ theme }) => theme.space.md};
    padding: 0 12px;
  }
`;
const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 650;
  font-size: 18px;
  white-space: nowrap;

  & svg {
    color: ${({ theme }) => theme.color.textMuted};
  }

  @media (max-width: 700px) {
    font-size: 14px;
  }
`;
const Actions = styled.div`
  margin-left: auto;
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
`;
