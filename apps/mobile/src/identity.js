import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COMMUNICATION_CARDS } from '@temuramah/shared';

const key = 'temuramah:pinned-identity-card';
const identityIds = new Set(['nonverbal', 'deaf']);

export function usePinnedIdentity() {
  const [pinnedId, setPinnedId] = useState('nonverbal');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((value) => { if (active && identityIds.has(value)) setPinnedId(value); })
      .catch(() => {})
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  async function pin(id) {
    if (!identityIds.has(id)) return;
    await AsyncStorage.setItem(key, id);
    setPinnedId(id);
  }
  return { pinnedId, pinned: COMMUNICATION_CARDS.find((card) => card.id === pinnedId), ready, pin };
}
