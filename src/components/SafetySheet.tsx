import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import type { NookRepository } from '../data/repository';
import { ui } from '../theme/styles';
import { Sheet } from './Sheet';
import { FormField } from './FormField';
import { Button } from './Button';
export type SafetyTarget = { type: 'plan' | 'user'; id: string };
export function SafetySheet({
  repository,
  target,
  onClose,
}: {
  repository: NookRepository;
  target: SafetyTarget | null;
  onClose: () => void;
}) {
  const [blocks, setBlocks] = useState<{ id: string; name: string }[]>([]),
    [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    repository
      .blocked()
      .then((b) => {
        if (active) setBlocks(b);
      })
      .catch((e) => {
        if (active) setMessage(e.message);
      });
    return () => {
      active = false;
    };
  }, [repository]);
  async function report() {
    if (!target || reason.trim().length < 10) return setMessage('Describe what happened in at least 10 characters.');
    setBusy(true);
    try {
      await repository.report(target, reason.trim());
      setMessage('Report sent for review.');
      setReason('');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not send report.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet visible title="Safety Centre & Privacy" onClose={onClose}>
      <Text style={ui.body}>
        Only your neighbourhood appears on plans. Exact venues are shared with accepted guests. Meet in a public place and tell someone you
        trust where you’re going.
      </Text>
      {target ? (
        <>
          <FormField
            label="Report an issue"
            value={reason}
            onChangeText={setReason}
            multiline
            maxLength={500}
            placeholder="Tell us what happened…"
          />
          <Button label="Submit report" busy={busy} disabled={reason.trim().length < 10} onPress={report} />
        </>
      ) : (
        <Text style={ui.caption}>
          To report a plan or host, open the plan and choose Report plan. You can manage blocked members below.
        </Text>
      )}
      <Text style={ui.title}>Blocked members</Text>
      {!blocks.length && <Text style={ui.body}>No blocked members.</Text>}
      {blocks.map((b) => (
        <View key={b.id} style={ui.between}>
          <Text style={ui.label}>{b.name}</Text>
          <Button
            label="Unblock"
            tone="quiet"
            disabled={busy}
            onPress={async () => {
              setBusy(true);
              try {
                await repository.unblock(b.id);
                setBlocks(await repository.blocked());
              } catch (e) {
                setMessage(e instanceof Error ? e.message : 'Could not unblock.');
              } finally {
                setBusy(false);
              }
            }}
          />
        </View>
      ))}
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={ui.body}>
          {message}
        </Text>
      )}
    </Sheet>
  );
}
