import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthGate } from './AuthGate';
import { NookApp } from './NookApp';
import { supabaseRepository } from './data/supabaseRepository';
import { previewRepository } from './data/previewRepository';
export function AppShell({ preview }: { preview: boolean }) {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {preview ? (
        <NookApp repository={previewRepository} preview />
      ) : (
        <AuthGate>{(userId) => <NookApp key={userId} repository={supabaseRepository} />}</AuthGate>
      )}
    </SafeAreaProvider>
  );
}
