import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { HostRequest, Plan } from '../types/plans';
import { ui } from '../theme/styles';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { PlanList } from '../components/PlanList';
export function MyTripsScreen({
  plans,
  requests,
  onOpen,
  onRequest,
  onQr,
  onDecision,
  loading,
  error,
  onRetry,
  busyId,
}: {
  plans: Plan[];
  requests: HostRequest[];
  onOpen: (p: Plan) => void;
  onRequest: (p: Plan) => void;
  onQr: () => void;
  onDecision: (r: HostRequest, status: 'approved' | 'rejected') => void;
  loading: boolean;
  error: string;
  onRetry: () => void;
  busyId: string | null;
}) {
  const [filter, setFilter] = useState('All');
  const trips = useMemo(() => plans.filter((p) => ['requested', 'accepted', 'hosting'].includes(p.status)), [plans]);
  const visible = trips.filter(
    (p) =>
      filter === 'All' ||
      p.status === ({ Requested: 'requested', Accepted: 'accepted', Hosting: 'hosting' } as Record<string, string>)[filter],
  );
  const header = (
    <View style={{ gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {['All', 'Requested', 'Accepted', 'Hosting'].map((v) => (
          <Chip key={v} label={v} selected={filter === v} onPress={() => setFilter(v)} />
        ))}
      </ScrollView>
      {(filter === 'All' || filter === 'Hosting') &&
        requests
          .filter((r) => r.status === 'pending')
          .map((r) => (
            <View key={`${r.planId}-${r.userId}`} style={ui.card}>
              <Text style={ui.label}>{r.name} asked to join</Text>
              <Text style={ui.body}>{r.title}</Text>
              <View style={ui.row}>
                <Button label="Accept guest" busy={busyId === `${r.planId}:${r.userId}`} onPress={() => onDecision(r, 'approved')} />
                <Button label="Decline" tone="quiet" disabled={!!busyId} onPress={() => onDecision(r, 'rejected')} />
              </View>
            </View>
          ))}
      <Text style={ui.body}>
        {visible.length} {visible.length === 1 ? 'plan' : 'plans'} · good company ahead.
      </Text>
    </View>
  );
  return (
    <View style={ui.screen}>
      <View style={[ui.between, { padding: 16 }]}>
        <Text style={ui.heading}>My Trips</Text>
        <Button label="QR Pass" icon="QrCode" tone="quiet" onPress={onQr} />
      </View>
      <PlanList
        plans={visible}
        header={header}
        onOpen={onOpen}
        onRequest={onRequest}
        loading={loading}
        error={error}
        onRetry={onRetry}
        busyId={busyId}
      />
    </View>
  );
}
