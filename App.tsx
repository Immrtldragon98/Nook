import React from 'react';
import { AppShell } from './src/AppShell';
export default function App() {
  return <AppShell preview={__DEV__ && process.env.EXPO_PUBLIC_NOOK_PREVIEW === '1'} />;
}
