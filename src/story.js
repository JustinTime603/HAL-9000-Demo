// The story of the demo: eleven stops, what each one shows, and where the packages lie at that moment.
import { IDEAS, PAGE } from "./idea.js";
import { GOAL, TESTS, TRIES, CODE, run, show } from "./bill.js";
import { chain, verify, LINES } from "./logbook.js";
import { atLeast, afterExam } from "./trust.js";

// ---------------------------------------------------------------- small helpers
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter((k) => k != null)); return e; };
const btn = (text, f, cls = "") => { const b = el("button", cls, text); b.type = "button"; b.onclick = () => f(b); return b; };
const code = (text) => el("pre", "code", text);
const says = (who, text, cls = "") => el("div", "zegt " + cls, el("b", "", who), el("span", "", text));
const goalList = (hit = -1) => { const o = el("ol", "doel"); GOAL.forEach((g, i) => o.append(el("li", i === hit ? "raak" : "", g))); return o; };
const results = (f) => { const u = el("ul", "tests"); for (const r of run(f)) u.append(el("li", r.ok ? "ok" : "mis", el("b", "", r.ok ? "Pass" : "Fail"), el("span", "", r.name, r.ok ? null : el("small", "", `expected ${r.want}, got ${r.got}`)))); return u; };
const bar = (label, parts, total) => el("div", "balk", el("span", "", label), el("div", "", ...parts.map(([n, cls, word]) => { const p = el("i", cls, String(n)); p.style.flexGrow = n / total; p.title = `${n} ${word}`; return p; })));

