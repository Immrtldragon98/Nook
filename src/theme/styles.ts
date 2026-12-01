import { StyleSheet } from 'react-native';
import { colors as c } from './cozyDusk';
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.canvas },
  page: { padding: 16, gap: 16, paddingBottom: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  card: { backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.border, padding: 16, gap: 12 },
  title: { color: c.ink, fontSize: 20, fontWeight: '700' },
  heading: { color: c.ink, fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  body: { color: c.secondary, fontSize: 14, lineHeight: 21 },
  caption: { color: c.muted, fontSize: 12, lineHeight: 18 },
  label: { color: c.ink, fontSize: 14, fontWeight: '600' },
  input: {
    color: c.ink,
    backgroundColor: c.input,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 16,
    minHeight: 48,
    padding: 12,
    fontSize: 15,
  },
  divider: { height: 1, backgroundColor: c.border },
  error: { color: c.women, fontSize: 14, lineHeight: 20 },
});
