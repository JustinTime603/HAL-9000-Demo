// De Avondhal: beeld, camera, lopen, trein, rondleiding en de kaartjes. Gegevens komen uit gegevens.js.
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { LIJNEN, TEAM, ROL } from "./inhoud.js";
import { STOPS, COUNT, fill } from "./story.js";
import { bouwHal, plaats, naarWereld, zVan, eindZ, doek, Bouwdoos, ENTREE } from "./hal.js";
import { bouwEiland } from "./eiland.js";
import { mens, hal, kat, trein, drone } from "./mensen.js";
import { stand, doet } from "./stand.js";
import { Leven, spoor, RONDE } from "./leven.js";
import { F, demo, isNl, zelfAntwoord } from "./gegevens.js";

const huis = document.getElementById("fab3d") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "fab3d" }));
huis.innerHTML = `<canvas class="beeld" tabindex="0" aria-label="The factory hall in 3D. Drag to turn, click someone to talk."></canvas><div class="labels"></div>
<div class="acties"><button class="hoofd" data-id="loop" aria-pressed="false">Walk around</button><button data-id="trein" aria-pressed="false">Ride the train</button><button data-id="uitzicht">Enjoy the view</button><button data-id="start">Follow the idea</button><button data-id="simpel">Simple version</button></div>
<button class="aanspreken" data-id="spreek" hidden></button><canvas class="kaart" width="380" height="330" role="img" aria-label="Map. Click to go to a station."></canvas>
<div class="stok" aria-hidden="true"><div></div></div><p class="hint" hidden></p><p class="melding" role="status" hidden></p><span class="merk"></span>
<section class="paneel" data-id="paneel" hidden><button class="dicht" data-id="dicht" aria-label="Close">✕</button><span class="tag" data-id="tag"></span><h2 data-id="titel"></h2><p data-id="tekst"></p><div class="lijst" data-id="lijst"></div><div class="feit" data-id="feit"><b></b><span></span></div><div class="inhoud" data-id="inhoud"></div>
<div class="log" data-id="log" aria-live="polite"></div><form data-id="form"><input data-id="vraag" autocomplete="off" maxlength="600"><button class="hoofd">Ask</button></form><div class="knoppen" data-id="knoppen"></div>
<div class="stappen" data-id="stappen"><button data-id="vorige">Back</button><button class="hoofd" data-id="volgende">Next</button><span data-id="teller"></span><button data-id="voorlezen" aria-pressed="false">Read aloud</button></div></section>
<div class="laden">Opening the factory</div>`;
const $ = (id) => huis.querySelector(`[data-id="${id}"]`), Q = (k) => huis.querySelector(k), doekje = Q(".beeld");
const kl = (v, a, b) => Math.max(a, Math.min(b, v)), glad = (k) => k * k * (3 - 2 * k), V3 = (x, y, z) => new T.Vector3(x, y, z), hoekv = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const W = () => huis.clientWidth || 1, HO = () => huis.clientHeight || 1, smal = () => W() < 700, calm = matchMedia("(prefers-reduced-motion: reduce)"), grof = matchMedia("(pointer:coarse)");
const plek = {}; LIJNEN.forEach((l, li) => l.stations.forEach((s, i) => (plek[s.id] = { l, li, i, s })));
const knop = (id, aan) => $(id).setAttribute("aria-pressed", String(aan));

let openPlain = () => {}; export const onSimple = (f) => (openPlain = f);
let r3; try { r3 = new T.WebGLRenderer({ canvas: doekje, antialias: true }); } catch (e) { F.mislukt?.(); throw e; }
r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFShadowMap; r3.shadowMap.autoUpdate = false; r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = 1.05;
let dpr = Math.min(devicePixelRatio || 1, 1.5); r3.setPixelRatio(dpr);
const cam = new T.PerspectiveCamera(50, 1, 0.1, 560), C = { t: V3(0, 1.9, 33), yaw: 0, pitch: 0.06, d: 1 };

