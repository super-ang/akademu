/** `mm:ss`, or `h:mm:ss` for tests that last an hour or longer. */
export function formatDuration(totalSeconds: number, withHours: boolean): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return withHours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes + hours * 60)}:${pad(seconds)}`;
}
