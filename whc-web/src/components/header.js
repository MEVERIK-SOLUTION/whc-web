import { el } from "../utils/dom.js";

export function renderHeader(root){
  root.className = "topbar";
  const inner = el("div", {class:"topbarInner"}, [
    el("a", {class:"brand", href:"#/"}, [
      el("div", {class:"brandMark", "aria-hidden":"true"}),
      el("div", {class:"brandText"}, [
        el("b", {}, "WHC"),
        el("span", {}, "energie • dotace • reality • aplikace")
      ])
    ]),
    el("nav", {class:"nav", "aria-label":"Navigace"}, [
      navPill("Domů", "#/"),
      navPill("Aplikace", "#/apps"),
      navPill("O WHC", "#/about"),
      navPill("Kontakt", "#/contact"),
    ])
  ]);
  root.innerHTML = "";
  root.appendChild(inner);
}

function navPill(label, href){
  return el("a", {class:"pill", href, "data-nav":"1"}, [
    el("span", {}, label)
  ]);
}
