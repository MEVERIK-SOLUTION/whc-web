import { el } from "../../utils/dom.js";
import { fmtCzk, fmtNum } from "../../utils/format.js";
import { State } from "../../state.js";
import { BarChart } from "../../components/charts.js";
import { normalizeDataset, filterRows, stats } from "./model.js";

export async function ExplorerApp(){
  const cur = State.get();
  let dataset = cur.explorer?.dataset;

  if(!dataset){
    const res = await fetch("./src/data/dataset.sample.json");
    dataset = await res.json();
    State.patch({ explorer: { dataset } });
  }

  let rows = normalizeDataset(dataset);
  let view = rows;

  const root = el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "WHC Data Explorer"),
      el("p", {class:"small"}, "Dashboard: vyhledávání, filtry, tabulka, mini-graf. Import/Export datasetu (JSON)."),
      el("div", {class:"grid cols3", style:"margin-top:10px"}, [
        field("Vyhledat", el("input", {class:"input", placeholder:"Praha / dum / 140 / …", id:"q"})),
        field("Typ", selectOf("type", ["all", ...uniq(rows.map(r=>r.type))])),
        field("Město", selectOf("city", ["all", ...uniq(rows.map(r=>r.city))])),
      ]),
      el("div", {class:"btnRow", style:"margin-top:10px"}, [
        el("button", {class:"btn", onClick:()=> importDataset()}, "Import datasetu"),
        el("button", {class:"btn", onClick:()=> exportDataset()}, "Export datasetu"),
        el("button", {class:"btn danger", onClick:()=> resetSample()}, "Reset na sample"),
      ]),
      el("div", {class:"grid cols2", style:"margin-top:14px"}, [
        el("div", {id:"stats"}),
        el("div", {id:"chart"})
      ]),
      el("div", {class:"card", style:"margin-top:14px"}, [
        el("div", {class:"cardBody"}, [
          el("h3", {class:"cardTitle"}, "Tabulka"),
          el("div", {class:"tableWrap", style:"margin-top:10px"}, el("div", {id:"tableMount"}))
        ])
      ])
    ])
  ]);

  const qEl = root.querySelector("#q");
  const typeEl = root.querySelector('select[name="type"]');
  const cityEl = root.querySelector('select[name="city"]');

  const refresh = ()=>{
    view = filterRows(rows, qEl.value, typeEl.value, cityEl.value);
    render();
  };

  qEl.addEventListener("input", refresh);
  typeEl.addEventListener("change", refresh);
  cityEl.addEventListener("change", refresh);

  function render(){
    const s = stats(view);

    const statsNode = el("div", {class:"card"}, [
      el("div", {class:"cardBody"}, [
        el("h3", {class:"cardTitle"}, "Přehled"),
        el("div", {class:"grid", style:"grid-template-columns:1fr 1fr; gap:10px; margin-top:10px"}, [
          metric("Záznamů", String(s.count)),
          metric("Prům. cena", fmtCzk(s.avgPrice)),
          metric("Prům. plocha", `${fmtNum(s.avgArea,0)} m²`),
          metric("Filtry", `${typeEl.value}/${cityEl.value}`),
        ])
      ])
    ]);
    root.querySelector("#stats").innerHTML = "";
    root.querySelector("#stats").appendChild(statsNode);

    const entries = Object.entries(s.byType).sort((a,b)=> b[1]-a[1]).slice(0, 8);
    const chartNode = el("div", {class:"card"}, [
      el("div", {class:"cardBody"}, [
        el("h3", {class:"cardTitle"}, "Rozdělení podle typu"),
        entries.length ? BarChart({data: entries.map(([label,value])=>({label, value}))}) : el("div", {class:"small"}, "Bez dat.")
      ])
    ]);
    root.querySelector("#chart").innerHTML = "";
    root.querySelector("#chart").appendChild(chartNode);

    root.querySelector("#tableMount").innerHTML = "";
    root.querySelector("#tableMount").appendChild(table(view));
  }

  function exportDataset(){
    const payload = { meta: dataset.meta ?? {name:"WHC Dataset"}, rows };
    download("whc-dataset.json", JSON.stringify(payload, null, 2));
    window.WHC.toast.show("Export", "Soubor whc-dataset.json stažen.");
  }

  function importDataset(){
    const input = el("input", {type:"file", accept:"application/json"});
    input.addEventListener("change", async ()=>{
      const file = input.files?.[0];
      if(!file) return;
      try{
        const parsed = JSON.parse(await file.text());
        dataset = parsed;
        rows = normalizeDataset(parsed);
        State.patch({ explorer: { dataset: parsed } });

        typeEl.innerHTML = "";
        ["all", ...uniq(rows.map(r=>r.type))].forEach(v=> typeEl.appendChild(el("option",{value:v},v)));
        cityEl.innerHTML = "";
        ["all", ...uniq(rows.map(r=>r.city))].forEach(v=> cityEl.appendChild(el("option",{value:v},v)));

        typeEl.value = "all"; cityEl.value="all"; qEl.value="";
        refresh();
        window.WHC.toast.show("Import", "Dataset načten.");
      }catch{
        window.WHC.toast.show("Chyba", "Neplatný dataset JSON.");
      }
    });
    input.click();
  }

  async function resetSample(){
    const res = await fetch("./src/data/dataset.sample.json");
    dataset = await res.json();
    rows = normalizeDataset(dataset);
    State.patch({ explorer: { dataset } });

    typeEl.innerHTML = "";
    ["all", ...uniq(rows.map(r=>r.type))].forEach(v=> typeEl.appendChild(el("option",{value:v},v)));
    cityEl.innerHTML = "";
    ["all", ...uniq(rows.map(r=>r.city))].forEach(v=> cityEl.appendChild(el("option",{value:v},v)));

    typeEl.value="all"; cityEl.value="all"; qEl.value="";
    refresh();
    window.WHC.toast.show("Reset", "Vráceno na sample dataset.");
  }

  render();
  return root;
}

function field(label, input){
  return el("div", {class:"field"}, [ el("label", {}, label), input ]);
}

function selectOf(name, values){
  return el("select", {class:"select", name}, values.map(v=> el("option",{value:v},v)));
}

function uniq(arr){
  return [...new Set(arr.filter(Boolean))].sort((a,b)=> a.localeCompare(b,"cs"));
}

function metric(label, value){
  return el("div", {class:"card", style:"background:rgba(11,18,32,.02)"}, [
    el("div", {class:"cardBody"}, [
      el("div", {class:"small"}, label),
      el("b", {}, value)
    ])
  ]);
}

function table(rows){
  return el("table", {}, [
    el("thead", {}, el("tr", {}, [
      el("th", {}, "ID"),
      el("th", {}, "Typ"),
      el("th", {}, "Město"),
      el("th", {}, "Plocha"),
      el("th", {}, "Cena"),
      el("th", {}, "Tag"),
    ])),
    el("tbody", {}, rows.map(r=> el("tr", {}, [
      el("td", {}, String(r.id)),
      el("td", {}, r.type),
      el("td", {}, r.city),
      el("td", {}, `${fmtNum(r.area_m2,0)} m²`),
      el("td", {}, fmtCzk(r.price_czk)),
      el("td", {}, r.tag),
    ])))
  ]);
}

function download(name, text){
  const blob = new Blob([text], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
