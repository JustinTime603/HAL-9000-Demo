import { plain } from "./plain.js";
const can3d = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
if (location.hash === "#simple" || !can3d()) { document.getElementById("fab3d")?.remove(); plain(); }
else import("./kantoor.js").then((hall) => hall.onSimple(plain)).catch(() => { document.getElementById("fab3d")?.remove(); plain(); });
