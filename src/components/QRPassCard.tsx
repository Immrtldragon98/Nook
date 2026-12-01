import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { QrToken } from '../types/plans';
import { colors as c } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { QRCodeMatrix } from '../QRCodeMatrix';
import { Button } from './Button';
import { Icon } from './Icon';
export type QrPassProps = {
  token: QrToken | null;
  remaining: number;
  payload: string | null;
  busy: boolean;
  error: string;
  onGenerate: () => void;
  preview?: boolean;
};
export function QRPassCard({ token, remaining, payload, busy, error, onGenerate, preview }: QrPassProps) {
  const active = !!token && remaining > 0 && !!payload;
  return (
    <View style={ui.card}>
      <View style={ui.row}>
        <Icon name="QrCode" color={c.trust} />
        <Text style={ui.title}>My QR Pass</Text>
      </View>
      <Text style={ui.body}>Meet first. Connect after.</Text>
      <View style={s.qr}>
        {active ? (
          <QRCodeMatrix value={payload!} size={180} />
        ) : (
          <View style={s.placeholder}>
            <Icon name="QrCode" size={64} color={c.muted} />
            <Text style={[ui.caption, { textAlign: 'center' }]}>
              {token ? 'Pass expired. Generate a fresh token.' : 'Generate your private, temporary pass.'}
            </Text>
          </View>
        )}
      </View>
      <View style={ui.between}>
        <View style={ui.row}>
          <Icon name="Lock" size={15} color={c.trust} />
          <Text style={[ui.caption, { color: c.trust }]}>
            {preview ? 'Preview token · not valid for entry' : '15-minute private token'}
          </Text>
        </View>
        <Text accessibilityLiveRegion={remaining === 0 ? 'polite' : 'none'} style={[ui.label, { color: active ? c.primary : c.muted }]}>
          {active
            ? `${Math.floor(remaining / 60)
                .toString()
                .padStart(2, '0')}:${(remaining % 60).toString().padStart(2, '0')}`
            : 'Not active'}
        </Text>
      </View>
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Button label="Generate Fresh QR Token" icon="RefreshCw" busy={busy} onPress={onGenerate} tone="quiet" />
      <Text style={ui.caption}>This pass creates a connection request. It isn’t proof of identity or a guarantee of safety.</Text>
    </View>
  );
}
const s = StyleSheet.create({
  qr: { alignItems: 'center', paddingVertical: 8 },
  placeholder: {
    width: 196,
    minHeight: 180,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 16,
  },
});
