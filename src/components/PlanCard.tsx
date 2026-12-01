import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Plan } from '../types/plans';
import { colors as c } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { formatPlanTime, initials, planAction } from '../utils/plans';
import { Chip } from './Chip';
import { Icon } from './Icon';
import { Button } from './Button';
import { SeatFill } from './SeatFill';
export function PlanCard({ plan, onOpen, onRequest, busy }: { plan: Plan; onOpen: () => void; onRequest: () => void; busy?: boolean }) {
  const action = planAction(plan);
  return (
    <View style={s.card} testID={`plan-${plan.id}`}>
      <Pressable accessibilityRole="button" accessibilityLabel={`View ${plan.title}`} onPress={onOpen} style={s.content}>
        <View style={ui.wrap}>
          <Chip label={plan.category} />
          <Text style={s.time}>{formatPlanTime(plan.startsAt)}</Text>
          {plan.womenOnly && <Chip label="Women-only" color={c.women} />}
        </View>
        <Text style={s.title}>{plan.title}</Text>
        <View style={s.location}>
          <Icon name="Lock" size={14} color={c.trust} />
          <Text style={s.locationText}>~{plan.neighbourhood} · Exact spot shared after acceptance</Text>
        </View>
        <View style={ui.wrap}>
          <Chip label={plan.languages.join(' / ')} icon="Languages" />
          <Chip label={plan.split || 'Split to be confirmed'} icon="Coins" />
        </View>
      </Pressable>
      <View style={s.divider} />
      <View style={s.footer}>
        <View style={s.people}>
          <SeatFill occupied={plan.occupied} capacity={plan.capacity} />
          <View style={ui.row}>
            <View style={s.avatar}>
              <Text style={s.initials}>{initials(plan.host.name)}</Text>
            </View>
            <Text numberOfLines={1} style={s.host}>
              {plan.host.name}
            </Text>
            {plan.host.verified && <Icon name="BadgeCheck" size={15} color={c.trust} />}
          </View>
        </View>
        <Button
          label={action}
          busy={busy}
          tone={action === 'Request' ? 'primary' : 'quiet'}
          disabled={action === 'Full' || action === 'Declined'}
          onPress={action === 'Request' ? onRequest : onOpen}
        />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: c.surface, borderRadius: 20, borderWidth: 1, borderColor: c.border, overflow: 'hidden' },
  content: { padding: 16, gap: 12 },
  time: { color: c.primary, fontSize: 12, fontWeight: '600', alignSelf: 'center' },
  title: { color: c.ink, fontSize: 20, fontWeight: '700', lineHeight: 26 },
  location: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  locationText: { color: c.trust, fontSize: 12, lineHeight: 18, flex: 1 },
  divider: { height: 1, backgroundColor: c.border },
  footer: { padding: 14, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  people: { gap: 10, flexShrink: 1 },
  avatar: { width: 24, height: 24, borderRadius: 12, backgroundColor: c.input, alignItems: 'center', justifyContent: 'center' },
  initials: { color: c.secondary, fontSize: 10, fontWeight: '700' },
  host: { color: c.secondary, fontSize: 12, maxWidth: 130 },
});
