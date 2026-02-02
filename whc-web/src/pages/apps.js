import { el } from "../utils/dom.js";
import { RealityApp } from "../apps/reality/ui.js";
import { NzuApp } from "../apps/nzu/ui.js";
import { ExplorerApp } from "../apps/explorer/ui.js";

export async function AppsPage(){
  const tabs = [
    {id:"reality", label:"Reality kalkulátor"},
    {id:"nzu", label:"NZÚ scénáře"},
    {id:"explorer", label:"Data Explorer"},
  ];

  const root = el("div", {}, [
    el("div", {class:"card"}, [
      el("div", {class:"cardBody"}, [
        el("h1", {class:"h1"}, "Aplikace WHC"),
        el("p", {class:"lead"}, "Jednostránkový web s aplikacemi: import/export JSON, historie výpočtů, dashboardy."),
        el("div", {class:"appTabs", id:"appTabs"})
      ])
    ]),
    el("div", {id:"appMount", style:"margin-top:14px"})
  ]);

  const tabsEl = root.querySelector("#appTabs");
  const mount = root.querySelector("#appMount");

  let active = (new URLSearchParams((location.hash.split("?")[1] || ""))).get("tab") || "reality";

  function setTab(id){
    active = id;
    tabsEl.innerHTML = "";
    tabs.forEach(t=>{
      const a = el("a", {
        class: "pill" + (t.id===active ? " active" : ""),
        href: `#/apps?tab=${t.id}`,
        onClick:(e)=>{ e.preventDefault(); history.replaceState(null,"", `#/apps?tab=${t.id}`); renderTab(); }
      }, t.label);
      tabsEl.appendChild(a);
    });
    renderTab();
  }

  async function renderTab(){
    mount.innerHTML = "";
    if(active==="reality") mount.appendChild(await RealityApp());
    if(active==="nzu") mount.appendChild(await NzuApp());
    if(active==="explorer") mount.appendChild(await ExplorerApp());
  }

  setTab(active);
  return root;
}
