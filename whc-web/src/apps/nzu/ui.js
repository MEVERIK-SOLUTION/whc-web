import { el } from "../../utils/dom.js";
import { fmtCzk, fmtNum } from "../../utils/format.js";
import { computeNzuQuick } from "./model.js";
import { State } from "../../state.js";
import { openModal } from "../../components/modal.js";

export async function NzuApp(){
  const st = State.get();

  const root = el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "NZÚ / Oprav dům po babičce – Quick Estimator"),
      el("p", {class:"small"}, "Scénáře + checklist. (Orientační UX model – pravidla uprav podle aktuálních podmínek.)"),
      el("div", {class:"split", style:"margin-top:10px"}, [
        el("div", {}, [
          field("Podlahová plocha (m²)", "area", "140"),
          field("Spotřeba před (kWh/m²/rok)", "before", "180"),
          field("Spotřeba po (kWh/m²/rok)", "after", "90"),
          measuresField(),
          el("div", {class:"btnRow", style:"margin-top:10px"}, [
            el("button", {class:"btn primary", onClick:()=> run()}, "Spočítat scénář"),
            el("button", {class:"btn", onClick:()=> exportJSON()}, "Export JSON"),
          ]),
        ]),
        el("div", {id:"out"}, [
          hintCard(),
          historyCard(st.nzu?.history ?? [], (item)=> showDetail(item))
        ])
      ])
    ])
  ]);

  function getInput(){
    const get = (name)=> root.querySelector(`[name="${name}"]`)?.value ?? "";
    const measures = [...root.querySelectorAll(`[name="measures"]:checked`)].map(x=>x.value);
    return { area: get("area"), before: get("before"), after: get("after"), measures };
  }

  function run(){
    const input = getInput();
    const res = computeNzuQuick(input);

    const item = { ts: Date.now(), input, res };
    const cur = State.get();
    const history = [item, ...(cur.nzu?.history ?? [])].slice(0, 20);
    State.patch({nzu:{history}});

    const out = root.querySelector("#out");
    out.innerHTML = "";
    out.appendChild(resultCard(item));
    out.appendChild(historyCard(history, (x)=> showDetail(x)));

    window.WHC.toast.show("Scénář", `Orientačně: ${fmtCzk(res.estimate)}`);
  }

  function exportJSON(){
    const payload = {
      app: "whc_nzu_quick_v1",
      exported_at: new Date().toISOString(),
      data: State.get().nzu?.history?.[0] ?? { input: getInput() }
    };
    download("whc-nzu-scenario.json", JSON.stringify(payload, null, 2));
    window.WHC.toast.show("Export", "Soubor whc-nzu-scenario.json stažen.");
  }

  function showDetail(item){
    const content = el("div", {}, [
      el("div", {class:"badge"}, `Orientačně: ${fmtCzk(item.res.estimate)}`),
      el("div", {class:"small", style:"margin-top:10px"}, `Úspora: ${(item.res.savingPct*100).toFixed(1)}% • Ušetřeno: ${fmtNum(item.res.energySaved,0)} kWh/rok`),
      el("hr"),
      el("b", {}, "Checklist (demo)"),
      el("ul", {style:"margin:10px 0 0; padding-left:18px"}, item.res.checklist.map(c=> el("li", {class:"small"}, c.t))),
      el("hr"),
      el("div", {class:"small"}, "JSON"),
      el("pre", {style:"white-space:pre-wrap; font-family:var(--mono); font-size:.9rem; border:1px solid var(--stroke); padding:10px; border-radius:14px; background:rgba(11,18,32,.02)"}, JSON.stringify(item, null, 2))
    ]);
    openModal({title:"Detail scénáře", contentNode: content});
  }

  return root;
}

function field(label, name, placeholder=""){
  return el("div", {class:"field"}, [ el("label", {}, label), el("input", {class:"input", name, placeholder, inputmode:"decimal"}) ]);
}

function measuresField(){
  const options = [
    ["ins","Zateplení obálky"],
    ["win","Okna/dveře"],
    ["hp","Tepelné čerpadlo"],
    ["pv","Fotovoltaika"],
  ];
  return el("div", {class:"field"}, [
    el("label", {}, "Opatření"),
    el("div", {class:"grid", style:"grid-template-columns:1fr 1fr; gap:10px"}, options.map(([v,t])=>{
      return el("label", {class:"pill", style:"justify-content:flex-start; cursor:pointer"}, [
        el("input", {type:"checkbox", name:"measures", value:v}),
        el("span", {}, t)
      ]);
    }))
  ]);
}

function hintCard(){
  return el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "Výsledek"),
      el("p", {class:"small"}, "Zvol opatření a spočítej scénář. Výstup je UX model – pravidla dotací se v čase mění.")
    ])
  ]);
}

function resultCard(item){
  const r = item.res;
  return el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "Orientační scénář"),
      el("div", {class:"badge"}, `Odhad podpory: ${fmtCzk(r.estimate)}`),
      el("div", {class:"small", style:"margin-top:6px"}, `Úspora: ${(r.savingPct*100).toFixed(1)}% • Ušetřeno: ${fmtNum(r.energySaved,0)} kWh/rok • Skóre: ${r.score}`),
      el("hr"),
      el("div", {class:"small"}, "Poznámky:"),
      el("ul", {style:"margin:8px 0 0; padding-left:18px"}, r.notes.map(n=> el("li", {class:"small"}, n)))
    ])
  ]);
}

function historyCard(history, onPick){
  return el("div", {class:"card", style:"margin-top:14px"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, "Historie scénářů"),
      history.length ? el("div", {class:"tableWrap", style:"margin-top:10px"}, [
        el("table", {}, [
          el("thead", {}, el("tr", {}, [
            el("th", {}, "Čas"),
            el("th", {}, "Odhad"),
            el("th", {}, "Úspora"),
            el("th", {}, "Akce"),
          ])),
          el("tbody", {}, history.map(it=>{
            const d = new Date(it.ts);
            return el("tr", {}, [
              el("td", {}, d.toLocaleString("cs-CZ")),
              el("td", {}, fmtCzk(it.res.estimate)),
              el("td", {}, `${(it.res.savingPct*100).toFixed(1)}%`),
              el("td", {}, el("button", {class:"btn", onClick:()=> onPick(it)}, "Detail")),
            ]);
          }))
        ])
      ]) : el("p", {class:"small"}, "Zatím prázdné.")
    ])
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
