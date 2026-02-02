import { el } from "../utils/dom.js";

export async function ContactPage(){
  const form = el("div", {class:"card"}, [
    el("div", {class:"cardBody"}, [
      el("h1", {class:"h1"}, "Kontakt / demo"),
      el("p", {class:"lead"}, "Šablona kontaktu (bez backendu). Při skutečném nasazení připojíme formulář na e-mail/CRM."),
      el("div", {class:"grid cols2", style:"margin-top:10px"}, [
        el("div", {}, [
          field("Jméno", el("input", {class:"input", placeholder:"Jméno"})),
          field("E-mail", el("input", {class:"input", placeholder:"email@domena.cz"})),
          field("Zpráva", el("textarea", {class:"textarea", placeholder:"Co potřebujete spočítat / postavit / zautomatizovat?"})),
          el("button", {class:"btn primary", onClick:()=> window.WHC.toast.show("Odeslání", "Tahle demo šablona nic neposílá (bez backendu).")}, "Odeslat (demo)")
        ]),
        el("div", {class:"card", style:"border-style:dashed"}, [
          el("div", {class:"cardBody"}, [
            el("h3", {class:"cardTitle"}, "WHC"),
            el("p", {class:"small"}, "Energie • Dotace • Reality • Aplikace"),
            el("hr"),
            el("div", {class:"small"}, "E-mail: info@whc.cz (uprav)"),
            el("div", {class:"small"}, "Tel: +420 … (uprav)"),
            el("div", {class:"small"}, "Město: … (uprav)")
          ])
        ])
      ])
    ])
  ]);

  return el("div", {}, [form]);
}

function field(label, input){
  return el("div", {class:"field"}, [
    el("label", {}, label),
    input
  ]);
}
