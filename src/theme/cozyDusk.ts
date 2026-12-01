export const cozyDusk = {
  colors: {
    canvas: '#141615',
    surface: '#1E2220',
    input: '#262B28',
    border: '#2F3532',
    primary: '#F08A5D',
    trust: '#6EE7B7',
    women: '#F4A8B8',
    ink: '#F3F4F6',
    secondary: '#B8C0BC',
    muted: '#88928D',
    scrim: 'rgba(0,0,0,0.72)',
    qrLight: '#FFFFFF',
    qrDark: '#141615',
  },
  radius: { card: 20, small: 16, pill: 999 },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 },
  type: { caption: 12, body: 14, label: 16, title: 20, heading: 28 },
} as const;
export const colors = cozyDusk.colors;
