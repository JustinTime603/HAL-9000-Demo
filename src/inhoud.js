// Inhoud van de fabriek. Alles wat straks live uit HAL komt, staat hier bij elkaar.
const K = ["#ffb454", "#ff7d5c", "#ff5c8a", "#c56bff", "#7c7dff", "#45a8ff", "#30d0c6", "#5fe08a"];
const rij = (n, kl) => n.map(([id, naam, type], i) => ({ id, naam, type, kleur: kl ? K[Math.round(i * 7 / (n.length - 1))] : "#8a90a8" }));
// staat: werkt | hand (Claude doet het nu) | bouw (in aanbouw) | dicht. zetStaat() past dit aan de pc aan.
export const LIJNEN = [
  { id: "idee", naam: "Ideas", wie: "Just built", staat: "werkt", stations: rij([["bus", "Idea box", "bord"], ["nut", "Is it useful?", "scherm"], ["kans", "Any demand?", "scherm"], ["keuze", "You choose", "balie"]], 1) },
  { id: "sw", naam: "Software", wie: "By HAL and his team", staat: "werkt", stations: rij([["doel", "Goal", "bord"], ["plan", "Plan", "tafel"], ["tests", "Tests", "scherm"], ["testcheck", "Test check", "scan"], ["bouwen", "Build", "arm"], ["werkplaats", "Workshop", "glas"], ["keuring", "Review", "pers"], ["klaar", "Done", "stapel"]], 1) },
  { id: "exam", naam: "Exams", wie: "New questions every time", staat: "werkt", stations: rij([["vragen", "New questions", "bord"], ["antwoord", "HAL answers", "scherm"], ["beoordeel", "Blind marking", "balie"], ["ladder", "Trust ladder", "stapel"]], 1) },
  { id: "skills", naam: "Skills", wie: "Built, still being tested", staat: "werkt", stations: rij([["smaken", "Make a skill", "tafel"], ["sproef", "Try with and without", "scan"], ["splank", "On the shelf", "stapel"]], 1) },
  { id: "foto", naam: "Photos", wie: "On our own PC, just built", staat: "werkt", stations: rij([["fvraag", "Order", "bord"], ["schieten", "Take the photo", "camera"], ["fklaar", "Done", "stapel"]], 1) },
  { id: "video", naam: "Videos", wie: "On our own PC, just built", staat: "werkt", stations: rij([["script", "Script", "bord"], ["stem", "Voice", "scherm"], ["beeld", "Footage", "camera"], ["montage", "Editing", "arm"], ["vklaar", "Done", "stapel"], ["uitleg", "Explain a video", "scherm"]], 1) },
  { id: "prive", naam: "Private", wie: "Locked", staat: "dicht", stations: [] },
];
// dezelfde mensen als in het HAL Kantoor: zelfde haar, zelfde shirt
export function zetStaat(id, staat, wie) { const l = LIJNEN.find((x) => x.id === id), was = l.staat; l.staat = staat; l.wie = wie; return was !== staat; }
export const TEAM = [
  { id: "planner", naam: "Planner", bij: "plan", haar: "#5a3a26", stijl: "lang", shirt: "#e07a5f", broek: "#3b4a6b", huid: "#efbfa0", doet: "wijst" },
  { id: "writer", naam: "Test writer", bij: "tests", haar: "#e8c35a", stijl: "kort", shirt: "#6c9bd2", broek: "#4a3b2f", huid: "#f3cdb0", doet: "typt" },
  { id: "checker", naam: "Test checker", bij: "testcheck", haar: "#2b2b33", stijl: "knot", shirt: "#9b6cd2", broek: "#2f3a4a", huid: "#c98d68", doet: "kijkt" },
  { id: "referee", naam: "Claude, referee", bij: "testcheck", kant: -1, haar: "#d97757", stijl: "kort", shirt: "#f2e6d8", broek: "#5a4a3a", huid: "#efbfa0", doet: "wacht" },
  { id: "dev", naam: "Builder", bij: "bouwen", haar: "#a8502e", stijl: "stekels", shirt: "#4fae7a", broek: "#2f3550", huid: "#efbfa0", doet: "bouwt" },
  { id: "rev", naam: "Reviewer", bij: "keuring", haar: "#d9d2c5", stijl: "kaal", shirt: "#d2a24c", broek: "#4a4a55", huid: "#e2b08e", doet: "kijkt" },
  { id: "c1", naam: "Claude", bij: "kans", haar: "#d97757", stijl: "lang", shirt: "#fff0dc", broek: "#3a3a44", huid: "#f3cdb0", doet: "typt" },
  { id: "c2", naam: "Claude, judge", bij: "beoordeel", haar: "#d97757", stijl: "knot", shirt: "#fff0dc", broek: "#3a3a44", huid: "#c98d68", doet: "wacht" },
  { id: "jijk", naam: "The owner", bij: "keuze", haar: "#8a6440", stijl: "krul", shirt: "#2b2c33", broek: "#5a7fb0", huid: "#efbfa0", doet: "wijst", koptelefoon: true },
];
// wat iemand doet, in de ik-vorm. Ook de server kent deze rollen (tools/hal_team_chat.py).
export const ROL = {
  hal: "I'm HAL. I hand out the work and keep an eye on anything that needs you.",
  planner: "I cut every goal into small tasks, so the team can build step by step.",
  writer: "I write down when something is good, before there is any code. That's called a test.",
  checker: "I check whether the tests are right. A wrong test holds everybody up.",
  dev: "I write code until every test passes. After two failed tries I ask for help.",
  rev: "I read every change. Nobody here approves their own work.",
  referee: "I'm Claude. I come over when the team is stuck, or disagrees about a test.",
  keepP: "I look after the private folder. The files stay with me.",
  keepW: "I look after the work files. The files stay with me.",
};
// praat iemand Nederlands, dan krijgt hij Nederlands terug
export const ROL_NL = {
  hal: "Ik ben HAL. Ik verdeel het werk en let op of er iets op je wacht.",
  planner: "Ik knip elk doel in kleine taken, zodat het team stap voor stap kan bouwen.",
  writer: "Ik schrijf op wanneer iets goed is, nog voordat er code is. Dat heet een test.",
  checker: "Ik controleer of de tests kloppen. Een verkeerde test houdt iedereen op.",
  dev: "Ik schrijf de code tot alle tests slagen. Na twee mislukte pogingen vraag ik hulp.",
  rev: "Ik lees elke verandering na. Niemand keurt hier zijn eigen werk.",
  referee: "Ik ben Claude. Ik kom kijken als het team vastzit of ruzie heeft over een test.",
  keepP: "Ik bewaar de persoonlijke map. De bestanden blijven bij mij.",
  keepW: "Ik bewaar de werkbestanden. De bestanden blijven bij mij.",
};
export const PRAATJES = ["Coffee?", "Who ate my yoghurt?", "I'll take the train.", "Have you seen the cat?", "Just stretching my legs.", "Lovely sky today.", "That plant has grown again.", "Right, time for tea.", "One more round, then.", "HAL is watching, you know.", "Did you see those dolphins?", "I'm off to the terrace in a bit.", "What a view, right?"];
