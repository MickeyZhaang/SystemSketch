import { focusRing } from '../themes/mixins';
import styled from 'styled-components';

export const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.sm};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.control};
  padding: 9px 12px;
  background: ${({ theme }) => theme.color.raised};
  color: ${({ theme }) => theme.color.text};
  cursor: pointer;
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.color.hover};
  }
  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
  ${focusRing}
`;

export const Input = styled.input`
  background: transparent;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.control};
  padding: 9px;
  color: ${({ theme }) => theme.color.text};
  ${focusRing}
`;
