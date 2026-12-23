// De hal en de entree. Alles wat stilstaat wordt per lijn samengevoegd, zodat de videokaart weinig te doen heeft.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { LIJNEN } from "./inhoud.js";
export const STAP = 8.6, zVan = (i) => -3.6 - i * STAP;
export const eindZ = (l) => l.stations.length ? zVan(l.stations.length - 1) - 3 : -12;
const M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), S1 = new T.Vector3(1, 1, 1), PI = Math.PI;
const dim = (k, f) => new T.Color(k).multiplyScalar(f);

export class Bouwdoos {
  constructor() { this.d = []; }
  vorm(g, kleur, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed(); g.deleteAttribute("uv");
    g.applyMatrix4(M.compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S1));
    const c = new T.Color(kleur), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new T.BufferAttribute(a, 3)); this.d.push(g); return this;
  }
  blok(k, w, h, d, x, y, z, rx, ry, rz) { return this.vorm(new T.BoxGeometry(w, h, d), k, x, y, z, rx, ry, rz); }
  rond(k, w, h, d, r, x, y, z, rx, ry, rz) { return this.vorm(new RoundedBoxGeometry(w, h, d, Math.min(w, h, d) > 0.3 ? 2 : 1, r), k, x, y, z, rx, ry, rz); }
  buis(k, r1, r2, h, x, y, z, rx, ry, rz, n = 16) { return this.vorm(new T.CylinderGeometry(r1, r2, h, n), k, x, y, z, rx, ry, rz); }
  pil(k, r, h, x, y, z, rx, ry, rz) { return this.vorm(new T.CapsuleGeometry(r, h, 4, 12), k, x, y, z, rx, ry, rz); }
  bol(k, r, x, y, z, n = 18) { return this.vorm(new T.SphereGeometry(r, n, Math.ceil(n * 0.7)), k, x, y, z); }
  geo() { return mergeGeometries(this.d); }
}
export const doek = (w, h, teken) => { const c = document.createElement("canvas"); c.width = w; c.height = h; teken(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export function letters(tekst, { kleur = "#fff", hoogte = 1, onder = "", klein = "#b9c1dd" } = {}) {
  const px = 110, c0 = document.createElement("canvas").getContext("2d"), f = `700 ${px}px "Barlow Condensed"`, f2 = `600 46px "Barlow Condensed"`;
  c0.font = f; let w = c0.measureText(tekst).width; c0.font = f2; w = Math.ceil(Math.max(w, c0.measureText(onder).width)) + 16;
  const h = onder ? 180 : 122;
  const t = doek(w, h, (c) => { c.font = f; c.fillStyle = kleur; c.fillText(tekst, 6, 98); if (onder) { c.font = f2; c.fillStyle = klein; c.fillText(onder, 8, 158); } });
  const m = new T.Mesh(new T.PlaneGeometry(hoogte * w / h, hoogte), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.userData.w = hoogte * w / h; return m;
}
const vlak = (w, h, mat, x, y, z, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; return m; };

// lichte, warme kleuren: hout, zandkleur en lila staal. Alleen de lijnen in aanbouw zijn grijs.
export const PAL = { DK: "#2c3154", ST: "#454d7c", M2: "#6a75ab", LM: "#c3caea", hout: "#b98458", houtd: "#8a5b3d", plaat: "#8d5f45", tegel: "#d2a578", tekst: "#ffffff", uit: ["#3a4060", "#4b5276", "#5d658c"] };
export const plaats = (i) => ({ x: -39 + i * 13, z: 0, r: 0 });
export const ENTREE = { x: 26, z0: 13, z1: 37, deur: 5.2 };       // halve breedte, begin, eind, halve deuropening
const naarWereld = (p, x, y, z) => new T.Vector3(p.x + x * Math.cos(p.r) + z * Math.sin(p.r), y, p.z - x * Math.sin(p.r) + z * Math.cos(p.r));
export { naarWereld };

function station(vast, licht, s, z, P, uit) {
  const k = s.kleur, T1 = uit ? P.uit[2] : P.LM, { DK, ST, M2, LM } = P;
  for (const x of [-1.3, 1.3]) vast.buis(uit ? T1 : LM, 0.05, 0.05, 2.7, x, 1.45, z + 1.5, 0, 0, 0, 10);
  vast.vorm(new T.TorusGeometry(0.5, 0.05, 8, 10, PI / 2), uit ? T1 : LM, 0.8, 2.8, z + 1.5); vast.vorm(new T.TorusGeometry(0.5, 0.05, 8, 10, PI / 2), uit ? T1 : LM, -0.8, 2.8, z + 1.5, 0, 0, PI / 2); vast.buis(uit ? T1 : LM, 0.05, 0.05, 1.62, 0, 3.3, z + 1.5, 0, 0, PI / 2, 10);
  if (!uit) { licht.buis(k, 0.035, 0.035, 1.6, 0, 3.18, z + 1.5, 0, 0, PI / 2, 8); for (const x of [-1.2, 1.2]) licht.buis(k, 0.03, 0.03, 2.4, x, 1.5, z + 1.52, 0, 0, 0, 8); }
  const zuil = (x, dz) => { vast.rond(uit ? P.uit[1] : P.hout, 0.8, 1, 0.55, 0.12, x, 0.62, z + dz); vast.rond(T1, 0.86, 0.08, 0.62, 0.03, x, 1.15, z + dz); };
  const scherm = (x, y, dz, w, h, ry) => {
    vast.rond(DK, w + 0.12, h + 0.12, 0.08, 0.03, x, y, z + dz, 0, ry); vast.blok(DK, 0.08, y - 0.2, 0.08, x - Math.sin(ry) * 0.08, (y - 0.2) / 2 + 0.1, z + dz - Math.cos(ry) * 0.08);
    const o = (d) => [x + Math.sin(ry) * d, z + dz + Math.cos(ry) * d]; let [a, b] = o(0.05);
    (uit ? vast : licht).blok(uit ? P.uit[0] : dim(k, 0.22), w, h, 0.02, a, y, b, 0, ry); [a, b] = o(0.065);
    if (!uit) for (let r = 0; r < 4; r++) licht.blok(r % 2 ? dim(k, 0.7) : k, w * [0.7, 0.5, 0.62, 0.34][r], h * 0.08, 0.02, a, y + h * (0.3 - r * 0.2), b, 0, ry);
  };
  if (s.type === "bord") {
    vast.blok(M2, 0.12, 1.9, 3, -2.72, 1.55, z - 0.6); vast.blok("#caa878", 0.05, 1.6, 2.7, -2.64, 1.6, z - 0.6);
    ["#ffd66b", "#ff9db0", "#8fd8ff", "#b8f0a0", "#ffb978", "#d6b3ff"].forEach((c, n) => (uit ? vast : licht).blok(uit ? P.uit[1] : dim(c, 0.72), 0.03, 0.46, 0.52, -2.59, 1.98 - (n % 2) * 0.68, z + 0.25 - Math.floor(n / 2) * 0.82));
    vast.buis(T1, 0.95, 0.4, 0.85, 0, 2.5, z - 0.4, 0, 0, 0, 28); vast.buis(M2, 0.38, 0.38, 0.4, 0, 2, z - 0.4); for (const a of [-0.72, 0.72]) vast.blok(ST, 0.08, 2.3, 0.08, a, 1.2, z - 0.4);
  } else if (s.type === "tafel") {
    vast.rond(uit ? P.uit[1] : P.hout, 1.1, 0.85, 1.9, 0.14, 2, 0.55, z - 0.5); vast.rond(T1, 1.25, 0.08, 2.05, 0.03, 2, 1.02, z - 0.5);
    if (!uit) { licht.blok(dim(k, 0.35), 1.05, 0.02, 1.85, 2, 1.07, z - 0.5); for (let n = 0; n < 5; n++) licht.blok(k, n % 2 ? 0.3 : 0.5, 0.12 + (n * 7 % 4) * 0.12, 0.22, 1.85 + (n % 2) * 0.3, 1.14 + (n * 7 % 4) * 0.06, z - 1.2 + n * 0.34); }
    scherm(-2.6, 2, -1.2, 1.3, 0.85, 0.7);
  } else if (s.type === "arm") { for (const [x, d] of [[1.95, 0.1], [-1.95, -1.9]]) { vast.rond(M2, 0.85, 0.42, 0.85, 0.06, x, 0.34, z + d); vast.buis(DK, 0.3, 0.36, 0.2, x, 0.62, z + d); } scherm(-2.6, 2, 0.4, 1.1, 0.75, 0.9);
  } else if (s.type === "glas") {
    for (const a of [-1.7, 1.7]) for (const b of [-2.4, 0.9]) vast.blok(T1, 0.1, 3, 0.1, a, 1.55, z + b);
    for (const b of [-2.4, 0.9]) vast.blok(T1, 3.5, 0.1, 0.1, 0, 3.05, z + b); for (const a of [-1.7, 1.7]) { vast.blok(T1, 0.1, 0.1, 3.3, a, 3.05, z - 0.75); licht.blok("#9fdcff", 0.08, 0.05, 3, a * 0.7, 2.98, z - 0.75); licht.blok(k, 0.05, 0.05, 3.3, a, 0.2, z - 0.75); }
    zuil(2.4, 0.2); scherm(-2.6, 2, -0.6, 1.2, 0.8, 1.1);
  } else if (s.type === "stapel") {
    for (const [a, b, n] of [[-2.1, 0.3, 2], [-2.1, -1, 3], [2.1, -1, 3], [2.1, 0.3, 1]]) { vast.blok("#7a5f42", 0.95, 0.14, 0.95, a, 0.22, z + b); for (let q = 0; q < n; q++) { vast.rond(uit ? P.uit[1] : "#b98a5a", 0.78, 0.62, 0.78, 0.03, a, 0.62 + q * 0.64, z + b, 0, q * 0.12); if (!uit) licht.blok(k, 0.8, 0.05, 0.16, a, 0.62 + q * 0.64, z + b, 0, q * 0.12); } }
  } else if (s.type === "scan") {
    vast.vorm(new T.TorusGeometry(1.25, 0.13, 10, 40), M2, 0, 1.55, z - 0.5); if (!uit) licht.vorm(new T.TorusGeometry(1.1, 0.03, 8, 48), k, 0, 1.55, z - 0.5); scherm(-2.6, 2, -1.3, 1.2, 0.8, 0.8);
  } else if (s.type === "pers") {
    for (const a of [-1.05, 1.05]) vast.blok(M2, 0.24, 2.7, 0.5, a, 1.45, z - 0.5); vast.rond(M2, 2.5, 0.6, 0.8, 0.06, 0, 2.85, z - 0.5); if (!uit) licht.blok(k, 1.6, 0.08, 0.03, 0, 2.85, z - 0.08); scherm(-2.6, 2, -1.3, 1.2, 0.8, 0.8);
  } else if (s.type === "balie") {
    vast.rond(uit ? P.uit[2] : "#8a5d3c", 0.75, 1.02, 2.4, 0.06, 2.05, 0.64, z - 0.5); vast.rond(T1, 0.9, 0.07, 2.55, 0.03, 2.05, 1.18, z - 0.5); if (!uit) licht.blok(k, 0.03, 0.05, 2.1, 1.66, 0.32, z - 0.5);
    vast.rond("#e7e2f2", 1.15, 0.72, 0.1, 0.09, -2.5, 2.35, z - 1.2, 0, 0.7); for (let n = 0; n < 3; n++) vast.bol(DK, 0.07, -2.71 + n * 0.21, 2.35, z - 1.02 - n * 0.18, 10); vast.blok(DK, 0.06, 1.9, 0.06, -2.55, 1.05, z - 1.26);
  } else if (s.type === "camera") {
    for (let a = 0; a < 3; a++) vast.blok(DK, 0.06, 1.5, 0.06, 1.95 + Math.sin(a * 2.1) * 0.3, 0.85, z + 0.3 + Math.cos(a * 2.1) * 0.3, Math.cos(a * 2.1) * -0.35, 0, Math.sin(a * 2.1) * 0.35);
    vast.rond(DK, 0.7, 0.45, 0.4, 0.05, 1.9, 1.75, z + 0.3); vast.buis(M2, 0.17, 0.2, 0.35, 1.45, 1.75, z + 0.3, 0, 0, PI / 2); vast.buis("#77809f", 0.12, 0.12, 0.02, 1.27, 1.75, z + 0.3, 0, 0, PI / 2);
    vast.blok("#6f7690", 0.05, 2.5, 3, -2.6, 1.6, z - 0.5); vast.rond("#8b92aa", 0.2, 0.9, 1.2, 0.04, 2.3, 2.7, z - 1.5, 0, 0, 0.35); vast.blok(DK, 0.06, 2.6, 0.06, 2.42, 1.35, z - 1.5);
  } else { zuil(2, -0.5); scherm(-2.6, 2, -1.2, 1.3, 0.85, 0.7); if (!uit) { licht.blok(k, 0.6, 0.03, 0.38, 2, 1.21, z - 0.5); } }
}

const gloed = () => doek(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.5, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });

const GROEN = ["#4f9a5e", "#6db56a", "#3c7f58", "#87c573"];
export function plant(d, x, z, h = 1, pot = "#e9dcc9", n = 0) {      // kamerplant met grote bladeren
  d.buis(pot, 0.34 * h, 0.24 * h, 0.5 * h, x, 0.25 * h, z, 0, 0, 0, 18); d.buis("#4a3426", 0.3 * h, 0.3 * h, 0.02, x, 0.5 * h, z, 0, 0, 0, 14);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + n, k = 0.35 + (i % 3) * 0.22; d.vorm(new T.SphereGeometry(0.2 * h, 8, 6).scale(0.55, 1.9, 0.16), GROEN[(i + n) % 4], x + Math.sin(a) * k * 0.7 * h, (0.8 + (i % 3) * 0.24) * h, z + Math.cos(a) * k * 0.7 * h, k, a, 0); }
}
export function boom(d, x, z, h = 1, n = 0) {                        // binnenboom in een ronde bak met een zitrand
  d.buis("#e9dcc9", 1.05, 0.95, 0.5, x, 0.25, z, 0, 0, 0, 26); d.buis("#b98458", 1.16, 1.16, 0.07, x, 0.52, z, 0, 0, 0, 26); d.buis("#4a3426", 0.85, 0.85, 0.05, x, 0.55, z, 0, 0, 0, 20);
  d.buis("#7d5a42", 0.09, 0.16, 2.5 * h, x, 0.5 + 1.25 * h, z, 0.03, 0, 0.04, 9);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + n, r = i ? 0.35 + (i % 3) * 0.33 : 0; d.vorm(new T.IcosahedronGeometry(0.66 - (i % 3) * 0.1, 1), GROEN[(i + n) % 4], x + Math.sin(a) * r, 2.7 * h + 0.5 + (i % 4) * 0.36, z + Math.cos(a) * r, i, a, 0); }
}
const bank = (d, x, z, ry, k, w = 2.6) => {          // bank: rug wijst van de kijkrichting af
  const c = Math.cos(ry), s = Math.sin(ry), o = (a, y, b) => [x + a * c + b * s, y, z - a * s + b * c];
  d.rond(k, w, 0.36, 0.95, 0.12, ...o(0, 0.32, 0), 0, ry); d.rond(k, w, 0.7, 0.28, 0.12, ...o(0, 0.7, -0.42), 0, ry); for (const q of [-1, 1]) { d.rond(k, 0.26, 0.55, 0.95, 0.12, ...o(q * (w / 2), 0.5, 0), 0, ry); }
  d.rond("#f2c98a", 0.42, 0.36, 0.14, 0.06, ...o(-w / 2 + 0.5, 0.68, -0.18), -0.25, ry); d.rond("#e88f7a", 0.42, 0.36, 0.14, 0.06, ...o(w / 2 - 0.5, 0.68, -0.18), -0.25, ry);
};
const schilderij = () => doek(420, 340, (c, w, h) => {     // het paard uit het oude kantoor
  const u = 26, ox = 40, oy = 52; c.fillStyle = "#a9d8f0"; c.fillRect(0, 0, w, h); c.fillStyle = "#cfe9f5"; c.fillRect(0, h * 0.4, w, h); c.fillStyle = "#7fb55a"; c.fillRect(0, h * 0.72, w, h);
  const p = { m: "#3a2416", b: "#8a5a32", e: "#1a1010", t: "#3a2416", h: "#2a1a10" };
  ["..mm..........", ".bbbm.........", "bebbbm........", "bbbbbmm.......", "...bbbbbbbbbb.", "...bbbbbbbbbbt", "...bbbbbbbbb.t", "...b.b...b.b.t", "...b.b...b.b..", "...h.h...h.h.."].forEach((r, j) => [...r].forEach((k, i) => { if (p[k]) { c.fillStyle = p[k]; c.fillRect(ox + i * u * 0.95, oy + j * u * 0.9, u, u * 0.95); } }));
});

