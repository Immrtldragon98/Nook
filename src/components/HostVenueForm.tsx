import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ui } from '../theme/styles';
import { Button } from './Button';
import { FormField } from './FormField';
export function HostVenueForm({ onSave }: { onSave: (venue: string) => Promise<void> }) {
  const [venue, setVenue] = useState(''),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  return (
    <View style={ui.card}>
      <FormField
        label="Set or replace the exact meeting point"
        value={venue}
        onChangeText={setVenue}
        maxLength={160}
        placeholder="Public venue and entrance"
      />
      <Text style={ui.caption}>Only accepted guests can read this meeting point.</Text>
      <Button
        label="Save private meeting point"
        busy={busy}
        disabled={venue.trim().length < 3}
        onPress={async () => {
          if (busy) return;
          setBusy(true);
          setMessage('');
          try {
            await onSave(venue.trim());
            setMessage('Meeting point saved for accepted guests.');
            setVenue('');
          } catch (e) {
            setMessage(e instanceof Error ? e.message : 'Could not save the meeting point.');
          } finally {
            setBusy(false);
          }
        }}
        tone="quiet"
      />
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={ui.body}>
          {message}
        </Text>
      )}
    </View>
  );
}
