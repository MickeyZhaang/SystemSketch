import { Button } from './Controls';
import type { Item } from '../model/diagram';
import { componentIcons } from './componentIcons';
import styled from 'styled-components';
import { useCanvasInteraction } from '../canvas/CanvasInteractionProvider';

export function ComponentPalette() {
  const { addFromPalette: onAdd } = useCanvasInteraction();
  return (
    <Palette aria-label="Components">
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
            onClick={() => onAdd(type)}
          >
            <Icon size={19} />
            {label}
          </Button>
        );
      })}
    </Palette>
  );
}

const Palette = styled.aside`
  padding: 20px 14px;
  border-right: 1px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.surface};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};

  & > button {
    justify-content: flex-start;
    padding: 13px;
    background: ${({ theme }) => theme.color.raised};
  }
`;
