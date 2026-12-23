// Buiten: de hal staat op een eiland. Alles is zuinig: de lucht is één plaatje, het eiland één vorm, en alleen de zee rekent mee.
import * as T from "three";
import { Bouwdoos, ENTREE, PAL, doek } from "./hal.js";
const PI = Math.PI, ZEE = -3, MID = -30, VER = 380, NAT = 1.0;
export const ZON = new T.Vector3(-1, 0.15, 0.2).normalize();
const wissel = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647, kl = (x, a, b) => Math.max(a, Math.min(b, x)), stap = (a, b, x) => { x = kl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/** De kustlijn: afstand van het midden tot het water, per richting. */
export function kust(a) {
  const x = Math.abs(Math.cos(a)) / 82, z = Math.abs(Math.sin(a)) / 98;
  return (x ** 3 + z ** 3) ** (-1 / 3) * (1 + 0.045 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a + 2.2) + 0.012 * Math.sin(11 * a));
}
/** Hoe ver ben je van het midden, met 1 op de waterlijn? */
export const verK = (x, z) => Math.hypot(x, z - MID) / kust(Math.atan2(z - MID, x));
export const hoogte = (k) => -0.22 - 3.1 * stap(0.84, 1.02, k) - 2 * stap(1, 1.12, k);

function lucht() {
  const W = 4096, H = 1024, t = doek(W, H, (c) => {       // v = wortel van de hoogte, dus bij de horizon is het plaatje het scherpst
    const g = c.createLinearGradient(0, H, 0, 0); for (const [s, k] of [[0, "#ffcf9c"], [0.12, "#ffb79a"], [0.24, "#f79ab0"], [0.38, "#cf82cf"], [0.55, "#8a6ad8"], [0.78, "#5450b8"], [1, "#35357f"]]) g.addColorStop(s, k); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const zx = W * ((Math.atan2(ZON.z, ZON.x) / (2 * PI) + 1) % 1), zy = H * (1 - Math.sqrt(Math.asin(ZON.y) / (PI / 2))), ox = (zx + W / 2) % W;
    for (const q of [-W, 0, W]) {                           // aan de overkant is het al avond
      const n = c.createRadialGradient(ox + q, H * 0.7, 40, ox + q, H * 0.7, W * 0.3); n.addColorStop(0, "rgba(70,70,170,.62)"); n.addColorStop(1, "rgba(70,70,170,0)"); c.fillStyle = n; c.fillRect(0, 0, W, H);
      const z = c.createRadialGradient(zx + q, zy, 10, zx + q, zy, W * 0.2); z.addColorStop(0, "rgba(255,238,190,.95)"); z.addColorStop(0.12, "rgba(255,214,150,.6)"); z.addColorStop(0.45, "rgba(255,170,130,.25)"); z.addColorStop(1, "rgba(255,150,140,0)"); c.fillStyle = z; c.fillRect(0, 0, W, H);
    }
    const r = wissel(11);
    for (let i = 0; i < 260; i++) { const x = ox + (r() - 0.5) * W * 0.6, y = r() * H * 0.5; c.globalAlpha = 0.25 + r() * 0.6; c.fillStyle = "#fff"; c.fillRect((x + W) % W, y, 1.6, 1.6); }
    for (let i = 0; i < 46; i++) {                          // wolken: platte onderkant, roze licht van opzij
      const x = r() * W, y = H * (0.34 + r() * 0.44), w = 90 + r() * 330, h = w * (0.07 + r() * 0.05), na = 1 - Math.min(Math.abs(x - zx), W - Math.abs(x - zx)) / (W / 2);
      for (let k = 0; k < 16; k++) { const f = r() * 2 - 1, px = x + f * w * 0.5, rad = h * (0.5 + r()) * (1.15 - Math.abs(f)); for (const q of [-W, 0, W]) { const b = c.createRadialGradient(px + q, y - rad * 0.4, 1, px + q, y - rad * 0.4, rad * 1.5); b.addColorStop(0, na > 0.55 ? "rgba(255,226,196,.30)" : "rgba(236,190,236,.24)"); b.addColorStop(1, "rgba(255,200,210,0)"); c.globalAlpha = 1; c.fillStyle = b; c.save(); c.translate(0, y); c.scale(1, 0.55); c.translate(0, -y); c.fillRect(px + q - rad * 1.6, y - rad * 2.2, rad * 3.2, rad * 3.4); c.restore(); } }
    }
    c.globalAlpha = 1; for (const q of [-W, 0, W]) { c.fillStyle = "#fff6dc"; c.beginPath(); c.ellipse(zx + q, zy, 25, 41, 0, 0, 7); c.fill(); const mx = (ox + 330) % W; c.fillStyle = "#f4efff"; c.beginPath(); c.ellipse(mx + q, H * 0.44, 17, 15, 0, 0, 7); c.fill(); }
  });
  t.wrapS = T.RepeatWrapping; const N = 72, R = 20, p = [], uv = [], ix = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const e = (j / R) ** 2 * PI / 2, a = i / N * 2 * PI; p.push(Math.cos(e) * Math.cos(a) * VER, Math.sin(e) * VER, Math.cos(e) * Math.sin(a) * VER); uv.push(i / N, j / R); if (i < N && j < R) { const q = j * (N + 1) + i; ix.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new T.MeshBasicMaterial({ map: t, toneMapped: false, fog: false, side: T.DoubleSide, depthWrite: false }), a = new T.Mesh(g, m), b = new T.Mesh(g, m); b.scale.y = -1;      // de onderkant zie je alleen als weerkaatsing in de vloer
  for (const o of [a, b]) { o.position.set(0, ZEE, MID); o.renderOrder = -5; o.frustumCulled = false; } return [a, b];
}

function ringen(N, R, plek, extra) {                       // een vorm van ringen rond het midden
  const p = [], q = [], ix = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = i / N * 2 * PI, [x, y, z, k] = plek(a, j / R); p.push(x, y, z); q.push(...extra(x, y, z, k)); if (i < N && j < R) { const o = j * (N + 1) + i; ix.push(o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return [g, q];
}
function zee() {
  const [g, q] = ringen(180, 26, (a, f) => { const r0 = kust(a) * 0.93, r = r0 + (VER - r0) * f ** 2.6; return [Math.cos(a) * r, 0, Math.sin(a) * r, r / kust(a)]; }, (x, y, z, k) => [k]); g.setAttribute("k", new T.Float32BufferAttribute(q, 1));
  const kleur = (k) => ({ value: new T.Color(k) });
  const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: { value: 0 }, zon: { value: ZON }, ondiep: kleur("#6fd9cf"), diep: kleur("#3f6fc4"), nacht: kleur("#5a58b4"), waas: kleur("#ffc09a"), waasN: kleur("#a987d6") },
    vertexShader: "attribute float k; varying float vk; varying vec3 w; void main(){ vk = k; vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: `uniform float t; uniform vec3 zon, ondiep, diep, nacht, waas, waasN; varying float vk; varying vec3 w;
      vec2 golf(vec2 p, vec2 d, float f, float s){ return d * cos(dot(p, d) * f + t * s); }
      float vlek(vec2 p){ return sin(p.x + sin(p.y * 1.3)) * sin(p.y * 1.1 + sin(p.x * .7)); }
      void main(){
        vec3 v = w - cameraPosition; float l = length(v); v /= l; float ver = exp(-l * .012);
        vec2 h = golf(w.xz, vec2(.8, .6), .35, .9) * .5 + golf(w.xz, vec2(-.5, .86), .62, 1.2) * .45 + (golf(w.xz, vec2(.2, -.98), 1.5, 1.9) * .5 + golf(w.xz, vec2(-.95, .3), 2.3, 2.4) * .4) * ver;
        vec3 n = normalize(vec3(h.x * .09, 1., h.y * .09)), r = reflect(v, n); r.y = abs(r.y);
        float kant = dot(normalize(w.xz - vec2(0., ${MID}.)), normalize(zon.xz)) * .5 + .5, d = smoothstep(.98, 1.5, vk), fr = pow(1. - max(-v.y, 0.), 4.);
        vec3 c = mix(ondiep, mix(nacht, diep, smoothstep(.1, .7, kant)), d); c *= .93 + .07 * vlek(w.xz * .13 + t * .05);
        c = mix(c, mix(waasN, waas, smoothstep(.35, 1., kant)), fr * (.35 + .5 * d));
        float s = max(dot(r, zon), 0.); c += vec3(1., .72, .42) * (pow(s, 500.) * 1.5 + pow(s, 60.) * .4 + pow(s, 9.) * .13);
        float rand = vk + .008 * vlek(w.xz * .55) + .006 * sin(t * .7 + w.x * .05), sch = smoothstep(1.03, 1.0, rand) * .75 + smoothstep(.007, .0, abs(rand - 1.05 - .012 * sin(t * .45))) * .5;
        c = mix(c, vec3(1., .95, .9), sch * (.6 + .4 * vlek(w.xz * 1.7 + t * .3)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
  const o = new T.Mesh(g, m); o.position.set(0, ZEE, MID); o.frustumCulled = false; return o;
}
function land() {                                          // gras, strand en nat zand; onder de hal zit een gat, want daar spiegelt de vloer
  const r = wissel(5), gras = ["#7fb06a", "#6fa562", "#92bd6e"].map((k) => new T.Color(k)), zand = new T.Color("#f3cfa0"), nat = new T.Color("#c99a78"), c = new T.Color();
  const [g, q] = ringen(200, 24, (a, f) => { const cx = Math.cos(a), sz = Math.sin(a), rx = 50.2 / Math.max(1e-6, Math.abs(cx)), rz = (sz > 0 ? 13.2 - MID : 64.2) / Math.max(1e-6, Math.abs(sz)), r0 = Math.min(rx, rz), R = kust(a) * 1.1, s = r0 + (R - r0) * f, k = s / kust(a); return [cx * s, hoogte(k), sz * s + MID, k]; },
    (x, y, z, k) => { c.copy(gras[Math.floor(r() * 3)]).lerp(zand, stap(0.855, 0.9, k + (r() - 0.5) * 0.02)).lerp(nat, stap(0.965, 1.0, k)); return [c.r, c.g, c.b]; });
  g.setAttribute("color", new T.Float32BufferAttribute(q, 3)); g.index.array.reverse?.(); g.computeVertexNormals(); return g;
}

function blad(len, n) {                                    // één palmblad: smal, met een knik naar beneden
  const p = [], ix = []; for (let i = 0; i <= 5; i++) { const f = i / 5, b = Math.sin(PI * Math.min(1, f * 0.85 + 0.12)) * 0.34, y = f * 0.55 - f * f * 1.75, x = len * f * (1 - 0.18 * f); p.push(x, y - b * 0.35, -b, x, y, 0, x, y - b * 0.35, b); if (i < 5) { const o = i * 3; ix.push(o, o + 1, o + 3, o + 1, o + 4, o + 3, o + 1, o + 2, o + 4, o + 2, o + 5, o + 4); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function palm(d, x, z, h, n) {
  const y0 = hoogte(verK(x, z)) - 0.2, a = n * 2.3, buig = 0.9 + (n % 3) * 0.5; let px = x, py = y0, pz = z;
  for (let i = 1; i <= 7; i++) { const f = i / 7, qx = x + Math.cos(a) * buig * f * f, qy = y0 + h * f, qz = z + Math.sin(a) * buig * f * f, v = new T.Vector3(qx - px, qy - py, qz - pz), l = v.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); d.buis(i % 2 ? "#a77b58" : "#946a4b", 0.17 - f * 0.05, 0.2 - f * 0.05, l + 0.05, (px + qx) / 2, (py + qy) / 2, (pz + qz) / 2, e.x, e.y, e.z, 7); px = qx; py = qy; pz = qz; }
  for (let i = 0; i < 11; i++) d.vorm(blad(2.7 + (i % 3) * 0.35, i), ["#5fa35a", "#4a8f58", "#7cba62"][(i + n) % 3], px, py + (i % 2) * 0.12, pz, 0, i * 2 * PI / 11 + n, (i % 2) * 0.28);
  for (let i = 0; i < 3; i++) d.bol("#8a5a3a", 0.13, px + Math.sin(i * 2.1) * 0.2, py - 0.14, pz + Math.cos(i * 2.1) * 0.2, 7);
}
const zeilboot = (k) => { const d = new Bouwdoos(), zeil = (pts, kleur) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pts, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(6), 2)); g.computeVertexNormals(); d.vorm(g, kleur); };
  d.vorm(new T.SphereGeometry(1, 14, 8, 0, 2 * PI, PI / 2, PI / 2).scale(3.4, 1.1, 1.05), "#fff6ea", 0, 0.7, 0); d.vorm(new T.CylinderGeometry(1, 1, 0.12, 20).scale(3.4, 1, 1.05), "#b98458", 0, 0.72, 0); d.rond("#fff6ea", 1.7, 0.5, 1, 0.12, -0.4, 1, 0); d.buis("#8a5b3d", 0.05, 0.07, 7.4, 0.5, 4.3, 0, 0, 0, 0, 8); d.buis("#8a5b3d", 0.04, 0.04, 3, -1, 1.65, 0, 0, 0, PI / 2, 6);
  zeil([0.35, 1.8, 0, -2.5, 1.8, 0.35, 0.4, 7.7, 0], k); zeil([0.65, 7.2, 0, 3.2, 1, 0, 0.7, 1.5, 0.3], "#fff3df"); return d; };

export function bouwEiland(scene) {
  const buiten = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }), groep = new T.Group(); groep.name = "eiland"; scene.add(groep);
  const zet = (g, m = buiten) => { const o = new T.Mesh(g, m); groep.add(o); return o; }, water = zee(), r = wissel(23), d = new Bouwdoos(), E1 = ENTREE.z1, L = new Bouwdoos(), { hout, houtd, LM } = PAL;
  groep.add(...lucht(), water); zet(land(), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }));
  // palmen, struiken, bloemen en stenen, niet midden voor het uitzicht
  let n = 0; for (let i = 0; i < 400 && n < 40; i++) { const a = r() * 2 * PI, k = 0.83 + r() * 0.12, x = Math.cos(a) * kust(a) * k, z = MID + Math.sin(a) * kust(a) * k; if (Math.abs(x) < 53 && z < 16 && z > -97 || Math.abs(x) < 16 && z > 20 || x < -40 && Math.abs(z + 48) < 14 || z < -112) continue; palm(d, x, z, 5.4 + r() * 3.4, n++); }
  for (let i = 0; i < 260; i++) { const a = r() * 2 * PI, k = 0.7 + r() * 0.17, x = Math.cos(a) * kust(a) * k, z = MID + Math.sin(a) * kust(a) * k, y = hoogte(k); if (Math.abs(x) < 52 && z < 15 && z > -96 || Math.abs(x) < 27 && z < E1 + 1 || Math.abs(x) < 16 && z > 20) continue; const s = 0.3 + r() * 0.65; if (i % 4) d.vorm(new T.IcosahedronGeometry(s, 1).scale(1.2, 0.8, 1.2), ["#5c9a58", "#79b263", "#4d8a5b"][i % 3], x, y + s * 0.35, z, 0, i, 0); if (i % 3 === 0) for (let q = 0; q < 6; q++) d.bol(["#ff8fb0", "#ffd66b", "#fff", "#c79bff"][(i + q) % 4], 0.09, x + Math.sin(q * 1.05) * s * 1.1, y + s * 0.75 + (q % 2) * 0.12, z + Math.cos(q * 1.05) * s * 1.1, 5); }
  for (let i = 0; i < 44; i++) { const a = r() * 2 * PI, k = 0.97 + r() * 0.1, s = 0.4 + r() * 1.1; if (Math.abs(a - PI / 2) < 0.18) continue; d.vorm(new T.IcosahedronGeometry(s, 0), ["#9b8aa6", "#b39fb0", "#857693"][i % 3], Math.cos(a) * kust(a) * k, hoogte(k) + s * 0.2, MID + Math.sin(a) * kust(a) * k, i, i * 2, 0); }
  // strand: parasols met bedden, en een hangmat
  const west = (z, k) => { const a = Math.atan2(z - MID, -1); let x = -60; while (verK(x, z) < k) x -= 0.25; return x; };
  for (const [z, kleur] of [[-66, "#ff8a7a"], [-46, "#ffc64d"], [-10, "#7dc8ff"], [16, "#ff9db0"]]) { const x = west(z, 0.935), y = hoogte(0.935); d.buis("#fff3e2", 0.05, 0.05, 2.6, x, y + 1.3, z, 0, 0, 0.1, 8); for (let q = 0; q < 8; q++) d.vorm(new T.ConeGeometry(1.7, 0.7, 3, 1, true, q * PI / 4, PI / 4), q % 2 ? "#fff6ea" : kleur, x - 0.13, y + 2.75, z, 0, 0, 0.1); for (const s of [-1.15, 1.15]) { d.rond("#fff3e2", 1.9, 0.14, 0.75, 0.05, x - 0.3, y + 0.42, z + s, 0, 0, 0.1); d.rond(kleur, 0.8, 0.12, 0.72, 0.05, x + 0.85, y + 0.75, z + s, 0, 0, 0.75); } }
  // terras aan de voorkant, met een vlonder naar de steiger
  const Z = E1 + 0.1, D = 11; for (let i = 0; i < 28; i++) d.blok(i % 2 ? "#c08c60" : "#b27f55", 1, 0.14, D, -13.5 + i, -0.07, Z + D / 2);
  for (const s of [-1, 1]) { for (let q = 0; q <= 5; q++) d.rond(hout, 0.14, 1.05, 0.14, 0.04, s * 13.9, 0.52, Z + 0.4 + q * 2.1); d.rond(houtd, 0.16, 0.09, D, 0.03, s * 13.9, 1.08, Z + D / 2); for (const y of [0.4, 0.72]) d.blok(LM, 0.03, 0.03, D, s * 13.9, y, Z + D / 2); for (let q = 0; q < 6; q++) d.rond(hout, 0.14, 1.05, 0.14, 0.04, s * (2.2 + q * 2.34), 0.52, Z + D - 0.1); d.rond(houtd, 11.8, 0.09, 0.16, 0.03, s * 8, 1.08, Z + D - 0.1); for (const y of [0.4, 0.72]) d.blok(LM, 11.8, 0.03, 0.03, s * 8, y, Z + D - 0.1);
    d.rond("#e07a5f", 2.6, 0.34, 1, 0.12, s * 8.2, 0.34, Z + 4.4); d.rond("#e07a5f", 2.6, 0.75, 0.26, 0.1, s * 8.2, 0.72, Z + 3.9); for (const q of [-0.7, 0.7]) d.rond("#ffe3b8", 0.5, 0.4, 0.16, 0.07, s * 8.2 + q, 0.7, Z + 4.12, -0.25); d.buis(hout, 0.6, 0.6, 0.07, s * 8.2, 0.42, Z + 6, 0, 0, 0, 22); d.buis(LM, 0.05, 0.22, 0.42, s * 8.2, 0.2, Z + 6, 0, 0, 0, 10); d.buis("#ffc64d", 0.07, 0.06, 0.14, s * 8.2 + 0.2, 0.52, Z + 6.1, 0, 0, 0, 10);
    for (const x of [13.6, 4.6]) d.buis(houtd, 0.05, 0.07, 3.6, s * x, 1.8, Z + D - 0.4, 0, 0, 0, 8); for (let q = 0; q <= 9; q++) { const f = q / 9; L.bol("#ffdf9a", 0.085, s * (13.6 - 9 * f), 3.5 - Math.sin(PI * f) * 0.75, Z + D - 0.4, 7); } }
  for (let q = 0; q <= 9; q++) { const f = q / 9; L.bol("#ffdf9a", 0.085, -4.6 + 9.2 * f, 3.5 - Math.sin(PI * f) * 0.6, Z + D - 0.4, 7); }
  const z0 = Z + D, z1 = 66, hel = Math.atan2(2.15, z1 - z0); for (let q = 0; q < 26; q++) { const f = (q + 0.5) / 26; d.blok(q % 2 ? "#c08c60" : "#b27f55", 2.6, 0.1, (z1 - z0) / 26 - 0.05, 0, -0.08 - 2.15 * f, z0 + (z1 - z0) * f, hel); } for (let q = 0; q < 30; q++) d.blok(q % 2 ? "#c08c60" : "#b27f55", q > 23 ? 7 : 2.6, 0.12, 0.8, 0, -2.25, z1 + 0.42 + q * 0.85); for (let q = 0; q < 7; q++) for (const s of [-1.25, 1.25]) d.buis(houtd, 0.12, 0.12, 3.4, s, -3.1, z1 + 1 + q * 3.6, 0, 0, 0, 8);
  for (const [x, z] of [[-1.25, 70], [1.25, 78], [-3.3, 90.5], [3.3, 90.5]]) { d.buis(houtd, 0.06, 0.08, 1.7, x, -1.4, z, 0, 0, 0, 7); L.rond("#ffdf9a", 0.24, 0.3, 0.24, 0.05, x, -0.5, z); }
  // een roeibootje aan de steiger
  d.vorm(new T.SphereGeometry(1, 12, 6, 0, 2 * PI, PI / 2, PI / 2).scale(0.85, 0.75, 2), "#ff6a5a", 3.1, -2.45, 80); d.blok("#ffe3b8", 1.4, 0.06, 0.35, 3.1, -2.6, 80); d.blok("#ffe3b8", 1.2, 0.06, 0.35, 3.1, -2.6, 79);
  // vuurtoren op een rots voor de kust
  const vx = -150, vz = -6; for (const [x, z, s, y] of [[0, 0, 13, -2], [9, 5, 8, -3], [-9, -4, 9, -3.5], [3, -9, 7, -3], [-4, 9, 6, -3.5]]) d.vorm(new T.IcosahedronGeometry(s, 1).scale(1, 0.5, 1), s > 10 ? "#8fae76" : "#a08ba0", vx + x, ZEE + y + 3, vz + z, s, s * 2, 0);
  for (let q = 0; q < 6; q++) d.buis(q % 2 ? "#ff5f57" : "#fff6ea", 2.15 - q * 0.17, 2.32 - q * 0.17, 3, vx, 4.4 + q * 3, vz, 0, 0, 0, 20); d.buis("#5a5f92", 2, 2, 0.3, vx, 21, vz, 0, 0, 0, 20); L.buis("#fff0b8", 0.95, 0.95, 1.7, vx, 22, vz, 0, 0, 0, 14); d.vorm(new T.ConeGeometry(1.5, 1.4, 18), "#ff5f57", vx, 23.5, vz); d.rond("#fff6ea", 4.4, 2.6, 3.4, 0.2, vx + 5, 4.2, vz + 1); d.vorm(new T.ConeGeometry(3.3, 1.8, 4), "#ff5f57", vx + 5, 6.3, vz + 1, 0, PI / 4);
  zet(d.geo()); zet(L.geo(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }));
  // verre eilanden in de avondnevel
  const ver = new Bouwdoos(); for (const [a, b, h, k] of [[3.45, 70, 26, "#b587c8"], [3.62, 48, 15, "#c793c9"], [2.55, 60, 17, "#e8a0ae"], [1.95, 80, 24, "#b88fd2"], [1.2, 60, 19, "#9b80d0"], [0.95, 40, 11, "#a98bd6"], [0.1, 90, 30, "#7f74c6"], [-0.35, 60, 17, "#8b7dcb"], [5.2, 60, 20, "#8878c8"]]) for (const [q, s] of [[0, 1], [0.6, 0.6], [-0.7, 0.5]]) ver.vorm(new T.ConeGeometry(b * 0.5 * (0.6 + s * 0.4), h * s, 9, 1), k, Math.cos(a) * 335 - Math.sin(a) * q * b * 0.5, ZEE + h * s / 2 - 0.5, MID + Math.sin(a) * 335 + Math.cos(a) * q * b * 0.5, 0, q * 3 + a, 0);
  zet(ver.geo(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }));
  // wat beweegt: zeilboten, meeuwen, dolfijnen en het licht van de vuurtoren
  const boten = [["#ff8a7a", 190, 0.0045, 2.7], ["#ffd66b", 150, -0.006, 1.75], ["#fff3df", 235, 0.0035, 0.3]].map(([k, straal, v, a]) => Object.assign(zet(zeilboot(k).geo()), { straal, v, a }));
  const vl = new T.BufferGeometry(); vl.setAttribute("position", new T.Float32BufferAttribute([0, 0, -0.22, 0, 0, 0.26, 0.62, 0.34, 0, 0.62, 0.34, 0, 0, 0, 0.26, 1.35, 0.1, 0.2, 0, 0, -0.22, -0.62, 0.34, 0, 0, 0, 0.26, -0.62, 0.34, 0, -1.35, 0.1, 0.2, 0, 0, 0.26], 3));
  const meeuw = new T.InstancedMesh(vl, new T.MeshBasicMaterial({ color: "#fff4ee", side: T.DoubleSide, toneMapped: false, fog: false }), 12), dd = new Bouwdoos(); dd.vorm(new T.SphereGeometry(1, 12, 8).scale(0.34, 0.4, 1.25), "#7f8fc4", 0, 0, 0); dd.vorm(new T.ConeGeometry(0.18, 0.55, 8), "#7f8fc4", 0, 0.02, 1.35, PI / 2); dd.vorm(new T.ConeGeometry(0.22, 0.6, 4).scale(0.3, 1, 1), "#6f7fb6", 0, 0.5, -0.1, -0.5); dd.vorm(new T.ConeGeometry(0.5, 0.6, 3).scale(1, 1, 0.2), "#6f7fb6", 0, 0, -1.4, PI / 2);
  const dolfijn = new T.InstancedMesh(dd.geo(), buiten, 3); meeuw.frustumCulled = dolfijn.frustumCulled = false; groep.add(meeuw, dolfijn);
  const kegel = new T.ConeGeometry(3.4, 62, 20, 6, true).translate(0, -31, 0), kp = kegel.attributes.position; kegel.setAttribute("color", new T.Float32BufferAttribute(Array.from({ length: kp.count * 3 }, (_, i) => (1 + kp.getY(Math.floor(i / 3)) / 62) ** 1.6), 3)); kegel.rotateZ(PI / 2);
  const straal = new T.Mesh(kegel, new T.MeshBasicMaterial({ color: "#ffe9b0", vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false, fog: false })); straal.position.set(vx, 22, vz); groep.add(straal);
  const o = new T.Object3D(), plek = [[-118, -40], [-95, 62], [40, 112]];
  return (t) => {
    water.material.uniforms.t.value = t; straal.rotation.y = t * 0.35;
    for (const b of boten) { const a = b.a + t * b.v; b.position.set(Math.cos(a) * b.straal, ZEE - 0.25 + Math.sin(t * 0.8 + b.a) * 0.12, MID + Math.sin(a) * b.straal); b.rotation.set(Math.sin(t * 0.6 + b.a) * 0.05, -a - Math.sign(b.v) * PI / 2, Math.sin(t * 0.9 + b.a) * 0.025); }
    for (let i = 0; i < 12; i++) { const g = i % 3, a = t * (0.07 + g * 0.018) * (g === 1 ? -1 : 1) + g * 2.1 + Math.floor(i / 3) * 0.09, R = 84 + g * 13 + (i % 4) * 2; o.position.set(Math.cos(a) * R, 7 + g * 3 + Math.sin(t * 0.5 + i) * 1.2 + (i % 4) * 0.7, MID + Math.sin(a) * R * 1.15); o.rotation.set(0, -a + (g === 1 ? PI : 0), 0); o.scale.set(1, 0.4 + Math.sin(t * (5 + i % 3) + i * 2) * 0.9 * (Math.sin(t * 0.35 + i) > -0.2 ? 1 : 0.15), 1); o.updateMatrix(); meeuw.setMatrixAt(i, o.matrix); } meeuw.instanceMatrix.needsUpdate = true;
    { const ronde = Math.floor(t / 26), [x, z] = plek[ronde % 3], q = t % 26; for (let i = 0; i < 3; i++) { const f = q * 0.75 - i * 0.5, s = f % 2.2, op = f > 0 && f < 8.8 ? Math.sin(s / 2.2 * 2 * PI) : -1, voor = f * 3.4; o.position.set(x + i * 1.6, ZEE - 0.4 + op * 1.9, z + voor - 14); o.rotation.set(-Math.cos(s / 2.2 * 2 * PI) * 0.8, 0, 0); o.scale.setScalar(1.25); o.updateMatrix(); dolfijn.setMatrixAt(i, o.matrix); } dolfijn.instanceMatrix.needsUpdate = true; }
  };
}
