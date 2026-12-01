import React, { useState } from 'react';
import { Text } from 'react-native';
import type { MemberProfile } from '../types/plans';
import { ui } from '../theme/styles';
import { Sheet } from './Sheet';
import { FormField } from './FormField';
import { Button } from './Button';
export function ProfileEditor({
  profile,
  visible,
  onClose,
  onSave,
}: {
  profile: MemberProfile;
  visible: boolean;
  onClose: () => void;
  onSave: (p: MemberProfile) => Promise<void>;
}) {
  const [draft, setDraft] = useState(profile),
    [interests, setInterests] = useState(profile.interests.join(', '));
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function save() {
    if (draft.name.trim().length < 2 || !draft.neighbourhood.trim() || !draft.city.trim())
      return setError('Add a name, city and neighbourhood.');
    setBusy(true);
    setError('');
    try {
      await onSave({
        ...draft,
        name: draft.name.trim(),
        city: draft.city.trim(),
        neighbourhood: draft.neighbourhood.trim(),
        interests: interests
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean),
      });
      onClose();
    } catch {
      setError('Could not save. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet
      visible={visible}
      title="Your profile"
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <FormField label="Name" value={draft.name} onChangeText={(name) => setDraft({ ...draft, name })} maxLength={40} />
      <FormField label="City" value={draft.city} onChangeText={(city) => setDraft({ ...draft, city })} maxLength={60} />
      <FormField
        label="Neighbourhood"
        value={draft.neighbourhood}
        onChangeText={(neighbourhood) => setDraft({ ...draft, neighbourhood })}
        maxLength={80}
      />
      <FormField label="Bio" value={draft.bio} onChangeText={(bio) => setDraft({ ...draft, bio })} multiline maxLength={160} />
      <FormField label="Interests, separated by commas" value={interests} onChangeText={setInterests} maxLength={160} />
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Button label="Save profile" busy={busy} onPress={save} />
    </Sheet>
  );
}
