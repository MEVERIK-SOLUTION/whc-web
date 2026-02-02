import { HomePage } from "./pages/home.js";
import { AppsPage } from "./pages/apps.js";
import { AboutPage } from "./pages/about.js";
import { ContactPage } from "./pages/contact.js";

const routes = {
  "#/": HomePage,
  "#/apps": AppsPage,
  "#/about": AboutPage,
  "#/contact": ContactPage,
};

export function createRouter(rootEl){
  function setActiveNav(hash){
    document.querySelectorAll("[data-nav]").forEach(a=>{
      const target = a.getAttribute("href");
      a.classList.toggle("active", target === hash || (hash.startsWith("#/apps") && target === "#/apps"));
    });
  }

  async function render(){
    const hash = window.location.hash || "#/";
    const base = hash.split("?")[0];
    const Page = routes[base] || HomePage;
    setActiveNav(base);
    rootEl.innerHTML = "";
    const node = await Page();
    rootEl.appendChild(node);
    window.scrollTo({top:0, behavior:"smooth"});
  }

  function start(){
    window.addEventListener("hashchange", render);
    render();
  }

  return { start };
}