// ---------------------------------------------------------------- de wereld opbouwen
let scene, wereld, buiten, mensen = [], leven, gids, poes, spoorT, drones = [], armen = [], kisten, linten, borden = [], sproei, lampen = [], G = F.gegevens(), S = stand(G), pakken = new Map(), doeken = [];
function robotarm(kl1) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.2 }), g = new T.Group(), mk = (f) => { const b = new Bouwdoos(); f(b); const a = new T.Mesh(b.geo(), m); a.castShadow = true; return a; }, D = "#4b5488";
  const a = mk((b) => { b.rond(D, 0.42, 0.5, 0.42, 0.14, 0, 0.25, 0); b.buis(kl1, 0.2, 0.2, 0.5, 0, 0.5, 0, 0, 0, Math.PI / 2, 20); }), b1 = mk((b) => { b.rond(kl1, 0.22, 1.15, 0.26, 0.1, 0, 0.55, 0); b.buis("#fff3e2", 0.15, 0.15, 0.34, 0, 1.1, 0, 0, 0, Math.PI / 2, 18); }), b2 = mk((b) => { b.rond(kl1, 0.17, 0.95, 0.2, 0.08, 0, 0.42, 0); b.buis(D, 0.06, 0.03, 0.3, 0, 0.98, 0); });
  b1.position.y = 0.5; b2.position.y = 1.1; b1.add(b2); a.add(b1); g.add(a); g.b1 = b1; g.b2 = b2; return g;
}
function bouw() {
  scene = new T.Scene(); scene.background = new T.Color("#463c80"); scene.fog = new T.Fog("#463c80", 55, 200);
  const pm = new T.PMREMGenerator(r3); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3; pm.dispose();     // zachte weerkaatsing geeft diepte
  scene.add(new T.HemisphereLight(0xc9baff, 0x6a4a5a, 0.85)); const zon = new T.DirectionalLight(0xffb184, 3.9); zon.position.set(-62, 40, 0); zon.target.position.set(0, 0, -28); zon.castShadow = true; const sc = zon.shadow.camera; sc.left = sc.bottom = -72; sc.right = sc.top = 72; sc.far = 190; zon.shadow.mapSize.set(smal() ? 2048 : 3072, smal() ? 2048 : 3072); zon.shadow.bias = -0.0005; zon.shadow.normalBias = 0.05; scene.add(zon, zon.target);
  const vul = new T.DirectionalLight(0xb9a8ff, 0.9); vul.position.set(40, 22, 40); scene.add(vul);
  const dak = [new Date().getMonth()].some((m) => m === 11 || m === 0); wereld = bouwHal(scene, { kerst: dak }); buiten = bouwEiland(scene);
  wereld.bord.forEach(([x, y, z, ry, s], i) => { const t = doek(1000, 600, tekenBord(i % 2)), g = new T.Group(); t.userData = { soort: i % 2 }; doeken.push(t); const f = new T.Mesh(new T.BoxGeometry(10.4, 6.4, 0.2), new T.MeshStandardMaterial({ color: "#6f63ad", roughness: 0.4 })), p = new T.Mesh(new T.PlaneGeometry(10, 6), new T.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.z = 0.12; g.add(f, p); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); g.name = "bord"; scene.add(g); borden.push(g); });
  mensen = TEAM.map((p, i) => { const q = plek[p.bij], g = mens(p), kant = p.kant || 1, balie = q.s.type === "balie" && kant === 1, w = naarWereld(plaats(q.li), balie ? 2.72 : -1.72 * kant, 0.14, zVan(q.i) - (balie ? 0.5 : -0.05)); g.position.copy(w); g.position.y = 0; g.rotation.y = balie ? -1.35 : Math.PI / 2 * kant * 0.72; g.userData = { id: p.id, doet: p.doet, fase: i * 1.7, y: 0.14, bij: p.bij, naam: p.naam }; g.scale.setScalar(1.1); scene.add(g); return g; });
  // de twee bewaarders staan bij de kluis, en alleen als hun map open is
  [["keepP", "Private keeper", "#e8c35a", "#a8502e", "knot", -1.55], ["keepW", "Work keeper", "#5ea8f2", "#2b2b33", "kort", 1.55]].forEach(([id, naam, shirt, haar, stijl, x], i) => { const g = mens({ id, shirt, haar, stijl, broek: "#3b4a6b", huid: i ? "#c98d68" : "#efbfa0", doet: "wacht" }); g.position.set(plaats(6).x + x, 0, 0.9); g.userData = { id, naam, doet: "wacht", fase: i * 2, y: 0.02, vast: true }; g.visible = false; scene.add(g); mensen.push(g); });
  leven = new Leven(mensen);
  gids = hal(); gids.position.set(0, 0, 20); gids.userData = { id: "hal", naam: "HAL", doel: null }; scene.add(gids);
  for (const m of [...mensen, gids]) { const s = new T.Mesh(new T.CircleGeometry(m === gids ? 0.7 : 0.45, 24), new T.MeshBasicMaterial({ color: "#1a1030", transparent: true, opacity: 0.32, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = 0.012; s.name = "schaduw"; m.add(s); m.schaduw = s; }
  poes = kat(); poes.position.set(-15, 0, 27.5); poes.userData = { naam: "Byte", doel: null, wacht: 4000 }; scene.add(poes); spoorT = trein(); spoorT.s = 0; scene.add(spoorT);
  drones = ["#ffc64d", "#7dffa0", "#8fd8ff"].map((k, i) => { const g = drone(k); g.fase = i * 0.33; scene.add(g); return g; });
  for (const [id, vrij] of [["bouwen", 0], ["montage", 0]]) { const q = plek[id], p = plaats(q.li); for (const [x, dz] of [[1.95, 0.1], [-1.95, -1.9]]) { const a = robotarm(q.s.kleur); a.position.copy(naarWereld(p, x, 0.68, zVan(q.i) + dz)); a.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; a.userData = { id, vrij }; scene.add(a); armen.push(a); } }
  const kd = new Bouwdoos().rond("#d39a63", 0.8, 0.56, 0.8, 0.07, 0, 0, 0), sd = new Bouwdoos(); sd.blok("#fff", 0.84, 0.08, 0.84, 0, 0.02, 0); sd.blok("#fff", 0.18, 0.59, 0.83, 0, 0, 0);
  kisten = new T.InstancedMesh(kd.geo(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), 64); linten = new T.InstancedMesh(sd.geo(), new T.MeshBasicMaterial({ toneMapped: false }), 64); kisten.frustumCulled = linten.frustumCulled = false; scene.add(kisten, linten);
  sproei = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: "#ffd27a", size: 0.07, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sproei.geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(90 * 3), 3)); sproei.frustumCulled = false; scene.add(sproei);
  lampen = [-1.55, 1.55].map((x) => { const m = new T.Mesh(new T.SphereGeometry(0.15, 14, 10), new T.MeshBasicMaterial({ color: "#ff5a5a", toneMapped: false })); m.position.set(plaats(6).x + x, 3.45, -0.35); scene.add(m); return m; });
  nieuwWerk(true); leven.stap(1, 0, () => true, null); for (const a of armen) scene.remove(a); mensen.forEach((m) => scene.remove(m)); r3.shadowMap.needsUpdate = true; r3.render(scene, cam); for (const a of armen) scene.add(a); mensen.forEach((m) => scene.add(m)); tekenKaartje();
}

// ---------------------------------------------------------------- pakketten op de band
const doelZ = (p) => zVan(p.i) + 0.5 + p.vak * 0.98, lijnNr = (id) => LIJNEN.findIndex((l) => l.id === id);
let feestVoor = null, gezien = new Set();
function nieuwWerk(eerste) {
  const vers = new Map(S.pakken.map((p) => [p.id, p]));
  for (const [id, q] of pakken) if (!vers.has(id)) { q.weg = true; q.doel = eindZ(LIJNEN[q.li]) + 0.4; }
  for (const [id, p] of vers) { let q = pakken.get(id); const z = doelZ(p); if (!q) { q = { id, li: lijnNr(p.lijn), z: eerste ? z : z + 3.4, hop: 0, nr: pakken.size * 3 + 1, groei: eerste ? 1 : 0 }; pakken.set(id, q); }
    if (q.weg) q.weg = false; if (z > q.z + 2) { if (p.lijn === "sw") { q.hop = 0.001; q.van = q.z; } else q.z = z; } q.doel = z; q.p = p; }
  // feest als er echt iets af is: niet bij de controle van oude taken
  for (const t of G.world?.tasks || []) { if (t.status === "done" && !eerste && !gezien.has(t.id)) { const r = (G.review?.recent || []).find((x) => x.task === t.id); if ((!G.echt && !G.weg) || (r && r.result === "done" && Date.now() - Date.parse(r.ts) < 9e5)) feest(t.id); else if (!r) continue; } if (t.status === "done") gezien.add(t.id); else gezien.delete(t.id); }
  const z = G.zones || {}; lampen.forEach((l, i) => l.material.color.set(stop < 0 && z[i ? "work" : "personal"] ? "#7dffa0" : "#ff5a5a")); mensen.forEach((m) => { const u = m.userData; if (u.id === "keepP") m.visible = stop < 0 && !!z.personal; if (u.id === "keepW") m.visible = stop < 0 && !!z.work; });
  verfBorden(); vuil = true; laatsteWerk = performance.now();
}
function feest(taak) { if (stop >= 0 && STOPS[stop].id !== "done") return; feestVoor = taak; for (const m of mensen) if (["planner", "writer", "checker", "dev", "rev"].includes(m.userData.id) && m.userData.stand !== "loopt") m.userData.feest = 5200; const d = mensen.find((m) => m.userData.id === "dev"); if (d) leven.zegt(d, `${taak} is done!`, 6000); meld(`${taak} is done. Well done, team.`); }
const M4 = new T.Matrix4(), QU = new T.Quaternion(), EU = new T.Euler(), KL = new T.Color(), VS = V3(1, 1, 1); let volg = [];
function zetKisten(dt) {
  let i = 0; volg = [];
  for (const [id, q] of pakken) {
    let y = 1.34; q.groei = Math.min(1, q.groei + dt / 500);
    if (q.hop) { q.hop = Math.min(1, q.hop + dt / 3400); const k = q.hop; y = k < 0.15 ? 1.34 + k / 0.15 * 2.2 : k > 0.85 ? 1.34 + (1 - k) / 0.15 * 2.2 : 3.54; q.z = q.van + (q.doel - q.van) * glad(kl((k - 0.15) / 0.7, 0, 1)); if (k >= 1) q.hop = 0; }
    else { const v = Math.max(0.0014, Math.abs(q.doel - q.z) * 0.00035) * dt; q.z += kl(q.doel - q.z, -v, v); }
    if (q.weg && Math.abs(q.z - q.doel) < 0.05) { pakken.delete(id); continue; }
    if (i >= 64) break; q.w = V3(plaats(q.li).x, y, q.z); M4.compose(q.w, QU.setFromEuler(EU.set(0, (q.nr % 5 - 2) * 0.05, 0)), VS.setScalar(q.groei * (q.weg ? kl((q.z - q.doel) / 2, 0.05, 1) : 1))); kisten.setMatrixAt(i, M4); linten.setMatrixAt(i, M4);
    linten.setColorAt(i, KL.set(q.p.fout ? "#ff3b4d" : q.p.af ? "#7df0a5" : LIJNEN[q.li].stations[q.p.i].kleur)); volg.push(q); i++;
  }
  kisten.count = linten.count = i; kisten.instanceMatrix.needsUpdate = linten.instanceMatrix.needsUpdate = true; if (linten.instanceColor) linten.instanceColor.needsUpdate = true; kisten.boundingSphere = null;
}
const tekenBord = (soort) => (c, w, h) => {
  const kop = (t, r, k) => { c.fillStyle = "#fff"; c.font = '700 64px "Barlow Condensed"'; c.textAlign = "left"; c.fillText(t, 44, 84); c.fillStyle = k; c.font = '600 34px "Barlow Condensed"'; c.textAlign = "right"; c.fillText(r, w - 44, 80); c.textAlign = "left"; };
  c.fillStyle = "#2a2d5c"; c.fillRect(0, 0, w, h); c.textBaseline = "alphabetic"; const live = G.echt ? "LIVE" : G.weg ? "AWAY" : "EXAMPLE", lk = G.echt ? "#7dffa0" : "#ffc64d";
  if (!soort) { kop("ON THE FLOOR NOW", live, lk); LIJNEN.forEach((l, i) => { const y = 160 + i * 58; c.font = '600 42px "Barlow Condensed"'; c.fillStyle = "#fff"; c.fillText(l.naam, 44, y); if (l.staat === "dicht") { c.fillStyle = "#b9c0e4"; c.fillText("locked", 330, y); return; } l.stations.forEach((s, n) => { const k = S.tel[s.id], x = 330 + n * 78; c.fillStyle = k ? s.kleur : "#3b4078"; c.beginPath(); c.roundRect(x, y - 38, 62, 46, 9); c.fill(); c.fillStyle = k ? "#1b1c3c" : "#9aa3d0"; c.textAlign = "center"; c.fillText(k, x + 31, y); c.textAlign = "left"; }); }); }
  else { kop("HOW ARE WE DOING", live, lk); const n = G.nodig || 0; [[S.tel.klaar, S.tel.klaar === 1 ? "task done" : "tasks done", "#7df0a5"], [S.lijst.bouwen.filter((p) => p.fout).length, "stuck", "#ff8f7a"], [stop >= 0 ? "" : n, stop >= 0 ? "" : n === 1 ? "thing needs you" : "things need you", "#ffc64d"], [G.claude?.known ? G.claude.today : 0, "questions to Claude today", "#d9b8ff"]].forEach(([a, b, k], i) => { const x = 44 + (i % 2) * 480, y = 270 + Math.floor(i / 2) * 210; c.font = '700 170px "Barlow Condensed"'; c.fillStyle = k; c.fillText(a, x, y); c.font = '600 40px "Barlow Condensed"'; c.fillStyle = "#e6e9fa"; c.fillText(b, x, y + 48); }); }
};
const verfBorden = () => doeken.forEach((t) => { const c = t.image; tekenBord(t.userData.soort)(c.getContext("2d"), c.width, c.height); t.needsUpdate = true; });

// ---------------------------------------------------------------- camera
let stop = -1, lopen = false, rijden = false, vuil = true, vlucht = null, duw = 0, spreek = null, laatsteWerk = 0, bezig = performance.now(); const aanraak = () => (bezig = performance.now());
const basis = () => { const b = wereld.begin; return { t: V3(...b.t), yaw: b.yaw, pitch: b.pitch, d: b.d * (smal() ? 1.2 : 1) }; };
const kijkNaar = (oog, doel) => { const d = V3().subVectors(oog, doel), l = d.length(); return { t: doel, yaw: Math.atan2(d.x, d.z), pitch: Math.asin(d.y / l), d: l }; };
const bijStation = (id) => { const q = plek[id], p = plaats(q.li), z = zVan(q.i), f = smal() ? 1.25 : 1; return kijkNaar(V3(p.x + 4.2 * f, 3 * f, z + 6.6 * f), V3(p.x + (smal() ? 0.3 : 0.7), 1.4, z - 0.2)); };
const bijPrive = () => { const p = plaats(6); return kijkNaar(V3(p.x - 3.4, 2.9, 10), V3(p.x, 2.2, 0)); }, bijBrein = () => { const p = wereld.brein; return kijkNaar(V3(p.x + 3, 3.1, p.z + 12), V3(p.x, 2.2, p.z)); }, bijEntree = () => kijkNaar(V3(4.6, 3.1, 33.5), V3(0, 2, 20));
const bijMens = (m) => { const u = m.userData, zit = u.stand === "zit", r0 = m.rotation.y, p = m.position.clone(); if (zit && !u.terug) { p.x += Math.sin(r0) * 0.7; p.z += Math.cos(r0) * 0.7; } const r = u.stand === "werkt" ? u.terug?.r ?? r0 : Math.atan2(cam.position.x - p.x, cam.position.z - p.z), f = V3(Math.sin(r), 0, Math.cos(r)); return kijkNaar(V3(p.x + f.x * 3.3 + f.z * 0.9, 2.1, p.z + f.z * 3.3 - f.x * 0.9), V3(p.x, m === gids ? 1.75 : 1.5, p.z)); };
const zicht = (s) => (s.station ? bijStation(s.station) : s.id === "brain" ? bijBrein() : s.id === "begin" ? bijEntree() : { t: V3(-0.6, 1.9, 38.6), yaw: Math.PI + 0.12, pitch: 0.02, d: 0 });
function vliegNaar(n, ms = 1500) { if (calm.matches) ms = 1; vlucht = { a: { t: C.t.clone(), yaw: C.yaw, pitch: C.pitch, d: C.d }, b: { ...n, yaw: C.yaw + hoekv(n.yaw, C.yaw) }, k: 0, ms }; vuil = true; aanraak(); }
/** Terug naar het overzicht. Uit de lobby eerst onder de kroonluchter en de deur door, dan pas omhoog. */
function naarHal(ms = 1700) { if (cam.position.z < ENTREE.z0 + 1 || cam.position.y > 7) return vliegNaar(basis(), ms); vliegNaar({ t: V3(0, 3.2, 10), yaw: 0, pitch: 0, d: 0 }, ms * 0.7); vlucht.dan = [basis(), ms * 0.8]; }
function maten() { const w = W(), h = HO(); r3.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 66 : 50; cam.updateProjectionMatrix(); vuil = true; }
function zetCamera(dt) {
  if (vlucht) { vlucht.k = Math.min(1, vlucht.k + dt / vlucht.ms); const k = glad(vlucht.k), { a, b } = vlucht; C.t.lerpVectors(a.t, b.t, k); C.yaw = a.yaw + (b.yaw - a.yaw) * k; C.pitch = a.pitch + (b.pitch - a.pitch) * k; C.d = a.d + (b.d - a.d) * k; if (vlucht.k >= 1) { const d = vlucht.dan; vlucht = null; if (d) vliegNaar(...d); } vuil = true; }
  if (rijden && !vlucht) { const [x, z, r] = spoor(spoorT.s - 2.15); C.t.set(x, 2.3, z); C.yaw = r + Math.PI + rijKijk.y; C.pitch = rijKijk.p; vuil = true; }
  const cp = Math.cos(C.pitch), r = V3(Math.sin(C.yaw) * cp, Math.sin(C.pitch), Math.cos(C.yaw) * cp);
  if (C.d < 0.02) { cam.position.copy(C.t); cam.lookAt(C.t.x - r.x, C.t.y - r.y, C.t.z - r.z); } else { cam.position.copy(C.t).addScaledVector(r, C.d); cam.position.y = Math.max(0.5, cam.position.y); cam.lookAt(C.t); }
  const open = !$("paneel").hidden && !(lopen && !spreek), wil = open ? 1 : 0; if (Math.abs(wil - duw) > 0.002) { duw += (wil - duw) * Math.min(1, dt / 220); vuil = true; }
  if (duw > 0.003) cam.setViewOffset(W(), HO(), (smal() ? 0 : -Math.min(270, W() * 0.19)) * duw, (smal() ? HO() * 0.2 : 0) * duw, W(), HO()); else if (cam.view) cam.clearViewOffset();
}

// ---------------------------------------------------------------- lopen en meerijden
const toets = {}, stok = { x: 0, y: 0 }, rijKijk = { y: 0, p: 0.05 };
const botst = (x, z) => { const [a, b, c, d] = wereld.grens; if (x < a || x > b || z < c || z > d) return true; if (z > ENTREE.z0 && Math.abs(x) > ENTREE.x - 1) return true; return wereld.raak.some(([x0, x1, z0, z1]) => x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3); };
function hint(t) { const h = Q(".hint"); h.textContent = t; h.hidden = false; clearTimeout(hint.k); hint.k = setTimeout(() => (h.hidden = true), 7000); }
function loopModus(aan, vanaf) {
  if (aan === lopen) return; if (aan) { if (rijden) rit(false, true); sluit(false); } lopen = aan; huis.classList.toggle("lopen", aan); $("loop").textContent = aan ? "Stop walking" : "Walk around"; if (!aan) { $("uitzicht").textContent = "Enjoy the view"; plekNu = -1; } knop("loop", aan); $("spreek").hidden = true;
  if (aan) { const v = vanaf || [0, 33.4, 0]; vliegNaar({ t: V3(v[0], 1.72, v[1]), yaw: v[2], pitch: 0.02, d: 0 }, 1500); hint(grof.matches ? "Walk with the round button. Swipe to look around." : "Walk with W A S D or the arrows. Shift to run, E to talk."); doekje.focus({ preventScroll: true }); } else { Q(".hint").hidden = true; for (const k in toets) toets[k] = false; if (!vanaf) naarHal(); }
}
// mooie plekken om stil te staan: elke klik brengt je naar de volgende
const PLEKKEN = [[[-43.4, -53.6, 1.66, 0.01], "The sun is setting by the lighthouse. Drag to look around."], [[0.6, 45.6, 3.3, 0.02], "The terrace, with the jetty and the sea."], [[43.4, -44, -1.75, 0], "On this side it is already evening."]]; let plekNu = -1;
function uitzicht() { plekNu = (plekNu + 1) % PLEKKEN.length; const [[x, z, yaw, pitch], tekst] = PLEKKEN[plekNu]; if (rijden) rit(false, true); sluit(false); if (!lopen) loopModus(true, [x, z, yaw]); vliegNaar({ t: V3(x, 1.72, z), yaw, pitch, d: 0 }, 2200); hint(tekst); $("uitzicht").textContent = "Next view"; }
function rit(aan, stil) {
  if (aan === rijden) return; if (aan) { if (lopen) loopModus(false, true); sluit(false); } rijden = aan; huis.classList.toggle("rijden", aan); $("trein").textContent = aan ? "Get off" : "Ride the train"; knop("trein", aan); rijKijk.y = 0; rijKijk.p = 0.05;
  if (aan) { const [x, z, r] = spoor(spoorT.s); vliegNaar({ t: V3(x, 2.3, z), yaw: r + Math.PI, pitch: 0.05, d: 0 }, 1100); hint("Enjoy the ride. Drag to look around."); } else { Q(".hint").hidden = true; if (!stil) naarHal(); }
}
let stapT = 0;
function loop(dt) {
  if (rijden) return; const v = (toets.w || toets.arrowup ? 1 : 0) - (toets.s || toets.arrowdown ? 1 : 0) - stok.y, z = (toets.d ? 1 : 0) - (toets.a ? 1 : 0) + stok.x, dr = (toets.arrowleft ? 1 : 0) - (toets.arrowright ? 1 : 0);
  if (!v && !z && !dr) return; vuil = true; aanraak(); C.yaw += dr * dt * 0.0019; const s = dt * 0.001 * (toets.shift ? 10 : 5), n = Math.max(1, Math.hypot(v, z)), sx = Math.sin(C.yaw), cz = Math.cos(C.yaw), mx = (-sx * v + cz * z) / n * s, mz = (-cz * v - sx * z) / n * s;
  if (lopen) { if (vlucht) return; if (spreek) sluit(false); if (!botst(C.t.x + mx, C.t.z)) C.t.x += mx; if (!botst(C.t.x, C.t.z + mz)) C.t.z += mz; stapT += (Math.abs(mx) + Math.abs(mz)) * 2.4; C.t.y = 1.72 + (calm.matches ? 0 : Math.sin(stapT * 2) * 0.025); }
  else { const [a, b, c, d] = wereld.grens; C.t.x = kl(C.t.x + mx * 2, a, b); C.t.z = kl(C.t.z + mz * 2, c, d); }
}
const elders = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector(".board.open,.term.open,.menu.open,dialog[open]");
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (!$("paneel").hidden) sluit(!lopen && !rijden); else if (rijden) rit(false); else if (lopen) loopModus(false); return; }
  if (elders(e) || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (stop >= 0 && (k === "arrowright" || k === "arrowleft")) { e.preventDefault(); toon(stop + (k === "arrowright" ? 1 : -1)); return; } if (stop >= 0) return;
  if (k === "e" && dichtbij) { e.preventDefault(); praatMet(dichtbij); return; }
  if (/^(w|a|s|d|arrow.*|shift)$/.test(k) && (lopen || document.activeElement === doekje)) { toets[k] = true; if (k !== "shift") e.preventDefault(); } });
