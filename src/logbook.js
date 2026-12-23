// A small hash-chained logbook, the same idea as HAL's ledger: every line holds the hash of the line before it.
const K = [], H0 = [];
{ let n = 2; const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0; while (K.length < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) p = false; if (p) { if (H0.length < 8) H0.push(frac(Math.sqrt(n))); K.push(frac(Math.cbrt(n))); } n++; } }
const rot = (x, n) => (x >>> n) | (x << (32 - n));
export function sha256(text) {
  const src = new TextEncoder().encode(text), len = src.length, size = ((len + 8) >> 6) + 1 << 6, b = new Uint8Array(size), v = new DataView(b.buffer), h = H0.slice(), w = new Int32Array(64);
  b.set(src); b[len] = 128; v.setUint32(size - 4, len * 8); v.setUint32(size - 8, Math.floor(len / 536870912));
  for (let o = 0; o < size; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getInt32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = (w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + w[i - 7] + (rot(c, 17) ^ rot(c, 19) ^ (c >>> 10))) | 0; }
    let [a, c, d, e, f, g, j, k] = h;
    for (let i = 0; i < 64; i++) { const t1 = (k + (rot(f, 6) ^ rot(f, 11) ^ rot(f, 25)) + ((f & g) ^ (~f & j)) + K[i] + w[i]) | 0, t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = j; j = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0; }
    [a, c, d, e, f, g, j, k].forEach((x, i) => (h[i] = (h[i] + x) | 0));
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}
const GENESIS = "0".repeat(64), body = (r) => JSON.stringify([r.seq, r.prev, r.who, r.what]);
export function chain(lines) { let prev = GENESIS; return lines.map(([who, what], i) => { const r = { seq: i + 1, prev, who, what }; r.hash = prev = sha256(body(r)); return r; }); }
/** The number of the first line that no longer fits, or 0 when the whole book is sound. */
export function verify(rows) { let prev = GENESIS; for (const r of rows) { if (r.prev !== prev || sha256(body(r)) !== r.hash) return r.seq; prev = r.hash; } return 0; }
export const LINES = [
  ["owner", "goal split_bill saved"], ["planner", "plan: 2 tasks"], ["checker", "1 wrong test sent back"], ["checker", "tests frozen"],
  ["builder", "BILL-01 try 1: 1 of 4 tests pass"], ["builder", "BILL-01 try 2: 4 of 4 tests pass"], ["reviewer", "BILL-01 rejected: negative total"],
  ["builder", "BILL-01 try 3: 4 of 4 tests pass"], ["reviewer", "BILL-01 approved"], ["claude", "BILL-02: advice given"], ["reviewer", "BILL-02 approved"],
];
