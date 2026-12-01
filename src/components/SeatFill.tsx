import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors as c } from '../theme/cozyDusk';
export function SeatFill({ occupied, capacity }: { occupied: number; capacity: number }) {
  const filled = Math.min(capacity, Math.max(0, occupied)),
    remaining = Math.max(0, capacity - filled);
  return (
    <View accessible accessibilityLabel={`${filled} of ${capacity} seats filled. ${remaining} spots left.`} style={s.group}>
      <View style={s.dots}>
        {Array.from({ length: Math.min(12, capacity) }, (_, i) => (
          <View key={i} style={[s.dot, i < filled && s.filled]} />
        ))}
      </View>
      <Text style={s.label}>
        {filled}/{capacity} · {remaining ? `${remaining} ${remaining === 1 ? 'spot' : 'spots'} left` : 'Full'}
      </Text>
    </View>
  );
}
const s = StyleSheet.create({
  group: { gap: 5 },
  dots: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: c.border },
  filled: { backgroundColor: c.primary },
  label: { color: c.secondary, fontSize: 11 },
});
