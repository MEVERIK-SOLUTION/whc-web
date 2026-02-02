export function fmtCzk(n){
  const v = Number(n);
  if(!Number.isFinite(v)) return "–";
  return v.toLocaleString("cs-CZ") + " Kč";
}
export function fmtNum(n, digits=2){
  const v = Number(n);
  if(!Number.isFinite(v)) return "–";
  return v.toLocaleString("cs-CZ", {maximumFractionDigits:digits});
}
