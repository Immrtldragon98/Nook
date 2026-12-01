import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors as c } from '../theme/cozyDusk';
import { Icon, type IconName } from './Icon';
type Props = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  busy?: boolean;
  disabled?: boolean;
  tone?: 'primary' | 'quiet' | 'trust' | 'danger';
  style?: StyleProp<ViewStyle>;
  testID?: string;
};
export function Button({ label, onPress, icon, busy, disabled, tone = 'primary', style, testID }: Props) {
  const ink = tone === 'primary' ? c.canvas : tone === 'trust' ? c.trust : tone === 'danger' ? c.women : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled || !!busy, busy: !!busy }}
      testID={testID}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        s.base,
        tone === 'primary' ? s.primary : s.quiet,
        (disabled || busy) && s.disabled,
        pressed && s.pressed,
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={ink} /> : icon ? <Icon name={icon} color={ink} size={18} /> : null}
      <Text style={[s.text, { color: ink }]}>{label}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  base: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: c.primary },
  quiet: { backgroundColor: c.input, borderWidth: 1, borderColor: c.border },
  text: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
});
