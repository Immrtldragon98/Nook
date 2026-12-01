import React from 'react';
import { Text, View } from 'react-native';
import { colors as c } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { Icon } from './Icon';
import { Button } from './Button';
export function SafetyCentreCard({ onOpen }: { onOpen: () => void }) {
  return (
    <View style={ui.card}>
      <View style={ui.row}>
        <Icon name="ShieldCheck" color={c.trust} />
        <Text style={[ui.title, { flex: 1 }]}>Safety Centre & Privacy</Text>
      </View>
      <Text style={ui.body}>
        People see your neighbourhood, not your exact meeting spot. Exact venues are shared only after acceptance.
      </Text>
      <Text style={ui.caption}>
        Your QR pass is temporary. Your contact details aren’t shared automatically. Meet in public and keep someone you trust informed.
      </Text>
      <Button label="Report an Issue or Blocked Member" tone="quiet" onPress={onOpen} />
    </View>
  );
}
