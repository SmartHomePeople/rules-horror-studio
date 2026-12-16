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
  a: Cam; b: Cam; mid?: [number, Cam]; mids?: [number, Cam][];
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
    a: c("yard", [5.8, 1.3, 4.3], [2.1, 0.6, 0.7], 34), b: c("yard", [4.8, 1.0, 3.4], [2.2, 0.58, 0.75], 32) },
  { id: "street", set: "street", t0: ls("n2") - 0.02, t1: ls("n3") - 0.02, light: "day", dof: 6, whipIn: true, whipOut: true, note: "1952: calendar, steel, frames, chrome",
    a: c("street", [-1.5, 3.0, 0.9], [-1.5, 2.9, -5.8], 44), mid: [wt("n2", "steel", "s"), c("street", [-1.8, 1.7, 7.5], [1.5, 0.9, 0], 44)],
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
  { id: "board", set: "lab", t0: ls("n9") - 0.02, t1: ls("n11") - 0.02, light: "day", dof: 4, whipIn: true, whipOut: true, note: "the crash-test board: worked example, 200 g then 20 g",
    a: c("lab", [14, 2.6, 11], [14, 2.4, 0], 44),
    mids: [[wt("n9", "stopping", "s"), c("lab", [13.6, 2.0, 8.6], [13.6, 1.9, 0], 44)],
           [wt("n9", "three", "s") - 0.1, c("lab", [13.0, 3.6, 9.2], [13.0, 3.8, 0], 46)],
           [wt("n9", "give", "s"), c("lab", [14.6, 1.9, 8.0], [14.6, 1.9, 0], 42)],
           [ls("n10"), c("lab", [14, 2.1, 9.8], [14, 2.1, 0], 44)]],
    b: c("lab", [14, 2.0, 7.4], [14, 1.9, 0], 40) },
  { id: "show", set: "show", t0: ls("n11") - 0.02, t1: ls("n13") - 0.02, light: "day", dof: 6, whipIn: true, whipOut: true, note: "1959: the W111, the brochure, the man",
    a: c("show", [-3.2, 2.2, 10.8], [0.6, 0.9, 0], 46), mid: [ls("n12") - 0.3, c("show", [1.2, 1.5, 5.8], [2.6, 1.1, 0.4], 38)],
    b: c("show", [2.9, 1.5, 5.6], [3.3, 1.1, 1.4], 30) },
  { id: "ending", set: "wall", t0: ls("n13") - 0.02, t1: END_T, light: "overcast", dof: 6, whipIn: true, hard: true, note: "two cars, same wall: the crew run to the one that looks fine",
    a: c("wall", [1.0, 3.0, 12], [5.0, 0.9, 0], 46), mid: [wt("n13", "made", "s"), c("wall", [2.6, 2.2, 9.5], [5.4, 0.9, -1.2], 40)],
    b: c("wall", [3.4, 2.4, 7.6], [5.7, 0.9, -2.2], 34) },
];
export const SHOT_START = SHOTS.map((s) => Math.round(s.t0 * FPS));
export const shotAt = (f: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (f >= SHOT_START[k]) i = k; return i; };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
export const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
/** push profile: mostly linear (the camera never rests), a little smoothing so the end of a push releases */
const push = (u: number) => 0.72 * clamp01(u) + 0.28 * ease(u);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const HW = 0.17;     // half-length (s) of a seam: the camera really travels from one set to the next in ~10 frames

/** the shot's own camera at time t (clamped to the shot), push profile and drift included */
const camShot = (k: number, t: number, f: number): Cam => {
  const s = SHOTS[k], tt = Math.max(s.t0, Math.min(s.t1, t));
  const keys: [number, Cam][] = [[s.t0, s.a]];
  if (s.mid) keys.push(s.mid);
  if (s.mids) keys.push(...s.mids);
  keys.sort((x, y) => x[0] - y[0]);
  keys.push([s.t1, s.b]);
  let q = 0;
  for (let j = 0; j < keys.length - 1; j++) if (tt >= keys[j][0]) q = j;
  const [ta, ca] = keys[q], [tb, cb] = keys[q + 1];
  const u = push((tt - ta) / Math.max(0.05, tb - ta));
  const drift: V3 = [Math.sin(f * 0.023) * 0.03, Math.sin(f * 0.019 + 1) * 0.02, Math.sin(f * 0.015 + 2) * 0.022];
  const pos = lerp3(ca.pos, cb.pos, u), look = lerp3(ca.look, cb.look, u);
  return { pos: [pos[0] + drift[0], pos[1] + drift[1], pos[2] + drift[2]], look, fov: ca.fov + (cb.fov - ca.fov) * u };
};
/** seam j joins shot j-1 to shot j (not the hard cut at 0.8 s): returns 0..1 across the travel, or -1 when not in one */
const seamAt = (f: number): { j: number; u: number } | null => {
  const t = f / FPS;
  for (let j = 1; j < SHOTS.length; j++) {
    if (j === 1) continue;                          // the 0.8 s slam is the one planned hard cut
    if (Math.abs(t - SHOTS[j].t0) < HW) return { j, u: smooth((t - (SHOTS[j].t0 - HW)) / (2 * HW)) };
  }
  return null;
};
/** 0..1 blur strength for the whip: peaks mid-travel */
export const whipBlur = (f: number): number => { const s = seamAt(f); return s ? Math.sin(Math.PI * s.u) ** 1.2 : 0; };
export const camAt = (f: number): Cam => {
  const t = f / FPS, sm = seamAt(f);
  if (sm) {
    const A = camShot(sm.j - 1, t, f), B = camShot(sm.j, t, f);
    return { pos: lerp3(A.pos, B.pos, sm.u), look: lerp3(A.look, B.look, sm.u), fov: A.fov + (B.fov - A.fov) * sm.u + 8 * Math.sin(Math.PI * sm.u) };
  }
  return camShot(shotAt(f), t, f);
};
