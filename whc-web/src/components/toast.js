import { el } from "../utils/dom.js";

export const Toast = {
  show(title, message, ms=2600){
    const root = document.getElementById("toastRoot");
    const node = el("div", {class:"toast"}, [
      el("b", {}, title),
      el("div", {class:"small"}, message)
    ]);
    root.appendChild(node);
    setTimeout(()=> node.remove(), ms);
  }
};
