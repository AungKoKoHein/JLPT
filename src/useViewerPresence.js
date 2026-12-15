import { useEffect } from 'react';
import { onDisconnect } from 'firebase/database';
import { database } from './firebase.js';
import { onValue, push, ref, serverTimestamp, set, usesHttpsDatabase } from './studyDatabase.js';

export function useViewerPresence(uid, enabled) {
  useEffect(() => {
    if (!uid || !enabled) return;
    // Each tab has its own record so closing one cannot hide another active tab.
    const entry = push(ref(database, `practicePresence/${uid}`));
    let stopped = false;
    let connected = false;
    let ready = usesHttpsDatabase();
    let busy = false;
    const publish = async () => {
      if (stopped || busy || !ready) return;
      busy = true;
      try {
        await set(entry, {
          // Switching browsers or tabs does not end an open study session.
          online: navigator.onLine && (usesHttpsDatabase() || connected),
          lastSeen: serverTimestamp(),
        });
      } catch { /* Failed heartbeats expire automatically in the manager. */ }
      finally { busy = false; }
    };
    const stop = onValue(ref(database, '.info/connected'), async snapshot => {
      connected = snapshot.val() === true;
      if (usesHttpsDatabase()) { publish(); return; }
      ready = false;
      if (!connected) return;
      try {
        await onDisconnect(entry).remove();
        if (stopped) { await set(entry, null); return; }
        ready = true;
        publish();
      } catch { /* Retry on the next connection. */ }
    });
    const hide = () => { set(entry, null).catch(() => {}); };
    document.addEventListener('visibilitychange', publish);
    window.addEventListener('online', publish);
    window.addEventListener('offline', publish);
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', publish);
    const timer = setInterval(publish, 20000);
    publish();
    return () => {
      stopped = true;
      stop();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', publish);
      window.removeEventListener('online', publish);
      window.removeEventListener('offline', publish);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', publish);
      hide();
    };
  }, [uid, enabled]);
}
