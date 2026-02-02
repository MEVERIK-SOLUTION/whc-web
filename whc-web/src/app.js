import { renderHeader } from "./components/header.js";
import { renderFooter } from "./components/footer.js";
import { createRouter } from "./router.js";
import { Toast } from "./components/toast.js";

const headerEl = document.getElementById("appHeader");
const mainEl = document.getElementById("appMain");
const footerEl = document.getElementById("appFooter");

renderHeader(headerEl);
renderFooter(footerEl);

const router = createRouter(mainEl);
router.start();

window.WHC = {
  toast: Toast,
};
