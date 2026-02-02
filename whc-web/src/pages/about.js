import { el } from "../utils/dom.js";

export async function AboutPage(){
  return el("div", {}, [
    el("div", {class:"card"}, [
      el("div", {class:"cardBody"}, [
        el("h1", {class:"h1"}, "O WHC"),
        el("p", {class:"lead"}, "Jsme WHC. Propojujeme energetiku, dotace, reality a software do nástrojů, které dávají lidem reálná čísla a jasné rozhodnutí."),
        el("hr"),
        el("div", {class:"grid cols2"}, [
          block("Co děláme", "Interaktivní kalkulačky, datové dashboardy, výpočetní enginy (geometrie/energetika/dotace), AI asistenty a srozumitelné výstupy."),
          block("Jak vypadá výsledný web", "Čistý, světlý, čitelný. Bublinové volby, karty, krokové průvodce, exporty, sdílení přes URL.")
        ])
      ])
    ])
  ]);
}

function block(t, d){
  return el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, t),
      el("p", {class:"small"}, d)
    ])
  ]);
}
