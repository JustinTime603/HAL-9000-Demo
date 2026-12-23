// Van de gegevens van HAL naar pakketten op de band. Geen beeld, alleen rekenen: zo is het los te testen.
import { LIJNEN } from "./inhoud.js";
const plek = {}; LIJNEN.forEach((l) => l.stations.forEach((s, i) => (plek[s.id] = { lijn: l.id, i })));
export const STAPNAAM = { starting: "starting", testing: "testing", reviewing: "reviewing", retrying: "trying again" };
const MAX = 4;                  // zoveel pakketten passen er bij een station; het cijfer telt ze allemaal

/** d = { world, review, ideeen, denkt, maker, video, weg }. Geeft { pakken, tel, lijst }. */
export function stand(d) {
  const w = d.world || {}, rv = d.review || {}, alle = [];
  const zet = (station, id, naam, extra = {}) => alle.push({ station, id, naam, ...extra });
  const stap = {}; for (const a of w.activity || []) stap[a.task] = a.step;
  const betwist = new Set((w.alerts || []).filter((a) => a.kind === "dispute").map((a) => a.task));
  // software: doelen, plannen en taken
  const bekend = new Set([...(w.projects || []).map((p) => p.name), ...(w.roadmaps || []).map((r) => r.project)]);
  for (const g of rv.goals || []) if (!bekend.has(g.name) && g.name !== w.planning?.project) zet("doel", "doel:" + g.name, g.name, { fout: (g.errors || []).length > 0 });
  const wacht = new Set((rv.waiting || []).map((x) => x.project));
  for (const r of w.roadmaps || []) if (r.state === "waiting_approval") wacht.add(r.project);
  for (const n of wacht) zet("plan", "plan:" + n, n, { wacht: true });
  if (w.planning) zet(d.checking ? "testcheck" : w.planning.total ? "tests" : "plan", "plan:" + w.planning.project, w.planning.project, { bezig: true });
  for (const t of w.tasks || []) {
    const s = stap[t.id];
    if (t.status === "done") zet("klaar", t.id, t.id, { af: true });
    else if (betwist.has(t.id) || t.status === "waiting_owner") zet("testcheck", t.id, t.id, { wacht: true });
    else if (t.status === "stuck") zet("bouwen", t.id, t.id, { fout: true });
    else if (s === "testing") zet("werkplaats", t.id, t.id, { bezig: true });
    else if (s === "reviewing") zet("keuring", t.id, t.id, { bezig: true });
    else if (s || t.status === "working") zet("bouwen", t.id, t.id, { bezig: true });
    else if (t.status === "todo" || t.status === "interrupted") zet("bouwen", t.id, t.id);
  }
  // ideeën: wat in de bus zit is al nagekeken en wacht op jou
  for (const i of d.ideeen || []) zet("keuze", "idee:" + i.id, String(i.text || "Idea").split(/[.:]/)[0].slice(0, 60), { wacht: true });
  if (d.denkt) zet("nut", "idee:nieuw", "The team is thinking", { bezig: true });
  // het examen en de skills
  for (const x of d.extra || []) zet(x.station, x.id, x.naam, x);
  // foto's en video's: namen blijven weg, die kunnen persoonlijk zijn
  for (const j of d.maker?.items || []) {
    const foto = j.kind === "photo", mis = j.state === "failed", af = j.state === "done" || (j.made && !["voice", "clips", "script"].includes(j.state) && !mis);
    const bij = af ? (foto ? "fklaar" : "vklaar") : foto ? "schieten" : { draft: "script", script: "script", voice: "stem", clips: "beeld", failed: "beeld" }[j.state] || "montage";
    zet(bij, "maak:" + j.id, foto ? "Photo" : "Video", { af, fout: mis, bezig: !af && !mis && j.state !== "draft" });
  }
  for (const j of d.video?.items || []) zet("uitleg", "uitleg:" + j.id, "Video", { af: j.state === "done", fout: j.state === "failed", bezig: !["done", "failed"].includes(j.state) });

  if (d.weg) for (const p of alle) p.bezig = false;      // HAL is even weg: het laatste beeld staat stil

  const tel = {}, lijst = {}, pakken = [];
  for (const s in plek) { tel[s] = 0; lijst[s] = []; }
  for (const p of alle) { tel[p.station]++; lijst[p.station].push(p); }
  // voorrang: wat bezig of fout is ligt vooraan, van wat af is de nieuwste
  for (const s in lijst) { const rang = (p) => (p.bezig ? 0 : p.fout ? 1 : p.wacht ? 2 : 3); const q = lijst[s].map((p, n) => [p, n]).sort((a, b) => rang(a[0]) - rang(b[0]) || (a[0].af ? b[1] - a[1] : a[1] - b[1])).map((x) => x[0]); lijst[s] = q; q.slice(0, MAX).forEach((p, n) => pakken.push({ ...p, lijn: plek[s].lijn, i: plek[s].i, vak: n })); }
  return { pakken, tel, lijst };
}

/** Wat een teamlid nu doet, in gewone woorden, Engels of (nl) Nederlands. Geeft [status, zin]. */
export function doet(id, d, nl = false) {
  const z = (en, ned) => (nl ? ned : en);
  const w = d.world || {}, a = w.activity || [], p = w.planning, al = w.alerts || [], vast = al.filter((x) => x.kind === "stuck"), ruzie = al.filter((x) => x.kind === "dispute");
  const keurt = a.find((x) => x.step === "reviewing"), bouwt = a.find((x) => x.step !== "reviewing");
  if (d.weg && ["planner", "writer", "checker", "dev", "rev"].includes(id)) return ["vrij", z("HAL can't be reached right now, so I don't know what's going on.", "HAL is even niet bereikbaar, dus ik weet nu niet wat er speelt.")];
  if (id === "planner") return p ? ["bezig", z(`I'm making the plan for ${p.project}.`, `Ik maak het plan voor ${p.project}.`)] : al.some((x) => x.kind === "roadmap") ? ["wacht", z("My plan is ready. It's yours to approve.", "Mijn plan ligt klaar. Jij mag het goedkeuren.")] : ["vrij", z("I'm waiting for a new goal.", "Ik wacht op een nieuw doel.")];
  if (id === "writer") return p?.total ? ["bezig", z(`I'm writing tests for ${p.project}: ${p.done} of ${p.total} done.`, `Ik schrijf tests voor ${p.project}: ${p.done} van ${p.total} klaar.`)] : ["vrij", z("All tests are written.", "Alle tests zijn geschreven.")];
  if (id === "checker") return ruzie.length ? ["wacht", z(`We're not sure about the test of ${ruzie[0].task}.`, `Er is twijfel over de test van ${ruzie[0].task}.`)] : p?.total ? ["bezig", z(`I'm checking the new tests for ${p.project}.`, `Ik controleer de nieuwe tests voor ${p.project}.`)] : ["vrij", z("Nothing to check right now.", "Er valt nu niets te controleren.")];
  if (id === "dev") return bouwt ? ["bezig", z(`I'm working on ${bouwt.task}.`, `Ik ben bezig met ${bouwt.task}.`)] : vast.length ? ["vast", z(`I'm stuck on ${vast[0].task}.`, `Ik zit vast op ${vast[0].task}.`)] : ["vrij", z("Everything is built.", "Alles is gebouwd.")];
  if (id === "rev") return keurt ? ["bezig", z(`I'm reviewing ${keurt.task}.`, `Ik keur ${keurt.task}.`)] : ["vrij", z("Everything is reviewed.", "Alles is nagekeken.")];
  return ["vrij", ""];
}
