import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NookRepository } from './data/repository';
import type { Plan, Tab } from './types/plans';
import { useNookData } from './hooks/useNookData';
import { useQrPass } from './hooks/useQrPass';
import { colors } from './theme/cozyDusk';
import { ui } from './theme/styles';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { DineScreen } from './screens/DineScreen';
import { MyTripsScreen } from './screens/MyTripsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { BottomNavigation } from './components/BottomNavigation';
import { CreatePlanModal } from './components/CreatePlanModal';
import { PlanDetailSheet } from './components/PlanDetailSheet';
import { ProfileEditor } from './components/ProfileEditor';
import { AccountSheet } from './components/AccountSheet';
import { ConnectionsSheet } from './components/ConnectionsSheet';
import { SafetySheet, type SafetyTarget } from './components/SafetySheet';
import { Sheet } from './components/Sheet';
import { QRPassCard } from './components/QRPassCard';
import { Button } from './components/Button';
export function NookApp({ repository, preview = false }: { repository: NookRepository; preview?: boolean }) {
  const state = useNookData(repository);
  const [tab, setTab] = useState<Tab>('Discover'),
    [neighbourhood, setNeighbourhood] = useState('All Bengaluru');
  const [create, setCreate] = useState(false),
    [selected, setSelected] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<'qr' | 'profile' | 'account' | 'connections' | 'safety' | 'block' | null>(null);
  const [target, setTarget] = useState<SafetyTarget | null>(null),
    [blockTarget, setBlockTarget] = useState<Plan | null>(null);
  const [message, setMessage] = useState('');
  const profile = state.data?.profile;
  const qr = useQrPass(
    profile || { id: '', name: '', city: '', neighbourhood: '', bio: '', interests: [], verified: false, safetyScore: null },
    repository.generateQr,
  );
  const plans = state.data?.plans || [],
    plan = plans.find((p) => p.id === selected) || null;
  const getVenue = useCallback(
    async (id: string) => {
      const item = plans.find((p) => p.id === id);
      return item ? repository.venue(item) : null;
    },
    [plans, repository],
  );
  function perform(id: string, action: () => Promise<void>) {
    return state.run(id, action).catch((e) => {
      setMessage(e.message || 'Could not complete this action. Please retry.');
    });
  }
  const request = (p: Plan) => perform(p.id, () => repository.request(p));
  const shared = {
    plans,
    neighbourhood,
    onNeighbourhood: setNeighbourhood,
    onCreate: () => setCreate(true),
    onOpen: (p: Plan) => setSelected(p.id),
    onRequest: request,
    loading: state.loading,
    error: state.error,
    onRetry: () => {
      void state.reload();
    },
    busyId: state.busyId,
  };
  if (!profile)
    return (
      <SafeAreaView style={ui.screen}>
        <View style={ui.page}>
          <Text style={ui.heading}>nook</Text>
          <Text style={ui.body}>{state.error || 'Finding your corner of the city…'}</Text>
          {!!state.error && <Button label="Try again" onPress={shared.onRetry} />}
        </View>
      </SafeAreaView>
    );
  return (
    <SafeAreaView style={[ui.screen, { backgroundColor: colors.canvas }]} edges={['top', 'left', 'right', 'bottom']}>
      {preview && (
        <Text style={{ color: colors.trust, fontSize: 11, textAlign: 'center', padding: 4 }}>
          Interactive preview · sample plans · no live account changes
        </Text>
      )}
      {!!message && (
        <View style={[ui.between, { paddingHorizontal: 16, gap: 8 }]}>
          <Text accessibilityRole="alert" style={[ui.body, { flex: 1 }]}>
            {message}
          </Text>
          <Button label="Dismiss" tone="quiet" onPress={() => setMessage('')} />
        </View>
      )}
      {tab === 'Discover' && <DiscoverScreen {...shared} />}
      {tab === 'Dine' && <DineScreen {...shared} />}
      {tab === 'My Trips' && (
        <MyTripsScreen
          {...shared}
          requests={state.data!.requests}
          onQr={() => setOverlay('qr')}
          onDecision={(r, status) => {
            void perform(`${r.planId}:${r.userId}`, () => repository.decide(r, status));
          }}
        />
      )}
      {tab === 'Profile' && (
        <ProfileScreen
          profile={profile}
          qr={{ ...qr, preview }}
          onSafety={() => {
            setTarget(null);
            setOverlay('safety');
          }}
          onEdit={() => setOverlay('profile')}
          onAccount={() => setOverlay('account')}
          onConnections={() => setOverlay('connections')}
        />
      )}
      <BottomNavigation
        active={tab}
        onChange={setTab}
        onCreate={() => setCreate(true)}
        count={plans.filter((p) => ['requested', 'accepted', 'hosting'].includes(p.status)).length}
      />
      {create && (
        <CreatePlanModal visible onClose={() => setCreate(false)} onSubmit={(p) => state.run('create', () => repository.create(p))} />
      )}
      <PlanDetailSheet
        plan={overlay ? null : plan}
        onClose={() => setSelected(null)}
        onJoin={(p) => state.run(p.id, () => repository.request(p))}
        onWithdraw={(p) => state.run(p.id, () => repository.withdraw(p))}
        getVenue={getVenue}
        busy={state.busyId === plan?.id}
        onSaveVenue={(p, venue) => state.run(p.id, () => repository.setVenue(p, venue))}
        onReport={(p) => {
          setTarget({ type: 'plan', id: p.id });
          setOverlay('safety');
        }}
        onBlock={(p) => {
          setBlockTarget(p);
          setOverlay('block');
        }}
      />
      {overlay === 'qr' && (
        <Sheet visible title="My QR Pass" onClose={() => setOverlay(null)}>
          <QRPassCard {...qr} preview={preview} />
        </Sheet>
      )}
      {overlay === 'profile' && (
        <ProfileEditor
          profile={profile}
          visible
          onClose={() => setOverlay(null)}
          onSave={(p) => state.run('profile', () => repository.saveProfile(p))}
        />
      )}
      {overlay === 'account' && <AccountSheet repository={repository} onClose={() => setOverlay(null)} />}
      {overlay === 'connections' && <ConnectionsSheet repository={repository} onClose={() => setOverlay(null)} />}
      {overlay === 'safety' && <SafetySheet repository={repository} target={target} onClose={() => setOverlay(null)} />}
      {overlay === 'block' && blockTarget && (
        <Sheet visible title={`Block ${blockTarget.host.name}?`} onClose={() => setOverlay(null)}>
          <Text style={ui.body}>Their plans will be hidden and further plan or connection requests between you will be blocked.</Text>
          {!!message && <Text style={ui.error}>{message}</Text>}
          <Button
            label="Block member"
            tone="danger"
            busy={!!state.busyId}
            onPress={async () => {
              try {
                await state.run('block', () => repository.block(blockTarget.creatorId));
                setSelected(null);
                setOverlay(null);
              } catch (e) {
                setMessage(e instanceof Error ? e.message : 'Could not block this member.');
              }
            }}
          />
        </Sheet>
      )}
    </SafeAreaView>
  );
}
