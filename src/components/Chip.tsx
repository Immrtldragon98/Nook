import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors as c } from '../theme/cozyDusk';
import { Icon, type IconName } from './Icon';
export function Chip({
  label,
  selected,
  onPress,
  color,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
  icon?: IconName;
}) {
  const ink = color || (selected ? c.primary : c.secondary);
  const content = (
    <>
      {icon && <Icon name={icon} size={14} color={ink} />}
      <Text style={[s.text, { color: ink }]}>{label}</Text>
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[s.base, s.touch, selected && s.selected]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={s.base}>{content}</View>
  );
}
const s = StyleSheet.create({
  base: {
    backgroundColor: c.input,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  touch: { minHeight: 44, paddingHorizontal: 14 },
  selected: { borderColor: c.primary },
  text: { fontSize: 12, fontWeight: '600' },
});
