// The data of the demo. In the real HAL this comes live from the PC; here everything is made up.
import { ROL, ROL_NL } from "./inhoud.js";
import { doet } from "./stand.js";
import { belt } from "./story.js";
export const demo = { stop: null, phase: 0 };
const SIDE = { ideeen: [{ id: 1, text: "Remind me to water the plants" }], video: { items: [] }, zones: {}, racks: [], trust: {}, nodig: 0, claude: { known: true, today: 1 }, motor: "voorbeeld" };
const EXAM = [["vragen", "Question 12"], ["antwoord", "Question 11"], ["beoordeel", "Question 10"]].map(([station, naam], i) => ({ station, naam, id: "ex" + i, bezig: i === 1 })), SKILL = { station: "sproef", id: "skill1", naam: "Release notes", bezig: true };
let begin = 0;
function voorbeeld() {
  const n = performance.now(); if (!begin) begin = n; const k = Math.floor((n - begin) / 9000);
  if (demo.stop) return { echt: false, bezig: true, ...SIDE, ...belt(demo.stop, demo.phase), maker: { items: [] }, extra: [...EXAM, SKILL, { station: "ladder", id: "ex9", naam: "Exam passed", af: true }] };
  // free walk: the example goal goes round and round
  const [id, phase] = [["goal", 0], ["plan", 0], ["tests", 0], ["build", 0], ["build", 1], ["build", 2], ["review", 0], ["ask", 0], ["done", 0]][k % 9];
  return { echt: false, bezig: true, ...SIDE, ...belt(id, phase), maker: { items: [{ id: "1", kind: "video", state: ["voice", "clips", "mix"][k % 3] }, { id: "2", kind: "photo", state: "done", made: true }] }, extra: [...EXAM, SKILL] };
}
export const F = { gegevens: voorbeeld, open: {}, praat: null };
export const echt = false;
/** Praat iemand Nederlands? Dan antwoorden we Nederlands. */
export const isNl = (t) => /\b(ik|je|jij|jullie|jouw|het|een|de|wat|wie|waar|hoe|waarom|niet|geen|ben|bent|zijn|doe|doet|kun|kan je|mag|hoi|hallo|hee|goedemorgen|goedemiddag|goedenavond|bedankt|dank|grap|mop|koffie|thee|bezig|vast|nu|ook|maar|graag|vertel|taak|leuk|mooi)\b/i.test(t);
/** Antwoord zonder model: alleen wat in de gegevens staat. */
export function zelfAntwoord(id, vraag, d) {
  const q = vraag.toLowerCase(), nl = isNl(q), z = (en, ned) => (nl ? ned : en), [st, zin] = doet(id, d, nl), rol = (nl ? ROL_NL : ROL)[id] || "";
  if (/grap|lach|mop|joke|funny/.test(q)) return z("Why was the test sad? Its expectations were too high.", "Waarom was de test verdrietig? Hij had te hoge verwachtingen.");
  if (/koffie|thee|coffee|\btea\b/.test(q)) return z("Love one. The bar is in the lobby, to the right of HAL.", "Graag. De bar is in de lobby, rechts van HAL.");
  if (/bedankt|dank|goed gedaan|thank|well done|good job/.test(q)) return z("You're welcome. I'll tell the others.", "Graag gedaan. Dat zeg ik ook tegen de rest.");
  if (/uitzicht|zee|eiland|view|\bsea\b|island/.test(q)) return z("Best view is from the terrace. Watch for dolphins.", "Het mooiste uitzicht heb je op het terras. Let op de dolfijnen.");
  if (/vast|probleem|\bmis\b|fout|stuck|problem|wrong/.test(q)) return st === "vast" ? zin + z(" HAL will tell you if he needs you.", " HAL laat het weten als hij jou nodig heeft.") : z("Nothing is going wrong here.", "Bij mij gaat nu niets mis.");
  if (/wie ben|wat doe je hier|jouw werk|je werk|taak|who are|your job|your work|what do you do/.test(q)) return rol;
  if (/bezig|doe je|\bnu\b|hoe gaat|stand|status|doing|busy|working|how are|how's/.test(q)) return zin || rol;
  return null;
}
