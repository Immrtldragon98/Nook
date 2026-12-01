import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { NookRepository, Snapshot } from '../data/repository';
export function useNookData(repository: NookRepository) {
  const [data, setData] = useState<Snapshot | null>(null),
    [loading, setLoading] = useState(true);
  const [error, setError] = useState(''),
    [busyId, setBusyId] = useState<string | null>(null);
  const generation = useRef(0),
    active = useRef(true),
    mutation = useRef(false);
  const reload = useCallback(async () => {
    const version = ++generation.current;
    setLoading(true);
    try {
      const next = await repository.load();
      if (active.current && version === generation.current) {
        setData(next);
        setError('');
      }
    } catch (e) {
      if (active.current && version === generation.current) setError(e instanceof Error ? e.message : 'Couldn’t load Nook. Please retry.');
    } finally {
      if (active.current && version === generation.current) setLoading(false);
    }
  }, [repository]);
  useEffect(() => {
    active.current = true;
    void reload();
    const unsubscribe = repository.subscribe(() => {
      void reload();
    });
    const state = AppState.addEventListener('change', (next) => {
      if (next === 'active') void reload();
    });
    return () => {
      active.current = false;
      generation.current++;
      unsubscribe();
      state.remove();
    };
  }, [repository, reload]);
  const run = useCallback(
    async (id: string, action: () => Promise<void>) => {
      if (mutation.current) throw new Error('Please wait for the current action to finish.');
      mutation.current = true;
      setBusyId(id);
      try {
        await action();
        await reload();
      } finally {
        mutation.current = false;
        if (active.current) setBusyId(null);
      }
    },
    [reload],
  );
  return { data, loading, error, busyId, reload, run };
}
