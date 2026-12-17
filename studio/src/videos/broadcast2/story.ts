// THE EMERGENCY BROADCAST, Episode 2 (Part 2, B branch): the shot plan. Every shot, camera key and cue hangs off timing.json
// (tools/build_timing.py: the real Kokoro takes + episodes/broadcast/ep01/cues.json), so a new voice take re-times the film.
// Camera numbers come from the numeric framing pass (studio/scripts/framing.mjs): at vertical fov F and distance d the frame is
// 2*d*tan(F/2) tall and 0.5625 of that wide.
import TIMING from "./timing.json";

export const FPS = 30;
export type V3 = [number, number, number];
export type LightName = "film" | "alert" | "dim" | "night" | "tvfront" | "cellar" | "deepnight";
type Ev = { id: string; s: number; e: number; text: string; voice?: string | null };
type Word = { w: string; s: number; e: number; line?: string };
const T = TIMING as unknown as { events: Ev[]; words: Word[]; end: number };
export const EVENTS = T.events;
const evById = (id: string) => {
  const l = EVENTS.find((x) => x.id === id);
  if (!l) throw new Error("broadcast: no event " + id);
  return l;
};
export const ls = (id: string) => evById(id).s;
export const le = (id: string) => evById(id).e;
export const TOTAL = Math.ceil(T.end * FPS);
export const END_T = T.end;
export const WORDS: Word[] = T.words;
export const wordAt = (line: string, word: string, edge: "s" | "e" = "s") => {
  const w = WORDS.find((x) => x.line === line && x.w.toLowerCase().replace(/[^a-z]/g, "") === word);
  return w ? w[edge] : edge === "s" ? ls(line) : le(line);
};

// ---------------- the world (metres; y up; the road runs along z) ----------------
/** road |x| < 3.0. Nell's house on the +x side: front wall at x = 4.6, one open room behind it (x 4.6..13, z -4.4..4.4). */
export const X0 = 4.6;
export const ROOM = { x0: 4.6, x1: 13.0, z0: -4.4, z1: 4.4, h: 2.7, floor: 0.16 };
export const DOOR = { z0: 2.45, z1: 3.35, h: 2.1, pane: { z0: 2.74, z1: 3.30, y0: 1.05, y1: 2.0 } };   // a clear glass pane in the door itself
export const WINDOW = { z0: -3.8, z1: -0.9, y0: 0.85, y1: 2.25 };
export const LOCK: V3 = [4.69, 1.25, 2.62];
export const STEP: V3 = [3.75, 0, 3.02];          // where Easton stands to knock: square in front of the door
export const LANTERN: V3 = [4.0, 2.05, 2.45];    // the porch lantern, hung low beside the step
export const T12 = { x: -4.9, z0: -1.5, z1: 6.5, door: 2.9 };   // number twelve, across the road: two floors, door at z = 2.9
export const T12_DOOR: V3 = [-4.15, 0, 2.9];
export const SOFA = { x: 9.0, z: 0.4 };   // set back from the TV: a wide of three people needs 4+ m
export const TV: V3 = [9.0, 0.95, -4.3];
export const SEAT = { nell: 8.4, dad: 9.15, arlo: 9.9 };   // x of each on the sofa (camera at the TV looks +z: screen-right is -x)
export const NELL_WINDOW: V3 = [5.55, ROOM.floor, -2.6];     // Nell at the dark window, facing -x
export const NELL_HALL: V3 = [6.25, ROOM.floor, 2.9];       // the two of them frozen by the door
export const DAD_HALL: V3 = [5.3, ROOM.floor, 2.9];
export const DAD_STAND: V3 = [6.6, ROOM.floor, 0.3];         // Dad in profile, certain
/** Part 2: Easton walks away down the road (+z) into the dark; the cellar door in the south wall; the basement is a separate room far to +x */
export const EASTON_PATH: V3[] = [STEP, [2.9, 0, 3.15], [1.6, 0, 5.2], [1.0, 0, 9.5], [0.7, 0, 16], [0.5, 0, 26]];
export const CELLAR_DOOR = { x: 10.3, w: 0.9, h: 2.05 };   // in the north (TV) wall (z = ROOM.z0), between the TV unit and the bookcase
export const BX = 40;                                       // basement: x BX..BX+6, z -2.2..2.2, floor y 0.1, ceiling y 2.5
export const BASE = { x0: BX, x1: BX + 6, z0: -2.2, z1: 2.2, floor: 0.1, h: 2.5 };
export const BWIN = { z0: -0.45, z1: 0.45, ym: 1.7, y0: 1.2, y1: 2.2 };   // small high window in the east wall (x = BX + 6)
export const EASTON_B: V3 = [BX + 4.35, BASE.floor, -1.45];  // where the smiling figure stands in the corner
export const EASTON_B2: V3 = [BX + 4.6, BASE.floor, -0.95];  // and where he is when we come back to them

