// SNOW DAY, Episode 1: shot plan. Every shot is anchored to a narration line id, so a new voice take re-times the
// whole film (timing.json = lines_timed.json + words.json from tools/make_voice.py, or an estimate).
import TIMING from "./timing.json";

export const FPS = 30;
export type V3 = [number, number, number];
export type LightName = "noon" | "dusk" | "night";
type Line = { id: string; s: number; e: number; text: string };
type Word = { w: string; s: number; e: number; line?: string };
const T = TIMING as unknown as { lines: Line[]; words: Word[]; estimated?: boolean };
export const LINES = T.lines;
const lineById = (id: string) => {
  const l = LINES.find((x) => x.id === id);
  if (!l) throw new Error("snowday: no line " + id);
  return l;
};
/** start / end (s) of a narration line */
export const ls = (id: string) => lineById(id).s;
export const le = (id: string) => lineById(id).e;
const END_PAD = 1.6;
export const VOICE_END = LINES[LINES.length - 1].e;
export const TOTAL = Math.ceil((VOICE_END + END_PAD) * FPS);

/** caption words: real whisper timings when present, otherwise each line's words spread evenly over the line */
export const WORDS: Word[] = T.words.length ? T.words : LINES.flatMap((l) => {
  const ws = l.text.split(/\s+/).filter(Boolean), d = (l.e - l.s) / ws.length;
  return ws.map((w, i) => ({ w, s: l.s + i * d, e: l.s + (i + 1) * d, line: l.id }));
});

// ---------------- the street (world.ts builds it; story positions come from here) ----------------
/** Maple Street runs along z. Road |x| < 3.6. June's house on the right (x > 0) at z = 0, Theo's across at z = -16. */
export const JUNE_HOUSE: V3 = [12, 0, 0];
export const THEO_HOUSE: V3 = [-12, 0, -16];
export const PORCH: V3 = [7.2, 0.3, 1.45];       // on the porch deck next to June's door (house front face at x = 8)
export const DRIVE_END: V3 = [4.6, 0, -3.2];      // end of June's driveway, by the road
/** the three noon snowmen + the fourth. S1 gets Theo's coal eyes. */
export const SNOWMEN: { p: V3; yaw: number; h: number }[] = [
  { p: [-5.4, 0, 7.5], yaw: Math.PI / 2, h: 1.0 },   // S1, Theo's (faces the road at noon)
  { p: [-5.0, 0, 0.5], yaw: Math.PI / 2 + 0.2, h: 0.95 },  // S2
  { p: [-5.6, 0, -7], yaw: Math.PI / 2 - 0.15, h: 1.05 },   // S3
];
/** S1 at dusk: turned to face Theo's house */
export const S1_TURNED_YAW = Math.atan2(THEO_HOUSE[0] - SNOWMEN[0].p[0], THEO_HOUSE[2] - SNOWMEN[0].p[2]);

