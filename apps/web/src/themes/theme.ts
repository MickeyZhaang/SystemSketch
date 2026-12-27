const navy = '#3e5876';

export const theme = {
  color: {
    canvas: '#171717',
    surface: '#1c1c1c',
    raised: '#222222',
    hover: '#2a2a2a',
    text: '#e4e4e4',
    textMuted: '#999999',
    accent: navy,
    border: '#363636',
    grid: '#2b2b2b',
    edge: '#888888',
    boundary: '#505050',
    notice: '#222222',
    overlay: '#000000b3',
    shadow: '#00000040',
    drawing: navy + '14',
  },
  font: {
    sans: 'Inter, ui-sans-serif, system-ui, sans-serif',
    body: '14px',
    small: '13px',
  },
  space: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
  },
  radius: {
    control: '6px',
    panel: '8px',
    node: '10px',
    dialog: '12px',
    boundary: '14px',
  },
  focus: { width: '2px', offset: '3px' },
};

export type AppTheme = typeof theme;

export function diagramColor(color: string, activeTheme: AppTheme) {
  return ['default', '#889b62', '#6c88a6'].includes(color.toLowerCase())
    ? activeTheme.color.boundary
    : color;
}
