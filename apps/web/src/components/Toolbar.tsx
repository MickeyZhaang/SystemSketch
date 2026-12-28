import { Button, Input } from './Controls';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useCanvasInteraction } from '../canvas/CanvasInteractionProvider';
import { componentIcons } from './componentIcons';
import type { Item } from '../model/diagram';

interface Props {
  name: string;
  onRename: (name: string) => void;
  onNew: () => void;
}
export function Toolbar({ name, onRename, onNew }: Props) {
  const { addFromPalette } = useCanvasInteraction();
  const [draft, setDraft] = useState(name);
  useEffect(() => setDraft(name), [name]);
  return (
    <ToolbarRow aria-label="Canvas toolbar" data-canvas-toolbar>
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
      <Divider />
      <Insertions aria-label="Insert components">
        {(Object.keys(componentIcons) as Item['type'][]).map((type) => {
          const Icon = componentIcons[type];
          const label = type[0].toUpperCase() + type.slice(1);
          return (
            <Button
              key={type}
              title={type === 'boundary' ? 'Draw boundary' : 'Add ' + label}
              draggable
              onDragStart={(event) =>
                event.dataTransfer.setData('application/systemsketch', type)
              }
              onClick={() => addFromPalette(type)}
            >
              <Icon size={18} />
              {label}
            </Button>
          );
        })}
      </Insertions>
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
  position: absolute;
  z-index: 10;
  top: 16px;
  left: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.sm};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.panel};
  background: ${({ theme }) => theme.color.surface};
  box-shadow: 0 5px 16px ${({ theme }) => theme.color.shadow};

  & > input {
    border-color: transparent;
    width: 180px;
    flex-shrink: 0;
    font-size: ${({ theme }) => theme.font.small};
  }

  @media (max-width: 700px) {
    gap: ${({ theme }) => theme.space.sm};
    left: 8px;
    right: 8px;
    & > input {
      width: 110px;
    }
  }
`;
const Insertions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.xs};
  min-width: 0;
  overflow-x: auto;
  & > button {
    flex-shrink: 0;
  }
`;
const Divider = styled.div`
  width: 1px;
  height: 28px;
  flex-shrink: 0;
  background: ${({ theme }) => theme.color.border};
`;
const Actions = styled.div`
  margin-left: auto;
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  flex-shrink: 0;
`;
