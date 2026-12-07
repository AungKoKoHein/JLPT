const SESSION_MILLISECONDS = 7 * 24 * 60 * 60 * 1000;

// undefined aborts the transaction; null removes only a still-expired slot.
export function releaseExpiredDeviceSlot(current, now) {
  if (current && current.startedAt <= now - SESSION_MILLISECONDS) return null;
  return undefined;
}
