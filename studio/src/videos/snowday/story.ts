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
/** where the two of them are at noon: June at the kerb on her side, Theo across the road in the yard */
export const JUNE_YARD: V3 = [2.6, 0, 7.4];
export const THEO_TALK: V3 = [-3.0, 0, 8.5];        // where he is standing when she warns him
export const THEO_COAL: V3 = [-4.6, 0, 7.6];        // in front of S1's face (clear of the stick arms)
export const TO_SNOWMAN: V3[] = [THEO_TALK, THEO_COAL];                                 // he walks over anyway
export const RUN: V3[] = [[-3.6, 0, 6.8], [-1.4, 0, 2.0], [0.4, 0, -4.5], [1.6, 0, -10.2]];  // Theo runs on down the road
export const JUNE_HOME: V3[] = [JUNE_YARD, [4.4, 0, 4.4], [6.3, 0, 1.4], JUNE_PORCH];   // June cuts straight to her door
export const PHONE_AT: V3 = [1.42, 0.012, -10.62];  // his phone, face up in the last footprint
/** where June holds her phone, and where she stands to read it */
export const PHONE_HELD: V3 = [JUNE_YARD[0] - 0.12, 1.02, JUNE_YARD[2] - 0.34];
/** the hallway inside June's house is built off-street (a closed room); local +z points into the room, the door is at z = 0 */
// The hallway sits off in its own corner of the world. Its y is 0.6, not 0: the snow ground is a single quad
// from -300 to 300 at y = 0, which runs straight under the hall and z-fought with its floor, so the floorboards
// flickered white one frame in two.
export const HALL: V3 = [150, 0.6, 150];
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

// the count pan (from June's front window): S1 -> S2 -> S3 -> on to the fourth at the end of the driveway
const WIN_EYE: V3 = [7.9, 1.55, 0.45];  // June's front window, where she counts them
const sm = (i: number, y = 1.05): V3 => [SNOWMEN[i].p[0], y, SNOWMEN[i].p[2]];

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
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
/** Theo walks over to the snowman, then runs on down the road and stops dead at 'gone' */
export const THEO_TO_SNOWMAN: Walk = { pts: TO_SNOWMAN, t0: ls("n3") - 0.15, speed: 1.5 };
export const THEO_RUN: Walk = (() => { const w = { pts: RUN, t0: 0, speed: 4.0 }; w.t0 = ls("gone") - pathLen(w) / w.speed; return w; })();
/** June runs straight for her own door and gets there */
export const JUNE_RUN: Walk = (() => { const w = { pts: JUNE_HOME, t0: ls("run") + 0.1, speed: 0 }; w.speed = pathLen(w) / Math.max(0.5, ls("n5") + 0.45 - w.t0); return w; })();
/** June crosses the hall from the stairs to the door */
export const JUNE_WALK: Walk = { pts: [hall(-0.75, 0, 3.15), hall(-0.2, 0, 1.6), hall(0.05, 0, 0.75)], t0: ls("walk") + 0.15, speed: 1.35 };
/** a camera point tied to June as she runs: her position plus an offset */
const jAt = (t: number, dx: number, y: number, dz: number): V3 => {
  const q = walkAt(JUNE_RUN, t).p; return [q[0] + dx, y, q[2] + dz];
};

