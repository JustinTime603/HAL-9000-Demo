// The same story without 3D: for a slow laptop, or a browser that can't draw in 3D.
import { STOPS, COUNT, fill } from "./story.js";
import hall from "./hall.jpg";
export function plain(start = 0) {
  const house = document.querySelector(".fabhuis"), h = house.appendChild(document.createElement("div")); h.id = "fab3d"; h.className = "plat tour"; h.style.backgroundImage = `url(${hall})`;
  h.innerHTML = `<section class="paneel"><span class="tag nieuw"></span><h2></h2><p></p><div class="inhoud"></div><div class="stappen"><button>Back</button><button class="hoofd"></button><span></span></div></section>`;
  const q = (s) => h.querySelector(s), [back, next] = h.querySelectorAll(".stappen button"); let at = 0;
  const go = (i) => { at = Math.max(0, Math.min(STOPS.length - 1, i)); const s = STOPS[at]; q(".tag").textContent = at ? "" : "Demo with example data"; q(".tag").hidden = !!at; q("h2").textContent = s.title; q("p").textContent = s.text; fill(q(".inhoud"), at, () => {}); back.disabled = !at; next.textContent = !at ? "Follow the goal" : at === STOPS.length - 1 ? "Start again" : "Next"; q(".stappen span").textContent = at && at <= COUNT ? `${at} of ${COUNT}` : ""; q(".paneel").scrollTop = 0; };
  back.onclick = () => go(at - 1); next.onclick = () => go(at === STOPS.length - 1 ? 0 : at + 1);
  addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); }); go(start);
}
