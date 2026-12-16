// WHY, Episode 1: THE MAN WHO BUILT CARS TO BREAK. Shot plan and camera. One continuous camera journey through a world that
// changes around it: 8 sets, 1 hard cut (the 0.8 s slam), whips between sets, a hard cut to black on the last word.
// Every key hangs off timing.json (Kokoro takes + whisper words), so a new voice take re-times the film.
import TIMING from "./timing.json";

export const FPS = 30;
export type V3 = [number, number, number];
type Ev = { id: string; s: number; e: number; text: string };
type Word = { w: string; s: number; e: number; line?: string };
const T = TIMING as unknown as { events: Ev[]; words: Word[]; end: number };
export const EVENTS = T.events;
export const WORDS: Word[] = T.words;
const evById = (id: string) => { const l = EVENTS.find((x) => x.id === id); if (!l) throw new Error("why: no event " + id); return l; };
export const ls = (id: string) => evById(id).s;
export const le = (id: string) => evById(id).e;
export const END_T = T.end;
export const BLACK = 3;                       // frames of black at the very end ("CUT. Black. Nothing after it.")
export const TOTAL = Math.ceil(T.end * FPS);
/** start / end time of the first word of a line matching `word` (letters only, lowercase) */
export const wt = (line: string, word: string, edge: "s" | "e" = "s", nth = 0) => {
  const m = WORDS.filter((x) => x.line === line && x.w.toLowerCase().replace(/[^a-z0-9]/g, "") === word);
  const w = m[nth];
  if (!w) throw new Error(`why: no word ${line}/${word}`);
  return w[edge];
};

// ---------------- sets: far apart so fog hides the others ----------------
export const SETS = {
  yard: [0, 0, 0], street: [400, 0, 0], office: [800, 0, 0], track: [1200, 0, 0], lab: [1600, 0, 0], show: [2000, 0, 0], wall: [2400, 0, 0],
} as const;
export type SetName = keyof typeof SETS;
export type LightName = "day" | "overcast" | "office" | "dusk";
export const at = (s: SetName, x: number, y: number, z: number): V3 => [SETS[s][0] + x, y, SETS[s][2] + z];

export type Cam = { pos: V3; look: V3; fov: number };
export type ShotDef = {
  id: string; set: SetName; t0: number; t1: number; light: LightName; dof: number;
  a: Cam; b: Cam; mid?: [number, Cam];
  whipIn?: boolean; whipOut?: boolean; hard?: boolean; note: string;
};
const c = (s: SetName, pos: V3, look: V3, fov = 40): Cam => ({ pos: at(s, ...pos), look: at(s, ...look), fov });

// Times (s). n1 hook; n2 1952; n3-n5 engineer / diagram / boss; n6 rigid stop; n7-n8 crumple; n9-n10 numbers; n11-n12 1959; n13 ending.
export const T_CUT1 = 0.8;
export const T_HIT = wt("n6", "stops", "s");                      // the rigid car meets the wall
export const T_SLIDE_END = wt("n6", "stops", "s", 1);               // "...until something inside the car stops it."
export const T_CRUMPLE_HIT = ls("n7") + 0.5;
export const T_CRUSH = wt("n1", "crush", "s");

