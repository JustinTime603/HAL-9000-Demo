// Het personeel. Elk figuur is een romp en twee armen, dus drie tekenopdrachten.
import * as T from "three";
import { Bouwdoos } from "./hal.js";
const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }), matR = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25 }), gl = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const donker = (k, f = 0.72) => new T.Color(k).multiplyScalar(f);
const mesh = (d, m) => { const a = new T.Mesh(d.geo(), m); a.castShadow = true; return a; };
export function mens(p) {
  const g = new T.Group(), r = new Bouwdoos();
  r.vorm(new T.CapsuleGeometry(0.215, 0.3, 6, 18).scale(1.08, 1, 0.76), p.shirt, 0, 1.12, 0); r.vorm(new T.CylinderGeometry(0.215, 0.205, 0.14, 18).scale(1, 1, 0.8), donker(p.broek, 0.8), 0, 0.86, 0);
  r.blok(donker(p.shirt, 0.6), 0.015, 0.34, 0.01, 0, 1.14, 0.167); r.rond("#f4f4f7", 0.11, 0.075, 0.015, 0.006, 0.1, 1.2, 0.166);
  r.buis(p.huid, 0.07, 0.075, 0.12, 0, 1.48, 0); r.vorm(new T.SphereGeometry(0.2, 24, 18).scale(0.94, 1.08, 0.97), p.huid, 0, 1.69, 0); r.bol(p.huid, 0.032, 0, 1.66, 0.198, 10);
  for (const s of [-1, 1]) { r.vorm(new T.SphereGeometry(0.025, 10, 8).scale(1, 1.35, 0.6), "#1b1c24", s * 0.073, 1.705, 0.181); r.blok(donker(p.haar, 0.75), 0.07, 0.014, 0.02, s * 0.073, 1.76, 0.183, 0, 0, s * (p.id === "klantp" ? 0.35 : -0.08)); r.bol(p.huid, 0.042, s * 0.187, 1.68, 0, 10); }
  r.blok("#b0604f", 0.075, 0.013, 0.012, 0, 1.6, 0.187);
  const h = p.haar;
  if (p.stijl !== "kaal") { r.vorm(new T.SphereGeometry(0.214, 24, 14, 0, 7, 0, 1.45).scale(0.97, 1.1, 1), h, 0, 1.71, -0.018, -0.2); r.vorm(new T.SphereGeometry(0.205, 20, 14, Math.PI, Math.PI, 0.5, 1.65).scale(0.98, 1.08, 1), h, 0, 1.7, -0.012); }
  else r.vorm(new T.TorusGeometry(0.185, 0.03, 8, 24, Math.PI), h, 0, 1.68, -0.01, Math.PI / 2, 0, 0);
  if (p.stijl === "lang") { r.vorm(new T.CapsuleGeometry(0.17, 0.24, 6, 16).scale(1.05, 1, 0.5), h, 0, 1.54, -0.13); } if (p.stijl === "knot") r.bol(h, 0.095, 0, 1.96, -0.07); if (p.stijl === "stekels") for (let i = 0; i < 7; i++) r.vorm(new T.ConeGeometry(0.055, 0.17, 8), h, -0.13 + i * 0.043, 1.94 - Math.abs(i - 3) * 0.014, 0.03 - (i % 2) * 0.09, 0.15, 0, (3 - i) * 0.17);
  if (p.stijl === "krul") for (let i = 0; i < 12; i++) r.bol(h, 0.072, Math.sin(i * 2.4) * 0.14, 1.88 + (i % 3) * 0.03, Math.cos(i * 2.4) * 0.12 - 0.02, 10);
  if (p.koptelefoon) { r.vorm(new T.TorusGeometry(0.215, 0.02, 8, 24, Math.PI), "#22242e", 0, 1.72, 0); for (const s of [-1, 1]) r.buis("#22242e", 0.065, 0.065, 0.05, s * 0.21, 1.69, 0, 0, 0, Math.PI / 2); }
  if (p.id === "dev") { r.vorm(new T.TorusGeometry(0.17, 0.028, 8, 24), "#e8c35a", 0, 1.83, 0.02, 1.35); }
  g.add(mesh(r, mat));
  g.armen = [-1, 1].map((s) => { const a = new Bouwdoos(); a.pil(p.shirt, 0.062, 0.2, 0, -0.14, 0); a.pil(p.shirt, 0.054, 0.12, 0, -0.29, 0.09, 1.35); a.pil(p.huid, 0.045, 0.1, 0, -0.27, 0.23, 1.35); a.bol(p.huid, 0.056, 0, -0.255, 0.33, 12); if (p.doet === "kijkt" && s === 1) { a.rond("#2b2f42", 0.26, 0.34, 0.03, 0.012, -0.1, -0.12, 0.36, -0.5); a.blok("#dfe6ff", 0.22, 0.3, 0.01, -0.1, -0.112, 0.379, -0.5); } if (p.doet === "bouwt" && s === 1) { a.buis("#c6402f", 0.028, 0.028, 0.2, 0, -0.18, 0.36); a.rond("#8a92b0", 0.07, 0.07, 0.18, 0.02, 0, -0.06, 0.37); } const m = mesh(a, mat); m.position.set(s * 0.29, 1.36, 0); m.rotation.order = "ZXY"; g.add(m); return m; });
  g.benen = [-1, 1].map((s) => { const a = new Bouwdoos(); a.pil(p.broek, 0.105, 0.6, 0, -0.38, 0); a.rond(p.schoen || "#f1f1f5", 0.18, 0.12, 0.33, 0.05, 0, -0.79, 0.05); const m = mesh(a, mat); m.position.set(s * 0.125, 0.85, 0); g.add(m); return m; });
  return g;
}
export function hal() {           // HAL zelf: groter, donker, met het rode oog
  const g = new T.Group(), r = new Bouwdoos(), l = new Bouwdoos(), W = "#f1f3f9", D = "#1c2033";
  for (const s of [-1, 1]) { r.pil(D, 0.12, 0.3, s * 0.18, 0.6, 0); r.rond(W, 0.26, 0.2, 0.44, 0.08, s * 0.18, 0.11, 0.05); r.pil(W, 0.135, 0.1, s * 0.18, 0.4, 0); }
  r.rond(W, 0.74, 0.72, 0.5, 0.19, 0, 1.18, 0); r.rond(D, 0.44, 0.3, 0.05, 0.02, 0, 1.24, 0.24); r.buis(D, 0.09, 0.1, 0.12, 0, 1.6, 0);
  r.rond(W, 0.72, 0.6, 0.54, 0.23, 0, 1.95, 0); r.rond(D, 0.58, 0.44, 0.08, 0.036, 0, 1.95, 0.245);
  r.vorm(new T.TorusGeometry(0.155, 0.026, 10, 32), "#b9c0d6", 0, 1.95, 0.29); l.vorm(new T.SphereGeometry(0.118, 24, 16).scale(1, 1, 0.45), "#ff2d1f", 0, 1.95, 0.285); l.vorm(new T.SphereGeometry(0.044, 16, 12).scale(1, 1, 0.5), "#ffd9a0", 0, 1.95, 0.325);
  for (const s of [-1, 1]) r.buis("#ff4a3a", 0.11, 0.11, 0.07, s * 0.375, 1.95, 0, 0, 0, Math.PI / 2, 24); l.blok("#ff5a4a", 0.3, 0.03, 0.01, 0, 1.3, 0.272); l.blok("#7dffa0", 0.18, 0.03, 0.01, -0.06, 1.22, 0.272);
  r.buis("#b9c0d6", 0.014, 0.014, 0.2, 0, 2.34, 0); l.bol("#ff4a3a", 0.045, 0, 2.46, 0, 12);
  g.add(mesh(r, matR), new T.Mesh(l.geo(), gl));
  g.armen = [-1, 1].map((s) => { const a = new Bouwdoos(); a.bol(D, 0.12, 0, 0, 0, 14); a.pil(W, 0.078, 0.22, 0, -0.2, 0); a.bol(D, 0.08, 0, -0.38, 0); a.pil(W, 0.075, 0.18, 0, -0.55, 0.03, 0.1); a.bol(D, 0.095, 0, -0.75, 0.05, 14); const m = mesh(a, matR); m.position.set(s * 0.47, 1.4, 0); m.rotation.order = "ZXY"; m.rotation.z = s * 0.12; g.add(m); return m; });
  return g;
}
export function kat() {
  const g = new T.Group(), r = new Bouwdoos(), K = "#f0a35a", W = "#fff1de";
  r.vorm(new T.CapsuleGeometry(0.13, 0.3, 6, 14), K, 0, 0.3, 0, Math.PI / 2); r.vorm(new T.SphereGeometry(0.1, 12, 10), W, 0, 0.25, 0.17); r.bol(K, 0.14, 0, 0.47, 0.3, 16); r.bol(W, 0.06, 0, 0.43, 0.41, 10); r.bol("#e0707a", 0.018, 0, 0.455, 0.465, 6);
  for (const s of [-1, 1]) { r.vorm(new T.ConeGeometry(0.05, 0.11, 8), K, s * 0.08, 0.61, 0.28); r.bol("#20222c", 0.022, s * 0.055, 0.5, 0.425, 8); for (const z of [-0.16, 0.17]) r.pil(K, 0.035, 0.14, s * 0.075, 0.12, z); }
  for (let k = 0; k < 5; k++) r.bol(k === 4 ? W : K, 0.04, Math.sin(k * 0.6) * 0.05, 0.36 + k * 0.075, -0.3 - k * 0.03, 8);
  g.add(mesh(r, mat)); return g;
}
export function trein() {              // locomotief met HAL-oog en drie open karretjes
  const g = new T.Group(); g.wagens = [];
  ["#ff6a5a", "#ffc64d", "#4fa88a", "#6f86d6"].forEach((k, i) => { const w = new T.Group(), r = new Bouwdoos(), l = new Bouwdoos();
    r.rond("#c3caea", 1.15, 0.14, 1.9, 0.05, 0, 0.32, 0); for (const x of [-0.5, 0.5]) for (const z of [-0.6, 0.6]) r.buis("#2c3154", 0.2, 0.2, 0.12, x, 0.2, z, 0, 0, Math.PI / 2, 18);
    if (!i) { r.rond(k, 1.1, 0.7, 1.8, 0.24, 0, 0.72, 0); r.rond("#fff3e2", 0.9, 0.62, 0.75, 0.16, 0, 1.3, -0.45); r.rond(k, 1.06, 0.12, 0.95, 0.05, 0, 1.66, -0.45); r.buis("#ffc64d", 0.16, 0.1, 0.36, 0, 1.2, 0.55); r.vorm(new T.TorusGeometry(0.2, 0.05, 10, 24), "#fff3e2", 0, 0.78, 0.9); l.bol("#ff3b2d", 0.17, 0, 0.78, 0.86, 16); l.bol("#ffd9a0", 0.06, 0, 0.78, 1.01, 10); }
    else { r.rond(k, 1.1, 0.42, 1.75, 0.14, 0, 0.55, 0); r.rond("#fff3e2", 0.85, 0.12, 0.6, 0.05, 0, 0.78, -0.35); r.rond(k, 1, 0.6, 0.16, 0.07, 0, 1, -0.72); if (i > 1) { r.rond("#c98f58", 0.6, 0.5, 0.55, 0.03, 0.02, 1, 0.3); l.blok("#ffc64d", 0.61, 0.08, 0.2, 0.02, 1, 0.3); } }
    w.add(mesh(r, matR)); if (l.d.length) w.add(new T.Mesh(l.geo(), gl)); g.add(w); g.wagens.push(w); });
  return g;
}
export function drone(k) {              // zwevende koerier met een pakje
  const g = new T.Group(), r = new Bouwdoos(), l = new Bouwdoos(); r.rond("#f1f3f9", 0.5, 0.2, 0.5, 0.09, 0, 0, 0); r.rond("#c98f58", 0.36, 0.3, 0.36, 0.02, 0, -0.28, 0); l.blok(k, 0.37, 0.05, 0.12, 0, -0.28, 0); l.bol("#ff3b2d", 0.06, 0, 0.02, 0.26, 12);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { r.buis("#6a75ab", 0.02, 0.02, 0.4, x * 0.28, 0.06, z * 0.28, Math.PI / 2, 0, x * z * 0.785, 6); r.vorm(new T.TorusGeometry(0.17, 0.018, 6, 20), k, x * 0.4, 0.1, z * 0.4, Math.PI / 2); }
  g.add(mesh(r, matR), new T.Mesh(l.geo(), gl)); return g;
}
const RUST = { typt: [-0.12, -0.12], bouwt: [-0.35, -0.5], kijkt: [0.1, -0.35], wijst: [0.15, -0.9], wacht: [0.32, 0.32] };
export function beweeg(m, t, druk) {     // druk = er ligt werk voor zijn neus
  const u = m.userData, B = m.benen;
  if (u.feest) { for (const [i, a] of m.armen.entries()) { a.rotation.set(-2.7 + Math.sin(t * 9 + u.fase + i) * 0.25, 0, 0); } B[0].rotation.x = B[1].rotation.x = 0; m.position.y = u.y + Math.abs(Math.sin(t * 6 + u.fase)) * 0.22; return; }
  if (u.stand === "loopt") { const q = Math.sin(t * 7.4 + u.fase) * 0.55; B[0].rotation.x = q; B[1].rotation.x = -q; m.armen[0].rotation.set(-0.15 - q * 0.7, 0, 0); m.armen[1].rotation.set(-0.15 + q * 0.7, 0, 0); m.rotation.z = 0; m.position.y = u.y + Math.abs(Math.cos(t * 7.4 + u.fase)) * 0.035; return; }
  if (u.stand === "zit") { B[0].rotation.x = B[1].rotation.x = -1.45; m.armen[0].rotation.set(-0.5, 0, 0); m.armen[1].rotation.set(-0.7 + Math.sin(t * 0.9 + u.fase) * 0.25, 0, 0); m.position.y = u.y - 0.36; return; }
  B[0].rotation.x = B[1].rotation.x = 0;
  if (u.stand === "praat") { const q = Math.sin(t * 2.3 + u.fase); m.armen[0].rotation.set(-0.35 - Math.max(0, q) * 0.5, 0, 0); m.armen[1].rotation.set(-0.35 - Math.max(0, -q) * 0.6, 0, 0); m.position.y = u.y; m.rotation.z = Math.sin(t * 1.1 + u.fase) * 0.02; return; }
  const [L, R] = m.armen, d = m.userData.doet, n = m.userData.fase, b = RUST[d] || RUST.wacht, k = druk ? 1 : 0.12;
  L.rotation.x = b[0]; R.rotation.x = b[1];
  if (d === "typt") { L.rotation.x += Math.sin(t * 11 + n) * 0.09 * k; R.rotation.x += Math.sin(t * 12.7 + n) * 0.09 * k; }
  else if (d === "bouwt") R.rotation.x += -Math.max(0, Math.sin(t * 5.2 + n)) * 0.75 * k;
  else if (d === "kijkt") { L.rotation.x += Math.sin(t * 1.4 + n) * 0.12; m.children[0].rotation.x = 0.05 * k; }
  else if (d === "wijst") { R.rotation.x += Math.sin(t * 1.8 + n) * 0.2; R.rotation.z = Math.sin(t * 1.1 + n) * 0.12; }
  else { L.rotation.x = -0.35; R.rotation.x = -0.35; L.rotation.y = 0.85; R.rotation.y = -0.85; m.rotation.z = Math.sin(t * 0.9 + n) * 0.012; }
  m.position.y = m.userData.y + Math.abs(Math.sin(t * 1.6 + n)) * 0.012;
}
