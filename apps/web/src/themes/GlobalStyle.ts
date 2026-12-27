import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  :root {
    color-scheme: dark;
    color: ${({ theme }) => theme.color.text};
    background: ${({ theme }) => theme.color.canvas};
    font-family: ${({ theme }) => theme.font.sans};
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    font-size: ${({ theme }) => theme.font.body};
  }
  * { box-sizing: border-box; }
  body { margin: 0; }
  button, input { font: inherit; }
`;
