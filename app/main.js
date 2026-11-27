// HomeLedger entry — wires the router and the month switcher, then renders.
import { render, initMonthSwitch } from "./views.js";

window.addEventListener("hashchange", render);
initMonthSwitch();
render();