export const SHOTS: ShotDef[] = [
  // 1 HOOK: the three faceless snowmen across the untouched yard
  S("hook", 0, "noon", "yard", "down", 5,
    [0, c([-6.4, 3.3, 14.5], [-5.1, 0.5, 0.0], 48)], [ls("n2") + 0.3, c([-6.3, 2.7, 12.0], [-5.1, 0.55, -0.5], 46)]),
  // 2 NO FOOTPRINTS: the unbroken snow all round its base first, then up the body
  S("skim", wordAt("n2", "no") - 0.25, "noon", "yard", "down", 6,
    [wordAt("n2", "no") - 0.25, c([-1.6, 1.15, 4.6], [-5.0, 0.3, 0.9], 42)], [ls("mom1") - 0.45, c([-2.6, 0.95, 3.0], [-5.0, 0.95, 0.8], 38)]),
  // 3 MUM'S RULE: close on June, the phone lit in her hands, her head down, reading it
  S("phone1", ls("mom1") - 0.45, "noon", "talk", "down", 12,
    [ls("mom1") - 0.45, c([4.15, 1.3, 9.5], [2.55, 1.05, 7.4], 38)], [ls("j1") - 0.25, c([3.85, 1.27, 9.1], [2.55, 1.05, 7.4], 34)],
    [ls("j1") + 1.15, c([4.05, 1.33, 9.45], [2.55, 1.12, 7.4], 37)]),
  // 4 SHE WARNS HIM: past June across the road to Theo at the snowmen
  S("warn", ls("j1") + 1.15, "noon", "talk", "down", 8,
    [ls("j1") + 1.15, c([4.3, 1.5, 8.4], [-3.0, 1.1, 8.5], 42)], [ls("t1") - 0.15, c([3.7, 1.47, 8.45], [-3.0, 1.1, 8.5], 40)]),
  // 5 "YEAH, YEAH": Theo close, already not listening
  S("reply", ls("t1") - 0.15, "noon", "talk", "down", 11,
    [ls("t1") - 0.15, c([-0.7, 1.22, 9.5], [-3.0, 1.1, 8.5], 36)], [ls("n3") - 0.1, c([-1.1, 1.22, 9.35], [-3.1, 1.1, 8.5], 34)]),
  // 6 HE PICKS UP THE COAL: he walks to the snowman anyway and crouches to the snow
  S("pickup", ls("n3") - 0.1, "noon", "talk", "down", 10,
    [ls("n3") - 0.1, c([-2.1, 1.35, 10.6], [-4.2, 0.95, 8.0], 40)], [ls("coal1") - 0.6, c([-2.5, 0.95, 10.0], [-4.55, 0.55, 7.7], 38)]),
  // 7 THE COAL: side-on close, the two eyes pushed in one at a time
  S("coal", ls("coal1") - 0.6, "noon", "coal", "down", 14,
    [ls("coal1") - 0.6, c([-5.0, 1.3, 4.4], [-5.0, 1.3, 7.55], 40)], [ls("hush"), c([-5.0, 1.33, 4.9], [-5.0, 1.35, 7.55], 36)]),
  // 8 THE FACE: head-on, slow push on the new coal eyes
  S("face", ls("hush"), "noon", "face", "light", 14,
    [ls("hush"), c([-3.2, 1.4, 7.55], [-5.4, 1.37, 7.5], 34)], [ls("mom2") - 0.35, c([-3.75, 1.4, 7.52], [-5.4, 1.38, 7.5], 30)]),
  // 9 RUN HOME NOW: her phone again, closer and harder
  S("phone2", ls("mom2") - 0.35, "noon", "coal", "down", 12,
    [ls("mom2") - 0.35, c([3.95, 1.28, 9.3], [2.55, 1.02, 7.4], 34)], [ls("j2") - 0.2, c([3.6, 1.26, 8.95], [2.55, 1.0, 7.4], 31)]),
  // 10 SHE SHOUTS ACROSS THE ROAD
  S("tellhim", ls("j2") - 0.2, "noon", "coal", "down", 9,
    [ls("j2") - 0.2, c([-0.4, 1.6, 10.0], [2.6, 1.15, 7.45], 42)], [ls("run"), c([0.6, 1.48, 9.1], [2.6, 1.1, 7.45], 33)]),
  // 11 THEY RUN: a wide from down the road, both of them bolting away from the snowmen
  S("runwide", ls("run"), ["noon", "dusk"], "run", "none", 6,
    [ls("run"), c([0.4, 3.0, -8.5], [0.1, 1.0, 5.0], 54)], [ls("run") + 0.9, c([0.5, 2.8, -7.3], [0.2, 1.0, 4.3], 52)]),
  // 12 JUNE RUNS: chasing her from behind, her own house coming up fast, and she turns at the door
  S("runjune", ls("run") + 0.9, "dusk", "run", "none", 9,
    [ls("run") + 0.9,  c(jAt(ls("run") + 0.9,  -2.2, 1.5, 3.4), jAt(ls("run") + 0.9,  0, 1.0, 0), 42)],
    [ls("run") + 1.7,  c(jAt(ls("run") + 1.7,  -2.2, 1.5, 3.4), jAt(ls("run") + 1.7,  0, 1.0, 0), 42)],
    [ls("n5") + 0.1,   c(jAt(ls("n5") + 0.1,   -2.2, 1.5, 3.4), jAt(ls("n5") + 0.1,   0, 1.0, 0), 42)],
    [ls("gone") - 1.15, c(jAt(ls("gone") - 1.15, -2.0, 1.45, 3.1), jAt(ls("gone") - 1.15, 0, 1.05, 0), 39)]),
  // 13 DOWN THE STREET: past her porch, Theo small and still running - and then not
  S("street", ls("gone") - 1.15, "dusk", "run", "none", 8,
    [ls("gone") - 1.15, c([6.4, 1.55, -0.6], [0.2, 1.15, -7.0], 44)], [ls("gone"), c([6.2, 1.5, -1.2], [0.9, 1.1, -9.0], 42)]),
  // 14 THE EMPTY STREET: the same shot, carrying on, with nobody in it
  S("empty", ls("gone"), ["dusk", "night"], "gone", "none", 6,
    [ls("gone"), c([6.2, 1.5, -1.2], [0.9, 1.1, -9.0], 42)], [ls("buzz1") - 0.9, c([5.6, 1.5, -1.6], [1.1, 0.8, -10.0], 42)]),
  // 15 THE PRINTS STOP: down at snow level to where the trail ends, his phone buzzing in the last print
  S("prints", ls("buzz1") - 0.9, "night", "gone", "none", 12,
    [ls("buzz1") - 0.9, c([2.9, 0.75, -14.6], [0.9, 0.1, -6.5], 40)], [ls("buzz1") + 0.5, c([2.2, 0.7, -12.9], [1.3, 0.05, -9.4], 42)],
    [ls("inside"), c([1.85, 0.95, -11.75], [1.42, 0.0, -10.62], 40)]),
  // 16 LOCKED IN: the hallway, the red door, the bolt thrown
  S("hall", ls("inside"), "hall", "hall", "none", 4,
    [ls("inside"), c(H(-1.45, 1.6, 6.25), H(-0.95, 0.95, 1.6), 50)], [ls("count") - 0.35, c(H(-1.3, 1.55, 5.8), H(-0.9, 0.97, 1.6), 46)]),
  // 17 THROUGH THE WINDOW: the pan lands on each snowman as she counts
  S("count", ls("count") - 0.35, "night", "yard_night", "none", 6,
    [ls("count") - 0.35, c(WIN_EYE, [-5.2, 1.3, 9.6], 40)], [wordAt("count", "one"), c(WIN_EYE, sm(0), 40)],
    [wordAt("count", "two"), c(WIN_EYE, sm(1), 40)], [wordAt("count", "three"), c(WIN_EYE, sm(2), 40)],
    [ls("four") - 0.3, c(WIN_EYE, sm(2), 40)]),
  // 18 THE FOURTH: the pan keeps going and finds one more at the end of her own drive
  S("fourth", ls("four") - 0.3, "night", "yard_night", "none", 6,
    [ls("four") - 0.3, c(WIN_EYE, [1.2, 1.1, 1.0], 40)], [ls("four") + 0.5, c(WIN_EYE, [4.6, 0.95, -3.2], 38)],
    [ls("k1") - 0.35, c([7.1, 1.45, -0.9], [4.6, 0.95, -3.2], 31)]),
  // 19 THE KNOCK: close on the door and the shadow in the frosted glass
  S("knock", ls("k1") - 0.35, "hall", "hall", "none", 10,
    [ls("k1") - 0.35, c(H(0.2, 1.35, 3.6), H(0.55, 1.2, 0), 44)], [ls("t3") - 0.25, c(H(0.33, 1.3, 3.0), H(0.64, 1.2, 0), 41)]),
  // 20 SHE HEARS HIM: June on the stairs while the voice outside says it is Theo
  S("hear", ls("t3") - 0.25, "hall", "hall", "none", 9,
    [ls("t3") - 0.25, c(H(0.75, 1.2, 2.7), H(-1.25, 0.92, 4.45), 40)], [ls("t3") + 1.75, c(H(0.73, 1.19, 2.9), H(-1.26, 0.94, 4.45), 34)]),
  // 21 THE SHADOW: it is still standing there while it asks to be let in
  S("shadow", ls("t3") + 1.75, "hall", "hall", "none", 12,
    [ls("t3") + 1.75, c(H(0.46, 1.3, 2.2), H(0.73, 1.25, 0), 30)], [ls("walk"), c(H(0.5, 1.27, 1.95), H(0.75, 1.22, 0), 27)]),
  // 22 SHE GOES TO IT: June crosses the hall toward the lock
  S("walk", ls("walk"), "hall", "hall", "none", 10,
    [ls("walk"), c(H(1.45, 1.3, 3.9), H(-0.5, 1.0, 1.4), 44)], [ls("walk") + 1.9, c(H(1.35, 1.3, 3.5), H(-0.3, 1.0, 1.1), 42)]),
  // 23 AT THE LOCK: her hand going up, the shadow still there, and the text lands
  S("lock", ls("walk") + 1.9, "hall", "hall", "none", 8,
    [ls("walk") + 1.9, c(H(-0.6, 1.35, 2.9), H(0.45, 1.1, 0.4), 42)], [ls("readtext") + 1.9, c(H(-0.45, 1.32, 2.5), H(0.45, 1.12, 0.4), 38)]),
  // 24 THE GLASS: while he reads "the real Theo is still outside", the shadow is still standing in it
  S("glass", ls("readtext") + 1.9, "hall", "hall", "none", 11,
    [ls("readtext") + 1.9, c(H(0.52, 1.28, 1.8), H(0.76, 1.24, 0), 25)], [ls("reveal"), c(H(0.55, 1.26, 1.6), H(0.78, 1.22, 0), 22)]),
  // 25 THE PORCH, then the vote over it: the figure at the door and the coal-eyed snowman beside it
  S("porch", ls("reveal"), "night", "porch", "down", 10,
    [ls("reveal"), c([1.6, 1.25, -2.9], [7.4, 1.0, 0.2], 40)], [ls("vote"), c([2.3, 1.3, -2.6], [7.3, 1.6, 0.45], 42)],
    [END_T, c([2.6, 1.35, -2.35], [7.3, 1.8, 0.48], 42)]),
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
  const k = s.id === "runwide" || s.id === "empty" ? ((f - a) / (b - a) - 0.05) / 0.8 : ((f - a) / (b - a) - 0.1) / 0.75;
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
