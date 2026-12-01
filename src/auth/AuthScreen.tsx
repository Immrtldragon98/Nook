import { PasswordRules } from './PasswordRules';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, ScrollView } from '../mobile';
import { useAuthForm } from './useAuthForm';
import { s } from './styles';
export function AuthScreen() {
  const {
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
  } = useAuthForm();
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <View style={s.brandRow}>
            <View style={s.brandMark}>
              <Text style={s.brandMarkText}>n</Text>
            </View>
            <Text style={s.brand}>Nook</Text>
          </View>
          <Text style={s.title}>{mode === 'up' ? 'Create your Nook.' : mode === 'recover' ? 'Reset your password.' : 'Welcome back.'}</Text>
          <Text style={s.copy}>
            {mode === 'up'
              ? 'Find friends through real activities—not swiping. Your phone number stays private.'
              : mode === 'recover'
                ? 'We’ll send a private reset link to your registered email.'
                : 'Sign in to see your groups, plans and connections on this phone.'}
          </Text>
          {mode !== 'recover' && (
            <View style={s.tabs}>
              <TouchableOpacity onPress={() => setMode('up')} style={[s.tab, mode === 'up' && s.tabActive]}>
                <Text style={[s.tabText, mode === 'up' && s.tabTextActive]}>Create account</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setMode('in')} style={[s.tab, mode === 'in' && s.tabActive]}>
                <Text style={[s.tabText, mode === 'in' && s.tabTextActive]}>Sign in</Text>
              </TouchableOpacity>
            </View>
          )}
          {mode === 'recover' ? (
            <>
              <View style={s.fieldHeading}>
                <Text style={s.fieldIcon}>✉</Text>
                <View>
                  <Text style={s.fieldLabel}>Registered email address</Text>
                  <Text style={s.fieldHelp}>We never show whether this email has an account</Text>
                </View>
              </View>
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="name@email.com"
                style={s.input}
              />
            </>
          ) : mode === 'up' ? (
            <>
              <View style={s.fieldHeading}>
                <Text style={s.fieldIcon}>@</Text>
                <View>
                  <Text style={s.fieldLabel}>Username</Text>
                  <Text style={s.fieldHelp}>Your public Nook name</Text>
                </View>
              </View>
              <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="Example: Logan" style={s.input} />
              <View style={s.fieldHeading}>
                <Text style={s.fieldIcon}>✉</Text>
                <View>
                  <Text style={s.fieldLabel}>Email address</Text>
                  <Text style={s.fieldHelp}>Used for verification and recovery</Text>
                </View>
              </View>
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="name@email.com"
                style={s.input}
              />
              <View style={s.fieldHeading}>
                <Text style={s.fieldIcon}>18+</Text>
                <View>
                  <Text style={s.fieldLabel}>Age</Text>
                  <Text style={s.fieldHelp}>Nook is currently for adults</Text>
                </View>
              </View>
              <TextInput value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="Enter your age" style={s.input} />
              <Text style={s.fieldLabel}>Gender</Text>
              <View style={s.genderRow}>
                {[
                  ['woman', 'Woman'],
                  ['man', 'Man'],
                  ['non_binary', 'Non-binary'],
                  ['prefer_not_to_say', 'Skip'],
                ].map(([value, label]) => (
                  <TouchableOpacity key={value} onPress={() => setGender(value)} style={[s.genderChip, gender === value && s.genderActive]}>
                    <Text style={[s.genderText, gender === value && s.genderTextActive]}>
                      {value === 'prefer_not_to_say' ? 'Prefer not to say' : label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : (
            <>
              <View style={s.fieldHeading}>
                <Text style={s.fieldIcon}>@</Text>
                <View>
                  <Text style={s.fieldLabel}>Username or email</Text>
                  <Text style={s.fieldHelp}>Either one works</Text>
                </View>
              </View>
              <TextInput
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
                placeholder="Logan or name@email.com"
                style={s.input}
              />
            </>
          )}
          {mode !== 'recover' && (
            <>
              <View style={s.passwordLabelRow}>
                <View style={s.fieldHeading}>
                  <Text style={s.fieldIcon}>●</Text>
                  <View>
                    <Text style={s.fieldLabel}>Password</Text>
                    <Text style={s.fieldHelp}>{mode === 'up' ? 'Create a strong, unique password' : 'Your registered Nook password'}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Text style={s.showText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder={mode === 'up' ? '10+ characters' : 'Enter your password'}
                style={s.input}
              />
              {mode === 'up' && <PasswordRules passwordRules={passwordRules} />}
            </>
          )}
          <TouchableOpacity disabled={busy} onPress={() => (mode === 'recover' ? sendRecovery() : submit(mode))} style={s.primary}>
            <Text style={s.primaryText}>
              {busy ? 'Please wait…' : mode === 'up' ? 'Create my account' : mode === 'recover' ? 'Send reset link' : 'Sign in'}
            </Text>
          </TouchableOpacity>
          <Text style={s.note}>
            {mode === 'up'
              ? 'Nook is for adults 18+. We’ll email you a verification link.'
              : mode === 'recover'
                ? 'The link opens Nook securely on this phone.'
                : 'Use your username or email and registered password.'}
          </Text>
          {mode === 'in' && (
            <TouchableOpacity onPress={() => setMode('recover')} style={s.recoveryButton}>
              <Text style={s.recoveryText}>Forgot password?</Text>
            </TouchableOpacity>
          )}
          {mode === 'recover' && (
            <TouchableOpacity onPress={() => setMode('in')} style={s.recoveryButton}>
              <Text style={s.recoveryText}>Back to sign in</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
