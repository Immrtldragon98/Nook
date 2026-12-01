import React from 'react';
import { AppShell } from './src/AppShell';
// Static design-review exports may show labelled sample data. Native release
// builds keep the __DEV__ guard in App.tsx and always require authentication.
export default function App() {
  return <AppShell preview={process.env.EXPO_PUBLIC_NOOK_PREVIEW === '1'} />;
}
