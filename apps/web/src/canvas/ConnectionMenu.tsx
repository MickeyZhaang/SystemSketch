import { useEffect, useRef } from 'react';
import styled from 'styled-components';
import type { Kind } from '../model/diagram';
import { Button } from '../components/Controls';
import { componentIcons } from '../components/componentIcons';
import { useCanvasInteraction } from './CanvasInteractionProvider';

const types: Kind[] = ['client', 'server', 'database', 'queue', 'service'];

export function ConnectionMenu() {
  const { mode, container, close, chooseConnection } = useCanvasInteraction();
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode.type !== 'connect') return;
    menu.current?.querySelector('button')?.focus();
    const dismiss = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !menu.current?.contains(event.target)
      ) {
        close();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [mode.type, close]);

  if (mode.type !== 'connect') return null;
  const bounds = container.current?.getBoundingClientRect();
  if (!bounds) return null;
  const left = Math.max(
    8,
    Math.min(mode.client.x - bounds.left, bounds.width - 224),
  );
  const top = Math.max(
    8,
    Math.min(mode.client.y - bounds.top, bounds.height - 268),
  );

  return (
    <Menu ref={menu} role="menu" aria-label="Connect to" style={{ left, top }}>
      <Heading>Connect to</Heading>
      {types.map((type) => {
        const Icon = componentIcons[type];
        const label = type[0].toUpperCase() + type.slice(1);
        return (
          <Button
            key={type}
            role="menuitem"
            onClick={() => chooseConnection(type)}
          >
            <Icon size={17} />
            {label}
          </Button>
        );
      })}
    </Menu>
  );
}

const Menu = styled.div`
  position: absolute;
  z-index: 12;
  width: 216px;
  max-width: calc(100% - 16px);
  padding: ${({ theme }) => theme.space.sm};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.panel};
  background: ${({ theme }) => theme.color.surface};
  box-shadow: 0 8px 24px ${({ theme }) => theme.color.shadow};

  & > button {
    justify-content: flex-start;
  }
`;

const Heading = styled.div`
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.color.textMuted};
  font-size: ${({ theme }) => theme.font.small};
`;
