// THE EMERGENCY BROADCAST, Episode 1: the shot plan. Every shot, camera key and cue hangs off timing.json
// (tools/build_timing.py: the real Kokoro takes + episodes/broadcast/ep01/cues.json), so a new voice take re-times the film.
// Camera numbers come from the numeric framing pass (studio/scripts/framing.mjs): at vertical fov F and distance d the frame is
// 2*d*tan(F/2) tall and 0.5625 of that wide.
import TIMING from "./timing.json";

export const FPS = 30;
export type V3 = [number, number, number];
export type LightName = "film" | "alert" | "dim" | "night" | "tvfront";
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
/** Easton crosses the road from the step to number twelve's door */
export const EASTON_PATH: V3[] = [STEP, [2.8, 0, 3.0], [0.4, 0, 3.1], [-2.3, 0, 3.0], T12_DOOR];

export type Cam = { pos: V3; look: V3; fov: number };
export type ShotDef = {
  id: string; n: number; t0: number;
  light: LightName;
  keys: [number, Cam][];
  stage: "room" | "hall" | "out" | "screen" | "phone" | "vote";
  dof: number;
  note: string;
};
const c = (pos: V3, look: V3, fov = 40): Cam => ({ pos, look, fov });
const S = (n: number, id: string, t0: number, light: LightName, stage: ShotDef["stage"], dof: number, note: string, ...keys: [number, Cam][]): ShotDef =>
  ({ n, id, t0, light, keys, stage, dof, note });
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const A = ls;
export const SHOTS: ShotDef[] = [
  S(1, "ceiling", 0, "film", "room", 8, "tv light on the dark ceiling, slow push in",
    [0, c([9.0, 0.95, 0.6], [9.0, 2.7, -2.4], 52)], [A("nell_h2") - 0.15, c([9.0, 1.15, -0.5], [9.0, 2.7, -2.9], 44)]),
  S(2, "family", A("nell_h2") - 0.15, "film", "room", 7, "wide: the three of them on the sofa, lit by the film",
    [A("nell_h2") - 0.15, c([9.15, 1.45, -4.1], [9.15, 0.95, 0.3], 58)], [A("bc1") - 0.05, c([9.15, 1.4, -3.7], [9.15, 0.98, 0.3], 52)]),
  S(3, "screen_bc1", A("bc1") - 0.05, "alert", "screen", 0, "hard cut: the screen fills the frame, banner bar",
    [A("bc1") - 0.05, c([9, 1, -1], [9, 1, -4], 40)], [A("bc2") - 0.1, c([9, 1, -1], [9, 1, -4], 40)]),
  S(4, "faces", A("bc2") - 0.1, "alert", "room", 7, "Nell and Dad in the harder light",
    [A("bc2") - 0.1, c([8.78, 1.2, -3.4], [8.78, 1.1, 0.3], 46)], [A("bc3") - 0.15, c([8.78, 1.18, -3.0], [8.78, 1.1, 0.3], 42)]),
  S(5, "lock", A("bc3") - 0.15, "dim", "hall", 5, "the deadbolt turns: camera on the lock, a hand",
    [A("bc3") - 0.15, c([6.2, 1.3, 3.15], [4.7, 1.22, 2.66], 38)], [A("bc4") - 0.1, c([5.95, 1.29, 3.05], [4.7, 1.22, 2.66], 34)]),
  S(6, "porchlight", A("bc4") - 0.1, "night", "out", 5, "through the door's glass: the porch lantern, then out",
    [A("bc4") - 0.1, c([5.9, 1.55, 2.95], [3.4, 1.8, 2.5], 46)], [A("bc5") - 0.1, c([5.6, 1.55, 2.95], [3.4, 1.8, 2.5], 44)]),
  S(7, "screen_bc5", A("bc5") - 0.1, "alert", "screen", 0, "back to the screen, hold",
    [A("bc5") - 0.1, c([9, 1, -1], [9, 1, -4], 40)], [A("bc6") - 0.1, c([9, 1, -1], [9, 1, -4], 40)]),
  S(8, "screen_bc6", A("bc6") - 0.1, "alert", "screen", 0, "tighter on the screen: persons known to you",
    [A("bc6") - 0.1, c([9, 1, -1], [9, 1, -4], 40)], [A("nell_d1") - 0.25, c([9, 1, -1], [9, 1, -4], 40)]),
  S(9, "window", A("nell_d1") - 0.25, "alert", "room", 7, "Nell at the dark window, her reflection in it (clue 2)",
    [A("nell_d1") - 0.25, c([7.55, 1.5, -1.25], [5.5, 1.3, -2.6], 38)], [A("dad_d1") - 0.12, c([7.3, 1.5, -1.45], [5.5, 1.3, -2.6], 34)]),
  S(10, "dad", A("dad_d1") - 0.12, "alert", "room", 7, "Dad, not looking at her, still watching the TV",
    [A("dad_d1") - 0.12, c([9.4, 1.22, -2.4], [9.15, 1.12, 0.3], 40)], [A("knock1") - 0.25, c([9.35, 1.2, -2.15], [9.15, 1.12, 0.3], 36)]),
  S(11, "knocks", A("knock1") - 0.25, "dim", "hall", 7, "the door in the dark; three knocks, sound only, 1.6 s",
    [A("knock1") - 0.25, c([7.5, 1.2, 2.9], [4.65, 1.1, 2.9], 44)], [A("easton1") - 0.05, c([6.7, 1.2, 2.9], [4.65, 1.1, 2.9], 40)]),
  S(12, "gap", A("easton1") - 0.05, "dim", "hall", 4, "low on the door: the gap at its foot, his shadow in it",
    [A("easton1") - 0.05, c([5.95, 0.36, 3.0], [4.66, 0.19, 2.9], 36)], [A("nell_3") - 0.1, c([5.6, 0.33, 2.95], [4.66, 0.19, 2.9], 34)]),
  S(13, "frozen", A("nell_3") - 0.1, "alert", "hall", 6, "Nell and Dad frozen in the hall",
    [A("nell_3") - 0.1, c([5.75, 1.3, -0.9], [5.75, 1.0, 2.9], 54)], [A("easton2") - 0.1, c([5.75, 1.3, -0.6], [5.75, 1.0, 2.9], 52)]),
  S(14, "hand", A("easton2") - 0.1, "dim", "hall", 5, "Dad's hand back on the lock; it does not turn; creep in",
    [A("easton2") - 0.1, c([6.1, 1.36, 3.15], [4.7, 1.24, 2.6], 36)], [A("knockfast") - 0.05, c([5.8, 1.31, 3.0], [4.7, 1.24, 2.6], 32)]),
  S(15, "harder", A("knockfast") - 0.05, "dim", "hall", 6, "knocking harder, faster; dust off the door frame",
    [A("knockfast") - 0.05, c([5.9, 1.7, 2.7], [4.65, 1.95, 2.9], 44)], [A("bc7") - 0.2, c([5.65, 1.7, 2.75], [4.65, 1.95, 2.9], 40)]),
  S(16, "screen_bc7", A("bc7") - 0.2, "alert", "screen", 0, "whip to the screen: the advisory",
    [A("bc7") - 0.2, c([9, 1, -1], [9, 1, -4], 40)], [A("nell_4") - 0.2, c([9, 1, -1], [9, 1, -4], 40)]),
  S(17, "backing", A("nell_4") - 0.2, "alert", "hall", 6, "Dad pulls Nell back by the shoulder; the door recedes",
    [A("nell_4") - 0.2, c([7.7, 1.5, 2.55], [5.7, 1.2, 2.55], 66)], [le("nell_4") - 0.05, c([9.1, 1.55, 2.55], [7.0, 1.2, 2.55], 66)]),
  S(18, "glass", le("nell_4") - 0.05, "tvfront", "out", 6, "Easton on the step through the glass, lit by the TV behind us",
    [le("nell_4") - 0.05, c([5.95, 1.5, 3.02], [3.75, 1.2, 3.02], 48)], [A("nell_5") - 0.05, c([5.8, 1.5, 3.02], [3.75, 1.2, 3.02], 46)]),
  S(19, "midknock", A("nell_5") - 0.05, "tvfront", "out", 6, "his arm is raised; it stays raised; then he turns",
    [A("nell_5") - 0.05, c([5.8, 1.5, 3.02], [3.75, 1.2, 3.02], 46)], [A("cross") - 0.1, c([5.65, 1.5, 3.02], [3.75, 1.2, 3.02], 44)]),
  S(20, "leaves", A("cross") - 0.1, "night", "out", 5, "he crosses the road in the dark; hold on the empty step",
    [A("cross") - 0.1, c([5.65, 1.5, 2.9], [2.2, 1.2, 3.0], 44)], [A("t12open") - 0.3, c([5.5, 1.5, 2.9], [-1.0, 1.1, 3.0], 40)]),
  S(21, "twelve_opens", A("nell_6") - 0.05, "night", "out", 6, "number twelve's door opens: warm light; he steps in; it closes",
    [A("nell_6") - 0.05, c([6.6, 1.55, -2.9], [-4.6, 1.5, 2.9], 36)], [A("bc8") - 0.1, c([6.5, 1.55, -2.85], [-4.6, 1.5, 2.9], 31)]),
  S(22, "screen_bc8", A("bc8") - 0.1, "alert", "screen", 0, "the notice: the banner carries it",
    [A("bc8") - 0.1, c([9, 1, -1], [9, 1, -4], 40)], [le("bc8") + 0.1, c([9, 1, -1], [9, 1, -4], 40)]),
  S(23, "twelve_dark", le("bc8") + 0.1, "night", "out", 7, "number twelve: lights out floor by floor, then all at once (clue 3)",
    [le("bc8") + 0.1, c([6.6, 1.65, -2.9], [-4.9, 2.55, 2.3], 60)], [A("dad_d2") - 0.15, c([6.5, 1.65, -2.85], [-4.9, 2.5, 2.3], 56)]),
  S(24, "dad_certain", A("dad_d2") - 0.15, "alert", "room", 6, "Dad in profile, certain",
    [A("dad_d2") - 0.15, c([6.7, 1.45, 2.8], [6.6, 1.36, 0.3], 36)], [le("dad_d2") + 0.1, c([6.7, 1.43, 2.55], [6.6, 1.36, 0.3], 34)]),
  S(25, "dark_house", le("dad_d2") + 0.1, "night", "out", 7, "hold on the dark house; it creeps; nothing happens to it",
    [le("dad_d2") + 0.1, c([6.6, 1.65, -2.9], [-4.9, 2.4, 2.3], 56)], [A("bell1"), c([6.5, 1.65, -2.8], [-4.9, 2.3, 2.3], 52)]),
  S(26, "bell", A("bell1"), "dim", "hall", 5, "hard cut to the hall: the bell, sound only; the phone lights",
    [A("bell1"), c([7.7, 1.45, 2.6], [6.0, 0.95, 4.1], 42)], [A("nell_10") - 0.05, c([7.3, 1.45, 2.85], [6.0, 0.95, 4.1], 38)]),
  S(27, "feed_empty", A("nell_10") - 0.05, "dim", "phone", 0, "the doorbell camera: their own front step, empty",
    [A("nell_10") - 0.05, c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)], [A("bell2") - 0.05, c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)]),
  S(28, "feed_again", A("bell2") - 0.05, "dim", "phone", 0, "the bell again, over the empty feed",
    [A("bell2") - 0.05, c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)], [A("nell_12") - 0.05, c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)]),
  S(29, "reveal", A("nell_12") - 0.05, "dim", "phone", 0, "the same feed; Easton is on it, looking up into the lens; push in to grain",
    [A("nell_12") - 0.05, c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)], [A("vote"), c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)]),
  S(30, "vote", A("vote"), "dim", "vote", 0, "the A/B card, equal weight, A on the left",
    [A("vote"), c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)], [END_T, c([7.0, 1.5, 3.4], [4.8, 1.15, 3.0], 36)]),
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
  const drift: V3 = [Math.sin(f * 0.021) * 0.012, Math.sin(f * 0.017 + 1) * 0.008, Math.sin(f * 0.013 + 2) * 0.008];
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
/** he leaves the step as soon as he has turned, and gets to number twelve's door just as it opens */
export const EASTON_WALK: Walk = (() => {
  const w = { pts: EASTON_PATH, t0: A("turn") + 0.35, speed: 0 };
  w.speed = pathLen(w) / Math.max(0.5, A("t12open") + 0.35 - w.t0);
  return w;
})();
