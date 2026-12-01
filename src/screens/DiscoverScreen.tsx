import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Plan } from '../types/plans';
import { colors as c } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { filterPlans } from '../utils/plans';
import { TopAppBar } from '../components/TopAppBar';
import { Icon } from '../components/Icon';
import { Chip } from '../components/Chip';
import { PlanList } from '../components/PlanList';
export type FeedProps = {
  plans: Plan[];
  neighbourhood: string;
  onNeighbourhood: (s: string) => void;
  onCreate: () => void;
  onOpen: (p: Plan) => void;
  onRequest: (p: Plan) => void;
  loading: boolean;
  error: string;
  onRetry: () => void;
  busyId: string | null;
};
export function DiscoverScreen(props: FeedProps) {
  const [search, setSearch] = useState(''),
    [category, setCategory] = useState('All');
  const [womenOnly, setWomenOnly] = useState(false),
    [openOnly, setOpenOnly] = useState(false);
  const visible = useMemo(
    () => filterPlans(props.plans, { search, category, neighbourhood: props.neighbourhood, womenOnly, openOnly }),
    [props.plans, search, category, props.neighbourhood, womenOnly, openOnly],
  );
  const header = (
    <View style={{ gap: 12 }}>
      <View style={s.search}>
        <Icon name="Search" size={18} />
        <TextInput
          accessibilityLabel="Search activities"
          placeholder="What would you like to do?"
          placeholderTextColor={c.muted}
          value={search}
          onChangeText={setSearch}
          style={s.input}
          returnKeyType="search"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.pills}>
        {['All', 'Sports', 'Games', 'Language', 'Explore'].map((v) => (
          <Chip key={v} label={v} selected={v === category} onPress={() => setCategory(v)} />
        ))}
      </ScrollView>
      <View style={ui.wrap}>
        <Chip label="Women-only" color={womenOnly ? c.women : undefined} selected={womenOnly} onPress={() => setWomenOnly(!womenOnly)} />
        <Chip label="Open spots" selected={openOnly} onPress={() => setOpenOnly(!openOnly)} />
      </View>
      <View style={ui.between}>
        <Text style={ui.label}>Small plans near you</Text>
        <Text accessibilityLiveRegion="polite" style={ui.caption}>
          {visible.length} {visible.length === 1 ? 'plan' : 'plans'}
        </Text>
      </View>
      {!!props.error && props.plans.length > 0 && <Text style={ui.error}>Couldn’t refresh. Showing the last loaded plans.</Text>}
    </View>
  );
  return (
    <View style={ui.screen}>
      <TopAppBar neighbourhood={props.neighbourhood} onNeighbourhood={props.onNeighbourhood} onCreate={props.onCreate} />
      <PlanList {...props} plans={visible} header={header} />
    </View>
  );
}
const s = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: c.input,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 12,
  },
  input: { flex: 1, minHeight: 48, color: c.ink, fontSize: 14 },
  pills: { gap: 8 },
});
