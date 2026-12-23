// The example goal of the demo: split a bill in whole cents.
// Everything in this file really runs in the browser. HAL itself writes Python; this is JavaScript so that you can run it here.
export const GOAL = [
  "split_bill(total, people) gives a list of whole cents, one amount per person.",
  "The amounts add up to the total, exactly.",
  "If it doesn't divide evenly, the first people pay one cent more.",
  "Fewer than 1 person, or a total below 0, is an error.",
];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const show = (f) => { try { return JSON.stringify(f()); } catch (e) { return `error: ${e.message}`; } };
const fails = (f) => { try { f(); return false; } catch { return true; } };

/** Written before the code, checked by someone else, then frozen. No test covers a negative total: that gap is on purpose. */
export const TESTS = [
  { name: "1000 cents, 4 people", want: "[250,250,250,250]", ok: (f) => same(f(1000, 4), [250, 250, 250, 250]), got: (f) => show(() => f(1000, 4)) },
  { name: "1000 cents, 3 people", want: "[334,333,333]", ok: (f) => same(f(1000, 3), [334, 333, 333]), got: (f) => show(() => f(1000, 3)) },
  { name: "Adds up to 1001 for 1 to 20 people", want: "always 1001", ok: (f) => Array.from({ length: 20 }, (_, i) => f(1001, i + 1)).every((r) => r.reduce((a, b) => a + b, 0) === 1001), got: (f) => { for (let n = 1; n <= 20; n++) { const s = f(1001, n).reduce((a, b) => a + b, 0); if (s !== 1001) return `${s} with ${n} people`; } return "always 1001"; } },
  { name: "0 people is an error", want: "error", ok: (f) => fails(() => f(1000, 0)), got: (f) => show(() => f(1000, 0)) },
];

export const TRIES = [
  `function split_bill(total, people) {
  const share = Math.round(total / people);
  return Array(people).fill(share);
}`,
  `function split_bill(total, people) {
  if (people < 1) throw Error("nobody to pay");
  const share = Math.floor(total / people);
  const extra = total % people;
  return Array.from({ length: people },
    (_, i) => share + (i < extra ? 1 : 0));
}`,
  `function split_bill(total, people) {
  if (people < 1) throw Error("nobody to pay");
  if (total < 0) throw Error("total is below 0");
  const share = Math.floor(total / people);
  const extra = total % people;
  return Array.from({ length: people },
    (_, i) => share + (i < extra ? 1 : 0));
}`,
];
// The same three programs as real functions (no eval: some places that host this page forbid it).
export const CODE = [
  function split_bill(total, people) {
    const share = Math.round(total / people);
    return Array(people).fill(share);
  },
  function split_bill(total, people) {
    if (people < 1) throw Error("nobody to pay");
    const share = Math.floor(total / people);
    const extra = total % people;
    return Array.from({ length: people }, (_, i) => share + (i < extra ? 1 : 0));
  },
  function split_bill(total, people) {
    if (people < 1) throw Error("nobody to pay");
    if (total < 0) throw Error("total is below 0");
    const share = Math.floor(total / people);
    const extra = total % people;
    return Array.from({ length: people }, (_, i) => share + (i < extra ? 1 : 0));
  },
];
export const run = (f) => TESTS.map((t) => { let ok = false, got = ""; try { ok = t.ok(f); } catch { /* a crash is a failed test */ } try { got = t.got(f); } catch (e) { got = `error: ${e.message}`; } return { name: t.name, want: t.want, ok, got }; });