addEventListener("keyup", (e) => (toets[e.key.toLowerCase()] = false)); addEventListener("blur", () => { for (const k in toets) toets[k] = false; });
const vingers = new Map(); let sleep = null;
doekje.addEventListener("pointerdown", (e) => { doekje.setPointerCapture(e.pointerId); vingers.set(e.pointerId, [e.clientX, e.clientY]); if (vingers.size === 1) sleep = { ver: 0, knop: e.button }; });
doekje.addEventListener("pointermove", (e) => { const o = vingers.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], dx = n[0] - o[0], dy = n[1] - o[1], zelf = lopen || rijden;
  if (vingers.size === 2) { const b = [...vingers].find(([i]) => i !== e.pointerId)[1], a0 = Math.hypot(o[0] - b[0], o[1] - b[1]), a1 = Math.hypot(n[0] - b[0], n[1] - b[1]); if (!zelf) { C.d = kl(C.d * a0 / Math.max(20, a1), 3, 60); schuif(dx / 2, dy / 2); vlucht = null; } }
  else if (sleep) { sleep.ver += Math.abs(dx) + Math.abs(dy); if (sleep.ver > 5) { if (rijden) { rijKijk.y -= dx * 0.0042; rijKijk.p = kl(rijKijk.p + dy * 0.0034, -0.9, 0.9); } else { if (!lopen) vlucht = null; if (sleep.knop === 2 && !lopen) schuif(dx, dy); else { C.yaw -= dx * 0.0042; C.pitch = kl(C.pitch + dy * 0.0034, lopen ? -0.9 : 0.03, lopen ? 0.9 : 1.2); } } } }
  vingers.set(e.pointerId, n); aanraak(); vuil = true; });
