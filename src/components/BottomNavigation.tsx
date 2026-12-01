import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors as c } from '../theme/cozyDusk';
import type { Tab } from '../types/plans';
import { Icon, type IconName } from './Icon';
const tabs: { name: Tab; icon: IconName }[] = [
  { name: 'Discover', icon: 'Compass' },
  { name: 'Dine', icon: 'Utensils' },
  { name: 'My Trips', icon: 'CalendarCheck' },
  { name: 'Profile', icon: 'User' },
];
export function BottomNavigation({
  active,
  onChange,
  onCreate,
  count,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
  onCreate: () => void;
  count: number;
}) {
  const item = (tab: (typeof tabs)[number]) => (
    <Pressable
      key={tab.name}
      accessibilityRole="tab"
      accessibilityLabel={tab.name === 'My Trips' ? `My Trips, ${count} plans` : tab.name}
      accessibilityState={{ selected: active === tab.name }}
      onPress={() => onChange(tab.name)}
      style={s.item}
    >
      <View>
        <Icon name={tab.icon} color={active === tab.name ? c.primary : c.muted} size={22} />
        {tab.name === 'My Trips' && count > 0 && (
          <View style={s.badge}>
            <Text style={s.badgeText}>{count > 99 ? '99+' : count}</Text>
          </View>
        )}
      </View>
      <Text style={[s.label, active === tab.name && s.active]}>{tab.name}</Text>
    </Pressable>
  );
  return (
    <View style={s.nav}>
      {tabs.slice(0, 2).map(item)}
      <Pressable
        testID="create-plan-tab"
        accessibilityRole="button"
        accessibilityLabel="Create a new plan"
        onPress={onCreate}
        style={s.createItem}
      >
        <View style={s.circle}>
          <Icon name="Plus" size={28} color={c.canvas} />
        </View>
        <Text style={s.label}>Create</Text>
      </Pressable>
      {tabs.slice(2).map(item)}
    </View>
  );
}
const s = StyleSheet.create({
  nav: {
    minHeight: 76,
    paddingHorizontal: 8,
    paddingBottom: 6,
    paddingTop: 8,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderColor: c.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 5 },
  label: { color: c.muted, fontSize: 10, fontWeight: '600', marginTop: 3 },
  active: { color: c.primary },
  createItem: { flex: 1, minHeight: 64, alignItems: 'center', marginTop: -23 },
  circle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 5,
    borderColor: c.canvas,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: -13,
    top: -7,
    backgroundColor: c.primary,
    minWidth: 17,
    paddingHorizontal: 4,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: c.canvas, fontSize: 9, fontWeight: '800' },
});
