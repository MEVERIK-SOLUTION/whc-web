import { el } from "../utils/dom.js";

/** Minimal inline SVG bar chart (no libraries). */
export function BarChart({data, height=120}){
  const w = 520;
  const h = height;
  const pad = 24;
  const max = Math.max(...data.map(d=>d.value), 1);
  const barW = (w - pad*2) / Math.max(1, data.length);

  const bars = data.map((d,i)=>{
    const bh = (h - pad*2) * (d.value / max);
    const x = pad + i*barW + 6;
    const y = h - pad - bh;
    const bw = Math.max(8, barW - 12);
    return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" ry="8" fill="rgba(14,165,164,.55)"></rect>`;
  }).join("");

  const labels = data.map((d,i)=>{
    const x = pad + i*barW + barW/2;
    return `<text x="${x}" y="${h-8}" text-anchor="middle" font-size="11" fill="rgba(85,97,118,.95)">${escapeXml(d.label)}</text>`;
  }).join("");

  const svg = `
  <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Graf">
    ${bars}
    ${labels}
  </svg>`;

  return el("div", {class:"spark", html: svg});
}

function escapeXml(s){
  return String(s).replace(/[<>&"]/g, c=>({ "<":"&lt;", ">":"&gt;", "&":"&amp;", """:"&quot;" }[c]));
}