const schuif = (dx, dy) => { const s = C.d * 0.0016, [a, b, c, d] = wereld.grens; C.t.x = kl(C.t.x - (Math.cos(C.yaw) * dx + Math.sin(C.yaw) * dy) * s, a, b); C.t.z = kl(C.t.z + (Math.sin(C.yaw) * dx - Math.cos(C.yaw) * dy) * s, c, d); };
const los = (e) => { if (vingers.size === 1 && sleep && sleep.ver < 6 && e.type === "pointerup") raak(e); vingers.delete(e.pointerId); if (!vingers.size) sleep = null; };
doekje.addEventListener("pointerup", los); doekje.addEventListener("pointercancel", los); doekje.addEventListener("contextmenu", (e) => e.preventDefault());
doekje.addEventListener("wheel", (e) => { e.preventDefault(); if (rijden) return; const s = e.deltaY * (e.deltaMode ? 16 : 1); if (lopen) { const st = -Math.sign(s) * 0.7, x = C.t.x - Math.sin(C.yaw) * st, z = C.t.z - Math.cos(C.yaw) * st; if (!vlucht && !botst(x, z)) C.t.set(x, C.t.y, z); } else { vlucht = null; if (C.d < 9 && s < 0) { const g = wereld.grens; C.t.x = kl(C.t.x - Math.sin(C.yaw) * 1.2, g[0], g[1]); C.t.z = kl(C.t.z - Math.cos(C.yaw) * 1.2, g[2], g[3]); } else C.d = kl(C.d * Math.exp(s * 0.0011), 3, 60); } aanraak(); vuil = true; }, { passive: false });
{ const s = Q(".stok"), k = s.firstElementChild; let id = null; const zet = (e) => { const b = s.getBoundingClientRect(); stok.x = kl((e.clientX - b.left - b.width / 2) / (b.width * 0.36), -1, 1); stok.y = kl((e.clientY - b.top - b.height / 2) / (b.height * 0.36), -1, 1); k.style.transform = `translate(${stok.x * 32}px,${stok.y * 32}px)`; }; s.addEventListener("pointerdown", (e) => { id = e.pointerId; s.setPointerCapture(id); zet(e); }); s.addEventListener("pointermove", (e) => e.pointerId === id && zet(e)); const o = (e) => { if (e.pointerId !== id) return; id = null; stok.x = stok.y = 0; k.style.transform = ""; }; s.addEventListener("pointerup", o); s.addEventListener("pointercancel", o); }
const straal = new T.Raycaster();
function raak(e) {
  const b = doekje.getBoundingClientRect(); straal.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
  const dingen = [...mensen.filter((m) => m.visible), gids, poes, spoorT, ...borden, kisten, scene.getObjectByName("paard")], v = straal.intersectObjects(dingen, true).find((x) => x.object.name !== "schaduw"); if (!v) return;
  if (stop >= 0 && !mensen.some((m) => m === v.object || m.getObjectById(v.object.id))) return;      // during the tour people look up, and the rest stays put
  if (v.object === kisten) { const q = volg[v.instanceId]; if (q) stationKaart(LIJNEN[q.li].stations[q.p.i].id); return; }
  let o = v.object; while (o && !dingen.includes(o)) o = o.parent;
  if (o === poes) { meld("Meow. Byte is inspecting the factory."); poes.userData.doel = null; poes.userData.wacht = 4000; poes.userData.kijkt = 4000; } else if (o === spoorT) rit(true); else if (o.name === "paard") meld("A horse, in very few pixels."); else if (o.name === "bord") F.open.bord ? F.open.bord() : meld("This board shows what is on the belts right now."); else praatMet(o);
}

