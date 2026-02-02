import { el } from "../../utils/dom.js";
import { fmtCzk } from "../../utils/format.js";
import { computeReality } from "./model.js";
import { State } from "../../state.js";
import { openModal } from "../../components/modal.js";

export async function RealityApp(){
  const st = State.get();

  const form = el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "WHC Reality Calculator"),
      el("p", {class:"small"}, "Odhad + rozmezí. Import/Export JSON pro týmovou práci. Metodiku upravíš v model.js."),
      el("div", {class:"split", style:"margin-top:10px"}, [
        el("div", {}, [
          fieldSelect("Typ", "type", [
            ["byt","Byt"],["dum","Dům"],["pozemek","Pozemek"],["komerce","Komerce"]
          ], "byt"),
          field("Plocha (m²)", "area", "120"),
          field("Pozemek (m²)", "land", "650"),
          field("Počet místností", "rooms", "4"),
          fieldSelect("Stav", "condition", [
            ["new","Novostavba"],["good","Dobrý"],["avg","Průměr"],["bad","Špatný"]
          ], "good"),
          field("Index lokality (0.4–2.2)", "cityIndex", "1.00"),
          el("div", {class:"btnRow", style:"margin-top:10px"}, [
            el("button", {class:"btn primary", onClick:()=> run()}, "Spočítat"),
            el("button", {class:"btn", onClick:()=> exportJSON()}, "Export JSON"),
            el("button", {class:"btn", onClick:()=> importJSON()}, "Import JSON"),
          ]),
          el("div", {class:"small", style:"margin-top:10px"}, "Tip: ukládej JSONy po nemovitosti/pozemku a sdílej přes GitHub.")
        ]),
        el("div", {id:"out"}, [
          resultCard(null),
          historyCard(st.reality?.history ?? [], (item)=> showDetail(item))
        ])
      ])
    ])
  ]);

  function getInput(){
    const get = (name)=> form.querySelector(`[name="${name}"]`)?.value ?? "";
    return {
      type: get("type"),
      area: get("area"),
      land: get("land"),
      rooms: get("rooms"),
      condition: get("condition"),
      cityIndex: get("cityIndex"),
    };
  }

  function run(){
    const input = getInput();
    const res = computeReality(input);

    const item = { ts: Date.now(), input, res };

    const cur = State.get();
    const history = [item, ...(cur.reality?.history ?? [])].slice(0, 20);
    State.patch({reality:{history}});

    const out = form.querySelector("#out");
    out.innerHTML = "";
    out.appendChild(resultCard(item));
    out.appendChild(historyCard(history, (x)=> showDetail(x)));

    window.WHC.toast.show("Hotovo", `Odhad: ${fmtCzk(res.estimate)}`);
  }

  function exportJSON(){
    const payload = {
      app: "whc_reality_v1",
      exported_at: new Date().toISOString(),
      data: State.get().reality?.history?.[0] ?? { input: getInput() }
    };
    download("whc-reality.json", JSON.stringify(payload, null, 2));
    window.WHC.toast.show("Export", "Soubor whc-reality.json stažen.");
  }

  function importJSON(){
    const input = el("input", {type:"file", accept:"application/json"});
    input.addEventListener("change", async ()=>{
      const file = input.files?.[0];
      if(!file) return;
      const text = await file.text();
      try{
        const parsed = JSON.parse(text);
        const data = parsed.data?.input ?? parsed.input ?? parsed;
        setForm(data);
        window.WHC.toast.show("Import", "Data nahrána do formuláře.");
      }catch{
        window.WHC.toast.show("Chyba", "Neplatný JSON.");
      }
    });
    input.click();
  }

  function setForm(data){
    for(const [k,v] of Object.entries(data || {})){
      const n = form.querySelector(`[name="${k}"]`);
      if(n) n.value = String(v);
    }
  }

  function showDetail(item){
    const content = el("div", {}, [
      el("div", {class:"badge"}, `Odhad: ${fmtCzk(item.res.estimate)}`),
      el("div", {class:"small", style:"margin-top:10px"}, "Vstupy"),
      el("pre", {style:"white-space:pre-wrap; font-family:var(--mono); font-size:.9rem; border:1px solid var(--stroke); padding:10px; border-radius:14px; background:rgba(11,18,32,.02)"}, JSON.stringify(item.input, null, 2)),
      el("div", {class:"small", style:"margin-top:10px"}, "Výstup"),
      el("pre", {style:"white-space:pre-wrap; font-family:var(--mono); font-size:.9rem; border:1px solid var(--stroke); padding:10px; border-radius:14px; background:rgba(11,18,32,.02)"}, JSON.stringify(item.res, null, 2)),
    ]);
    openModal({title:"Detail výpočtu", contentNode: content});
  }

  return form;
}

function field(label, name, placeholder=""){
  return el("div", {class:"field"}, [
    el("label", {}, label),
    el("input", {class:"input", name, placeholder, inputmode:"decimal"})
  ]);
}

function fieldSelect(label, name, opts, def){
  const s = el("select", {class:"select", name}, opts.map(([v,t])=> el("option", {value:v}, t)));
  s.value = def;
  return el("div", {class:"field"}, [el("label", {}, label), s]);
}

function resultCard(item){
  if(!item){
    return el("div", {class:"card"}, [
      el("div", {class:"cardBody"}, [
        el("h3", {class:"cardTitle"}, "Výsledek"),
        el("p", {class:"small"}, "Zadej údaje a klikni Spočítat.")
      ])
    ]);
  }
  const {res} = item;
  return el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "Výsledek odhadu"),
      el("div", {class:"badge"}, `Odhad: ${fmtCzk(res.estimate)}`),
      el("div", {class:"small", style:"margin-top:6px"}, `Rozmezí: ${fmtCzk(res.range.low)} – ${fmtCzk(res.range.high)}`),
      el("hr"),
      el("div", {class:"small"}, "Faktory (pro kontrolu):"),
      el("div", {class:"small", style:"margin-top:6px"}, res.explain.map(x=>`${x.k}: ${x.v}`).join(" • "))
    ])
  ]);
}

function historyCard(history, onPick){
  return el("div", {class:"card", style:"margin-top:14px"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "Historie (posledních 20)"),
      history.length ? el("div", {class:"tableWrap", style:"margin-top:10px"}, [
        table(history, onPick)
      ]) : el("p", {class:"small"}, "Zatím prázdné.")
    ])
  ]);
}

function table(items, onPick){
  const t = el("table", {}, [
    el("thead", {}, el("tr", {}, [
      el("th", {}, "Čas"),
      el("th", {}, "Typ"),
      el("th", {}, "Odhad"),
      el("th", {}, "Akce"),
    ])),
    el("tbody", {}, items.map(it=>{
      const d = new Date(it.ts);
      return el("tr", {}, [
        el("td", {}, d.toLocaleString("cs-CZ")),
        el("td", {}, it.input.type),
        el("td", {}, fmtCzk(it.res.estimate)),
        el("td", {}, el("button", {class:"btn", onClick:()=> onPick(it)}, "Detail"))
      ]);
    }))
  ]);
  return t;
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