// ---------------- shots ----------------
export type Cam = { pos: V3; look: V3; fov: number };
export type ShotDef = {
  id: string; from: string;          // starts at the start of this line (the first shot starts at frame 0)
  light: LightName | [LightName, LightName]; // a pair = time-of-day change across the shot
  cams: [Cam, Cam];                  // slow glide from the first to the second over the shot (smootherstep)
  snow: "down" | "up" | "none" | "rise"; // "rise" = falling, then turning upward during the shot
  stage: string;                     // which props / cast are visible (world.ts)
};
const c = (pos: V3, look: V3, fov = 40): Cam => ({ pos, look, fov });
export const SHOTS: ShotDef[] = [
  // 1 HOOK: low over the road, a long line of faceless snowmen in every yard; slow push up the street
  { id: "hook", from: "hook1", light: "noon", snow: "down", stage: "crowd",
    cams: [c([-3.6, 1.25, 20], [-5.9, 1.05, 2], 50), c([-3.7, 1.35, 17.6], [-5.9, 1.2, -6], 46)] },
  // 2 THE CARD: June on her porch with the card (the rules card overlay takes the screen)
  { id: "card", from: "card", light: "noon", snow: "down", stage: "june_card",
    cams: [c([2.2, 1.5, -0.4], [7.0, 2.3, -0.9], 38), c([3.3, 1.45, -0.6], [7.0, 2.2, -0.9], 34)] },
  // 2b RULE 2: a blank snowman face, low in frame under the card (slow push)
  { id: "rule_face", from: "r2", light: "noon", snow: "down", stage: "crowd",
    cams: [c([-2.9, 1.5, 7.7], [-5.4, 1.95, 7.5], 36), c([-3.5, 1.5, 7.6], [-5.4, 1.95, 7.5], 32)] },
  // 2c RULES 4-5: June's house from the road, the driveway empty (for now)
  { id: "rule_house", from: "r4", light: "noon", snow: "down", stage: "street",
    cams: [c([0.6, 1.5, -8.5], [8.0, 2.9, -1.5], 38), c([1.4, 1.5, -7.6], [8.0, 2.9, -1.5], 36)] },
  // 2d RULE 6: back on June, closer
  { id: "card_end", from: "r6", light: "noon", snow: "down", stage: "june_card",
    cams: [c([3.4, 1.45, -0.7], [7.0, 1.95, -0.9], 34), c([4.0, 1.42, -0.75], [7.0, 1.9, -0.9], 32)] },
  // 3 THE KIDS: the four of them in the road, camera tracks across
  { id: "kids", from: "kids1", light: "noon", snow: "down", stage: "kids",
    cams: [c([-0.5, 1.25, 10.8], [-0.3, 0.95, 2.3], 38), c([0.5, 1.2, 10.3], [0.2, 0.95, 2.3], 38)] },
  // 4 NOON: the street, three snowmen, kids small
  { id: "noon", from: "noon1", light: "noon", snow: "down", stage: "noon",
    cams: [c([1.6, 2.4, 25], [-5.0, 0.9, 0], 40), c([1.4, 2.1, 22.5], [-5.0, 0.9, 0], 40)] },
  // 5 THEO + COAL: close on S1, Theo pushes the eyes in, the others watch
  { id: "coal", from: "theo1", light: "noon", snow: "down", stage: "coal",
    cams: [c([-0.4, 1.35, 9.4], [-5.4, 1.1, 7.6], 42), c([-1.0, 1.35, 9.0], [-5.4, 1.15, 7.6], 38)] },
  // 6 DUSK COUNT: pink dusk; the camera pans across the snowmen from June's driveway
  { id: "count", from: "dusk1", light: "dusk", snow: "none", stage: "dusk",
    cams: [c([5.4, 1.6, 4.0], [-5.4, 1.0, 9.5], 40), c([5.4, 1.6, 4.0], [-5.6, 1.0, -8.0], 40)] },
  // 7 THE FOURTH: slow push on the new snowman at the end of the driveway, June's house behind
  { id: "fourth", from: "dusk2", light: "dusk", snow: "none", stage: "dusk",
    cams: [c([-0.6, 1.2, -9.5], [5.0, 1.0, -1.5], 36), c([0.8, 1.15, -7.6], [5.0, 1.0, -2.0], 30)] },
  // 8 TURNED: behind S1, looking past its head at Theo's house
  { id: "turned", from: "dusk3", light: "dusk", snow: "none", stage: "dusk",
    cams: [c([-4.4, 1.95, 11.0], [-10.5, 1.9, -16], 34), c([-4.7, 1.85, 10.0], [-10.5, 2.0, -16], 30)] },
  // 9 STREETLIGHTS: dusk -> night across the shot, the lamps come on, empty road
  { id: "lights", from: "lights", light: ["dusk", "night"], snow: "down", stage: "night",
    cams: [c([0.5, 2.2, 26], [0, 1.6, -8], 40), c([0.4, 2.0, 21], [0, 1.6, -10], 40)] },
  // 10 KNOCK: the porch from the yard; nobody at the door, only the snowman next to it
  { id: "knock", from: "knock", light: "night", snow: "down", stage: "porch",
    cams: [c([1.6, 1.4, 4.4], [8.0, 1.3, 0.4], 36), c([2.6, 1.35, 3.3], [8.0, 1.25, 0.4], 30)] },
  // 11 THE WINDOW: June's lit window; the porch snowman in the foreground
  { id: "porch", from: "porch", light: "night", snow: "down", stage: "porch",
    cams: [c([2.8, 1.3, 2.4], [8.0, 1.5, 0.6], 36), c([3.9, 1.3, 2.0], [8.0, 1.6, 0.6], 30)] },
  // 12 SNOW GOING UP: the street, the snow stops, then rises; camera tilts up after it
  { id: "up", from: "pip1", light: "night", snow: "rise", stage: "night_porch",
    cams: [c([1.0, 1.4, 14], [3, 1.4, 0], 38), c([1.2, 1.3, 13], [2.5, 5.0, 0], 42)] },
  // 13 VOTE: high wide over the night street (vote card overlay)
  { id: "vote", from: "vote1", light: "night", snow: "up", stage: "night_porch",
    cams: [c([-1.5, 2.0, 5.5], [8.0, 1.4, 0.8], 40), c([-0.4, 1.9, 4.6], [8.0, 1.4, 0.8], 38)] },
];
export const SHOT_START = SHOTS.map((s, i) => (i === 0 ? 0 : Math.round(ls(s.from) * FPS) - 2)); // cut 2 f before the line
export const shotAt = (f: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOT_START[k]) i = k;
  return i;
};
export const shotSpan = (i: number): [number, number] => [SHOT_START[i], i + 1 < SHOTS.length ? SHOT_START[i + 1] : TOTAL];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** camera for frame f: glide across the shot with a slow-in / slow-out, plus a tiny handheld drift */
export const camAt = (f: number): Cam => {
  const i = shotAt(f), [a, b] = shotSpan(i), s = SHOTS[i], u = smooth((f - a) / Math.max(1, b - a - 1));
  const drift: V3 = [Math.sin(f * 0.021) * 0.03, Math.sin(f * 0.017 + 1) * 0.02, 0];
  const pos = lerp3(s.cams[0].pos, s.cams[1].pos, u);
  return { pos: [pos[0] + drift[0], pos[1] + drift[1], pos[2]], look: lerp3(s.cams[0].look, s.cams[1].look, u), fov: s.cams[0].fov + (s.cams[1].fov - s.cams[0].fov) * u };
};
/** light blend at frame f: [from, to, t] */
export const lightAt = (f: number): [LightName, LightName, number] => {
  const i = shotAt(f), s = SHOTS[i];
  if (typeof s.light === "string") return [s.light, s.light, 0];
  const [a, b] = shotSpan(i);
  return [s.light[0], s.light[1], smooth(((f - a) / (b - a) - 0.15) / 0.55)];
};
/** 0..1: how far the streetlights / window lights are on */
export const lampsAt = (f: number) => {
  const [a, b, t] = lightAt(f);
  const on = (n: LightName) => (n === "night" ? 1 : n === "dusk" ? 0.0 : 0);
  return on(a) + (on(b) - on(a)) * t;
};
/** snow fall speed sign: +1 falls, -1 rises, 0 none (with a slow stop / reverse during "rise") */
export const snowDirAt = (f: number) => {
  const i = shotAt(f), s = SHOTS[i];
  if (s.snow === "down") return 1;
  if (s.snow === "up") return -1;
  if (s.snow === "none") return 0;
  const k = (f / FPS - ls("pip2")) / 1.2; // turns around while Pip says it
  return 1 - 2 * smooth(k + 0.3);
};
