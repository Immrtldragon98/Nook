import React, { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { categories, type Category, type NewPlan } from '../types/plans';
import { colors as c } from '../theme/cozyDusk';
import { ui } from '../theme/styles';
import { validatePlan, validLocalDateTime } from '../utils/plans';
import { Sheet } from './Sheet';
import { FormField } from './FormField';
import { Chip } from './Chip';
import { Button } from './Button';
import { Icon } from './Icon';
import { neighbourhoods } from './TopAppBar';
export function CreatePlanModal({
  visible,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (plan: NewPlan) => Promise<void>;
}) {
  const [title, setTitle] = useState(''),
    [category, setCategory] = useState<Category>('Explore');
  const [neighbourhood, setNeighbourhood] = useState('Indiranagar'),
    [day, setDay] = useState(''),
    [time, setTime] = useState('18:30');
  const [capacity, setCapacity] = useState(4),
    [languages, setLanguages] = useState('English / Hindi');
  const [split, setSplit] = useState(''),
    [womenOnly, setWomenOnly] = useState(false),
    [description, setDescription] = useState('');
  const [veg, setVeg] = useState(false),
    [dineType, setDineType] = useState<'coffee' | 'dinner'>('coffee');
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const submitting = useRef(false);
  async function submit() {
    if (submitting.current) return;
    const startsAt = `${day.trim()}T${time.trim()}:00`;
    const p: NewPlan = {
      title: title.trim(),
      category,
      neighbourhood,
      startsAt,
      capacity,
      languages: languages
        .split(/[,/]/)
        .map((x) => x.trim())
        .filter(Boolean),
      split: split.trim(),
      womenOnly,
      description: description.trim(),
      vegFriendly: veg,
      dineType,
    };
    const invalid = !validLocalDateTime(day, time) ? 'Use a valid YYYY-MM-DD date and a 24-hour time such as 18:30.' : validatePlan(p);
    if (invalid) return setError(invalid);
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await onSubmit({ ...p, startsAt: new Date(startsAt).toISOString() });
      setTitle('');
      setDescription('');
      setSplit('');
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Couldn’t publish your plan. Try again.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <Sheet
      visible={visible}
      title="Make a little room for a new friend"
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <Text style={ui.body}>Small groups. Real plans. No swiping.</Text>
      <FormField label="Title" value={title} onChangeText={setTitle} maxLength={80} placeholder="Badminton and a little chai" />
      <Text style={ui.label}>Category</Text>
      <View style={ui.wrap}>
        {categories.map((v) => (
          <Chip key={v} label={v} selected={v === category} onPress={() => setCategory(v)} />
        ))}
      </View>
      <Text style={ui.label}>Neighbourhood</Text>
      <View style={ui.wrap}>
        {neighbourhoods.slice(1).map((v) => (
          <Chip key={v} label={v} selected={v === neighbourhood} onPress={() => setNeighbourhood(v)} />
        ))}
      </View>
      <View style={ui.row}>
        <View style={{ flex: 1 }}>
          <FormField
            label="When · date"
            value={day}
            onChangeText={setDay}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
            keyboardType="numbers-and-punctuation"
          />
        </View>
        <View style={{ flex: 1 }}>
          <FormField label="Local time" value={time} onChangeText={setTime} placeholder="18:30" keyboardType="numbers-and-punctuation" />
        </View>
      </View>
      <Text style={ui.label}>Group size · including you</Text>
      <View style={ui.wrap}>
        {[3, 4, 5, 6].map((v) => (
          <Chip key={v} label={`${v} people`} selected={v === capacity} onPress={() => setCapacity(v)} />
        ))}
      </View>
      <FormField label="Languages" value={languages} onChangeText={setLanguages} placeholder="English / Hindi" maxLength={100} />
      <FormField label="Est. split" value={split} onChangeText={setSplit} placeholder="₹150 court split" maxLength={80} />
      <FormField
        label="A little about the plan"
        value={description}
        onChangeText={setDescription}
        multiline
        maxLength={240}
        placeholder="What to bring, what to expect…"
      />
      {category === 'Dine' && (
        <View style={ui.wrap}>
          <Chip label="Chai & Coffee" selected={dineType === 'coffee'} onPress={() => setDineType('coffee')} />
          <Chip label="Dinner" selected={dineType === 'dinner'} onPress={() => setDineType('dinner')} />
          <Chip label="Veg-friendly" selected={veg} onPress={() => setVeg(!veg)} />
        </View>
      )}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel="Women-only"
        accessibilityState={{ checked: womenOnly }}
        onPress={() => setWomenOnly(!womenOnly)}
        style={[ui.row, { minHeight: 44 }]}
      >
        <View
          style={{
            width: 24,
            height: 24,
            borderWidth: 1,
            borderColor: womenOnly ? c.women : c.muted,
            borderRadius: 6,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {womenOnly && <Icon name="Check" color={c.women} size={16} />}
        </View>
        <Text style={[ui.label, { color: c.women }]}>Women-only</Text>
      </Pressable>
      {!!error && (
        <Text accessibilityRole="alert" style={ui.error}>
          {error}
        </Text>
      )}
      <Button label="Publish plan" busy={busy} onPress={submit} />
      <Text style={ui.caption}>Your exact venue isn’t public. Share it only with accepted guests.</Text>
    </Sheet>
  );
}
