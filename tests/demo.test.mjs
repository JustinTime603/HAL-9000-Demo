import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { CODE, TRIES, TESTS, run } from "../src/bill.js";
import { sha256, chain, verify, LINES } from "../src/logbook.js";
import { atLeast, afterExam } from "../src/trust.js";
import { STOPS, belt } from "../src/story.js";
import { stand } from "../src/stand.js";
import * as T from "three";
import { Leven } from "../src/leven.js";

const flat = (s) => String(s).replace(/\s+/g, "");
test("the code on screen is the code that runs", () => CODE.forEach((f, i) => assert.equal(flat(f), flat(TRIES[i]))));
test("try 1 fails, try 2 passes with a hidden mistake, try 3 is right", () => {
  assert.deepEqual(CODE.map((f) => run(f).filter((r) => r.ok).length), [1, 4, 4]);
  assert.equal(TESTS.length, 4);
  assert.doesNotThrow(() => CODE[1](-100, 3));
  assert.throws(() => CODE[2](-100, 3));
});
test("sha256 is the real one", () => { for (const s of ["", "abc", "é€", "x".repeat(55), "x".repeat(56), "x".repeat(300)]) assert.equal(sha256(s), createHash("sha256").update(s).digest("hex")); });
test("every changed line in the logbook is found", () => { assert.equal(verify(chain(LINES)), 0); LINES.forEach((_, i) => { const rows = chain(LINES); rows[i].what += "!"; assert.equal(verify(rows), i + 1); }); });
test("the ladder: one step up at most, down at once", () => {
  const good = { right: 39, asked: 40, tricks: 20, tricksRight: 20 }, weak = { right: 30, asked: 40, tricks: 20, tricksRight: 12 };
  assert.deepEqual([0, 1, 2, 3].map((r) => afterExam(r, good)), [1, 2, 3, 3]);
  assert.equal(afterExam(3, weak), 0);
  assert.ok(Math.abs(atLeast(37, 40) - 0.83) < 0.01);      // the same outcome as HAL's own report
});
test("every stop puts the example goal somewhere in the hall", () => { for (const s of STOPS) for (const phase of [0, 1, 2]) assert.ok(stand(belt(s.id, phase)).pakken.length, s.id); });
test("the page loads nothing from the internet", () => { const page = readFileSync(new URL("../index.html", import.meta.url), "utf8"); assert.ok(!/<(script|link|img)[^>]+(src|href)=["']?https?:/i.test(page)); });

test("whoever you click faces the camera from every side, and then goes on", () => {
  const off = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  for (const stand of ["werkt", "praat", "zit", "loopt"]) for (let side = 0; side < 8; side++) for (const still of [false, true]) {
    const m = new T.Group(); m.armen = [new T.Group(), new T.Group()]; m.benen = [new T.Group(), new T.Group()]; m.add(new T.Group()); m.userData = { fase: 1, y: 0.02, doet: "typt" }; m.position.set(3, 0, -5); m.rotation.y = 1;
    const l = new Leven([m], () => 0.5), u = m.userData; u.stand = stand; u.wacht = 1e9; if (stand === "loopt") { u.pad = [new T.Vector3(9, 0, -5)]; u.doel = { r: 0 }; u.dan = "praat"; }
    const eye = new T.Vector3(3 + 5 * Math.sin(side * Math.PI / 4), 2, -5 + 5 * Math.cos(side * Math.PI / 4)), go = (n, who) => { for (let i = 0; i < n; i++) l.stap(still ? 0 : 33, i / 30, () => false, who, eye, 33, still); };
    const faces = () => off(m.rotation.y, Math.atan2(eye.x - m.position.x, eye.z - m.position.z));
    go(60, m); assert.ok(faces() < 0.03, `${stand} side ${side}`); assert.equal(u.stand, stand);
    eye.set(-4, 2, 1); go(60, m); assert.ok(faces() < 0.03, `${stand} follows the camera`);
    const x = m.position.x; go(60, null); assert.equal(u.terug, null);
    if (stand === "loopt") assert.ok(still || m.position.x > x); else { assert.equal(m.rotation.y, 1); assert.deepEqual([m.position.x, m.position.z], [3, -5]); }
  }
});
