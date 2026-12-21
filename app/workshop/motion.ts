export function nextPosition(
  current: number, target: number, elapsedMs: number
) {
  const gap = target - current;
  const step = gap * (1 - Math.exp(-elapsedMs / 72));
  if (Math.abs(step) < 0.5 || Math.abs(gap) < 2) {
    return target;
  }
  return current + step;
}
