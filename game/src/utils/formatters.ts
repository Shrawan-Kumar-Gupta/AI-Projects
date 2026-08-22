export function formatRaceTime(seconds: number): string {
  if (isNaN(seconds) || seconds <= 0) return '00:00.00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.floor((seconds % 1) * 100);

  const formattedMins = String(mins).padStart(2, '0');
  const formattedSecs = String(secs).padStart(2, '0');
  const formattedMillis = String(millis).padStart(2, '0');

  return `${formattedMins}:${formattedSecs}.${formattedMillis}`;
}

export function formatCoins(amount: number): string {
  return amount.toLocaleString();
}
