import React from 'react';
import { FlatList, Text, View } from 'react-native';
import type { Plan } from '../types/plans';
import { ui } from '../theme/styles';
import { colors } from '../theme/cozyDusk';
import { PlanCard } from './PlanCard';
import { Button } from './Button';
export function PlanList({
  plans,
  header,
  loading,
  error,
  onRetry,
  onOpen,
  onRequest,
  busyId,
}: {
  plans: Plan[];
  header?: React.ReactElement;
  loading?: boolean;
  error?: string;
  onRetry: () => void;
  onOpen: (plan: Plan) => void;
  onRequest: (plan: Plan) => void;
  busyId?: string | null;
}) {
  return (
    <FlatList
      data={plans}
      keyExtractor={(p) => p.id}
      style={{ flex: 1 }}
      contentContainerStyle={ui.page}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
      refreshing={!!loading}
      onRefresh={onRetry}
      renderItem={({ item }) => (
        <PlanCard plan={item} onOpen={() => onOpen(item)} onRequest={() => onRequest(item)} busy={busyId === item.id} />
      )}
      ListEmptyComponent={
        <View style={ui.card}>
          <Text style={ui.title}>{loading ? 'Finding your next plan…' : error ? 'Couldn’t load plans' : 'No plans here yet'}</Text>
          <Text style={ui.body}>{error || (loading ? 'Just a moment.' : 'Try another filter or start a small plan of your own.')}</Text>
          {!!error && <Button label="Try again" onPress={onRetry} tone="quiet" />}
        </View>
      }
    />
  );
}
