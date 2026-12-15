// SNOW DAY, Episode 1 (v2): shot plan. Every shot, move and cue hangs off the episode timeline
// (episodes/snowday/ep01/timeline.json -> tools/sync_timing.py -> timing.json), so a new voice take re-times the film.
import TIMING from "./timing.json";

export const FPS = 30;
export type V3 = [number, number, number];
export type LightName = "noon" | "dusk" | "night" | "hall";
type Ev = { id: string; s: number; e: number; text: string; voice?: string | null };
type Word = { w: string; s: number; e: number; line?: string };
const T = TIMING as unknown as { events: Ev[]; words: Word[]; end: number; estimated?: boolean };
export const EVENTS = T.events;
const evById = (id: string) => {
  const l = EVENTS.find((x) => x.id === id);
  if (!l) throw new Error("snowday: no event " + id);
  return l;
};
/** start / end (s) of a timeline event (spoken line or cue) */
export const ls = (id: string) => evById(id).s;
export const le = (id: string) => evById(id).e;
export const TOTAL = Math.ceil(T.end * FPS);
export const END_T = T.end;
export const WORDS: Word[] = T.words;
/** start / end of a word in a line (falls back to the line's start / end) */
export const wordAt = (line: string, word: string, edge: "s" | "e" = "s") => {
  const w = WORDS.find((x) => x.line === line && x.w.toLowerCase().replace(/[^a-z]/g, "") === word);
  return w ? w[edge] : edge === "s" ? ls(line) : le(line);
};

// ---------------- the street (world.ts builds it; story positions come from here) ----------------
/** Maple Street runs along z, road |x| < 3.6. June's house on the right (front face at x = 8, door at z = 0);
 *  the three snowmen stand in the yard across the street; Theo's house is on that side too, down at z = -16. */
export const JUNE_HOUSE: V3 = [12, 0, 0];
export const THEO_HOUSE: V3 = [-12, 0, -16];
export const PORCH: V3 = [7.15, 0.3, 1.35];        // the coal-eyed snowman at night, beside the door
export const FIGURE: V3 = [7.55, 0.3, -0.25];      // the small figure at the door (back to us)
export const DRIVE_END: V3 = [4.6, 0, -3.2];       // the fourth snowman, end of June's driveway
export const JUNE_PORCH: V3 = [6.95, 0.3, -1.0];   // June on the porch at noon
/** the three noon snowmen. S1 gets Theo's coal eyes. */
export const SNOWMEN: { p: V3; yaw: number; h: number }[] = [
  { p: [-5.4, 0, 7.5], yaw: Math.PI / 2, h: 0.88 },         // S1, Theo's (small enough for him to reach its face)
  { p: [-5.0, 0, 0.5], yaw: Math.PI / 2 + 0.2, h: 0.95 },   // S2
  { p: [-5.6, 0, -7], yaw: Math.PI / 2 - 0.15, h: 1.05 },   // S3
];
export const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** S1's head at dusk: turned to look at Theo's house */
export const S1_LOOK_THEO = yawTo(SNOWMEN[0].p, [-8, 0, -16]);
/** Theo's positions */
export const THEO_COAL: V3 = [-4.6, 0, 7.6];        // in front of S1's face (clear of the stick arms), pushing the coal in
export const THEO_DUSK: V3 = [-3.4, 0, 4.4];        // the yard edge at sunset
export const ARRIVE: V3[] = [[-0.6, 0, 11.6], [-2.6, 0, 9.7], THEO_COAL];  // noon: jogs in from the road
export const RUN: V3[] = [THEO_DUSK, [-1.4, 0, 1.5], [0.4, 0, -4.5], [1.6, 0, -10.2]]; // dusk: runs for home, stops dead
export const PHONE_AT: V3 = [1.42, 0.012, -10.62];
/** the hallway inside June's house is built off-street (a closed room); local +z points into the room, the door is at z = 0 */
export const HALL: V3 = [150, 0, 150];
export const hall = (x: number, y: number, z: number): V3 => [HALL[0] + x, HALL[1] + y, HALL[2] + z];

// ---------------- shots ----------------
export type Cam = { pos: V3; look: V3; fov: number };
export type ShotDef = {
  id: string; t0: number;                      // start (s)
  light: LightName | [LightName, LightName];   // a pair = time-of-day change across the shot
  keys: [number, Cam][];                       // camera keys at absolute times (eased between keys)
  snow: "down" | "none" | "light";
  stage: string;                               // which props / cast are visible (world.ts)
  dof: number;                                 // blur-disc radius at infinity, px
};
const c = (pos: V3, look: V3, fov = 40): Cam => ({ pos, look, fov });
const H = hall;
const S = (id: string, t0: number, light: ShotDef["light"], stage: string, snow: ShotDef["snow"], dof: number, ...keys: [number, Cam][]): ShotDef =>
  ({ id, t0, light, keys, snow, stage, dof });