// ---------------------------------------------------------------- het paneel: station, gesprek of rondleiding
function meld(t) { const m = Q(".melding"); m.textContent = t; m.hidden = false; clearTimeout(meld.k); meld.k = setTimeout(() => (m.hidden = true), 4600); vuil = true; }
function paneel(o) {
  Q(".hint").hidden = true;
  for (const id of ["lijst", "log", "knoppen", "inhoud"]) $(id).replaceChildren(); $("paneel").hidden = false; $("paneel").scrollTop = 0; $("tag").hidden = !o.tag; $("tag").textContent = o.tag || ""; $("tag").className = "tag " + (o.soort || ""); $("titel").textContent = o.titel; $("tekst").textContent = o.tekst || "";
  for (const p of o.lijst || []) { const r = document.createElement("span"); r.className = p.fout ? "fout" : p.bezig ? "bezig" : p.wacht ? "wacht" : ""; r.textContent = p.naam; $("lijst").append(r); }
  for (const [t, f] of o.knoppen || []) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = f; $("knoppen").append(b); }
  $("feit").hidden = !o.feit; if (o.feit) { $("feit").children[0].textContent = o.feit[0]; $("feit").children[1].textContent = o.feit[1]; }
  $("form").hidden = !o.praat; $("stappen").hidden = o.stap == null; vuil = true;
}
function sluit(terug = true) { const was = stop >= 0; stop = -1; demo.stop = null; spreek = null; stilte(); $("paneel").hidden = true; document.body.classList.remove("fabtour"); huis.classList.remove("tour"); if (was) { gids.position.set(0, 0, 20); gids.userData.doel = null; nieuwWerk(true); } if (terug) naarHal(); vuil = true; }
const O = F.open;
function stationKaart(id, vlieg = true) {
  const q = plek[id], l = q.l, n = S.tel[id], items = S.lijst[id], k = [], bij = (t, f, ...a) => f && k.push([t, () => f(...a)]);
  if (rijden) rit(false, true); if (lopen) loopModus(false, true); spreek = null;
  if (["bus", "nut", "kans", "keuze"].includes(id)) bij(items.length ? "See the ideas" : "Open the idea box", O.ideeen); if (id === "doel") bij("New goal", O.doel);
  if (id === "plan") { const w = G.review?.waiting?.[0]; if (w) bij("Read and decide", O.beslis, w); bij("See the plans", O.plannen); } if (id === "bouwen" && items.some((p) => p.fout)) bij("Ask HAL what's wrong", O.vraag, "What is stuck, and what should I do?");
  if (["tests", "testcheck", "bouwen", "werkplaats", "keuring", "klaar"].includes(id)) bij("Open the work board", O.bord); if (id === "keuring") bij("How well the team works", O.team);
  if (l.id === "foto") bij("Make a photo", O.maker); if (l.id === "video") id === "uitleg" ? bij("Explain a video", O.uitleg) : bij("Make a video", O.maker);
  const wie = mensen.find((m) => m.userData.bij === id && m.userData.id !== "jijk"); if (wie) k.push([`Talk to ${wie.userData.naam.split(",")[0].replace(/ \(.*/, "")}`, () => praatMet(wie)]);
  const leeg = { skills: "HAL tries every new skill with and without it. Only a clear win goes on the shelf." }[l.id] || "Nothing here right now.";
  const fout = items.filter((p) => p.fout).length, tekst = !n ? leeg : id === "keuze" ? (n === 1 ? "One idea is waiting for your choice." : `${n} ideas are waiting for your choice.`) : `${n === 1 ? "One package" : n + " packages"} here${fout ? `, ${fout} stuck` : ""}.`;
  paneel({ tag: l.naam, titel: q.s.naam, tekst, lijst: items.slice(0, 8), knoppen: k }); if (vlieg) vliegNaar(bijStation(id));
}
function kluisKaart() { if (rijden) rit(false, true); if (lopen) loopModus(false, true); paneel({ tag: "Private", titel: "This door stays closed", tekst: "Personal files stay on the PC. They are not part of this demo." }); vliegNaar(bijPrive()); }
function breinKaart() { if (rijden) rit(false, true); if (lopen) loopModus(false, true); const m = (G.racks || []).filter((r) => r.state !== "free").map((r) => ({ naam: `${r.name}: ${r.state === "ready" ? "ready" : "being built"}`, bezig: r.state !== "ready" })); paneel({ tag: "The brain", titel: "Qwen", tekst: `${{ aan: "Switched on.", uit: "Switched off. HAL turns it on when there is work.", laadt: "Loading now.", game: "Paused, because you are gaming.", voorbeeld: "One local model thinks for the whole team. In this demo nothing is running." }[G.motor] || "State unknown."}${m.length ? " Servers for other programs:" : ""}`, lijst: m }); vliegNaar(bijBrein()); }