export function bouwHal(scene, { kerst = false } = {}) {
  const P = PAL, { DK, ST, M2, LM, hout, houtd } = P;
  const mv = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, metalness: 0.06 }), ml = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const spiegel = new T.Group(); spiegel.scale.y = -1; scene.add(spiegel);
  const zet = (vast, licht, p = { x: 0, z: 0, r: 0 }, spiegelen = true, schaduw = true) => {
    for (const [d, m] of [[vast, mv], [licht, ml]]) { if (!d.d.length) continue; const g = d.geo(), a = new T.Mesh(g, m); a.position.set(p.x, 0, p.z); a.rotation.y = p.r; if (m === mv) { a.castShadow = schaduw; a.receiveShadow = true; } scene.add(a); if (spiegelen) { const b = new T.Mesh(g, m); b.position.copy(a.position); b.rotation.copy(a.rotation); spiegel.add(b); } }
  };
  const gl = gloed(), raak = [];         // raak: waar je niet doorheen kunt lopen [x0, x1, z0, z1]
  const plas = (x, z, kleur, maat, op) => { const m = new T.Mesh(new T.PlaneGeometry(maat, maat), new T.MeshBasicMaterial({ map: gl, color: kleur, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending })); m.rotation.x = -PI / 2; m.position.set(x, 0.16, z); scene.add(m); };

  // ---------------------------------------------------------------- de lijnen
  LIJNEN.forEach((l, i) => {
    const p = plaats(i), vast = new Bouwdoos(), licht = new Bouwdoos(), e = eindZ(l), len = -e, zc = e / 2 + 0.3, uit = l.staat === "bouw";
    if (l.staat === "dicht") {              // de kluis: twee deuren, de lampen erboven kleuren live
      vast.rond("#5a5f92", 6.6, 4.2, 11, 0.5, 0, 2.1, -6); vast.rond(hout, 6.9, 0.16, 11.3, 0.07, 0, 4.25, -6); raak.push([p.x - 3.6, p.x + 3.6, -11.8, 0.1]);
      for (const x of [-1.55, 1.55]) { vast.rond(LM, 2.7, 3.2, 0.2, 0.09, x, 1.6, -0.5); for (let y = 0; y < 11; y++) vast.rond(y % 2 ? M2 : ST, 2.3, 0.25, 0.1, 0.03, x, 0.28 + y * 0.25, -0.38); vast.rond("#ffc64d", 0.7, 0.6, 0.2, 0.09, x, 1.45, -0.26); vast.vorm(new T.TorusGeometry(0.23, 0.055, 10, 24, PI), "#e6eaf8", x, 1.73, -0.26); vast.blok(DK, 0.08, 0.24, 0.05, x, 1.42, -0.15); }
      plant(vast, -3.1, 0.7, 1.2); plant(vast, 3.1, 0.7, 1.2, "#e9dcc9", 2);
    } else {
      vast.rond(uit ? P.uit[0] : P.plaat, 6.2, 0.14, len + 1.4, 0.06, 0, 0.06, zc);
      for (let k = 0; k < 8; k++) vast.blok(uit ? P.uit[1 + k % 2] : new T.Color(P.tegel).multiplyScalar(0.92 + (k * 3 % 4) * 0.04), 0.7, 0.02, len + 1, -2.63 + k * 0.752, 0.135, zc);
      vast.rond(uit ? P.uit[0] : "#4a5284", 1.36, 0.16, len, 0.06, 0, 0.94, zc); for (const a of [-0.76, 0.76]) vast.rond(uit ? P.uit[2] : LM, 0.12, 0.24, len, 0.05, a, 0.98, zc);
      for (let z = -0.6; z > e; z -= 2.6) for (const k of [-0.62, 0.62]) vast.buis(uit ? P.uit[2] : LM, 0.05, 0.07, 0.86, k, 0.5, z, 0, 0, 0, 10);
      raak.push([p.x - 1.1, p.x + 1.1, e - 0.3, 0.7]);
      l.stations.forEach((s, n) => { const z = zVan(n); station(vast, licht, s, z, P, uit); raak.push([p.x + 1, p.x + 3, z - 2, z + 0.9], [p.x - 3, p.x - 2, z - 2, z + 0.7]);
        if (!uit) plas(p.x, z, s.kleur, 7.5, 0.5); if (n < l.stations.length - 1 && !uit) plant(vast, (n % 2 ? 1 : -1) * 2.45, z - STAP / 2 + 0.6, 0.85 + (n % 3) * 0.12, ["#e9dcc9", "#e88f7a", "#f2c98a"][n % 3], n); });
      if (uit) { for (let n = 0; n < 10; n++) vast.blok(n % 2 ? "#3a4060" : "#ffc64d", 0.5, 0.18, 0.05, -2.25 + n * 0.5, 0.95, 1.0); for (const x of [-2.4, 2.4]) vast.buis(LM, 0.04, 0.04, 0.95, x, 0.48, 1.0);
        for (const [x, z] of [[-3.5, 1.5], [3.5, 1.5]]) { vast.vorm(new T.ConeGeometry(0.2, 0.62, 16), "#ff8a4a", x, 0.36, z); vast.rond("#ff8a4a", 0.5, 0.05, 0.5, 0.02, x, 0.04, z); vast.buis("#fff", 0.125, 0.15, 0.1, x, 0.36, z); } }
      if (l.id === "sw") { const a = zVan(6), b = zVan(4); vast.buis("#ff8a7a", 0.06, 0.06, b - a, 0, 4.35, (a + b) / 2, PI / 2); for (const z of [a, (a + b) / 2, b]) vast.buis(LM, 0.03, 0.03, 0.95, 0, 3.85, z + 1.5); }
    }
    const grijs = uit || l.staat === "dicht", t = letters(l.naam.toUpperCase(), { hoogte: 1.5, onder: l.wie, kleur: grijs ? "#cdd3ec" : "#fff", klein: "#e2e6f6" });
    t.position.set(p.x, l.staat === "dicht" ? 5.3 : 4.6, l.staat === "dicht" ? -0.5 : -1.6); if (t.userData.w > 6.6) t.scale.setScalar(6.6 / t.userData.w); scene.add(t);
    zet(vast, licht, p);
  });

  // ---------------------------------------------------------------- het gebouw
  const vast = new Bouwdoos(), schil = new Bouwdoos(), licht = new Bouwdoos(), los = new Bouwdoos(), plafond = new Bouwdoos(), losl = new Bouwdoos(), E1 = ENTREE;
  const L = -50, R = 50, A = -94, V = E1.z0, H = 12, TOP = 18, mz = (V + A) / 2, lz = V - A, B = R - L, dakY = (x) => H + (TOP - H) * (1 - (x / R) ** 2);
  for (let z = V; z >= A; z -= 8.9) {        // slanke houten spanten in een boog
    for (const s of [-1, 1]) schil.rond(hout, 0.34, H, 0.42, 0.1, s * (R - 0.5), H / 2, z);
    for (let k = 0; k < 14; k++) { const x0 = L + k * B / 14, x1 = x0 + B / 14, y0 = dakY(x0), y1 = dakY(x1), d = Math.hypot(x1 - x0, y1 - y0); schil.blok(k % 2 ? hout : "#c18d60", d + 0.08, 0.5, 0.26, (x0 + x1) / 2, (y0 + y1) / 2 - 0.3, z, 0, 0, Math.atan2(y1 - y0, x1 - x0)); }
  }
  for (let k = 0; k < 14; k++) { const x0 = L + k * B / 14, x1 = x0 + B / 14, y0 = dakY(x0), y1 = dakY(x1); schil.blok(k === 6 || k === 7 ? "#5b5fb0" : "#4a4378", Math.hypot(x1 - x0, y1 - y0) + 0.1, 0.12, lz, (x0 + x1) / 2, (y0 + y1) / 2 + 0.05, mz, 0, 0, Math.atan2(y1 - y0, x1 - x0)); }
  for (const s of [-1, 1]) for (let z = V - 4.45; z > A; z -= 8.9) schil.buis(LM, 0.04, 0.04, H, s * (R - 0.4), H / 2, z, 0, 0, 0, 8);
  for (const s of [-1, 1]) for (const y of [0.2, 5.2, 9.2]) schil.blok(LM, 0.12, y < 1 ? 0.4 : 0.08, lz, s * (R - 0.4), y, mz);
  schil.blok("#4a4a80", B, TOP + 1, 0.4, 0, TOP / 2, A); for (let k = 0; k < 34; k++) schil.blok(k % 2 ? hout : houtd, 1.4, 8.5, 0.12, -49 + k * 2.94, 4.25, A + 0.28);
  // voorwand: glas met een grote doorgang naar de entree, houten latten opzij
  for (const s of [-1, 1]) { for (let k = 0; k < 17; k++) schil.blok(k % 2 ? "#a87650" : hout, 1.34, dakY(s * (E1.x + 0.7 + k * 1.41)), 0.25, s * (E1.x + 0.7 + k * 1.41), dakY(s * (E1.x + 0.7 + k * 1.41)) / 2, V + 0.1);
    for (let x = E1.deur; x <= E1.x; x += 4.15) schil.buis(LM, 0.05, 0.05, 7, s * x, 3.5, V, 0, 0, 0, 10); schil.rond(hout, 0.4, 6.4, 0.7, 0.1, s * E1.deur, 3.2, V); raak.push(s < 0 ? [L, -E1.deur + 0.2, V - 0.6, V + 0.6] : [E1.deur - 0.2, R, V - 0.6, V + 0.6]); }
  schil.blok(LM, E1.x * 2, 0.12, 0.14, 0, 7, V); schil.rond(hout, E1.deur * 2 + 0.8, 0.5, 0.8, 0.12, 0, 6.5, V);
  // hangende bollen boven de paden, bomen en banken ertussen
  for (let i = 0; i < 6; i++) { const x = plaats(i).x + 6.5; for (let z = 4, n = i; z > -72; z -= 7.6, n++) { const y = 6.6 + (n % 3) * 0.7, o = (n % 2 ? 1 : -1) * 0.8; vast.buis(DK, 0.012, 0.012, dakY(x) - y - 0.5, x + o, (dakY(x) + y) / 2, z, 0, 0, 0, 4); licht.bol(n % 3 ? "#ffe3b0" : "#ffd08a", 0.3 + (n % 3) * 0.07, x + o, y, z, 14); if (n % 2) plas(x + o, z, "#ffca85", 9, 0.26); }
    for (let z = -9, n = i; z > -70; z -= 17.2, n++) { const s = (n % 2 ? 1 : -1) * 2.05; boom(vast, x + s, z, 0.95 + (n % 3) * 0.14, n); raak.push([x + s - 1.25, x + s + 1.25, z - 1.25, z + 1.25]); vast.rond(hout, 0.6, 0.09, 2.2, 0.04, x - s * 1.1, 0.5, z - 6); for (const q of [-0.8, 0.8]) vast.blok(LM, 0.5, 0.46, 0.07, x - s * 1.1, 0.23, z - 6 + q); raak.push([x - s * 1.1 - 0.5, x - s * 1.1 + 0.5, z - 7.3, z - 4.7]); } }
  // de uitkijkplek: twee luie stoelen, een kleed en een verrekijker bij het westelijke raam; de trein rijdt ervoor langs
  { const z = -56; vast.rond(hout, 7.4, 0.12, 9, 0.05, -40.2, 0.06, z); vast.rond("#f4dcc0", 5, 0.03, 6.4, 0.01, -39.9, 0.135, z); for (const s of [-1.5, 1.5]) { vast.rond("#4fa88a", 1.5, 0.3, 1.05, 0.12, -39.5, 0.48, z + s); vast.rond("#4fa88a", 0.28, 1.15, 1.05, 0.12, -38.65, 0.92, z + s, 0, 0, -0.3); vast.rond("#4fa88a", 0.9, 0.22, 0.9, 0.1, -41.0, 0.36, z + s); vast.rond("#ffe3b8", 0.18, 0.36, 0.6, 0.07, -38.95, 1.05, z + s, 0, 0, -0.3); for (const q of [-0.5, 0.5]) vast.rond(hout, 1.3, 0.1, 0.12, 0.03, -39.5, 0.8, z + s + q); }
    vast.buis(hout, 0.38, 0.38, 0.06, -39.6, 0.55, z, 0, 0, 0, 20); vast.buis(LM, 0.04, 0.16, 0.42, -39.6, 0.33, z, 0, 0, 0, 10); vast.buis("#fff", 0.07, 0.06, 0.13, -39.5, 0.65, z + 0.1, 0, 0, 0, 10);
    for (let q = 0; q < 3; q++) vast.buis(houtd, 0.03, 0.03, 1.5, -42.1 + Math.sin(q * 2.1) * 0.25, 0.8, z - 3.5 + Math.cos(q * 2.1) * 0.25, Math.cos(q * 2.1) * -0.3, 0, Math.sin(q * 2.1) * 0.3, 8); vast.buis("#d9a441", 0.09, 0.13, 1.1, -42.2, 1.62, z - 3.5, 0, 0, PI / 2 - 0.12, 14); raak.push([-41.4, -43.7, z - 2.2, z + 2.2], [-42.7, -41.5, z - 4.1, z - 2.9]); }
  for (const s of [-1, 1]) for (let z = 6; z > -88; z -= 7.7) if (s > 0 || Math.abs(z + 54) > 12) plant(vast, s * 48.2, z, 1.5 + (z % 3 ? 0.2 : 0), "#e9dcc9", Math.abs(z | 0));
  // het brein: serverkasten achter glas
  const by = -80, bx = 0; { vast.rond(ST, 15, 0.16, 7, 0.07, bx, 0.08, by - 3.2); for (let i = 0; i < 7; i++) { const x = bx - 5.4 + i * 1.8; vast.rond("#2b2e58", 1.4, 3.3, 1.4, 0.16, x, 1.8, by - 4.4); for (let n = 0; n < 9; n++) licht.rond(["#a98bff", "#7d8bff", "#ff9ad0"][(i * 3 + n) % 3], 0.35 + ((i * 7 + n * 5) % 6) * 0.1, 0.06, 0.03, 0.012, x - 0.1, 0.6 + n * 0.3, by - 3.68); }
    for (let i = 0; i <= 6; i++) vast.buis(LM, 0.04, 0.04, 3.7, bx - 6.9 + i * 2.3, 1.95, by - 0.2, 0, 0, 0, 8); vast.rond(LM, 13.9, 0.1, 0.12, 0.04, bx, 3.8, by - 0.2); plant(vast, bx - 7.8, by + 0.3, 1.5); plant(vast, bx + 7.8, by + 0.3, 1.5, "#e88f7a", 3); raak.push([bx - 8, bx + 8, by - 7, by + 0.2]);
    const q = letters("THE BRAIN", { hoogte: 1.5, onder: "Qwen, on one graphics card", kleur: "#f0e6ff", klein: "#dcd6f5" }); q.position.set(bx, 4.8, by - 0.2); scene.add(q); const g = vlak(13.8, 3.6, new T.MeshBasicMaterial({ color: "#c9b4ff", transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide }), bx, 1.95, by - 0.2); scene.add(g); plas(bx, by + 2, "#a98bff", 16, 0.4); }

  // ---------------------------------------------------------------- de entree
  { const X = E1.x, Z0 = E1.z0, Z1 = E1.z1, zm = (Z0 + Z1) / 2, dz = Z1 - Z0, h = 7;
    plafond.blok("#5a4a78", X * 2, 0.14, dz, 0, h + 0.1, zm); for (let x = -X + 1; x < X; x += 1.6) plafond.blok(hout, 0.16, 0.34, dz, x, h - 0.2, zm);
    for (const s of [-1, 1]) { plafond.blok("#7a6aa0", 0.3, h, dz, s * X, h / 2, zm); for (let z = Z0 + 0.7; z < Z1; z += 0.9) plafond.blok(Math.round(z * 10) % 2 ? hout : "#c99a6c", 0.12, h, 0.42, s * (X - 0.24), h / 2, z); }
    for (let x = -X; x <= X + 0.1; x += 5.2) if (Math.abs(x) > 3) los.buis(LM, 0.06, 0.06, h, x, h / 2, Z1, 0, 0, 0, 10); for (const y of [0.1, 3.2, h - 0.1]) los.blok(LM, X * 2, 0.1, 0.12, 0, y, Z1);
    for (const s of [-1, 1]) { los.rond("#dba94a", 0.24, 3.4, 0.3, 0.06, s * 2.6, 1.7, Z1); for (const z of [0.1, 2.1]) los.buis("#dba94a", 0.04, 0.04, 3, s * 2.5, 1.55, Z1 + z, 0, 0, 0, 8); los.blok("#dba94a", 0.05, 0.08, 2, s * 2.5, 0.1, Z1 + 1.1); los.blok("#dba94a", 0.05, 0.08, 2, s * 2.5, 3.05, Z1 + 1.1); los.buis("#dba94a", 0.03, 0.03, 0.9, s * 2.4, 1.3, Z1 + 1.8, 0, 0, 0, 8); } 
    // balie in een boog met HAL erachter
    for (let k = -4; k <= 4; k++) { const a = k * 0.24, x = Math.sin(a) * 5.4, z = 17.9 + Math.cos(a) * 5.4 - 0.6; los.rond(k % 2 ? "#fff3e2" : "#ffe9d0", 1.36, 1.1, 0.7, 0.1, x, 0.56, z, 0, a); los.rond(hout, 1.42, 0.08, 0.95, 0.03, x, 1.14, z, 0, a); losl.blok("#ffc64d", 1.2, 0.05, 0.02, x + Math.sin(a) * 0.36, 0.16, z + Math.cos(a) * 0.36, 0, a); }
    raak.push([-5.4, 5.4, 19.4, 23.4]); los.rond(DK, 0.9, 0.55, 0.05, 0.03, -2.6, 1.55, 22.1, 0, PI - 0.35); plant(los, 3.4, 21.9, 0.01); los.vorm(new T.CylinderGeometry(0.12, 0.09, 0.26, 14), "#e88f7a", 3, 1.31, 22.3); for (let k = 0; k < 7; k++) los.bol(["#ffd66b", "#ff9db0", "#fff"][k % 3], 0.075, 3 + Math.sin(k * 2.4) * 0.14, 1.6 + (k % 3) * 0.08, 22.3 + Math.cos(k * 2.4) * 0.14, 8);
    // zithoek links: kleed, banken, tafel
    los.rond("#e8b48c", 9, 0.05, 7.4, 0.02, -16.5, 0.03, 24.5); los.rond("#f4dcc0", 8.2, 0.05, 6.6, 0.02, -16.5, 0.05, 24.5); bank(los, -16.5, 21.6, 0, "#6f86d6", 3.4); bank(los, -20, 24.8, PI / 2, "#e07a5f", 2.8); bank(los, -13, 24.8, -PI / 2, "#4fa88a", 2.8);
    los.buis(hout, 1, 1, 0.08, -16.5, 0.52, 24.8, 0, 0, 0, 30); los.buis(LM, 0.07, 0.3, 0.5, -16.5, 0.26, 24.8); los.rond("#fff", 0.5, 0.03, 0.36, 0.01, -16.7, 0.58, 24.6, 0, 0.4); los.buis("#ffc64d", 0.08, 0.07, 0.13, -16.1, 0.63, 25.1); raak.push([-21, -12, 20.8, 26.2]);
    // koffiebar rechts
    los.rond("#6b4a72", 1.1, 1.1, 7.6, 0.1, 18.5, 0.56, 22); los.rond("#ffe9d0", 1.35, 0.08, 7.9, 0.03, 18.5, 1.14, 22); raak.push([17.7, 25, 17.8, 26.2]); los.rond("#d9dff2", 0.7, 0.75, 0.9, 0.1, 18.6, 1.55, 20.3); los.rond(DK, 0.1, 0.3, 0.6, 0.03, 18.24, 1.45, 20.3); losl.bol("#7dffa0", 0.04, 18.23, 1.78, 20.05, 8);
    for (let k = 0; k < 5; k++) los.buis(["#fff", "#ffc64d", "#e88f7a", "#8fd8ff", "#fff"][k], 0.075, 0.06, 0.13, 18.4, 1.25, 21.3 + k * 0.24); for (const [z, k] of [[23.4, "#d59a5b"], [23.9, "#a3623f"], [24.4, "#e8b27d"]]) los.vorm(new T.SphereGeometry(0.14, 12, 8).scale(1, 0.6, 1), k, 18.5, 1.24, z); for (const z of [19.6, 21.2, 22.8, 24.4]) { los.buis(hout, 0.27, 0.27, 0.08, 16.8, 0.74, z, 0, 0, 0, 18); los.buis(LM, 0.04, 0.17, 0.7, 16.8, 0.36, z); }
    for (const y of [2.1, 3.1, 4.1]) { los.rond(hout, 0.5, 0.07, 6.8, 0.03, 25.4, y, 22); for (let k = 0; k < 11; k++) los.buis(["#fff", "#ffc64d", "#e88f7a", "#8fd8ff", "#b8f0a0"][(k + (y | 0)) % 5], 0.1, 0.08, 0.24 + (k % 3) * 0.08, 25.4, y + 0.2, 19 + k * 0.6); }
    for (const [x, z, r, y] of [[-16.5, 24.5, 1.5, 5], [10, 30, 1.2, 5.6], [-9.5, 30.5, 1, 5.7]]) { losl.vorm(new T.TorusGeometry(r, 0.06, 8, 48), "#ffe3b0", x, y, z, PI / 2); los.vorm(new T.TorusGeometry(r, 0.09, 8, 48), hout, x, y + 0.1, z, PI / 2); for (let k = 0; k < 3; k++) los.buis(LM, 0.012, 0.012, h - y, x + Math.sin(k * 2.1) * r, (h + y) / 2, z + Math.cos(k * 2.1) * r, 0, 0, 0, 4); }
    for (let k = 0; k < 4; k++) { losl.bol("#ffd08a", 0.2, 18.4, 3.7, 19.2 + k * 1.9, 12); los.buis(DK, 0.012, 0.012, 3.2, 18.4, 5.4, 19.2 + k * 1.9, 0, 0, 0, 4); }
    boom(los, -9.5, 31.5, 1, 1); boom(los, 10, 31.5, 1.05, 4); raak.push([-10.8, -8.2, 30.2, 32.8], [8.7, 11.3, 30.2, 32.8]); for (const [x, z, n] of [[-24.6, 15, 0], [24.6, 15, 1], [-24.6, 34, 2], [-6.4, 14.6, 5], [6.4, 14.6, 6], [-24.6, 29, 7]]) plant(los, x, z, 1.5, ["#e9dcc9", "#e88f7a", "#f2c98a"][n % 3], n);
    if (kerst) { for (let k = 0; k < 4; k++) los.vorm(new T.ConeGeometry(1.5 - k * 0.32, 1.5, 18), GROEN[k % 2 ? 0 : 2], 21.5, 1.3 + k * 0.85, 32.5); los.buis("#7d5a42", 0.16, 0.16, 0.7, 21.5, 0.35, 32.5); for (let k = 0; k < 26; k++) { const y = 0.9 + k * 0.125, r = 1.42 - (y - 0.9) * 0.4; losl.bol(["#ffd66b", "#ff5a6a", "#8fd8ff", "#fff"][k % 4], 0.07, 21.5 + Math.sin(k * 2.4) * r * 0.92, y, 32.5 + Math.cos(k * 2.4) * r * 0.92, 8); } losl.vorm(new T.OctahedronGeometry(0.26), "#ffd66b", 21.5, 5, 32.5); for (const [x, z, k, m] of [[20.2, 33.4, "#d8423f", 0.6], [22.8, 33.6, "#4f86d6", 0.5], [21.3, 34, "#ffc64d", 0.45]]) { los.rond(k, m, m, m, 0.04, x, m / 2, z); los.blok("#fff", m + 0.02, m + 0.02, 0.09, x, m / 2, z); } raak.push([19.5, 23.6, 30.8, 34.6]); }
    const sch = new T.Mesh(new T.PlaneGeometry(2.6, 2.1), new T.MeshBasicMaterial({ map: schilderij(), toneMapped: false })); sch.position.set(-X + 0.42, 2.7, 24.8); sch.rotation.y = PI / 2; sch.name = "paard"; scene.add(sch); los.rond("#d9a441", 0.12, 2.4, 2.9, 0.04, -X + 0.34, 2.7, 24.8);
    const w = letters("HAL'S FACTORY", { hoogte: 1.6, kleur: "#fff" }); w.position.set(0, 5.35, Z0 + 0.5); scene.add(w); losl.bol("#ff4a3a", 0.3, -6.1, 5.35, Z0 + 0.5, 18); los.vorm(new T.TorusGeometry(0.4, 0.06, 10, 28), LM, -6.1, 5.35, Z0 + 0.5);
    const par = doek(2048, 1024, (c, a, b) => {       // marmer in ruiten, met een rozet onder de kroonluchter
      let q = 3; const w = () => (q = (q * 16807) % 2147483647) / 2147483647, u = a / 26; c.fillStyle = "#f1e3d2"; c.fillRect(0, 0, a, b);
      for (let y = -1; y < b / u + 1; y++) for (let x = -1; x < 27; x++) { c.fillStyle = (x + y) % 2 ? ["#f3e6d6", "#efdfcd", "#f7ecdf"][(w() * 3) | 0] : ["#cf9f86", "#c99679", "#d6a98f"][(w() * 3) | 0]; c.fillRect(x * u, y * u, u - 1.5, u - 1.5); }
      c.lineWidth = 1.4; for (let i = 0; i < 260; i++) { let x = w() * a, y = w() * b; c.strokeStyle = w() > 0.5 ? "rgba(255,255,255,.4)" : "rgba(140,96,84,.22)"; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) c.lineTo((x += (w() - 0.4) * 46), (y += (w() - 0.5) * 36)); c.stroke(); }
      c.strokeStyle = "#d9a441"; c.lineWidth = 9; c.strokeRect(20, 20, a - 40, b - 40); const mx = a / 2, my = b * (27.5 - Z0) / dz, k1 = a / (X * 2); for (const [rr, kk] of [[3.6, "#d9a441"], [3.45, "#4d568f"], [2.5, "#d9a441"], [2.38, "#f7ecdf"]]) { c.fillStyle = kk; c.beginPath(); c.arc(mx, my, rr * k1, 0, 7); c.fill(); }
      for (let i = 0; i < 16; i++) { const h = i * PI / 8, l = i % 2 ? 1.6 : 2.3; c.fillStyle = i % 2 ? "#e07a5f" : "#d9a441"; c.beginPath(); c.moveTo(mx + Math.cos(h) * l * k1, my + Math.sin(h) * l * k1); c.lineTo(mx + Math.cos(h + 0.2) * 0.8 * k1, my + Math.sin(h + 0.2) * 0.8 * k1); c.lineTo(mx, my); c.lineTo(mx + Math.cos(h - 0.2) * 0.8 * k1, my + Math.sin(h - 0.2) * 0.8 * k1); c.fill(); } });
    const f = new T.Mesh(new T.PlaneGeometry(X * 2, dz), new T.MeshStandardMaterial({ map: par, roughness: 0.28, metalness: 0.05 })); f.rotation.x = -PI / 2; f.position.set(0, 0.012, zm); f.receiveShadow = true; scene.add(f);
    // hotellobby: zuilen, loper, sleutelkast, kofferkar, vleugel en een kroonluchter
    const GOUD = "#dba94a", ROOD = "#b8434a"; for (const s of [-1, 1]) for (const z of [18.5, 26.5, 34]) { const x = s * 12.4 - (z < 20 ? s * 1.6 : 0); if (z === 26.5) continue; los.buis("#f6ebdf", 0.42, 0.46, 6.4, x, 3.4, z, 0, 0, 0, 24); los.rond("#f6ebdf", 1.3, 0.3, 1.3, 0.05, x, 0.15, z); los.buis(GOUD, 0.53, 0.53, 0.12, x, 0.38, z, 0, 0, 0, 24); los.buis(GOUD, 0.56, 0.44, 0.34, x, 6.45, z, 0, 0, 0, 24); los.rond("#f6ebdf", 1.3, 0.24, 1.3, 0.05, x, 6.74, z); raak.push([x - 0.6, x + 0.6, z - 0.6, z + 0.6]); }
    los.rond(ROOD, 3, 0.03, 12.2, 0.01, 0, 0.03, 30.4); for (const s of [-1, 1]) { los.blok(GOUD, 0.1, 0.035, 12.2, s * 1.32, 0.034, 30.4); for (const z of [25.6, 28.6]) { los.buis(GOUD, 0.05, 0.05, 1, s * 2.1, 0.5, z, 0, 0, 0, 10); los.buis(GOUD, 0.2, 0.22, 0.05, s * 2.1, 0.03, z, 0, 0, 0, 16); los.bol(GOUD, 0.09, s * 2.1, 1.05, z, 10); } los.vorm(new T.TorusGeometry(1.62, 0.045, 7, 18, 1.9).rotateZ(PI + 0.62).scale(0.93, 0.55, 1).translate(0, 1.5, 0).rotateY(PI / 2), ROOD, s * 2.1, 0.02, 27.1); }
    // sleutelkast met postvakjes naast de receptie
    { const x0 = -10.4, z = 14.6; los.rond(hout, 5.2, 3.3, 0.5, 0.08, x0, 1.7, z); los.rond(GOUD, 5.4, 0.12, 0.62, 0.04, x0, 3.4, z); for (let a = 0; a < 8; a++) for (let b = 0; b < 5; b++) { const x = x0 - 2.17 + a * 0.62, y = 0.75 + b * 0.54; los.blok("#6d452e", 0.52, 0.44, 0.03, x, y, z + 0.25); if ((a * 5 + b * 3) % 4) { los.blok(GOUD, 0.05, 0.16, 0.03, x + 0.1, y, z + 0.29); los.blok(ROOD, 0.09, 0.15, 0.03, x + 0.1, y - 0.14, z + 0.29); } else los.blok("#fff6ea", 0.3, 0.2, 0.02, x, y - 0.08, z + 0.28, 0, 0, 0.12); } raak.push([-13.2, -7.6, 14, 15.1]); const q = letters("RECEPTION", { hoogte: 0.62, kleur: "#ffe3a8" }); q.position.set(x0, 3.95, z + 0.1); scene.add(q); }
    // gouden kofferkar met koffers
    { const x = 5.5, z = 32.1; los.rond(ROOD, 2.3, 0.12, 1.2, 0.05, x, 0.42, z); los.rond(GOUD, 2.42, 0.07, 1.32, 0.03, x, 0.34, z); for (const a of [-0.95, 0.95]) for (const b of [-0.45, 0.45]) los.vorm(new T.TorusGeometry(0.13, 0.05, 8, 16), DK, x + a, 0.17, z + b);
      for (const b of [-0.5, 0.5]) { for (const a of [-1.05, 1.05]) los.buis(GOUD, 0.035, 0.035, 1.35, x + a, 1.12, z + b, 0, 0, 0, 10); los.vorm(new T.TorusGeometry(1.05, 0.035, 8, 26, PI), GOUD, x, 1.79, z + b); } los.buis(GOUD, 0.035, 0.035, 1, x, 2.84, z, PI / 2, 0, 0, 10); los.bol(GOUD, 0.08, x, 2.86, z, 10);
      const koffer = (k, w, h, dd, kx, ky, kz, ry) => { los.rond(k, w, h, dd, 0.07, kx, ky, kz, 0, ry); for (const a of [-0.28, 0.28]) los.blok("#5a3a2a", 0.07, h + 0.02, dd + 0.02, kx + a * w * Math.cos(ry), ky, kz - a * w * Math.sin(ry), 0, ry); los.vorm(new T.TorusGeometry(0.1, 0.022, 6, 12, PI), "#5a3a2a", kx, ky + h / 2, kz, 0, ry); };
      koffer("#4fa88a", 1, 0.66, 0.42, x - 0.45, 0.82, z, 0.08); koffer("#e0a24f", 0.82, 0.55, 0.38, x - 0.4, 1.43, z, -0.1); koffer("#5a7fd0", 0.72, 0.9, 0.34, x + 0.58, 0.94, z + 0.05, 0.2); koffer("#d8604f", 0.75, 0.95, 0.36, x + 1.9, 0.48, z + 0.8, -0.5); raak.push([x - 1.4, x + 2.4, z - 0.9, z + 1.3]); }
    // vleugel bij het raam
    { const x = -18.6, z = 31.6, v = new T.Shape(); v.moveTo(-1.15, 0); v.lineTo(1.15, 0); v.lineTo(1.15, 0.9); v.bezierCurveTo(1.15, 1.7, 0.35, 1.7, 0.25, 2.4); v.bezierCurveTo(0.1, 3, -1.15, 3, -1.15, 2.2); v.lineTo(-1.15, 0); const kast = (h) => new T.ExtrudeGeometry(v, { depth: h, bevelEnabled: false, curveSegments: 14 }).rotateX(PI / 2); los.vorm(kast(0.42), "#2a2440", x, 1.35, z - 1.4); los.vorm(kast(0.05).translate(1.15, 0, 0).rotateZ(-0.62).translate(-1.15, 0, 0), "#332b52", x + 0.02, 1.42, z - 1.4);
      los.rond("#2a2440", 2.3, 0.2, 0.5, 0.05, x, 0.98, z - 1.62); los.blok("#fff8ee", 2, 0.05, 0.3, x, 1.1, z - 1.66); for (let k = 0; k < 14; k++) if (k % 7 !== 2 && k % 7 !== 6) los.blok("#1c1830", 0.07, 0.04, 0.17, x - 0.93 + k * 0.143, 1.14, z - 1.59); for (const [a, b] of [[-0.95, -1.2], [0.95, -1.2], [-0.5, 1.1]]) los.buis("#2a2440", 0.09, 0.06, 0.95, x + a, 0.47, z + b, 0, 0, 0, 10); los.rond(ROOD, 1.2, 0.16, 0.5, 0.06, x, 0.62, z - 2.6); for (const a of [-0.45, 0.45]) los.blok("#2a2440", 0.07, 0.55, 0.4, x + a, 0.28, z - 2.6); los.blok("#fff8ee", 0.75, 0.5, 0.02, x, 1.72, z - 1.15, -0.25); raak.push([x - 1.5, x + 1.5, z - 3, z + 1.6]); }
    // bel, gouden rand en gastenboek op de receptie
    los.vorm(new T.SphereGeometry(0.13, 16, 8, 0, PI * 2, 0, PI / 2), GOUD, 1.1, 1.2, 22.65); los.bol(GOUD, 0.03, 1.1, 1.35, 22.65, 8); los.rond("#fff8ee", 0.62, 0.05, 0.42, 0.02, -0.9, 1.21, 22.6, 0, 0.1); los.blok(ROOD, 0.03, 0.02, 0.42, -0.9, 1.245, 22.6, 0, 0.1);
    for (let k = -4; k <= 4; k++) { const a = k * 0.24; los.rond(GOUD, 1.4, 0.05, 0.04, 0.015, Math.sin(a) * 5.4 + Math.sin(a) * 0.37, 1.02, 17.3 + Math.cos(a) * 5.4 + Math.cos(a) * 0.37, 0, a); }
    // de kroonluchter: drie gouden kransen met lampjes
    for (const [rr, y, nn] of [[2.1, 5, 18], [1.45, 5.55, 12], [0.8, 6.05, 7]]) { los.vorm(new T.TorusGeometry(rr, 0.06, 8, 48), GOUD, 0, y, 27.5, PI / 2); for (let k = 0; k < nn; k++) { const a = k / nn * 2 * PI, x = Math.sin(a) * rr, z = 27.5 + Math.cos(a) * rr; los.buis("#fff6ea", 0.035, 0.035, 0.2, x, y + 0.14, z, 0, 0, 0, 6); losl.vorm(new T.SphereGeometry(0.075, 8, 6).scale(1, 1.5, 1), "#ffe9b8", x, y + 0.33, z); los.vorm(new T.OctahedronGeometry(0.07).scale(0.7, 1.6, 0.7), "#dfeaff", x, y - 0.17, z); } } los.buis(GOUD, 0.03, 0.03, 1.8, 0, 6.1, 27.5, 0, 0, 0, 8); los.vorm(new T.OctahedronGeometry(0.22).scale(0.8, 1.6, 0.8), "#dfeaff", 0, 4.8, 27.5);
    for (const [x, z, m] of [[0, 27, 15], [-16.5, 24.5, 12], [17, 22, 12]]) plas(x, z, "#ffca85", m, 0.3); }
  zet(vast, licht); zet(schil, new Bouwdoos(), undefined, true, false); zet(los, losl, undefined, false); zet(plafond, new Bouwdoos(), undefined, false, false);

  // ---------------------------------------------------------------- vloer en glas (buiten staat in eiland.js)
  { const t = doek(2048, 2048, (c, w, h) => { const px = (x) => (x - L) / B * w, pz = (z) => (z - A) / lz * h; c.fillStyle = "#4c568f"; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(255,170,190,.5)"); g.addColorStop(0.35, "rgba(150,130,220,.12)"); g.addColorStop(0.65, "rgba(150,130,220,.12)"); g.addColorStop(1, "rgba(255,170,190,.5)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,255,255,.05)"; c.lineWidth = 2; for (let i = 0; i <= 28; i++) { c.beginPath(); c.moveTo(i / 28 * w, 0); c.lineTo(i / 28 * w, h); c.moveTo(0, i / 28 * h); c.lineTo(w, i / 28 * h); c.stroke(); }
      c.lineCap = c.lineJoin = "round"; c.strokeStyle = "rgba(255,214,150,.75)"; c.lineWidth = 7; c.setLineDash([16, 22]); for (let i = 0; i < 6; i++) { const x = px(plaats(i).x + 6.5); c.beginPath(); c.moveTo(px(0), pz(12)); c.lineTo(px(0), pz(7)); c.lineTo(x, pz(7)); c.lineTo(x, pz(i < 1 ? -34 : -72)); c.stroke(); } c.setLineDash([]); });
    const m = new T.Mesh(new T.PlaneGeometry(B, lz), new T.MeshStandardMaterial({ map: t, roughness: 0.55, transparent: true, opacity: 0.88 })); m.rotation.x = -PI / 2; m.position.set(0, 0.001, mz); m.receiveShadow = true; m.renderOrder = -1; scene.add(m); }
  const gm = new T.MeshBasicMaterial({ color: "#cfe4ff", transparent: true, opacity: 0.09, side: T.DoubleSide, depthWrite: false }), sp = plaats(1), wz = zVan(5) - 0.75;
  for (const a of [-1.7, 1.7]) scene.add(vlak(3.2, 2.9, gm, sp.x + a, 1.55, wz, PI / 2)); for (const s of [-1, 1]) scene.add(vlak(E1.x - E1.deur, 6.9, gm, s * (E1.x + E1.deur) / 2, 3.45, V)); scene.add(vlak(E1.x * 2, 7, gm, 0, 3.5, E1.z1));
  for (const s of [-1, 1]) raak.push([s < 0 ? -E1.x - 1 : 2.5, s < 0 ? -2.5 : E1.x + 1, E1.z1 - 0.5, E1.z1 + 0.5], [s < 0 ? L : 13.3, s < 0 ? -13.3 : R, E1.z1, E1.z1 + 14], [s * 8.2 - 1.6, s * 8.2 + 1.6, E1.z1 + 3.6, E1.z1 + 6.9]);
  return { brein: { x: bx, z: by }, bord: [[-13, 9.2, V - 0.6, PI, 1], [13, 9.2, V - 0.6, PI, 1], [E1.x - 0.5, 4.4, 30.5, -PI / 2, 0.55]], begin: { t: [-3, 1.5, -20], yaw: 0.1, pitch: 0.27, d: 34 }, grens: [L + 2.5, R - 2.5, A + 2, E1.z1 + 10.4], raak };
}