const W = 0.14;      // whip half-length (s): ~4 frames each side of the seam
export const SHOTS: ShotDef[] = [
  { id: "wide", set: "yard", t0: 0, t1: T_CUT1, light: "day", dof: 5, hard: true, note: "0.8 s wide on the car, pushing in",
    a: c("yard", [-6.5, 1.5, 7.2], [0.8, 0.7, 0], 40), b: c("yard", [-5.5, 1.4, 6.3], [1.0, 0.7, 0], 38) },
  { id: "macro", set: "yard", t0: T_CUT1, t1: ls("n2") - 0.02, light: "day", dof: 3, whipOut: true, note: "extreme macro of the front wing folding",
    a: c("yard", [4.9, 0.95, 3.3], [2.3, 0.6, 0.8], 32), b: c("yard", [4.0, 0.75, 2.5], [2.3, 0.58, 0.75], 30) },
  { id: "street", set: "street", t0: ls("n2") - 0.02, t1: ls("n3") - 0.02, light: "day", dof: 6, whipIn: true, whipOut: true, note: "1952: calendar, steel, frames, chrome",
    a: c("street", [-1.5, 3.0, -0.3], [-1.5, 2.9, -5.8], 40), mid: [wt("n2", "steel", "s"), c("street", [-1.8, 1.7, 7.5], [1.5, 0.9, 0], 44)],
    b: c("street", [5.6, 0.85, 3.0], [4.3, 0.5, 0.7], 28) },
  { id: "engineer", set: "office", t0: ls("n3") - 0.02, t1: ls("n4") - 0.02, light: "office", dof: 5, whipIn: true, note: "one engineer, the patent on the desk",
    a: c("office", [-0.4, 1.7, 7.5], [0.2, 1.2, 0], 42), b: c("office", [0.1, 1.45, 3.4], [0.2, 1.05, 0], 36) },
  { id: "section", set: "office", t0: ls("n4") - 0.02, t1: ls("n5") - 0.02, light: "office", dof: 5, whipOut: true, note: "push into the cross-section: soft / rigid / soft",
    a: c("office", [-5.2, 1.4, 11], [-5.0, 0.8, 0], 44), mid: [wt("n4", "crush", "s") - 0.4, c("office", [-3.9, 1.2, 7.5], [-3.4, 0.8, 0], 38)],
    b: c("office", [-2.6, 1.0, 4.6], [-3.3, 0.7, 0], 32) },
  { id: "boss", set: "office", t0: ls("n5") - 0.02, t1: ls("n6") - 0.02, light: "office", dof: 4, whipIn: true, whipOut: true, note: "the boss frowns; push to the face",
    a: c("office", [5.5, 1.7, 6.5], [4.2, 1.5, 0], 38), b: c("office", [4.3, 1.58, 2.3], [4.2, 1.5, 0], 26) },
  { id: "rigid", set: "track", t0: ls("n6") - 0.02, t1: ls("n7") - 0.02, light: "overcast", dof: 5, whipIn: true, whipOut: true, note: "the wall; the car stops; the driver does not",
    a: c("track", [2.2, 2.0, 12], [2.6, 1.0, 0], 44), mid: [T_HIT + 0.1, c("track", [5.6, 1.7, 9.5], [6.0, 1.0, 0], 40)],
    b: c("track", [5.1, 1.45, 3.6], [5.4, 1.15, 0], 26) },
  { id: "crumple", set: "lab", t0: ls("n7") - 0.02, t1: ls("n9") - 0.02, light: "day", dof: 5, whipIn: true, whipOut: true, note: "room to crush: the stop stretches, the colour eases",
    a: c("lab", [4.8, 2.0, 12], [5.5, 0.9, 0], 44), mid: [T_CRUMPLE_HIT + 0.6, c("lab", [5.6, 1.5, 8.5], [6.9, 0.9, 0], 38)],
    b: c("lab", [6.8, 1.0, 4.6], [7.5, 0.6, 0], 32) },
  { id: "board", set: "lab", t0: ls("n9") - 0.02, t1: ls("n11") - 0.02, light: "day", dof: 4, whipIn: true, whipOut: true, note: "the crash-test board: worked example",
    a: c("lab", [14, 2.2, 9.5], [14, 2.1, 0], 42), mid: [wt("n9", "elephants", "s") - 0.2, c("lab", [13.2, 2.2, 6.6], [13.2, 2.2, 0], 40)],
    b: c("lab", [14.7, 1.8, 4.4], [14.7, 1.4, 0], 30) },
  { id: "show", set: "show", t0: ls("n11") - 0.02, t1: ls("n13") - 0.02, light: "dusk", dof: 6, whipIn: true, whipOut: true, note: "1959: the W111, the brochure, the man",
    a: c("show", [-3.2, 2.2, 10.8], [0.6, 0.9, 0], 46), mid: [ls("n12") - 0.3, c("show", [1.2, 1.5, 5.8], [2.6, 1.1, 0.4], 38)],
    b: c("show", [2.8, 1.3, 4.2], [3.2, 1.25, 1.4], 28) },
  { id: "ending", set: "wall", t0: ls("n13") - 0.02, t1: END_T, light: "overcast", dof: 6, whipIn: true, hard: true, note: "two cars, same wall: the crew run to the one that looks fine",
    a: c("wall", [1.0, 3.0, 11], [5.0, 0.9, 0], 46), mid: [wt("n13", "made", "s"), c("wall", [1.8, 2.2, 9.5], [5.2, 0.9, -1.2], 40)],
    b: c("wall", [3.6, 2.6, 7.8], [5.7, 0.9, -1.8], 34) },
];
export const SHOT_START = SHOTS.map((s) => Math.round(s.t0 * FPS));
export const shotAt = (f: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (f >= SHOT_START[k]) i = k; return i; };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
export const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
/** push profile: mostly linear (the camera never rests), a little smoothing so the end of a push releases */
const push = (u: number) => 0.72 * clamp01(u) + 0.28 * ease(u);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const WHIP_ANG = 1.25;     // rad swung over the last/first 4 frames of a whipped shot

export const whipAmount = (f: number): { out: number; inn: number } => {
  const i = shotAt(f), s = SHOTS[i], t = f / FPS;
  const out = s.whipOut ? smooth((t - (s.t1 - W)) / W) : 0;
  const inn = s.whipIn ? 1 - smooth((t - s.t0) / W) : 0;
  return { out, inn };
};
/** 0..1 blur strength for the whip: peaks at the seam between two shots */
export const whipBlur = (f: number): number => { const { out, inn } = whipAmount(f); return Math.max(out, inn) ** 1.5; };

export const camAt = (f: number): Cam => {
  const i = shotAt(f), s = SHOTS[i], t = f / FPS;
  const keys: [number, Cam][] = [[s.t0, s.a]];
  if (s.mid) keys.push(s.mid);
  keys.push([s.t1, s.b]);
  let k = 0;
  for (let j = 0; j < keys.length - 1; j++) if (t >= keys[j][0]) k = j;
  const [ta, ca] = keys[k], [tb, cb] = keys[k + 1];
  const u = push((t - ta) / Math.max(0.05, tb - ta));
  const drift: V3 = [Math.sin(f * 0.023) * 0.03, Math.sin(f * 0.019 + 1) * 0.02, Math.sin(f * 0.015 + 2) * 0.022];
  const pos = lerp3(ca.pos, cb.pos, u), look = lerp3(ca.look, cb.look, u);
  const p: V3 = [pos[0] + drift[0], pos[1] + drift[1], pos[2] + drift[2]];
  let fov = ca.fov + (cb.fov - ca.fov) * u;
  // whip: swing the view direction about the vertical axis, so two frames either side of the seam share nothing
  const { out, inn } = whipAmount(f);
  let l = look;
  if (out > 0 || inn > 0) {
    const ang = WHIP_ANG * out - WHIP_ANG * inn, dx = look[0] - p[0], dz = look[2] - p[2];
    l = [p[0] + dx * Math.cos(ang) - dz * Math.sin(ang), look[1] - 0.2 * Math.max(out, inn), p[2] + dz * Math.cos(ang) + dx * Math.sin(ang)];
    fov += 6 * Math.max(out, inn);
  }
  return { pos: p, look: l, fov };
};
