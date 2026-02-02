import { num, clamp } from "../../utils/validators.js";

const typeMultipliers = {
  byt: 1.00,
  dum: 1.06,
  pozemek: 0.92,
  komerce: 1.10,
};

export function computeReality(input){
  const type = input.type || "byt";
  const area = clamp(num(input.area, 0), 0, 20000);
  const land = clamp(num(input.land, 0), 0, 200000);
  const rooms = clamp(num(input.rooms, 2), 0, 20);
  const condition = input.condition || "good"; // new|good|avg|bad
  const cityIndex = clamp(num(input.cityIndex, 1.0), 0.4, 2.2);

  // Base assumptions (demo): change later
  const basePerM2 = num(input.basePerM2, 95000);

  const conditionFactor = ({
    new: 1.10,
    good: 1.00,
    avg: 0.90,
    bad: 0.78,
  })[condition] ?? 1.0;

  const typeFactor = typeMultipliers[type] ?? 1.0;

  // Land effect
  const landPerM2 = (type === "pozemek") ? num(input.landPerM2, 3500) : num(input.landPerM2, 1800);

  const builtValue = area * basePerM2 * conditionFactor * typeFactor * cityIndex;

  let landValue = 0;
  if(type === "dum" || type === "pozemek"){
    landValue = land * landPerM2 * cityIndex;
  }

  // Room premium
  const roomFactor = 1 + Math.min(0.12, rooms * 0.012);

  const estimate = (builtValue + landValue) * roomFactor;

  const low = estimate * 0.92;
  const high = estimate * 1.08;

  const explain = [
    {k:"Typ", v:type},
    {k:"Plocha", v:`${area} m²`},
    {k:"Pozemek", v:`${land} m²`},
    {k:"Stav", v:condition},
    {k:"Index lokality", v:cityIndex.toFixed(2)},
  ];

  return {
    estimate,
    range: { low, high },
    explain,
    assumptions: { basePerM2, landPerM2 }
  };
}
