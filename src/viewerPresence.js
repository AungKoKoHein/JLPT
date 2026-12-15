export const PRESENCE_TIMEOUT = 75000;

export function isViewerOnline(sessions, now = Date.now()) {
  return Object.values(sessions || {}).some(session =>
    session?.online === true && Number.isFinite(session.lastSeen) &&
    session.lastSeen <= now + 10000 && session.lastSeen > now - PRESENCE_TIMEOUT);
}
