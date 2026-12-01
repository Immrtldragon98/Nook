import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors as c } from '../theme/cozyDusk';
import { Button } from './Button';
import { Chip } from './Chip';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
export const neighbourhoods = ['All Bengaluru', 'Indiranagar', 'Koramangala', 'HSR Layout', 'Cubbon Park'];
export function TopAppBar({
  neighbourhood,
  onNeighbourhood,
  onCreate,
}: {
  neighbourhood: string;
  onNeighbourhood: (value: string) => void;
  onCreate: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <View style={s.bar}>
        <View style={s.left}>
          <Text style={s.wordmark}>nook</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Neighbourhood: ${neighbourhood}`}
            onPress={() => setOpen(true)}
            style={s.pill}
          >
            <Text numberOfLines={1} style={s.area}>
              {neighbourhood}
            </Text>
            <Icon name="ChevronDown" size={14} />
          </Pressable>
        </View>
        <Button label="New Plan" icon="Plus" tone="quiet" onPress={onCreate} />
      </View>
      <Sheet visible={open} title="Your neighbourhood" onClose={() => setOpen(false)}>
        {neighbourhoods.map((area) => (
          <Chip
            key={area}
            label={area}
            selected={area === neighbourhood}
            onPress={() => {
              onNeighbourhood(area);
              setOpen(false);
            }}
          />
        ))}
      </Sheet>
    </>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, gap: 10 },
  left: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  wordmark: { color: c.ink, fontSize: 29, fontWeight: '800', letterSpacing: -1.2 },
  pill: {
    minHeight: 44,
    flexShrink: 1,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: c.input,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: c.border,
  },
  area: { color: c.secondary, fontSize: 12, flexShrink: 1 },
});
