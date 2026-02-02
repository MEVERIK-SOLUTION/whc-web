import { el } from "../utils/dom.js";

export function renderFooter(root){
  root.className = "footer";
  const year = new Date().getFullYear();
  root.innerHTML = "";
  root.appendChild(el("div", {class:"footerInner"}, [
    el("div", {}, [
      el("b", {}, "WHC"),
      el("div", {class:"small"}, `© ${year} WHC. Data-first web & apps.`),
    ]),
    el("div", {class:"small"}, "Bez backendu • Staticky hostovatelné • Netlify/Vercel ready")
  ]));
}
