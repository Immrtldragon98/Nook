import { useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../supabase';
export function useAuthForm() {
  const [mode, setMode] = useState<'in' | 'up' | 'recover'>('in');
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('prefer_not_to_say');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const passwordRules = {
    length: password.length >= 10,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  const strongPassword = Object.values(passwordRules).every(Boolean);
  async function sendRecovery() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return Alert.alert('Check email', 'Enter the email address for your Nook account.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: 'nook://auth/callback',
      });
      setBusy(false);
      if (error) Alert.alert('Could not send reset email', 'Please wait a minute and try again.');
      else Alert.alert('Check your email', 'Open the reset link on this phone, then choose a new password in Profile → Account & privacy.');
    } catch {
      Alert.alert('Could not send reset email', 'Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }
  async function submit(mode: 'in' | 'up') {
    if (!password || (mode === 'in' ? !identifier.trim() : !email.trim()))
      return Alert.alert('Check details', 'Enter your username or email and password.');
    if (mode === 'up' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return Alert.alert('Check email', 'Enter a complete email address, such as name@email.com.');
    if (mode === 'up' && !strongPassword)
      return Alert.alert('Choose a stronger password', 'Use 10+ characters with uppercase, lowercase, a number and a symbol.');
    if (mode === 'up' && !/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username))
      return Alert.alert('Check username', 'Use 3–20 letters, numbers or underscores; start with a letter.');
    const declaredAge = Number(age);
    if (mode === 'up' && (!Number.isInteger(declaredAge) || declaredAge < 18 || declaredAge > 100))
      return Alert.alert('Check age', 'Nook currently supports adults aged 18–100.');
    setBusy(true);
    try {
      let error: any = null;
      if (mode === 'in') {
        const result = await supabase.functions.invoke('username-login', {
          body: { identifier: identifier.trim(), password },
        });
        error = result.error ?? (result.data?.error ? new Error(result.data.error) : null);
        if (!error && result.data?.access_token)
          ({ error } = await supabase.auth.setSession({
            access_token: result.data.access_token,
            refresh_token: result.data.refresh_token,
          }));
      } else {
        ({ error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: 'nook://auth/callback',
            data: { username: username.trim(), gender, declared_age: declaredAge },
          },
        }));
      }
      setBusy(false);
      if (error) Alert.alert('Could not continue', error.message);
      else if (mode === 'up') Alert.alert('Check your email', 'Confirm your address, then return to Nook.');
    } catch {
      Alert.alert('Could not continue', 'Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }
  return {
    mode,
    setMode,
    identifier,
    setIdentifier,
    username,
    setUsername,
    email,
    setEmail,
    password,
    setPassword,
    age,
    setAge,
    gender,
    setGender,
    busy,
    showPassword,
    setShowPassword,
    passwordRules,
    sendRecovery,
    submit,
  };
}
