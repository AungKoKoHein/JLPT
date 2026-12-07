const SESSION_MILLISECONDS = 7 * 24 * 60 * 60 * 1000;

// Firebase may invoke a transaction with null before loading the server value.
// Return null to let it check the server hash and retry with the actual slot.
// undefined aborts immediately and would leave an uncached expired slot intact.
export function releaseExpiredDeviceSlot(current, now) {
  if (current === null || current?.startedAt <= now - SESSION_MILLISECONDS) return null;
  return undefined;
}
