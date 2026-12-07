import * as sdk from 'firebase/database';
import { auth, firebaseConfig } from './firebase.js';
import { createRestDatabase } from './databaseRest.js';

export { ref, push, serverTimestamp } from 'firebase/database';
export function usesHttpsDatabase() {
  try { return sessionStorage.getItem('study-https-database') === 'true'; }
  catch { return false; }
}
export function enableHttpsDatabase() {
  try { sessionStorage.setItem('study-https-database', 'true'); return true; }
  catch { return false; }
}
const rest = createRestDatabase({
  baseURL: firebaseConfig.databaseURL,
  relayURL: '/api/study-database',
  getToken: () => auth.currentUser?.getIdToken(),
});
const pathOf = reference => decodeURIComponent(new URL(reference.toString()).pathname.slice(1));
const connectionListeners = new Set();
let connected = false;
function connection(value) {
  if (connected === value) return;
  connected = value;
  connectionListeners.forEach(callback => callback({ val: () => value }));
}
export const get = reference => usesHttpsDatabase() ? rest.get(pathOf(reference)) : sdk.get(reference);
export async function set(reference, value) {
  if (!usesHttpsDatabase()) return sdk.set(reference, value);
  await rest.write(pathOf(reference), value);
}
export async function update(reference, value) {
  if (!usesHttpsDatabase()) return sdk.update(reference, value);
  await rest.write(pathOf(reference), value, 'PATCH');
}
export const remove = reference => usesHttpsDatabase() ? rest.write(pathOf(reference), undefined, 'DELETE') : sdk.remove(reference);
export const runTransaction = (reference, updater, options) => usesHttpsDatabase()
  ? rest.transaction(pathOf(reference), updater) : sdk.runTransaction(reference, updater, options);

export function onValue(reference, callback, onError) {
  if (!usesHttpsDatabase()) return sdk.onValue(reference, callback, onError);
  const path = pathOf(reference);
  if (path === '.info/connected') {
    connectionListeners.add(callback);
    callback({ val: () => connected });
    return () => connectionListeners.delete(callback);
  }
  let stopped = false, timer, busy = false, lastValue;
  const controller = new AbortController();
  const poll = async () => {
    if (stopped || busy) return;
    busy = true;
    clearTimeout(timer);
    try {
      const result = await rest.get(path, controller.signal);
      if (stopped) return;
      connection(true);
      const value = JSON.stringify(result.val());
      if (value !== lastValue) { lastValue = value; callback(result); }
    } catch (error) {
      if (stopped) return;
      connection(false);
      onError?.(error);
      if (error.code === 'PERMISSION_DENIED') { stopped = true; window.removeEventListener('focus', poll); return; }
    } finally {
      busy = false;
      if (!stopped) timer = setTimeout(poll, path.includes('content') || path === 'n3Practice/sets' ? 60000 : 15000);
    }
  };
  window.addEventListener('focus', poll);
  poll();
  return () => { stopped = true; clearTimeout(timer); controller.abort(); window.removeEventListener('focus', poll); };
}
