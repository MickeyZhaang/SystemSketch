import { Hand, MousePointer2, Pencil, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import type { Item } from '../model/diagram';
import type { CanvasTool } from '../canvas/CanvasInteractionProvider';
import { useCanvasInteraction } from '../canvas/CanvasInteractionProvider';
import { Button } from './Controls';
import { componentIcons } from './componentIcons';

const tools = [
  { id: 'hand', label: 'Hand', Icon: Hand },
  { id: 'select', label: 'Pointer', Icon: MousePointer2 },
  { id: 'draw', label: 'Pencil', Icon: Pencil },
] satisfies { id: CanvasTool; label: string; Icon: typeof Hand }[];

export function Toolbar() {
  const { addFromPalette, activeTool, setActiveTool } = useCanvasInteraction();
  const [open, setOpen] = useState(false);
  const toolbar = useRef<HTMLElement>(null);
  const insertButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector('button')?.focus();
    const dismiss = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !toolbar.current?.contains(event.target)
      )
        setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  return (
    <ToolbarRow
      ref={toolbar}
      aria-label="Canvas toolbar"
      data-canvas-toolbar
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        setOpen(false);
        insertButton.current?.focus();
      }}
    >
      <IconButton
        ref={insertButton}
        aria-label="Insert"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? 'insert-menu' : undefined}
        title="Insert"
        onClick={() => setOpen((previous) => !previous)}
      >
        <Plus size={19} />
      </IconButton>
      <Divider aria-hidden="true" />
      {tools.map(({ id, label, Icon }) => (
        <IconButton
          key={id}
          $active={activeTool === id}
          aria-label={`${label} mode`}
          aria-pressed={activeTool === id}
          title={`${label} mode`}
          onClick={() => {
            setOpen(false);
            setActiveTool(id);
          }}
        >
          <Icon size={18} />
        </IconButton>
      ))}
      {open && (
        <InsertMenu
          ref={menu}
          id="insert-menu"
          role="menu"
          aria-label="Insert component"
        >
          {(Object.keys(componentIcons) as Item['type'][]).map((type) => {
            const Icon = componentIcons[type];
            const label = type[0].toUpperCase() + type.slice(1);
            return (
              <Button
                key={type}
                role="menuitem"
                draggable
                onDragStart={(event) =>
                  event.dataTransfer.setData('application/systemsketch', type)
                }
                onDragEnd={() => setOpen(false)}
                onClick={() => {
                  setOpen(false);
                  addFromPalette(type);
                }}
              >
                <Icon size={17} />
                {label}
              </Button>
            );
          })}
        </InsertMenu>
      )}
    </ToolbarRow>
  );
}

const ToolbarRow = styled.header`
  position: absolute;
  z-index: 10;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.xs};
  padding: 2px ${({ theme }) => theme.space.xs};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.panel};
  background: ${({ theme }) => theme.color.surface};
  box-shadow: 0 5px 16px ${({ theme }) => theme.color.shadow};
`;

const IconButton = styled(Button)<{ $active?: boolean }>`
  width: 32px;
  height: 32px;
  padding: 0;
  border-color: ${({ $active, theme }) =>
    $active ? theme.color.accent : 'transparent'};
  background: ${({ $active, theme }) =>
    $active ? theme.color.accent + '38' : 'transparent'};
`;

const Divider = styled.div`
  width: 1px;
  height: 20px;
  margin: 0 ${({ theme }) => theme.space.xs};
  background: ${({ theme }) => theme.color.border};
`;

const InsertMenu = styled.div`
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  width: 190px;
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
    border-color: transparent;
  }
`;
