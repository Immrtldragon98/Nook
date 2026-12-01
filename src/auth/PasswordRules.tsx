import React from 'react';
import { Text, View } from 'react-native';
import { s } from './styles';
export function PasswordRules({ passwordRules }: { passwordRules: Record<'length' | 'upper' | 'lower' | 'number' | 'symbol', boolean> }) {
  return (
    <View style={s.passwordRules}>
      {[
        [passwordRules.length, '10+ characters'],
        [passwordRules.upper && passwordRules.lower, 'Uppercase and lowercase'],
        [passwordRules.number, 'At least one number'],
        [passwordRules.symbol, 'At least one symbol'],
      ].map(([passed, label]) => (
        <View key={String(label)} style={s.ruleRow}>
          <Text style={[s.ruleMark, passed && s.rulePassed]}>{passed ? '✓' : '○'}</Text>
          <Text style={[s.ruleText, passed && s.ruleTextPassed]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}
