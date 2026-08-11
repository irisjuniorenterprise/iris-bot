import { useEffect, useState } from 'react';
import { pingHealth } from '../api.js';

// Verifie regulierement que le backend repond, pour donner un retour
// honnete a l'utilisateur (plutot qu'un badge "en ligne" fige et faux).
export function useBackendStatus(intervalMs = 15000) {
  const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'offline'

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        await pingHealth();
        if (!cancelled) setStatus('online');
      } catch {
        if (!cancelled) setStatus('offline');
      }
    };

    check();
    const id = setInterval(check, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [intervalMs]);

  return status;
}