export type Cam = { pos: V3; look: V3; fov: number };
export type ShotDef = {
  id: string; n: number; t0: number;
  light: LightName;
  keys: [number, Cam][];
  stage: "room" | "hall" | "out" | "screen" | "phone" | "vote" | "cellar";
  dof: number;
  note: string;
};
const c = (pos: V3, look: V3, fov = 40): Cam => ({ pos, look, fov });
const S = (n: number, id: string, t0: number, light: LightName, stage: ShotDef["stage"], dof: number, note: string, ...keys: [number, Cam][]): ShotDef =>
  ({ n, id, t0, light, keys, stage, dof, note });
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const A = ls;
const FEED: Cam = c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36);
const GL: Cam = c([5.95, 1.5, 3.02], [3.75, 1.2, 3.02], 48);
export const SHOTS: ShotDef[] = [
  S(1, "recap", 0, "dim", "phone", 0, "the doorbell feed, Part 1's last frame: the neighbour looking up into the lens; creep",
    [0, FEED], [A("nell_1") - 0.1, FEED]),
  S(2, "stare", A("nell_1") - 0.1, "tvfront", "room", 0, "through the door glass: he stands on the step, smiling, perfectly still",
    [A("nell_1") - 0.1, c([5.95, 1.5, 3.02], [3.75, 1.2, 3.02], 52)], [A("turn") + 0.9, c([5.55, 1.5, 3.02], [3.75, 1.2, 3.02], 46)]),
  S(3, "leaves", A("turn") + 0.9, "dim", "phone", 0, "the doorbell feed again: he walks up the path with his back to us and is lost in the dark; the step is empty",
    [A("turn") + 0.9, FEED], [A("bc1") - 0.05, FEED]),
  S(4, "screen_bc1", A("bc1") - 0.05, "alert", "screen", 0, "hard cut: the new bulletin, banner fills the frame",
    [A("bc1") - 0.05, c([9, 1, -1], [9, 1, -4], 40)], [A("nell_4") - 0.15, c([9, 1, -1], [9, 1, -4], 40)]),
  S(5, "downstairs", A("nell_4") - 0.15, "alert", "room", 6, "Dad lifts Arlo; the three of them cross the room; the cellar door opens on dark stairs",
    [A("nell_4") - 0.15, c([9.4, 1.6, 2.6], [10.0, 1.1, -3.4], 50)], [A("nell_5") - 0.1, c([9.7, 1.55, 1.6], [10.6, 1.05, -4.3], 44)]),
  S(6, "cellar_in", A("nell_5") - 0.1, "cellar", "cellar", 6, "the basement from the stairs: the three of them, and the small window across the room",
    [A("nell_5") - 0.1, c([BX + 0.7, 1.3, -0.9], [BX + 6, 1.4, -0.4], 50)], [A("nell_6") - 0.1, c([BX + 1.1, 1.3, -0.9], [BX + 6, 1.4, -0.4], 42)]),
  S(7, "breeze", A("nell_6") - 0.1, "cellar", "cellar", 5, "the curtain lifts in a cold breeze; creep toward the window",
    [A("nell_6") - 0.1, c([BX + 3.1, 1.5, 0.5], [BX + 6, 1.7, 0.0], 46)], [A("nell_7") - 0.1, c([BX + 3.4, 1.5, 0.45], [BX + 6, 1.7, 0.0], 42)]),
  S(8, "scratch", A("nell_7") - 0.1, "cellar", "cellar", 5, "close on the window: a soft scratching from the other side of the glass",
    [A("nell_7") - 0.1, c([BX + 3.5, 1.55, 0.3], [BX + 6, 1.7, 0.0], 50)], [A("nell_8") - 0.1, c([BX + 3.7, 1.55, 0.25], [BX + 6, 1.7, 0.0], 47)]),
  S(9, "hand", A("nell_8") - 0.1, "cellar", "cellar", 4, "Nell steps closer: on the other side of the glass, a hand pressed to the pane",
    [A("nell_8") - 0.1, c([BX + 3.7, 1.55, 0.25], [BX + 6, 1.7, 0.0], 47)], [A("reveal") - 0.05, c([BX + 3.9, 1.55, 0.18], [BX + 6, 1.7, 0.0], 45)]),
  S(10, "reveal", A("reveal") - 0.05, "cellar", "cellar", 5, "the window swings open; the hand is gone; in the corner the smiling neighbour; then a slow push in until he fills the frame",
    [A("reveal") - 0.05, c([BX + 0.7, 1.35, 1.4], [BX + 5.0, 1.35, -0.62], 61)], [A("reveal") + 0.9, c([BX + 0.8, 1.35, 1.3], [BX + 5.0, 1.35, -0.7], 58)],
    [A("tv2") - 0.1, c([BX + 2.5, 1.4, -0.1], [BX + 4.35, 1.28, -1.45], 54)]),
  S(11, "screen_bc2", A("tv2") - 0.1, "alert", "screen", 0, "the television, upstairs, switches itself on: banner",
    [A("tv2") - 0.1, c([9, 1, -1], [9, 1, -4], 40)], [A("nell_10") - 0.1, c([9, 1, -1], [9, 1, -4], 40)]),
  S(12, "trapped", A("nell_10") - 0.1, "cellar", "cellar", 6, "from the stairs: the three at the bottom, the open window behind them, the smiling neighbour closer",
    [A("nell_10") - 0.1, c([BX + 0.7, 1.35, -0.95], [BX + 4.6, 1.2, -0.95], 60)], [A("vote"), c([BX + 1.0, 1.35, -0.95], [BX + 4.6, 1.2, -0.95], 52)]),
  S(13, "vote", A("vote"), "cellar", "vote", 0, "the A/B card, equal weight, A on the left",
    [A("vote"), c([BX + 0.8, 1.35, -0.95], [BX + 4.6, 1.2, -0.95], 54)], [END_T, c([BX + 0.8, 1.35, -0.95], [BX + 4.6, 1.2, -0.95], 54)]),
];
export const SHOT_START = SHOTS.map((s, i) => (i === 0 ? 0 : Math.round(s.t0 * FPS)));
export const shotAt = (f: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOT_START[k]) i = k;
  return i;
};
export const shotSpan = (i: number): [number, number] => [SHOT_START[i], i + 1 < SHOTS.length ? SHOT_START[i + 1] : TOTAL];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
export const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
/** camera for frame f: between the shot's keys, slow in / slow out, plus a tiny handheld drift so no hold is ever flat */
export const camAt = (f: number): Cam => {
  const s = SHOTS[shotAt(f)], t = f / FPS, K = s.keys;
  let a = K[0], b = K[K.length - 1];
  for (let k = 0; k < K.length - 1; k++) if (t >= K[k][0]) { a = K[k]; b = K[k + 1]; }
  if (t < K[0][0]) b = a;
  const u = b === a ? 0 : ease((t - a[0]) / Math.max(0.01, b[0] - a[0]));
  const drift: V3 = [Math.sin(f * 0.023) * 0.03, Math.sin(f * 0.019 + 1) * 0.02, Math.sin(f * 0.015 + 2) * 0.022];
  const pos = lerp3(a[1].pos, b[1].pos, u);
  return { pos: [pos[0] + drift[0], pos[1] + drift[1], pos[2] + drift[2]], look: lerp3(a[1].look, b[1].look, u), fov: a[1].fov + (b[1].fov - a[1].fov) * u };
};

