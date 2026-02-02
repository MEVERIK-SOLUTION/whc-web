import { el } from "../utils/dom.js";

export function openModal({title, contentNode}){
  const root = document.getElementById("modalRoot");
  root.innerHTML = "";

  const close = ()=> root.innerHTML = "";

  const modal = el("div", {class:"modalBackdrop", onClick:(e)=>{ if(e.target.classList.contains("modalBackdrop")) close(); }}, [
    el("div", {class:"modal"}, [
      el("div", {class:"modalTop"}, [
        el("b", {}, title ?? "Detail"),
        el("button", {class:"btn ghost", onClick:close}, "Zavřít")
      ]),
      el("div", {class:"cardBody"}, [contentNode])
    ])
  ]);

  root.appendChild(modal);
  return { close };
}
