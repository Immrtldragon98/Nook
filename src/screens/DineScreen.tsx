import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { colors } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { filterPlans } from '../utils/plans';
import { Icon } from '../components/Icon';
import { TopAppBar } from '../components/TopAppBar';
import { Chip } from '../components/Chip';
import { PlanList } from '../components/PlanList';
import type { FeedProps } from './DiscoverScreen';
export function DineScreen(props: FeedProps) {
  const [filter, setFilter] = useState('All');
  const visible = useMemo(
    () => filterPlans(props.plans, { category: 'Dine', neighbourhood: props.neighbourhood, dine: filter }),
    [props.plans, props.neighbourhood, filter],
  );
  const header = (
    <View style={{ gap: 14 }}>
      <View style={ui.card}>
        <View style={ui.row}>
          <Icon name="Utensils" color={colors.primary} />
          <Text style={ui.title}>Join Dine Tables</Text>
        </View>
        <Text style={ui.body}>A little chai. A new conversation. Pull up a chair with a small group nearby.</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {['All', 'Chai & Coffee', 'Dinner', 'Veg-friendly'].map((v) => (
          <Chip key={v} label={v} selected={v === filter} onPress={() => setFilter(v)} />
        ))}
      </ScrollView>
      <View style={ui.between}>
        <Text style={ui.label}>There’s room at the table</Text>
        <Text style={ui.caption}>{visible.length} tables</Text>
      </View>
    </View>
  );
  return (
    <View style={ui.screen}>
      <TopAppBar neighbourhood={props.neighbourhood} onNeighbourhood={props.onNeighbourhood} onCreate={props.onCreate} />
      <PlanList {...props} plans={visible} header={header} />
    </View>
  );
}
