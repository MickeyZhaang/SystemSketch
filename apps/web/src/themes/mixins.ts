import { css } from 'styled-components';

export const focusRing = css`
  &:focus-visible {
    outline: ${({ theme }) => theme.focus.width} solid
      ${({ theme }) => theme.color.accent};
    outline-offset: ${({ theme }) => theme.focus.offset};
  }
`;
