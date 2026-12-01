import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { MemberProfile, QrToken } from '../types/plans';
export function useQrPass(profile: MemberProfile, generateToken: () => Promise<QrToken>) {
  const [token, setToken] = useState<QrToken | null>(null),
    [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const lock = useRef(false),
    alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    const state = AppState.addEventListener('change', () => setNow(Date.now()));
    return () => {
      alive.current = false;
      clearInterval(timer);
      state.remove();
    };
  }, []);
  const onGenerate = useCallback(async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    setToken(null);
    try {
      const next = await generateToken();
      if (alive.current) {
        setToken(next);
        setNow(Date.now());
      }
    } catch (e) {
      if (alive.current) setError(e instanceof Error ? e.message : 'Could not generate a pass. Please try again.');
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  }, [generateToken]);
  const remaining = token ? Math.max(0, Math.ceil((Date.parse(token.expiresAt) - now) / 1000)) : 0;
  const payload =
    token && remaining > 0
      ? JSON.stringify({
          v: 2,
          type: 'nook-connect',
          account: profile.id,
          name: profile.name,
          exp: Date.parse(token.expiresAt),
          token: token.token,
          userId: token.ownerId,
        })
      : null;
  return { token, remaining, payload, busy, error, onGenerate };
}
