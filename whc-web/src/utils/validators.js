export function clamp(n, a, b){
  const x = Number(n);
  if(!Number.isFinite(x)) return a;
  return Math.max(a, Math.min(b, x));
}
export function num(n, fallback=0){
  const x = Number(n);
  return Number.isFinite(x) ? x : fallback;
}
