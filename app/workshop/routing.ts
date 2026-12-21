export function nextBackend(
  last: number, secondOnline: boolean
) {
  const next = (last + 1) % 3;
  if (next === 1 && !secondOnline) return 2;
  return next;
}
