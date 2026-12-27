import { Button, Input } from './Controls';
import type { Item } from '../model/diagram';
import styled, { useTheme } from 'styled-components';
import { diagramColor } from '../themes';

export function SelectionToolbar({
  item,
  onRename,
  onColor,
  onDelete,
}: {
  item?: Item;
  onRename: () => void;
  onColor: (color: string) => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  return (
    <SelectionBar aria-label="Selection">
      <Button onClick={onRename}>Rename</Button>
      {item?.type === 'boundary' && (
        <Input
          aria-label="Boundary color"
          type="color"
          value={diagramColor(item.color, theme)}
          onChange={(event) => onColor(event.target.value)}
        />
      )}
      <Button onClick={onDelete}>Delete</Button>
    </SelectionBar>
  );
}

const SelectionBar = styled.div`
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: ${({ theme }) => theme.color.surface};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.panel};
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  align-items: center;
  padding: ${({ theme }) => theme.space.sm};

  & input {
    width: 40px;
    padding: 2px;
  }
`;
