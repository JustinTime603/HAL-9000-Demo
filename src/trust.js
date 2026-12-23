// The rules of HAL's trust ladder, rewritten from the Python original (tools/hal_trust.py) for this demo.
export const BARS = { 1: [0.7, 0.9], 2: [0.8, 0.95], 3: [0.85, 1] };   // rung: [score it has at least, trick questions right]
/** The score someone has at least, with 95% certainty (Wilson lower bound). */
export function atLeast(right, asked, z = 1.645) { if (asked <= 0) return 0; const p = right / asked, mid = p + z * z / (2 * asked), spread = z * Math.sqrt(p * (1 - p) / asked + z * z / (4 * asked * asked)); return Math.max(0, (mid - spread) / (1 + z * z / asked)); }
export const earned = (e) => Math.max(0, ...Object.keys(BARS).map(Number).filter((r) => atLeast(e.right, e.asked) >= BARS[r][0] && e.tricksRight / e.tricks >= BARS[r][1]));
/** One rung up at most per exam, down at once. */
export const afterExam = (rung, e) => Math.min(earned(e), rung + 1);