// the count pan (from June's porch): S1 -> S2 -> S3 -> on to the fourth at the end of the driveway
const PAN_EYE: V3 = [7.55, 1.6, -0.35];
const sm = (i: number, y = 1.05): V3 => [SNOWMEN[i].p[0], y, SNOWMEN[i].p[2]];

export const SHOTS: ShotDef[] = [
  // 1 HOOK: low dolly toward the three faceless snowmen across the untouched yard
  S("hook", 0, "noon", "yard", "down", 5,
    [0, c([-6.4, 3.3, 14.5], [-5.1, 0.5, 0.0], 48)], [ls("n2") + 0.3, c([-6.3, 2.7, 12.0], [-5.1, 0.55, -0.5], 46)]),
  // 2 NO FOOTPRINTS: an inch above the smooth snow up to a snowman's base, tilting up its body
  S("skim", wordAt("n2", "no") - 0.25, "noon", "yard", "down", 10,
    [wordAt("n2", "no") - 0.25, c([-2.4, 0.16, 3.1], [-5.0, 0.12, 0.8], 40)], [ls("mom1") - 0.25, c([-3.6, 0.32, 1.7], [-5.0, 1.15, 0.6], 44)]),
  // 3 MOM'S TEXT: June on her porch, phone buzzing; she glances across at the snowmen
  S("june", ls("mom1") - 0.25, "noon", "june", "down", 14,
    [ls("mom1") - 0.25, c([3.8, 1.3, -3.4], [6.95, 1.15, -1.0], 40)], [ls("n3") - 0.4, c([4.3, 1.3, -3.0], [6.95, 1.15, -1.0], 37)]),
  // 4 THEO ARRIVES: jogging in from the road, footprints behind him
  S("arrive", ls("n3") - 0.4, "noon", "arrive", "down", 9,
    [ls("n3") - 0.4, c([0.6, 1.2, 6.2], [-2.4, 1.0, 9.7], 40)], [ls("t1") - 0.2, c([0.2, 1.2, 6.4], [-4.2, 1.0, 8.3], 40)]),
  // 5 "IT'S JUST SNOW": Theo beside the faceless S1, talking across the street to June
  S("twoshot", ls("t1") - 0.2, "noon", "coal", "down", 10,
    [ls("t1") - 0.2, c([-2.4, 1.25, 10.2], [-4.9, 1.1, 7.5], 40)], [ls("coal1") - 0.7, c([-2.7, 1.25, 9.9], [-4.9, 1.15, 7.5], 36)]),
  // 6 THE COAL: side-on close, both hands push the coal in
  S("coal", ls("coal1") - 0.7, "noon", "coal", "down", 14,
    [ls("coal1") - 0.7, c([-5.0, 1.3, 4.4], [-5.0, 1.3, 7.55], 40)], [ls("hush"), c([-5.0, 1.33, 4.9], [-5.0, 1.35, 7.55], 36)]),
  // 7 THE FACE: head-on, slow push on the new coal eyes
  S("face", ls("hush"), "noon", "face", "light", 14,
    [ls("hush"), c([-3.2, 1.4, 7.55], [-5.4, 1.37, 7.5], 34)], [ls("lapse"), c([-3.75, 1.4, 7.52], [-5.4, 1.38, 7.5], 30)]),
  // 8 TIME-LAPSE: noon sweeps to sunset over the yard
  S("lapse", ls("lapse"), ["noon", "dusk"], "yard_after", "none", 5,
    [ls("lapse"), c([3.2, 2.4, 13.5], [-5.2, 1.0, 1.0], 44)], [ls("n4") - 0.1, c([3.0, 2.5, 13.0], [-5.2, 1.0, 0.6], 44)]),
  // 9-10 THE COUNT and THE FOURTH: from June's porch, the pan lands on each snowman, then keeps going
  S("count", ls("n4") - 0.1, "dusk", "dusk", "none", 6,
    [ls("n4") - 0.1, c(PAN_EYE, [-5.2, 1.3, 9.6], 40)], [wordAt("count", "one"), c(PAN_EYE, sm(0), 40)], [wordAt("count", "two"), c(PAN_EYE, sm(1), 40)],
    [wordAt("count", "three"), c(PAN_EYE, sm(2), 40)], [ls("four"), c(PAN_EYE, [4.6, 0.95, -3.2], 38)], [ls("t3") - 0.4, c([7.35, 1.5, -0.55], [4.6, 0.95, -3.2], 32)]),
  // 11 THEO NOTICES: no longer grinning
  S("notice", ls("t3") - 0.4, "dusk", "dusk", "none", 12,
    [ls("t3") - 0.4, c([-0.4, 1.25, 1.9], [-3.4, 1.15, 4.4], 36)], [ls("turn"), c([-0.75, 1.25, 2.3], [-3.4, 1.15, 4.4], 32)]),
  // 12 IT'S LOOKING AT HIS HOUSE: from behind S1's head, across to Theo's house; the head keeps turning
  S("turned", ls("turn"), "dusk", "dusk", "none", 4,
    [ls("turn"), c([-4.9, 1.75, 9.3], [-8.6, 1.2, -16], 34)], [ls("run"), c([-5.0, 1.72, 8.95], [-8.6, 1.3, -16], 31)]),
  // 13 STREETLIGHTS: low on the road ahead of him; Theo sprints toward us, the lamps come on behind him
  S("street", ls("run"), ["dusk", "night"], "run", "none", 6,
    [ls("run"), c([2.3, 1.35, -18.5], [0.3, 1.3, 0.0], 44)], [ls("gone"), c([2.2, 1.4, -17.6], [0.8, 1.6, -4.0], 46)]),
  // 14 THE FOOTPRINTS STOP: at snow level along the trail to where it ends; his phone in the last print
  S("prints", ls("gone"), "night", "gone", "none", 12,
    [ls("gone"), c([2.9, 0.75, -14.6], [0.9, 0.1, -6.5], 40)], [ls("buzz1") - 0.3, c([2.2, 0.7, -12.9], [1.3, 0.05, -9.4], 42)],
    [ls("night"), c([1.85, 0.95, -11.75], [1.42, 0.0, -10.62], 40)]),
  // 15 NIGHT: the street from high up; windows light house by house, Theo's stays dark
  S("night", ls("night"), "night", "night", "down", 0,
    [ls("night"), c([0.4, 7.4, 33], [0.6, 1.6, -8], 54)], [ls("inside"), c([0.4, 7.0, 31], [0.6, 1.6, -8], 54)]),
  // 16 INSIDE: the hallway, June on the stairs, the red door with the frosted window
  S("hall", ls("inside"), "hall", "hall", "none", 4,
    [ls("inside"), c(H(-1.45, 1.6, 6.25), H(-0.95, 0.95, 1.6), 50)], [ls("k1") - 0.15, c(H(-1.35, 1.55, 5.95), H(-0.9, 0.97, 1.6), 46)]),
  // 16b THE KNOCK: closer on the door and the frosted glass
  S("door", ls("k1") - 0.15, "hall", "hall", "none", 10,
    [ls("k1") - 0.15, c(H(0.2, 1.35, 3.6), H(0.55, 1.2, 0), 44)], [ls("walk"), c(H(0.35, 1.3, 2.9), H(0.66, 1.2, 0), 40)]),
  // 17 THEO'S TEXT: June walks to the door and reaches for the lock
  S("walk", ls("walk"), "hall", "hall", "none", 10,
    [ls("walk"), c(H(1.45, 1.3, 3.9), H(-0.5, 1.0, 1.4), 44)], [ls("walk") + 2.0, c(H(1.35, 1.3, 3.5), H(-0.3, 1.0, 1.1), 42)]),
  // 17b AT THE LOCK: June in profile at the door, the shadow still in the frosted glass beside her; the text lands
  S("lock", ls("walk") + 2.0, "hall", "hall", "none", 8,
    [ls("walk") + 2.0, c(H(-0.6, 1.35, 2.9), H(0.45, 1.1, 0.4), 42)], [ls("reveal"), c(H(-0.45, 1.32, 2.5), H(0.45, 1.12, 0.4), 38)]),
  // 18-19 THE PORCH, then the vote over it: the figure at the door, the snowman behind it, untouched snow on the steps
  S("porch", ls("reveal"), "night", "porch", "down", 10,
    [ls("reveal"), c([1.6, 1.25, -2.9], [7.4, 1.0, 0.2], 40)], [ls("vote"), c([2.3, 1.3, -2.6], [7.3, 1.6, 0.45], 42)],
    [END_T, c([2.6, 1.35, -2.35], [7.3, 1.8, 0.48], 42)]),  // figure + snowman sit below the vote card, the head turn stays in view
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
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** camera for frame f: between the shot's keys with a slow-in / slow-out, plus a tiny handheld drift */
export const camAt = (f: number): Cam => {
  const s = SHOTS[shotAt(f)], t = f / FPS, K = s.keys;
  let a = K[0], b = K[K.length - 1];
  for (let k = 0; k < K.length - 1; k++) if (t >= K[k][0]) { a = K[k]; b = K[k + 1]; }
  if (t < K[0][0]) b = a;
  const u = b === a ? 0 : (K.length > 2 ? smooth : ease)((t - a[0]) / Math.max(0.01, b[0] - a[0]));
  const hand = s.stage === "hall" ? 0.5 : 1;
  const drift: V3 = [Math.sin(f * 0.021) * 0.03 * hand, Math.sin(f * 0.017 + 1) * 0.02 * hand, 0];
  const pos = lerp3(a[1].pos, b[1].pos, u);
  return { pos: [pos[0] + drift[0], pos[1] + drift[1], pos[2]], look: lerp3(a[1].look, b[1].look, u), fov: a[1].fov + (b[1].fov - a[1].fov) * u };
};
/** light blend at frame f: [from, to, t] */
export const lightAt = (f: number): [LightName, LightName, number] => {
  const i = shotAt(f), s = SHOTS[i];
  if (typeof s.light === "string") return [s.light, s.light, 0];
  const [a, b] = shotSpan(i);
  const k = s.id === "street" ? ((f - a) / (b - a) - 0.05) / 0.8 : ((f - a) / (b - a) - 0.1) / 0.75;
  return [s.light[0], s.light[1], smooth(k)];
};

// ---------------- streetlights: they come on one by one, from the far end toward Theo ----------------
/** lamp positions (x, z) as world.ts builds them */
export const LAMPS: [number, number][] = [];
for (let z = -88; z <= 88; z += 22) for (const s of [-1, 1]) LAMPS.push([s * 4.6, z + (s > 0 ? 11 : 0)]);
/** time each lamp switches on: far end first (large z), evenly spaced, the one over Theo's last stop just before 'gone' */
export const LAMP_ON: number[] = (() => {
  const t0 = ls("run") + 0.25, last = ls("gone") - 0.45;
  const order = LAMPS.map((p, i) => ({ i, z: p[1] })).filter((x) => x.z >= -11).sort((a, b) => b.z - a.z);
  const out = LAMPS.map(() => last + 0.15);
  order.forEach((x, k) => { out[x.i] = t0 + ((last - t0) * k) / Math.max(1, order.length - 1); });
  return out;
})();
/** 0..1 for lamp i at time t (with a short flicker as it strikes) */
export const lampAt = (i: number, t: number) => {
  const d = t - LAMP_ON[i];
  if (d < 0) return 0;
  if (d < 0.18) return [0.6, 0.1, 0.9, 0.3, 1][Math.floor(d / 0.036)] ?? 1;
  return 1;
};

/** snow fall speed: +1 falls, 0 none */
export const snowDirAt = (f: number) => (SHOTS[shotAt(f)].snow === "none" ? 0 : 1);

// ---------------- walking / running along a path ----------------
export type Walk = { pts: V3[]; t0: number; speed: number };
const segLen = (p: V3[]) => p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[2] - p[i][2]));
export const pathLen = (w: Walk) => segLen(w.pts).reduce((a, b) => a + b, 0);
/** position, heading (unit x,z) and distance travelled at time t; clamps at the ends */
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
  return { p: w.pts[w.pts.length - 1], dir: [0, -1] as [number, number], dist: total, moving: false, done: true };
};
/** Theo's walks: jog in at noon (arrives just before he speaks), sprint home at dusk (stops dead at 'gone') */
export const THEO_ARRIVE: Walk = (() => { const w = { pts: ARRIVE, t0: 0, speed: 2.3 }; w.t0 = ls("t1") - 0.35 - pathLen(w) / w.speed; return w; })();
export const THEO_RUN: Walk = (() => { const w = { pts: RUN, t0: 0, speed: 3.6 }; w.t0 = ls("gone") - pathLen(w) / w.speed; return w; })();
/** June crosses the hall from the stairs to the door */
export const JUNE_WALK: Walk = { pts: [hall(-0.75, 0, 3.15), hall(-0.2, 0, 1.6), hall(0.05, 0, 0.75)], t0: ls("walk") + 0.15, speed: 1.35 };