// ---------------- Easton ----------------
export type Walk = { pts: V3[]; t0: number; speed: number };
const segLen = (p: V3[]) => p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[2] - p[i][2]));
export const pathLen = (w: Walk) => segLen(w.pts).reduce((a, b) => a + b, 0);
export const walkAt = (w: Walk, t: number) => {
  const L = segLen(w.pts), total = L.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(total, (t - w.t0) * w.speed));
  const dist = d;
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i] || i === L.length - 1) {
      const a = w.pts[i], b = w.pts[i + 1], u = L[i] > 0 ? Math.min(1, d / L[i]) : 0;
      return { p: lerp3(a, b, u), dir: [(b[0] - a[0]) / (L[i] || 1), (b[2] - a[2]) / (L[i] || 1)] as [number, number], dist, moving: t > w.t0 && dist < total, done: dist >= total };
    }
    d -= L[i];
  }
  return { p: w.pts[w.pts.length - 1], dir: [-1, 0] as [number, number], dist: total, moving: false, done: true };
};
/** he turns, then leaves the step down the road, walking away from the house */
export const EASTON_WALK: Walk = (() => {
  const w = { pts: EASTON_PATH, t0: A("turn") + 0.35, speed: 0 };
  w.speed = 1.55; return w;
})();
/** Dad (carrying Arlo) and Nell cross the room to the cellar door */
export const WALK_DAD: Walk = { pts: [[9.15, ROOM.floor, 0.0], [9.5, ROOM.floor, -1.3], [10.5, ROOM.floor, -3.5], [10.75, ROOM.floor, -5.2]], t0: A("grab") + 0.2, speed: 1.15 };
export const WALK_NELL: Walk = { pts: [[8.4, ROOM.floor, 0.1], [9.1, ROOM.floor, -1.3], [10.25, ROOM.floor, -3.6], [10.75, ROOM.floor, -5.2]], t0: A("grab") + 0.55, speed: 1.15 };
