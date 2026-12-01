import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import type { Plan } from '../types/plans';
import { colors as c } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { availableSeats, formatPlanTime, revealVenue } from '../utils/plans';
import { Sheet } from './Sheet';
import { Chip } from './Chip';
import { Icon } from './Icon';
import { Button } from './Button';
import { HostVenueForm } from './HostVenueForm';
import { SeatFill } from './SeatFill';
export function PlanDetailSheet({
  plan,
  onClose,
  onJoin,
  onWithdraw,
  getVenue,
  busy,
  onReport,
  onBlock,
  onSaveVenue,
}: {
  plan: Plan | null;
  onClose: () => void;
  onJoin: (p: Plan) => Promise<void>;
  onWithdraw: (p: Plan) => Promise<void>;
  onSaveVenue?: (p: Plan, venue: string) => Promise<void>;
  getVenue: (id: string) => Promise<string | null>;
  busy: boolean;
  onReport: (p: Plan) => void;
  onBlock: (p: Plan) => void;
}) {
  const [actionError, setActionError] = useState('');
  const [venue, setVenue] = useState<string | null>(null),
    [venueState, setVenueState] = useState('');
  useEffect(() => {
    let active = true;
    setVenue(null);
    setVenueState('');
    setActionError('');
    if (plan?.status === 'accepted') {
      setVenueState('Loading your meeting point…');
      getVenue(plan.id)
        .then((v) => {
          if (active) {
            setVenue(v);
            setVenueState(v ? '' : 'The host has not confirmed an exact venue yet.');
          }
        })
        .catch(() => {
          if (active) setVenueState('Couldn’t load the meeting point. Reopen this plan to retry.');
        });
    }
    return () => {
      active = false;
    };
  }, [plan?.id, plan?.status, getVenue]);
  if (!plan) return null;
  const exact = revealVenue(plan.status, venue),
    joined = plan.status === 'requested' || plan.status === 'accepted';
  return (
    <Sheet visible title="Your next real plan" onClose={onClose}>
      <View style={ui.wrap}>
        <Chip label={plan.category} />
        {plan.womenOnly && <Chip label="Women-only" color={c.women} />}
      </View>
      <Text style={ui.heading}>{plan.title}</Text>
      <View style={ui.row}>
        <Icon name="Clock" color={c.primary} />
        <Text style={[ui.label, { color: c.primary }]}>{formatPlanTime(plan.startsAt)}</Text>
      </View>
      <View style={[ui.card, { borderColor: c.trust }]}>
        <View style={ui.row}>
          <Icon name={exact ? 'MapPin' : 'Lock'} color={c.trust} />
          <Text style={[ui.label, { color: c.trust, flex: 1 }]}>{exact || `~${plan.neighbourhood}`}</Text>
        </View>
        <Text style={ui.body}>
          {plan.status === 'accepted'
            ? venueState || 'Shared with accepted guests. Please keep the meeting point private.'
            : 'Exact spot shared after acceptance. Your location stays private.'}
        </Text>
      </View>
      <Text style={ui.body}>{plan.description || 'Meet in a public place, enjoy the activity, and make a real connection.'}</Text>
      <View style={ui.row}>
        <View style={[ui.card, { flex: 1, padding: 12 }]}>
          <Icon name="Languages" />
          <Text style={ui.caption}>Languages</Text>
          <Text style={ui.label}>{plan.languages.join(' / ')}</Text>
        </View>
        <View style={[ui.card, { flex: 1, padding: 12 }]}>
          <Icon name="Coins" />
          <Text style={ui.caption}>Expected split</Text>
          <Text style={ui.label}>{plan.split || 'To be confirmed'}</Text>
        </View>
      </View>
      <View style={ui.between}>
        <View style={{ flex: 1 }}>
          <Text style={ui.label}>Hosted by {plan.host.name}</Text>
          <Text style={ui.caption}>
            {plan.host.safetyScore == null ? 'New host · no safety ratings yet' : `${plan.host.safetyScore.toFixed(1)} / 5 safety score`}
          </Text>
        </View>
        {plan.host.verified && <Icon name="BadgeCheck" color={c.trust} />}
      </View>
      <SeatFill occupied={plan.occupied} capacity={plan.capacity} />
      {plan.status === 'hosting' ? (
        <Text style={[ui.body, { color: c.primary }]}>You’re hosting this plan. Review guest requests in My Trips.</Text>
      ) : (
        <Button
          label={
            plan.status === 'rejected'
              ? 'Request declined'
              : joined
                ? 'Withdraw from plan'
                : availableSeats(plan) === 0
                  ? 'This plan is full'
                  : 'Request to join'
          }
          tone={joined ? 'quiet' : 'primary'}
          busy={busy}
          disabled={plan.status === 'rejected' || (!joined && availableSeats(plan) === 0)}
          onPress={async () => {
            setActionError('');
            try {
              if (joined) await onWithdraw(plan);
              else await onJoin(plan);
            } catch (e) {
              setActionError(e instanceof Error ? e.message : 'Could not update this request.');
            }
          }}
        />
      )}
      {!!actionError && (
        <Text accessibilityRole="alert" style={ui.error}>
          {actionError}
        </Text>
      )}
      {plan.status === 'hosting' && onSaveVenue && <HostVenueForm onSave={(venue) => onSaveVenue(plan, venue)} />}
      <View style={ui.wrap}>
        <Button label="Report plan" tone="quiet" icon="ShieldCheck" onPress={() => onReport(plan)} />
        {plan.status !== 'hosting' && <Button label="Block host" tone="quiet" onPress={() => onBlock(plan)} />}
      </View>
    </Sheet>
  );
}
