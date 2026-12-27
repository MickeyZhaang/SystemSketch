import { Button, Input } from './Controls';
import { useState } from 'react';
import styled from 'styled-components';

export function LabelEditor({
  label,
  onSave,
  onClose,
}: {
  label: string;
  onSave: (label: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(label);
  return (
    <Overlay
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Edit label"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft);
        }}
      >
        <Input
          autoFocus
          aria-label="Label"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type="button" onClick={onClose}>
          Cancel
        </Button>
        <Button>Apply</Button>
      </form>
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: ${({ theme }) => theme.color.overlay};
  display: grid;
  place-items: center;
  z-index: 30;

  & form {
    width: 360px;
    background: ${({ theme }) => theme.color.raised};
    border: 1px solid ${({ theme }) => theme.color.border};
    padding: 28px;
    border-radius: ${({ theme }) => theme.radius.dialog};
  }
  & input {
    width: 100%;
    margin: 18px 0;
  }
  & button {
    margin-right: ${({ theme }) => theme.space.sm};
  }
`;
