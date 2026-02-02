import { num } from "../../utils/validators.js";

export function normalizeDataset(ds){
  const rows = Array.isArray(ds?.rows) ? ds.rows : [];
  return rows.map(r=>({
    id: r.id ?? cryptoRandom(),
    type: String(r.type ?? ""),
    city: String(r.city ?? ""),
    area_m2: num(r.area_m2, 0),
    price_czk: num(r.price_czk, 0),
    tag: String(r.tag ?? "")
  }));
}

export function filterRows(rows, q, type, city){
  const qq = (q || "").trim().toLowerCase();
  return rows.filter(r=>{
    if(type && type !== "all" && r.type !== type) return false;
    if(city && city !== "all" && r.city !== city) return false;
    if(!qq) return true;
    const blob = `${r.id} ${r.type} ${r.city} ${r.area_m2} ${r.price_czk} ${r.tag}`.toLowerCase();
    return blob.includes(qq);
  });
}

export function stats(rows){
  const count = rows.length;
  const avgPrice = count ? rows.reduce((s,r)=> s+r.price_czk,0)/count : 0;
  const avgArea = count ? rows.reduce((s,r)=> s+r.area_m2,0)/count : 0;

  const byType = {};
  for(const r of rows) byType[r.type] = (byType[r.type] ?? 0) + 1;

  return { count, avgPrice, avgArea, byType };
}

function cryptoRandom(){
  try{
    return crypto.getRandomValues(new Uint32Array(1))[0];
  }catch{
    return Math.floor(Math.random()*1e9);
  }
}