// praten: met een teamlid via Qwen, met Claude via Claude, en zonder verbinding alleen wat hier bekend is
// Antwoorden uit de kluis: niet hardop, geen wolkje, en weg zodra de zone dichtgaat.
let wis = false, open0 = "";
function kluisDicht(z) { const o = `${!!z.personal}${!!z.work}`; if (o !== open0 && wis && open0.includes("true")) { for (const k of ["keepP", "keepW", "hal"]) delete gesprek[k]; if (/^(keep|hal)/.test($("log").dataset.wie || "")) $("log").replaceChildren(); wis = false; } open0 = o; }
const gesprek = {}, KORT = (n) => n.split(",")[0].replace(/ \(.*/, "");
function regel(wie, tekst, soort, at) { const p = document.createElement("p"); p.className = soort; const b = document.createElement("b"); b.textContent = wie; p.append(b, " " + tekst); $("log").append(p, window.halThumbs?.(at, "", meld) || ""); $("log").scrollTop = 1e6; return p; }
function praatMet(m) {
  const u = m.userData; aanraak(); if (stop >= 0) { u.groet = 4000; return; } if (rijden) rit(false, true);
  if (u.id === "jijk") { O.postvak ? (paneel({ tag: "That's you", titel: "Your spot", tekst: "This is where you choose which ideas go ahead.", knoppen: [["My inbox", O.postvak], ["Idea box", O.ideeen], ...(O.krant?.() ? [["Morning paper", O.krant()]] : [])] }), spreek = m) : (u.groet = 4000, meld("Hey, that's you.")); return; }
  const claude = /^c\d$|referee/.test(u.id), sl = claude ? "claude" : u.id, [st, zin] = doet(u.id, G); spreek = m;
  const k = []; if (u.id === "hal") { if (O.hal) k.push(["Full chat with HAL", O.hal]); if (O.doel) k.push(["New goal", O.doel]); } else if (!claude && O.team && ROL[u.id] && !/keep|klantp/.test(u.id)) k.push(["How well the team works", O.team]);
  paneel({ tag: G.weg ? "Away" : { bezig: "Working", vast: "Stuck", wacht: "Waiting" }[st] || (u.stand === "werkt" ? "Nothing to do" : "On a break"), soort: st === "vast" ? "mis" : st === "bezig" ? "werkt" : "", titel: KORT(u.naam), tekst: zin || (u.id === "hal" ? halZin() : claude ? ROL.referee : ROL[u.id] || ""), praat: true, knoppen: k });
  $("vraag").placeholder = `Ask ${KORT(u.naam)}`; for (const r of gesprek[sl] || []) regel(...r); $("log").dataset.wie = sl; if (!lopen) vliegNaar(bijMens(m), 1100); if (!grof.matches) setTimeout(() => $("vraag").focus({ preventScroll: true }), 60);
}
const halZin = () => { const n = G.nodig || 0; return G.weg ? "I can't be reached right now. The page keeps trying." : n ? (n === 1 ? "1 thing needs you. It's in your list." : `${n} things need you. They're in your list.`) : G.bezig ? "I'm working. Nothing for you to do." : "All quiet. Nothing for you to do."; };
$("form").onsubmit = async (e) => {
  e.preventDefault(); const t = $("vraag").value.trim(), m = spreek; if (!t || !m) return; $("vraag").value = ""; const sl = $("log").dataset.wie, naam = KORT(m.userData.naam), log = (gesprek[sl] = gesprek[sl] || []), bij = (...r) => { log.push(r); if (log.length > 30) log.shift(); if ($("log").dataset.wie === sl && spreek) regel(...r); };
  bij("You", t, "ik"); const wacht = regel(naam, "is thinking", "wacht"); let a = null, at = "", stil = false, prive = /^keep/.test(sl);
  if (F.praat) { try { const r = await F.praat(sl, t, log.slice(-9, -1).map(([w, x, s]) => ({ role: s === "ik" ? "user" : "assistant", text: x }))); a = r.reply; at = r.at; if (r.private) prive = true; if (!a) { a = r.error || "I can't answer right now."; stil = true; } } catch (x) { a = "I can't reach the office right now."; stil = true; } }
  else a = zelfAntwoord(m.userData.id, t, G) || (isNl(t) ? "Hier in het voorbeeld ken ik maar een paar antwoorden. Vraag wat ik doe, waar ik mee bezig ben, of om een grap. De echte ik denkt met het lokale model." : "In this example I only know a few answers. Ask what I do, what I'm working on, or for a joke. The real me thinks with the local model.");
  wacht.remove(); bij(naam, a, stil ? "stil" : "zij", at); if (prive) wis = true; if (m !== gids && !prive) leven.zegt(m, a.length > 90 ? a.slice(0, 88) + "…" : a, 7000); if (!stil && !prive) F.zeg?.(a); vuil = true;
};

// ---------------------------------------------------------------- rondleiding
const tours = COUNT; let stem = false;
function toon(i) {
  if (i < 0) return; if (i >= STOPS.length) return sluit(); if (lopen) loopModus(false, true); if (rijden) rit(false, true); spreek = null; const eerst = stop < 0; stop = i; const s = STOPS[i]; document.body.classList.add("fabtour"); huis.classList.add("tour");
  demo.stop = s.id; demo.phase = 0; ververs(); if (eerst) nieuwWerk(true);
  paneel({ tag: i ? "" : "Demo with example data", soort: "nieuw", titel: s.title, tekst: s.text, stap: i }); fill($("inhoud"), i, (n) => { demo.phase = n; ververs(); aanraak(); vuil = true; });
  for (const m of mensen) if (drukBij(m)) { const u = m.userData, h = u.thuis; m.position.set(h.x, m.position.y, h.z); m.rotation.y = h.r; u.y = h.y; u.stand = "werkt"; u.wacht = 60000; u.terug = null; u.groet = 0; if (u.plek) u.plek.bezet = u.plek = null; }     // whoever has work is at their place
  $("vorige").disabled = !i; $("volgende").textContent = !i ? "Follow the idea" : i === STOPS.length - 1 ? "Look around" : "Next"; $("teller").textContent = i && i <= tours ? `${i} of ${tours}` : ""; setTimeout(maten, 30);
  vliegNaar(zicht(s), 1900); const q = s.station && plek[s.station], d = q ? V3(plaats(q.li).x + 3.6, 0, zVan(q.i) - (smal() ? 3.6 : 2.6)) : s.id === "brain" ? V3(5.4, 0, wereld.brein.z + 2.4) : s.id === "begin" ? V3(0, 0, 20) : V3(-2, 0, 45); const v = V3().subVectors(d, gids.position); if (v.length() > 7) gids.position.copy(d).addScaledVector(v.normalize(), -5); gids.userData.doel = d; if (stem) voorlezen();
}
const stilte = () => { stem = false; knop("voorlezen", false); try { speechSynthesis.cancel(); } catch (e) { /* geen stem */ } };
function voorlezen() { const s = STOPS[stop]; try { const u = new SpeechSynthesisUtterance(`${s.title}. ${s.text}`), n = speechSynthesis.getVoices().find((v) => v.lang.startsWith("en")); u.lang = "en-GB"; if (n) u.voice = n; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { meld("This browser can't read aloud."); } }
$("start").onclick = () => toon(0); $("vorige").onclick = () => toon(stop - 1); $("volgende").onclick = () => toon(stop + 1); $("dicht").onclick = () => sluit(!lopen); $("voorlezen").onclick = () => { if (stem) stilte(); else { stem = true; knop("voorlezen", true); voorlezen(); } };
$("loop").onclick = () => loopModus(!lopen); $("uitzicht").onclick = uitzicht; $("trein").onclick = () => rit(!rijden); $("simpel").onclick = naarSimpel; $("spreek").onclick = () => dichtbij && praatMet(dichtbij);

// ---------------------------------------------------------------- naamplaatjes, spraakwolkjes, plattegrond
const labels = [], pv = V3(); let dichtbij = null;
{ const h = Q(".labels"), maak = (k, nr, naam, doe) => { const b = document.createElement("button"), c = document.createElement("b"); b.style.setProperty("--k", k); if (nr) { const i = document.createElement("i"); i.textContent = nr; b.append(i); } b.append(naam, c); b.onclick = doe; h.append(b); return { b, c }; };
  LIJNEN.forEach((l) => l.stations.forEach((s, i) => { const o = maak(s.kleur, String(i + 1), s.naam, () => { if (stop < 0) stationKaart(s.id); }); labels.push({ ...o, id: s.id, p: V3(plaats(plek[s.id].li).x, 3.75, zVan(i) + 1.5), n: null }); }));
  labels.push({ ...maak("#ff7d5c", "", "The vault", () => stop < 0 && kluisKaart()), p: V3(plaats(6).x, 4, 0), n: null }, { ...maak("#c9a8ff", "", "The brain", () => stop < 0 && breinKaart()), p: V3(0, 3.2, -79.5), n: null, brein: true }); }
const wolken = Array.from({ length: 5 }, () => { const s = document.createElement("span"); s.className = "wolk"; Q(".labels").append(s); return s; });
function zetLabels() {
  const w = W(), h = HO(), vol = [], ver = lopen || rijden ? 26 : stop >= 0 || !$("paneel").hidden ? 26 : smal() ? 44 : 72, lijst = [], pan = $("paneel").hidden ? null : [$("paneel").offsetLeft, $("paneel").offsetTop, $("paneel").offsetLeft + $("paneel").offsetWidth, $("paneel").offsetTop + $("paneel").offsetHeight];
  for (const o of labels) { pv.copy(o.p); const d = pv.distanceTo(cam.position); pv.project(cam); lijst.push({ o, d, x: (pv.x + 1) / 2 * w, y: (1 - pv.y) / 2 * h, ok: pv.z < 1 && d < ver && d > 2.6 && cam.position.z < ENTREE.z0 + 1 }); }
  lijst.sort((a, b) => a.d - b.d); const raakt = (b) => vol.some((v) => v[0] < b[2] + 3 && v[2] > b[0] - 3 && v[1] < b[3] + 3 && v[3] > b[1] - 3) || (pan && b[0] < pan[2] && b[2] > pan[0] && b[1] < pan[3] && b[3] > pan[1]);
  // eerst wat mensen zeggen, dan de stations
  let nw = 0; dichtbij = null; let bd = 4; const praters = [...mensen.filter((m) => m.visible), gids];
  for (const m of praters) { pv.copy(m.position); const d = Math.hypot(pv.x - cam.position.x, pv.z - cam.position.z), zegt = m.userData.zegt, naam = lopen && d < 7 || m === spreek || (!lopen && d < 9); pv.y = (m === gids ? 2.65 : m.userData.stand === "zit" ? 1.85 : 2.25) + (m.userData.y || 0); pv.project(cam); if (lopen && d < bd && pv.z < 1 && Math.abs(pv.x) < 0.75) { bd = d; dichtbij = m; }
    if ((!zegt || stop >= 0) && !naam || nw >= 5 || pv.z > 1 || d > 30 || Math.abs(pv.x) > 0.95 || Math.abs(pv.y) > 0.95) continue; const s = wolken[nw], t = zegt && stop < 0 ? zegt : KORT(m.userData.naam); if (s.textContent !== t) { s.textContent = t; s.br = 0; } s.classList.toggle("zegt", !!zegt && stop < 0); const br = s.br || (s.br = s.offsetWidth), hg = s.offsetHeight || 26, x = kl((pv.x + 1) / 2 * w - br / 2, 4, w - br - 4), y = (1 - pv.y) / 2 * h - hg, b = [x, y, x + br, y + hg]; if (y < 4 || raakt(b)) continue; vol.push(b); s.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; s.style.visibility = "visible"; nw++; }
  for (; nw < 5; nw++) wolken[nw].style.visibility = "hidden";
  const sp = $("spreek"), wil = lopen && dichtbij && !spreek; if (sp.hidden === !!wil) sp.hidden = !wil; if (wil) { const t = `Talk to ${KORT(dichtbij.userData.naam)}${grof.matches ? "" : " (E)"}`; if (sp.textContent !== t) sp.textContent = t; }
  for (const e of lijst) { const o = e.o, br = o.br || (o.br = o.b.offsetWidth || 110), b = [e.x - br / 2, e.y - 17, e.x + br / 2, e.y + 17], ok = e.ok && b[0] > 4 && b[2] < w - 4 && b[1] > 6 && b[3] < h - (smal() ? 74 : 70) && !raakt(b); if (ok) { vol.push(b); o.b.style.transform = `translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`; } if (ok !== o.zie) { o.zie = ok; o.b.style.visibility = ok ? "visible" : "hidden"; } }
  for (const o of labels) { const n = o.id ? S.tel[o.id] : o.brein ? { aan: "on", uit: "off", laadt: "loading", game: "paused" }[G.motor] || "" : ""; if (n !== o.n) { o.n = n; o.c.textContent = n; o.c.className = !n ? "" : o.id && S.lijst[o.id].some((p) => p.fout) ? "mis" : "vol"; o.br = 0; } }
}
const kaart = Q(".kaart"), kc = kaart.getContext("2d"); let kb; const KS = Math.min(380 / 100, 330 / 131) * 0.97, kf = (x, z) => [190 + x * KS, 165 + (z + 28.5) * KS];
function tekenKaartje() { kb = document.createElement("canvas"); kb.width = 380; kb.height = 330; const k = kb.getContext("2d"), vak = (x0, z0, x1, z1, c, r = 4) => { const [a, b] = kf(x0, z0), [d, e] = kf(x1, z1); k.fillStyle = c; k.beginPath(); k.roundRect(a, b, d - a, e - b, r); k.fill(); }; vak(-50, -94, 50, 13, "#ffffff14", 8); vak(-26, 13.5, 26, 37, "#ffca8540", 8); vak(-13.5, 37.5, 13.5, 47.5, "#b2805a90", 4); vak(-8, -87, 8, -80, "#a98bff"); vak(36, -11.5, 42, 0, "#8f97c0"); LIJNEN.forEach((l, i) => l.stations.forEach((s, n) => vak(plaats(i).x - 2.8, zVan(n) - 4, plaats(i).x + 2.8, zVan(n) + 4, s.kleur, 3))); }
function tekenKaart() { kc.clearRect(0, 0, 380, 330); kc.drawImage(kb, 0, 0); const stip = (x, z, k, r) => { kc.fillStyle = k; kc.beginPath(); kc.arc(...kf(x, z), r, 0, 7); kc.fill(); }; for (const m of mensen) if (m.visible) stip(m.position.x, m.position.z, "#fff", 2.6); for (const w of spoorT.wagens) stip(w.position.x, w.position.z, "#ff6a5a", 3.2); stip(gids.position.x, gids.position.z, "#ff3b2d", 5); const [x, y] = kf(cam.position.x, cam.position.z); kc.save(); kc.translate(kl(x, 8, 372), kl(y, 8, 322)); kc.rotate(-(Math.PI + C.yaw)); kc.fillStyle = "rgba(255,255,255,.3)"; kc.beginPath(); kc.moveTo(0, 0); kc.lineTo(-24, 44); kc.lineTo(24, 44); kc.fill(); kc.fillStyle = "#ffc64d"; kc.beginPath(); kc.arc(0, 0, 6.5, 0, 7); kc.fill(); kc.restore(); }
kaart.onclick = (e) => { if (stop >= 0) return; const b = kaart.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width * 380 - 190) / KS, z = ((e.clientY - b.top) / b.height * 330 - 165) / KS - 28.5; let best = null, bd = 1e9; for (const o of labels) { const d = Math.hypot(o.p.x - x, o.p.z - z); if (d < bd) { bd = d; best = o; } } if (z > 11) { if (lopen) { if (!botst(x, z)) vliegNaar({ ...C, t: V3(x, 1.72, z) }, 600); } else { sluit(false); vliegNaar(bijEntree()); } } else if (lopen) { if (!botst(x, z)) vliegNaar({ ...C, t: V3(x, 1.72, z) }, 600); } else best.b.onclick(); };

// ---------------------------------------------------------------- de klok
let laatst = 0, sim = 0, langzaam = 0, tGeg = 0, sig = "";
export function ritme(nu) {                  // hoe vaak tekenen? zuinig als Qwen of een video de kaart nodig heeft
  if (G.motor === "game") return 0; const zelf = nu - bezig < 2500 || vlucht || ((lopen || rijden) && nu - bezig < 60000), druk = (G.echt || G.weg) && G.kaartBezig;
  if (F.rustig?.()) return zelf ? 60 : nu - laatsteWerk < 5000 ? 12 : 0; if (zelf) return druk ? 40 : 60; if (nu - bezig > 300000 && nu - laatsteWerk > 6000) return 0; return druk ? 12 : 30;
}
function tik(nu) {
  requestAnimationFrame(tik); if (document.hidden || !scene) { laatst = nu; return; }
  if (nu - tGeg > 1000) { tGeg = nu; ververs(); } const fps = ritme(nu); if (!fps && !vuil) { laatst = nu; return; } const dt0 = nu - laatst; if (dt0 < 1000 / (fps || 4) - 3) return; laatst = nu;
  if (fps >= 40 && dt0 < 200) { if (dt0 > 1000 / fps + 11) { if (++langzaam > 40 && dpr > 0.75) { dpr = Math.max(0.75, dpr - 0.25); r3.setPixelRatio(dpr); maten(); langzaam = 0; } } else langzaam = Math.max(0, langzaam - 1); }
  const dt = Math.min(dt0, 90); if (stop < 0) loop(dt); stapWereld(dt); zetCamera(dt); r3.render(scene, cam); zetLabels(); tekenKaart(); vuil = false;
}
function ververs() {
  G = F.gegevens(); const n = stand(G), z = G.zones || {}, s = JSON.stringify([n.pakken.map((p) => [p.id, p.i, p.vak, p.fout, p.af, p.bezig]), n.tel, G.nodig, z.personal, z.work, G.claude?.today, G.echt, G.weg]); S = n; kluisDicht(z); if (s !== sig) { sig = s; nieuwWerk(); } const m = Q(".merk"); const t = G.echt ? "Live" : G.weg ? "Away" : "Example"; if (m.textContent !== t) { m.textContent = t; m.className = "merk " + (G.echt ? "live" : ""); }
}
const drukBij = (m) => { const u = m.userData; if (u.id === "referee" && demo.stop) return demo.stop === "ask"; if (u.id === "c2" && demo.stop) return demo.stop === "exam"; if (u.id === "jijk" && demo.stop) return demo.stop === "idea"; if (["planner", "writer", "checker", "dev", "rev"].includes(u.id)) return doet(u.id, G)[0] !== "vrij"; return /klantp|jijk|referee|^c\d/.test(u.id) ? false : !!S.lijst[u.bij]?.some((p) => p.bezig); };
function stapWereld(dt) {
  if (!calm.matches || lopen) sim += dt; const t = sim / 1000; zetKisten(dt); buiten(t); leven.stap(calm.matches ? 0 : dt, t, drukBij, spreek, cam.position, dt, calm.matches);
  // whoever stands between you and the person you talk to steps out of the picture
  for (const m of [...mensen, gids]) { const u = m.userData; let voor = false; if (spreek && m !== spreek) { const x = spreek.position.x - cam.position.x, z = spreek.position.z - cam.position.z, l = Math.hypot(x, z) || 1, a = m.position.x - cam.position.x, b = m.position.z - cam.position.z, langs = (a * x + b * z) / l; voor = langs > -0.6 && langs < l && Math.abs(a * z - b * x) / l < 0.75; } if (voor && m.visible) { m.visible = false; u.opzij = true; } else if (!voor && u.opzij) { m.visible = true; u.opzij = false; } }
  for (const m of mensen) m.schaduw.position.y = 0.02 - m.position.y / 1.1 + (m.userData.stand === "werkt" ? 0.14 : 0);
  { const d = spreek === gids ? null : gids.userData.doel; let gaat = 0; if (d) { const v = V3().subVectors(d, gids.position), l = v.length(); if (l > 0.08) { const s = Math.min(l, dt * 0.0034); gids.position.addScaledVector(v.normalize(), s); gids.rotation.y = Math.atan2(v.x, v.z); gaat = 1; } else gids.userData.doel = null; } if (!gaat) gids.rotation.y += hoekv(Math.atan2(cam.position.x - gids.position.x, cam.position.z - gids.position.z), gids.rotation.y) * Math.min(1, dt / 260); gids.children[0].position.y = gids.children[1].position.y = gaat ? Math.abs(Math.sin(t * 9)) * 0.06 : Math.sin(t * 1.7) * 0.012; const zw = (Math.sin(t * 0.35) > 0.8 || spreek === gids) && !gaat; gids.armen[0].rotation.x = gaat ? Math.sin(t * 9) * 0.6 : 0; gids.armen[1].rotation.x = gaat ? -Math.sin(t * 9) * 0.6 : stop >= 0 ? -1.2 : zw ? -2.6 : 0; gids.armen[1].rotation.z = !gaat && (stop >= 0 || zw) ? (zw ? -0.45 : 0.4) + (zw ? Math.sin(t * 8) * 0.25 : 0) : 0.12; }
  { const u = poes.userData; if (u.doel) { const v = V3().subVectors(u.doel, poes.position), l = v.length(), s = dt * 0.0011; if (l < s) u.doel = null; else { poes.position.addScaledVector(v.normalize(), s); poes.rotation.y += hoekv(Math.atan2(v.x, v.z), poes.rotation.y) * Math.min(1, dt / 160); poes.children[0].position.y = Math.abs(Math.sin(t * 8)) * 0.03; } } else if (u.kijkt > 0) { u.kijkt -= dt; u.wacht = 1500; poes.rotation.y += hoekv(Math.atan2(cam.position.x - poes.position.x, cam.position.z - poes.position.z), poes.rotation.y) * Math.min(1, dt / 160); } else if ((u.wacht -= dt) < 0) { u.wacht = 5000 + Math.random() * 9000; const p = [[-11, 28], [-6, 27], [7, 26.5], [12, 28], [-22, 29.5], [6, 34], [-12, 35]]; const [x, z] = p[Math.floor(Math.random() * p.length)]; u.doel = V3(x, 0, Math.max(z, 26.8)); } }
  { const [vx, vz] = spoor(spoorT.s + 2.6), voor = !rijden && (Math.hypot(cam.position.x - vx, cam.position.z - vz) < 2 && lopen || mensen.some((m) => m.visible && m.userData.stand === "loopt" && Math.hypot(m.position.x - vx, m.position.z - vz) < 1.3)); spoorT.v = kl((spoorT.v || 0) + (voor ? -dt * 0.006 : dt * 0.002), 0, 3.4); spoorT.s = (spoorT.s + spoorT.v * dt / 1000) % RONDE; spoorT.wagens.forEach((w, i) => { const [x, z, r] = spoor(spoorT.s - i * 2.15); w.position.set(x, 0, z); w.rotation.y = r; w.visible = !(rijden && i === 1 && C.d < 0.5); }); }
  drones.forEach((g, i) => { const a = (t * 0.028 + g.fase) * Math.PI * 2; g.position.set(Math.sin(a * 2 + i) * 41, 7.4 + Math.sin(t * 1.3 + i) * 0.4 + i * 0.8, -33 + Math.cos(a) * 36); g.rotation.y = a * 2; });
  const pos = sproei.geometry.attributes.position; let n = 0; armen.forEach((a, i) => { const druk = S.lijst[a.userData.id].some((p) => p.bezig), q = t * (druk ? 1.7 : 0.5) + i * 1.3; a.b1.rotation.x = 0.35 + (druk ? Math.sin(q) * 0.2 : -0.2 + Math.sin(q) * 0.05); a.b2.rotation.x = 1.35 + (druk ? Math.sin(q * 1.6 + 1) * 0.28 : -0.2); if (druk && Math.sin(q * 1.6 + 1) > 0.2) { const w = a.b2.localToWorld(V3(0, 1.14, 0)); for (let k = 0; k < 14 && n < 90; k++, n++) { const f = (t * 2.6 + k * 0.137) % 1, h = k * 2.4 + i; pos.setXYZ(n, w.x + Math.sin(h) * f * 0.45, w.y + f * 0.35 - f * f * 0.85, w.z + Math.cos(h) * f * 0.45); } } }); sproei.geometry.setDrawRange(0, n); pos.needsUpdate = true;
}
doekje.addEventListener("webglcontextlost", (e) => { e.preventDefault(); meld("The graphics card is gone for a moment. Refresh the page if the picture stays still."); });
new ResizeObserver(maten).observe(huis); addEventListener("visibilitychange", () => { if (document.hidden) stilte(); else { aanraak(); vuil = true; } }); huis.addEventListener("pointermove", () => { if (performance.now() - bezig > 2500) bezig = performance.now() - 2500; }, { passive: true });
/** Same story without 3D, for a slow laptop. */
function naarSimpel() { const i = Math.max(0, stop); stilte(); scene = null; r3.dispose(); huis.remove(); openPlain(i); }
window.halFabriek = { station: (id) => stationKaart(id), loop: () => loopModus(true), praat: (id) => praatMet(id === "hal" ? gids : mensen.find((m) => m.userData.id === id)) };
window.__fab = { info: () => ({ ...r3.info.render, geo: r3.info.memory }), C, gaTijd: (ms, stap = 50) => { for (let i = 0; i < Math.round(ms / stap); i++) { if (i % 20 === 0) ververs(); if (stop < 0) loop(stap); stapWereld(stap); zetCamera(stap); } r3.render(scene, cam); zetLabels(); tekenKaart(); }, botst: (x, z) => botst(x, z), mensen: () => mensen, leven: () => leven, spoor, RONDE, ritme, vlieg: (o) => { vlucht = null; Object.assign(C, o); }, S: () => S, trein: () => spoorT };
Promise.all(['700 40px "Barlow Condensed"', '600 40px "Barlow Condensed"', "600 16px Figtree"].map((f) => document.fonts.load(f))).catch(() => 0).then(() => { maten(); bouw(); ververs(); Object.assign(C, bijEntree()); C.d = 16; C.pitch = 0.08; C.yaw = 0; Q(".laden").hidden = true; F.klaar?.(); setTimeout(() => { if (stop < 0 && !lopen && !rijden && $("paneel").hidden) toon(0); }, 900); requestAnimationFrame(tik); });