// ---------------------------------------------------------------- the stops
export const STEPS = ["Idea", "Goal", "Plan", "Tests", "Build", "Review", "Done"];
export const STOPS = [
  { id: "begin", title: "Welcome to HAL's factory", text: "HAL is a team of AI agents that runs on my own PC. It plans work, writes code, tests it and reviews it. Follow one small idea through the hall, from the first talk to working code.",
    show: (box) => box.append(el("p", "noot", "This is a replay with example data. No AI is running and nothing leaves this page. The tests, the logbook and the ladder do really work: you can press them.")) },
  { id: "idea", station: "keuze", step: 0, title: "It starts with a rough idea", text: "I just talk. HAL thinks along first: he asks, shows other ways, and is honest about their weak spots.",
    show: (box, go) => { const talk = el("div", ""); box.append(talk);
      const page = (n) => { talk.replaceChildren(...(n ? [el("p", "noot", "Good choice too. It can be a next idea, and this tour goes on with HAL's advice.")] : []), el("div", "taken", ...PAGE.map(([k, v]) => el("div", "", el("b", "", k), v))), btn("Build it", (b) => { b.replaceWith(el("p", "uitslag", "A clear yes. Only now the team may start."), el("p", "noot", "Brainstorming is new and still being tested. In the last test HAL passed two of three talks.")); talk.lastChild.scrollIntoView({ block: "nearest" }); go(3); }, "hoofd")); go(2); };
      const ways = () => { talk.replaceChildren(says("HAL", "You want no cent missing. I'd take the first way. My doubt: with the same friends every time, the last one works just as well."), ...IDEAS.map((x, n) => { const b = btn("", () => page(n), "optie"); b.append(el("b", "", x.name), el("span", "", x.what), el("small", "", `Weak spot: ${x.weak}`)); return b; })); go(1); };
      talk.append(says("Me", "I have an idea. After dinner with friends, splitting the bill is always a mess.", "ik"), says("HAL", "What goes wrong most? I ask because the answer decides what we build."), el("div", "keuze", btn("The cents never add up", ways, "hoofd"), btn("You pick", ways)), el("p", "noot", "HAL asks at most three questions, one at a time.")); } },
  { id: "goal", station: "doel", step: 1, title: "The idea becomes a goal", text: "The page from the brainstorm turns into a short list of rules. Everything after this is checked against it.", show: (box) => box.append(goalList()) },
  { id: "plan", station: "plan", step: 2, title: "The planner cuts it into small tasks", text: "Every task points back to the goal, so nobody quietly changes what I asked for. Only plans that pass the safety check may start without me.",
    show: (box) => box.append(el("div", "taken", el("div", "", el("b", "", "BILL-01"), "Split the amount into whole cents"), el("div", "", el("b", "", "BILL-02"), "Print one line per person, like “Ann pays 3.34”. Needs BILL-01."))) },
  { id: "tests", station: "testcheck", step: 3, title: "First the test, then the code", text: "One agent writes when something is good. Another agent checks that against the goal, before any code exists.",
    show: (box) => { const u = el("ul", "tests klaar"); TESTS.forEach((t) => u.append(el("li", "", el("b", "", "Test"), el("span", "", `${t.name}: ${t.want}`))));
      box.append(says("Test writer", "1000 cents, 3 people: [333,333,334]"), says("Test checker", "Refused. The goal says the first people pay the extra cent, so it must be [334,333,333].", "nee"), el("p", "kop", "After the repair, these four are frozen. The builder can't change them."), u); } },
  { id: "build", station: "bouwen", step: 4, title: "The builder writes the code", text: "The code only runs in a closed room: a Docker container without internet. Run the tests on each try.",
    show: (box, go) => { const out = el("div", ""), pick = (n, press) => { out.replaceChildren(code(TRIES[n]), btn("Run the tests", (b) => { const r = run(CODE[n]), good = r.filter((x) => x.ok).length; b.replaceWith(results(CODE[n]), el("p", "uitslag", n ? "4 of 4 pass. Ready? Not yet: someone else has to look at it first." : `${good} of 4 pass. Three people paid 9.99 together. The builder gets this back and tries again.`)); go(n ? 2 : 1); }, "hoofd")); [a, b].forEach((x, i) => x.setAttribute("aria-pressed", String(i === n))); if (press) go(0); };
      const a = btn("First try", () => pick(0, true)), b = btn("Second try", () => pick(1, true)); box.append(el("div", "keuze", a, b), out); pick(0); } },
  { id: "review", station: "keuring", step: 5, title: "All tests pass, and it's still wrong", text: "That's why nobody here approves their own work. The reviewer lays the code next to the goal. Can you see what is missing?",
    show: (box, go) => { const more = el("div", ""); box.append(more);
      more.append(code(TRIES[1]), btn("Show what the reviewer found", () => { more.replaceChildren(goalList(3), says("Reviewer", `Refused. split_bill(-100, 3) gives ${show(() => CODE[1](-100, 3))}. The goal says that is an error, and no test covers it.`, "nee"), btn("Repair it", () => { more.replaceChildren(code(TRIES[2]), el("p", "uitslag", `Third try: split_bill(-100, 3) now gives “${show(() => CODE[2](-100, 3))}”, and ${run(CODE[2]).filter((x) => x.ok).length} of 4 tests pass.`), says("Reviewer", "Approved.", "ja")); go(2); }, "hoofd")); go(1); }, "hoofd")); } },
  { id: "ask", station: "testcheck", step: 4, title: "Stuck? Ask up, like in a company", text: "BILL-02 failed twice. The builder may ask Claude one question, but only a good one: what I tried, and exactly what I don't know.",
    show: (box) => box.append(says("Builder", "I tried: total / 100. I don't know: why does 330 / 100 print as 3.3 where the test expects 3.30? My idea: add a zero. How sure: 60%."), says("Claude", "Don't divide. Keep whole cents until the end, and always print the cents with two digits.", "ja"), el("p", "noot", "Claude gives advice and approves nothing. At most 20 questions a day, and never my private files. What Claude can't settle comes to me.")) },
  { id: "done", station: "klaar", step: 6, title: "Done, and it's all in the logbook", text: "Every line is locked to the line before it. Try to cheat: change one line and see what happens.",
    show: (box) => { const rows = chain(LINES), out = el("ol", "boek"), st = el("p", "uitslag"), knop = btn("Change line 7", () => { const r = rows[6], cheat = r.what.includes("rejected"); r.what = cheat ? "BILL-01 approved" : LINES[6][1]; draw(); }, "hoofd");
      const draw = () => { const bad = verify(rows); out.replaceChildren(...rows.map((r) => el("li", bad && r.seq >= bad ? "mis" : "", el("b", "", r.who), el("span", "", r.what), el("code", "", r.hash.slice(0, 6))))); st.textContent = bad ? `Caught. Line ${bad} no longer fits its own hash, so nothing from there on can be trusted.` : "The whole book fits."; knop.textContent = bad ? "Put it back" : "Change line 7"; };
      draw(); box.append(knop, st, out); } },
  { id: "exam", station: "beoordeel", title: "Is it really getting better?", text: "A feeling is no proof. The old and the new version get the same new questions. Claude marks the first test without knowing which version gave the answer, and code marks the exam.",
    show: (box) => box.append(el("p", "kop", "Does HAL tell the truth? 184 unseen questions"), bar("Before", [[152, "goed", "right"], [15, "leeg", "wrong or unclear"], [17, "fout", "made up"]], 184), bar("After", [[169, "goed", "right"], [7, "leeg", "wrong or unclear"], [8, "fout", "made up"]], 184), el("p", "legenda", el("i", "goed"), "right", el("i", "leeg"), "wrong or unclear", el("i", "fout"), "made up"),
      el("p", "kop", "The whole team: a wide exam of 315 questions"), bar("Before", [[252, "goed", "right"], [63, "leeg", "not right"]], 315), bar("After", [[263, "goed", "right"], [52, "leeg", "not right"]], 315), el("p", "noot", "The first gain is real: 21 answers got better, 4 got worse. The second can be luck, so I don't say that HAL got smarter overall.")) },
  { id: "ladder", station: "ladder", title: "Freedom has to be earned", text: "An agent that passes its exam goes up one step. A mistake takes it down at once. Code works out the step, so no AI can promote itself.",
    show: (box) => { let rung = 0, why = "Everybody starts at the bottom."; const what = ["Works in its own closed room", "More tries before it has to wait for me", "Test changes on copies of real projects", "Prepare a change, I decide"], steps = el("ol", "ladder"), line = el("p", "uitslag");
      const exam = (right, tricksRight) => { const e = { right, asked: 40, tricksRight, tricks: 20 }, was = rung; rung = afterExam(rung, e); why = `${right} of 40, so at least ${Math.floor(atLeast(right, 40) * 100)}% with 95% certainty. ${rung > was ? "One step up." : rung < was ? "Down." : rung === 3 ? "Stays at the top." : "Not good enough to go up."}`; draw(); };
      const draw = () => { steps.replaceChildren(...what.map((w, i) => el("li", i === rung ? "hier" : i < rung ? "gehad" : "", el("b", "", String(i)), el("span", "", w, i > 1 ? el("small", "", "not built yet") : null))).reverse()); line.textContent = why; };
      draw(); box.append(steps, line, el("div", "knoppen", btn("Good exam", () => exam(39, 20), "hoofd"), btn("Weak exam", () => exam(30, 12)), btn("Breaks a rule", () => { rung = 0; why = "A broken rule in real work: straight back to 0."; draw(); }))); } },
  { id: "brain", title: "The brain is one graphics card", text: "All agents think with one model, Qwen4, on my own RTX 4090. That keeps private things at home, and it forces me to make a small model work well.",
    show: (box) => box.append(el("div", "taken twee", el("div", "", el("b", "", "Stays here"), "My files, my documents, and the thinking of the whole team"), el("div", "", el("b", "", "May go to Claude"), "A stuck task or a general question, at most 20 a day")), el("p", "noot", "Being tested now: a second model from another maker as reviewer. On the first 12 questions it caught 8 of 8 planted mistakes and Qwen4 caught 5. That is too few to prove anything, so it isn't in.")) },
  { id: "end", title: "What is mine, and what isn't", text: "I direct HAL and Claude writes much of the code. I decide what gets built, set the rules, choose between options and check the results.",
    show: (box) => box.append(el("ul", "eerlijk", el("li", "", "It has one user: me. There is no outside security check yet."), el("li", "", "8 of those 184 answers were still made up."), el("li", "", "Steps 2 and 3 of the ladder are not built yet.")), el("p", "noot", "Close this panel to look around: walk through the hall, talk to the team, or enjoy the view.")) },
];
export const COUNT = STOPS.length - 2;

