import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MemberProfile } from '../types/plans';
import { colors as c } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { initials } from '../utils/plans';
import { QRPassCard, type QrPassProps } from '../components/QRPassCard';
import { SafetyCentreCard } from '../components/SafetyCentreCard';
import { Chip } from '../components/Chip';
import { Icon } from '../components/Icon';
import { Button } from '../components/Button';
export function ProfileScreen({
  profile,
  qr,
  onSafety,
  onEdit,
  onAccount,
  onConnections,
}: {
  profile: MemberProfile;
  qr: QrPassProps;
  onSafety: () => void;
  onEdit: () => void;
  onAccount: () => void;
  onConnections: () => void;
}) {
  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.page}>
      <View style={ui.between}>
        <Text style={ui.heading}>Your corner of nook</Text>
        <Button label="Edit" tone="quiet" onPress={onEdit} />
      </View>
      <View style={ui.card}>
        <View style={ui.row}>
          <View style={s.avatar}>
            <Text style={s.initials}>{initials(profile.name)}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={ui.title}>{profile.name}</Text>
            <Text style={ui.body}>
              {profile.neighbourhood}, {profile.city}
            </Text>
            <View style={ui.row}>
              <Icon name={profile.verified ? 'BadgeCheck' : 'User'} size={16} color={profile.verified ? c.trust : c.muted} />
              <Text style={[ui.caption, { color: profile.verified ? c.trust : c.muted }]}>
                {profile.verified ? 'Profile verified' : 'Verification pending'}
              </Text>
            </View>
          </View>
        </View>
        {!!profile.bio && <Text style={ui.body}>{profile.bio}</Text>}
        <Text style={ui.caption}>
          {profile.safetyScore == null ? 'Safety score · no ratings yet' : `Safety score · ${profile.safetyScore.toFixed(1)} / 5`}
        </Text>
        <View style={ui.wrap}>
          {profile.interests.map((v) => (
            <Chip key={v} label={v} />
          ))}
        </View>
      </View>
      <QRPassCard {...qr} />
      <SafetyCentreCard onOpen={onSafety} />
      <Button label="Connections & scan QR" icon="ScanLine" tone="quiet" onPress={onConnections} />
      <Button label="Account & sign out" icon="User" tone="quiet" onPress={onAccount} />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: c.input,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: c.border,
  },
  initials: { color: c.primary, fontSize: 22, fontWeight: '700' },
});
