import { num, clamp } from "../../utils/validators.js";

export function computeNzuQuick(input){
  const area = clamp(num(input.area, 120), 20, 2000);
  const before = clamp(num(input.before, 180), 50, 600);
  const after = clamp(num(input.after, 90), 20, 400);
  const measures = input.measures || [];
  const heatPump = measures.includes("hp");
  const pv = measures.includes("pv");
  const insulation = measures.includes("ins");
  const windows = measures.includes("win");

  const savingPct = clamp((before - after) / before, 0, 0.9);
  const energySaved = area * before * savingPct;

  let score = 0;
  if(insulation) score += 25;
  if(windows) score += 12;
  if(heatPump) score += 22;
  if(pv) score += 18;
  score += Math.round(savingPct * 30);

  const base = 80_000 + score * 8_000;
  const cap = 1_200_000;
  const estimate = Math.min(cap, Math.max(60_000, base));

  const checklist = [
    {t:"Vstupní stav domu popsaný (foto / konstrukce / plochy)", ok:false},
    {t:"Navržená opatření (obal + technologie)", ok:false},
    {t:"Rozpočet a harmonogram", ok:false},
    {t:"Doklady k vlastnictví / účelu užívání", ok:false},
    {t:"Příprava podkladů pro žádost + archivace", ok:false},
  ];

  return {
    estimate,
    savingPct,
    energySaved,
    score,
    notes: [
      "Toto je orientační scénářový výpočet pro UX – pravidla NZÚ se v čase mění.",
      "Účel: rychle porovnat varianty a vygenerovat checklist podkladů."
    ],
    checklist
  };
}
