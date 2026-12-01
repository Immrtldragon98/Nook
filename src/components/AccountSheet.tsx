import React, { useState } from 'react';
import { Text } from 'react-native';
import { enablePlanNotifications } from '../notifications';
import { Platform } from 'react-native';
import type { NookRepository } from '../data/repository';
import { ui } from '../theme/styles';
import { Sheet } from './Sheet';
import { Button } from './Button';
import { FormField } from './FormField';
export function AccountSheet({ onClose, repository }: { onClose: () => void; repository: NookRepository }) {
  const [password, setPassword] = useState(''),
    [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  async function perform(action: () => Promise<void>, success: string) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await action();
      setMessage(success);
      setPassword('');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not complete this action.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet
      visible
      title="Account & privacy"
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <FormField label="New password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
      <Text style={ui.caption}>Use 10+ characters with uppercase, lowercase, a number and a symbol.</Text>
      <Button
        label="Update password"
        busy={busy}
        onPress={() => {
          if (
            password.length < 10 ||
            !/[A-Z]/.test(password) ||
            !/[a-z]/.test(password) ||
            !/\d/.test(password) ||
            !/[^A-Za-z0-9]/.test(password)
          )
            return setMessage('Choose a password matching all the requirements above.');
          void perform(() => repository.password(password), 'Password updated.');
        }}
      />
      {Platform.OS !== 'web' && (
        <Button
          label="Enable plan reminders"
          tone="quiet"
          disabled={busy}
          onPress={() => {
            void perform(async () => {
              if (!(await enablePlanNotifications())) throw new Error('Allow notifications in your phone settings to receive reminders.');
            }, 'Reminders enabled. Pull to refresh My Trips to sync your plans.');
          }}
        />
      )}
      <Button
        label="Sign out"
        icon="LogOut"
        tone="quiet"
        disabled={busy}
        onPress={() => {
          void perform(() => repository.signOut(), 'Signed out.');
        }}
      />
      <Text style={ui.title}>Delete account</Text>
      <Text style={ui.body}>Permanently deletes your profile, hosted plans and connections. This cannot be undone.</Text>
      <FormField label="Type DELETE to confirm" value={confirmation} onChangeText={setConfirmation} autoCapitalize="characters" />
      <Button
        label="Permanently delete my account"
        icon="Trash2"
        tone="danger"
        disabled={busy || confirmation !== 'DELETE'}
        onPress={() => {
          void perform(() => repository.deleteAccount(), 'Account deleted.');
        }}
      />
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={ui.body}>
          {message}
        </Text>
      )}
    </Sheet>
  );
}
