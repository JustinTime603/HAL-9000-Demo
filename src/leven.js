// Wat iedereen in de hal doet: werken als er werk ligt, en anders koffie halen, zitten, kletsen of een rondje lopen.
import * as T from "three";
import { plaats, ENTREE } from "./hal.js";
import { PRAATJES } from "./inhoud.js";
import { beweeg } from "./mensen.js";
const V = (x, z) => new T.Vector3(x, 0, z), KRUIS = 7;
const PLEKKEN = [
  ...[19.6, 21.2, 22.8, 24.4].map((z) => ({ x: 16.35, z, r: Math.PI / 2, soort: "koffie" })),
  ...[[-17.3, 21.95, 0], [-15.7, 21.95, 0], [-19.6, 24.2, Math.PI / 2], [-19.6, 25.5, Math.PI / 2], [-13.4, 24.2, -Math.PI / 2], [-13.4, 25.5, -Math.PI / 2]].map(([x, z, r]) => ({ x, z, r, soort: "zit" })),
  { x: -23.4, z: 24.8, r: -Math.PI / 2, soort: "kijkt" }, { x: -4.2, z: 35.2, r: 0, soort: "kijkt" }, { x: 18.6, z: 31, r: 0.9, soort: "kijkt" },
  ...[-8.9, -7.5, 7.5, 8.9].map((x) => ({ x, z: 41.85, r: 0, soort: "zit" })), { x: -5.2, z: 47.1, r: 0.2, soort: "kijkt" }, { x: 11.4, z: 47.1, r: -0.3, soort: "kijkt" },       // op het terras
  ...[-57.5, -54.5].map((z) => ({ x: -39.75, z, r: -Math.PI / 2, soort: "zit" })),
];
const gang = (x) => { let b = -45.5; for (let i = 0; i < 7; i++) { const g = plaats(i).x + 6.5; if (Math.abs(g - x) < Math.abs(b - x)) b = g; } return b; };
/** Van plek naar plek over de paden, dwars door de deur van de entree als dat moet. */
export function route(a, b, n = 0) {
  if (a.z > ENTREE.z1 !== b.z > ENTREE.z1) {               // door de voordeur, om de kofferkar en de koorden heen
    const naarBuiten = b.z > ENTREE.z1, bin = naarBuiten ? a : b, bui = naarBuiten ? b : a, s = Math.sign(bin.x) || 1, deur = V(s * 0.8, 34.8), stoep = [deur, V(s * 0.8, 38.4), ...(Math.abs(bui.x) > 6 && bui.z > 43 ? [V(Math.sign(bui.x) * 5.4, 45.6)] : [])];
    if (bin.z > ENTREE.z0) stoep.unshift(V(s * 6.6, 25)); const p = naarBuiten ? [...(bin.z > ENTREE.z0 ? [] : route(a, V(s * 8.4, 17), n)), ...(bin.z > ENTREE.z0 ? [] : [V(s * 6.6, 25)]), ...stoep, V(b.x, b.z)] : [...stoep.reverse(), ...(bin.z > ENTREE.z0 ? [V(b.x, b.z)] : [V(s * 6.6, 25), ...route(V(s * 8.4, 17), b, n)])];
    return p;
  }
  if (a.z > ENTREE.z1 && b.z > ENTREE.z1) return [V(a.x, 45.6), V(b.x, 45.6), V(b.x, b.z)];
  const uit = [], inE = (p) => p.z > ENTREE.z0, zij = ((n % 5) - 2) * 0.5;
  const naarGang = (p) => { const g = gang(p.x) + zij; return [V(p.x, p.z + 1.6), V(g, p.z + 1.6), V(g, KRUIS + zij)]; };
  const opzij = (p) => V(p.x < 0 ? -8.4 : 8.4, 17 + zij);
  if (inE(a) && inE(b)) { if (Math.sign(a.x) !== Math.sign(b.x)) uit.push(opzij(a), opzij(b)); }
  else if (inE(a)) uit.push(opzij(a), V(1.6 + zij, 15.6), V(1.6 + zij, KRUIS + zij), ...naarGang(b).reverse());
  else if (inE(b)) uit.push(...naarGang(a), V(-1.6 + zij, KRUIS + zij), V(-1.6 + zij, 15.6), opzij(b));
  else { const p = naarGang(a), q = naarGang(b); uit.push(...p, ...q.reverse()); }
  uit.push(V(b.x, b.z)); return uit;
}
const draai = (naar, van) => Math.atan2(Math.sin(naar - van), Math.cos(naar - van));
export class Leven {
  constructor(mensen, rnd = Math.random) { this.m = mensen; this.rnd = rnd; mensen.forEach((m, i) => { const u = m.userData; u.thuis = { x: m.position.x, z: m.position.z, r: m.rotation.y, y: u.y }; u.stand = "werkt"; u.wacht = 5000 + i * 2300; u.nr = i; }); }
  naar(m, doel, dan) { const u = m.userData; if (u.plek) u.plek.bezet = null; u.pad = route(m.position, doel, u.nr); u.dan = dan; u.doel = doel; u.stand = "loopt"; u.zegt = ""; }
  naarHuis(m) { const h = m.userData.thuis; this.naar(m, h, "werkt"); }
  zegt(m, tekst, ms = 3800) { m.userData.zegt = tekst; m.userData.zegtTot = ms; }
  /** Whoever you click stops, gets up if needed, and keeps facing the camera, wherever it goes. */
  aankijken(m, t, oog, dt) {
    const u = m.userData, s = u.stand; u.feest = 0;
    if (!u.terug) { const r = m.rotation.y, op = s === "zit" ? 0.7 : 0; u.terug = { x: m.position.x, z: m.position.z, r, staX: m.position.x + Math.sin(r) * op, staZ: m.position.z + Math.cos(r) * op }; }
    const k = Math.min(1, dt / 140), p = u.terug; m.position.x += (p.staX - m.position.x) * k; m.position.z += (p.staZ - m.position.z) * k;
    m.rotation.y += draai(Math.atan2(oog.x - m.position.x, oog.z - m.position.z), m.rotation.y) * k;
    u.stand = "praat"; beweeg(m, t, false); u.stand = s;
  }
  /** Back to how they stood, sat or walked. True when that is done. */
  terug(m, t, dt) {
    const u = m.userData, p = u.terug, s = u.stand, k = Math.min(1, dt / 160); if (s === "loopt") { u.terug = null; return true; }
    m.position.x += (p.x - m.position.x) * k; m.position.z += (p.z - m.position.z) * k; const d = draai(p.r, m.rotation.y); m.rotation.y += d * k;
    if (k === 1 || Math.abs(d) < 0.03 && Math.hypot(p.x - m.position.x, p.z - m.position.z) < 0.03) { m.position.x = p.x; m.position.z = p.z; m.rotation.y = p.r; u.terug = null; return true; }
    u.stand = "praat"; beweeg(m, t, false); u.stand = s; return false;
  }
  stap(dt, t, druk, spreek, oog = { x: 0, z: 0 }, echt = dt, vast = false) {              // druk(m) = ligt er werk; spreek = met wie jij nu praat; oog = de camera; echt = tijd die ook doorloopt bij 'minder beweging' (vast)
    for (const m of this.m) {
      const u = m.userData, werk = druk(m);
      if (u.zegt && (u.zegtTot -= dt) <= 0) u.zegt = "";
      if (u.feest && (u.feest -= dt) <= 0) u.feest = 0;
      if (m === spreek || u.groet > 0) { u.groet = Math.max(0, (u.groet || 0) - echt); this.aankijken(m, t, oog, vast ? 1e6 : echt); continue; }
      if (u.terug && !this.terug(m, t, vast ? 1e6 : echt)) continue;
      if (u.stand === "loopt") {
        const d = u.pad[0]; let v = d.x - m.position.x, w = d.z - m.position.z; const l = Math.hypot(v, w), s = dt * 0.0019;
        if (l <= s) { m.position.x = d.x; m.position.z = d.z; u.pad.shift(); if (!u.pad.length) { u.stand = u.dan; m.rotation.y = u.doel.r ?? m.rotation.y; u.y = u.dan === "werkt" ? u.thuis.y : 0.02; u.wacht = u.dan === "werkt" ? 22000 + this.rnd() * 45000 : 14000 + this.rnd() * 18000; if (u.dan !== "werkt" && this.rnd() < 0.7) this.zegt(m, PRAATJES[Math.floor(this.rnd() * PRAATJES.length)]); } }
        else { m.position.x += v / l * s; m.position.z += w / l * s; const r = Math.atan2(v, w); let q = Math.atan2(Math.sin(r - m.rotation.y), Math.cos(r - m.rotation.y)); m.rotation.y += q * Math.min(1, dt / 130); u.y += (0.02 - u.y) * Math.min(1, dt / 300); }
      } else {
        u.wacht -= dt;
        if (werk && u.stand !== "werkt") this.naarHuis(m);
        else if (u.wacht <= 0) {
          if (u.stand !== "werkt" || werk || u.vast) { if (u.stand !== "werkt") this.naarHuis(m); else u.wacht = 9000; }
          else if (this.rnd() < 0.3) { const o = this.m.filter((x) => x !== m && x.userData.stand === "werkt" && !x.userData.gast && x.userData.thuis && !druk(x)); const wie = o[Math.floor(this.rnd() * o.length)]; if (wie) { const h = wie.userData.thuis; this.naar(m, { x: h.x - 1.15, z: h.z + 0.9, r: Math.atan2(1.15, -0.9) }, "praat"); wie.userData.wacht = 60000; } }
          else { const vrij = PLEKKEN.filter((p) => !p.bezet), p = vrij[Math.floor(this.rnd() * vrij.length)]; if (p) { this.naar(m, p, p.soort === "zit" ? "zit" : p.soort === "koffie" ? "praat" : "praat"); p.bezet = m; u.plek = p; } }
        }
      }
      beweeg(m, t, werk);
    }
  }
}
/** Ronde door de hele hal voor de trein. s in meters; geeft [x, z, richting]. */
const X = 45.5, Z0 = 10, Z1 = -74, R = 4, stuk = [[2 * X - 2 * R], [Math.PI * R / 2], [Z0 - Z1 - 2 * R], [Math.PI * R / 2]].map((x) => x[0]);
export const RONDE = 2 * stuk.reduce((a, b) => a + b, 0);
export function spoor(s) {
  s = ((s % RONDE) + RONDE) % RONDE; const hoek = (mx, mz, a, k) => { const q = a - k * Math.PI / 2; return [mx + Math.sin(q) * R, mz + Math.cos(q) * R, q - Math.PI / 2]; };
  const w = 2 * X - 2 * R, h = Z0 - Z1 - 2 * R, b = Math.PI * R / 2;      // langs de entree naar links, dan naar achteren
  if (s < w) return [X - R - s, Z0, -Math.PI / 2]; s -= w; if (s < b) return hoek(-X + R, Z0 - R, 0, s / b); s -= b;
  if (s < h) return [-X, Z0 - R - s, Math.PI]; s -= h; if (s < b) return hoek(-X + R, Z1 + R, -Math.PI / 2, s / b); s -= b;
  if (s < w) return [-X + R + s, Z1, Math.PI / 2]; s -= w; if (s < b) return hoek(X - R, Z1 + R, Math.PI, s / b); s -= b;
  if (s < h) return [X, Z1 + R + s, 0]; s -= h; return hoek(X - R, Z0 - R, Math.PI / 2, s / b);
}