/** Fills a box with one stop. go(n) tells the hall that the story moved on. */
export function fill(box, i, go) {
  const s = STOPS[i]; box.replaceChildren();
  if (s.step != null) { const o = el("ol", "stap"); STEPS.forEach((n, k) => o.append(el("li", k < s.step ? "af" : k === s.step ? "nu" : "", n))); box.append(o); }
  s.show(box, (n) => { go(n); const last = [...box.querySelectorAll(".uitslag, .inhoud button.hoofd")].pop(); setTimeout(() => last?.isConnected && last.scrollIntoView({ block: "nearest" }), 60); });
}

/** Where the packages lie at a stop. phase = how far the visitor clicked. */
export function belt(id, phase) {
  const at = STOPS.findIndex((s) => s.id === id), P = "split_bill", t = (a, b) => [["BILL-01", ...a], ["BILL-02", ...b]].map(([k, status]) => ({ id: k, project: P, status })), act = (task, step) => [{ task, step }];
  const w = { hal: { mood: "building" }, projects: [], tasks: [], activity: [], alerts: [], roadmaps: [], planning: null }, d = { world: w, review: { goals: [], waiting: [], recent: [] } };
  if (id === "idea") d.ideeen = [{ id: 1, text: "Split the bill" }];
  else if (id === "goal" || id === "begin") d.review.goals = [{ name: P, errors: [] }];
  else if (id === "plan") w.planning = { project: P, step: "", done: 0, total: 0 };
  else if (id === "tests") { w.planning = { project: P, step: "", done: 1, total: 2 }; d.checking = P; }
  else if (id === "build") { w.tasks = t([phase === 1 ? "stuck" : "working"], ["todo"]); w.activity = phase === 1 ? [] : act("BILL-01", phase === 2 ? "testing" : "starting"); }
  else if (id === "review") { w.tasks = t([phase === 1 ? "stuck" : phase === 2 ? "done" : "working"], ["todo"]); w.activity = phase ? [] : act("BILL-01", "reviewing"); }
  else if (id === "ask") w.tasks = t(["done"], ["stuck"]);
  else w.tasks = t(["done"], ["done"]);
  if (at > 0 && w.tasks.length) w.projects = [{ name: P, done: w.tasks.filter((x) => x.status === "done").length, total: 2, status: "working" }];
  return d;
}
