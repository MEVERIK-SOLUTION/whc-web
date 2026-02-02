import { el } from "../utils/dom.js";

export async function HomePage(){
  const wrap = el("div", {}, [
    el("div", {class:"card"}, [
      el("div", {class:"cardBody"}, [
        el("h1", {class:"h1"}, "WHC. Reálná data pro energii, dotace a reality."),
        el("p", {class:"lead"},
          "Tvoříme weby a interaktivní aplikace, které propojují geometrie → energetiku → dotace → rozhodnutí. Bez chaosu. Bez dojmů."
        ),
        el("div", {class:"btnRow", style:"margin-top:14px"}, [
          el("a", {class:"btn primary", href:"#/apps"}, "Otevřít aplikace"),
          el("a", {class:"btn", href:"#/about"}, "Co je WHC"),
          el("a", {class:"btn", href:"#/contact"}, "Kontakt / demo")
        ])
      ])
    ]),
    el("div", {class:"grid cols3", style:"margin-top:14px"}, [
      feature("Geometrie", "Základní vstupy (plochy, místnosti, otvory) → konzistentní data pro výpočty."),
      feature("Energetika", "Scénáře před/po – přehledně, vysvětlitelně, připravené pro report."),
      feature("Dotace", "NZÚ a Oprav dům po babičce jako scénáře: checklist, export podkladů.")
    ]),
    el("div", {class:"grid cols2", style:"margin-top:14px"}, [
      bigCard("Web + aplikace v jednom", "Jednostránkový web (SPA) hostovatelný staticky. Aplikace běží bez backendu a umí import/export JSON."),
      bigCard("Data Explorer", "Dashboard s filtrováním, vyhledáváním, tabulkou a grafy pro rychlou práci s daty.")
    ])
  ]);
  return wrap;
}

function feature(title, text){
  return el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("div", {class:"badge"}, `● ${title}`),
      el("p", {class:"small"}, text),
    ])
  ]);
}

function bigCard(title, text){
  return el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h3", {class:"cardTitle"}, title),
      el("p", {class:"small"}, text),
    ])
  ]);
}
