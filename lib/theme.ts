import { createTheme } from '@mui/material/styles';
import { palette } from '@/lib/palette';

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: { main: palette.purple, contrastText: '#ffffff' },
    secondary: { main: palette.gold, contrastText: palette.navy },
    background: { default: palette.paper, paper: '#ffffff' },
    text: { primary: palette.ink, secondary: palette.muted },
    divider: 'rgba(9, 11, 28, 0.12)',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'var(--font-body), system-ui, sans-serif',
    h1: { fontFamily: 'var(--font-display), ui-monospace, monospace', fontWeight: 500, letterSpacing: '-0.04em' },
    h2: { fontFamily: 'var(--font-display), ui-monospace, monospace', fontWeight: 500, letterSpacing: '-0.04em' },
    h3: { fontFamily: 'var(--font-display), ui-monospace, monospace', fontWeight: 500, letterSpacing: '-0.03em' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.01em' },
    overline: { letterSpacing: '0.16em', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 22, paddingBlock: 10, transition: 'transform 160ms ease, background-color 160ms ease' },
        containedSecondary: { '&:hover': { backgroundColor: '#e6c77f' } },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { border: '1px solid rgba(9, 11, 28, 0.10)' } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundColor: palette.navy, color: palette.cream, borderBottom: '1px solid rgba(216, 182, 108, 0.28)' } },
    },
    MuiLink: { defaultProps: { underline: 'hover' } },
  },
});

export default theme;
