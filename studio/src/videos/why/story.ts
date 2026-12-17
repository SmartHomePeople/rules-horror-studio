// WHY, Episode 1 (v3): THE MAN WHO BUILT CARS TO BREAK. One continuous camera journey through ONE connected 1950s city:
// old-town street -> motor factory -> engineering office -> prototype workshop -> executive office -> crash-test facility ->
// the maker's forecourt. Every narration line has its own animated scene (see SCENES). The camera travels through real
// geometry between districts (a whip along the road), so there are only two planned hard cuts: the 0.8 s slam and the black.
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
export const BLACK = 3;
export const TOTAL = Math.ceil(T.end * FPS);
export const wt = (line: string, word: string, edge: "s" | "e" = "s", nth = 0) => {
  const m = WORDS.filter((x) => x.line === line && x.w.toLowerCase().replace(/[^a-z0-9]/g, "") === word);
  if (!m[nth]) throw new Error(`why: no word ${line}/${word}`);
  return m[nth][edge];
};
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
export const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------- the city (metres; x east along the main road, z south, y up) ----------------
export const ROAD_Z = 0;
export const OLD = { x0: -50, x1: 62, barrier: 41.0 };                              // old-town street; the barrier closes the road at x = 41
export const FACT = { x0: 100, x1: 190, z0: -14, z1: 14, h: 9 };                    // the motor factory hall
export const ENG = { x0: 200, x1: 220, z0: -22, z1: -8, h: 4.2 };                   // engineering office (front wall open to the road)
export const SHOP = { x0: 222, x1: 252, z0: -24, z1: -8, h: 6 };                 // prototype workshop
export const EXEC = { x0: 254, x1: 274, z0: -22, z1: -8, h: 4.2 };                 // executive office
export const TEST = { x0: 330, x1: 440, wall: 420.0, laneA: 2.0, laneB: -5.0 };    // crash facility, lanes along +x toward the wall
export const MERC = { x0: 470, x1: 565, gate: 515 };                                // the maker's forecourt
export const CAR_NOSE = 2.3;                                                         // centre of a car to its bumper at rest (m)

// ---------------- timeline anchors (s) ----------------
export const T_CUT1 = 0.8;
export const T_HOOK_HIT = 1.05;                         // the hook car meets the barrier
export const T_CAN = wt("n1", "can", "s");
export const T_ELE = wt("n9", "three", "s");
export const T_ELE_OFF = wt("n9", "give", "s");
export const T_TWENTY = wt("n9", "twenty", "s");
export const T_HIT_A = wt("n6", "stops", "s");          // rigid car meets the wall
export const T_SLIDE_END = wt("n6", "stops", "s", 1);   // "...until something inside the car stops it."
export const T_HIT_B = ls("n7") + 0.45;                 // the crumple car meets the wall
export const T_CMP1 = ls("n8") + 0.75;                  // side-by-side run 1
export const T_CMP2 = ls("n10") + 0.85;                 // side-by-side run 2
export const T_HIT_P = wt("n4", "designed", "s") + 0.1;   // the prototype meets the barricade
export const T_SKIN_OFF = ls("n4") + 1.1;
export const T_SKIN_FIN = wt("n13", "deciding", "s");   // final cutaway

export type LightName = "day" | "factory" | "office" | "overcast" | "gold";
/** which light preset each stretch of the film uses (the world looks the same from any direction: the sun is fixed) */
export const LIGHT_AT: [number, LightName][] = [
  [0, "day"], [3.3, "factory"], [11.1, "office"], [ls("n6") - 0.1, "overcast"], [ls("n11") - 0.2, "gold"],
];
export const lightAt = (t: number): LightName => { let l: LightName = "day"; for (const [s, n] of LIGHT_AT) if (t >= s) l = n; return l; };

// ---------------- camera ----------------
export type Key = { t: number; pos: V3; look: V3; fov: number; cut?: boolean; travel?: boolean; dof?: number };
const K = (t: number, pos: V3, look: V3, fov = 40, o: Partial<Key> = {}): Key => ({ t, pos, look, fov, ...o });
// Every beat is anchored to words in the narration. `travel` keys are the whips: the camera really flies along the road.
export const KEYS: Key[] = [
  // ---- n1: the hook, an old-town street. 0.8 s wide, then the slam into the macro of the nose folding ----
  K(0.0, [3, 1.5, 6.5], [28, 1.1, 0.8], 44),
  K(T_CUT1 - 0.03, [10, 1.45, 6.5], [31, 1.0, 0.8], 44),
  K(T_CUT1, [30.5, 1.5, 8.4], [38.6, 0.8, 1.2], 46, { cut: true, dof: 4 }),
  K(2.9, [34.4, 1.2, 5.4], [39.6, 0.7, 1.4], 40, { dof: 3 }),
  // ---- n2: 1952, the motor factory (the road runs through the open gates) ----
  K(3.5, [106, 3.2, 5.0], [100.5, 3.6, 10.6], 38, { travel: true, dof: 6 }),
  K(4.9, [104.8, 3.4, 8.8], [100.5, 3.6, 10.6], 28),
  K(5.05, [103, 3.0, 12.5], [122, 1.6, 3.5], 52, { travel: true }),
  K(7.3, [116, 2.6, 12.8], [138, 1.3, 3.5], 50),
  K(8.0, [114, 2.6, 13.0], [124, 1.3, 0.0], 46),
  K(8.45, [118.5, 3.0, 6.5], [124.5, 1.3, -4], 44),
  K(8.9, [122, 2.3, 0.8], [125, 1.1, -5.5], 40, { dof: 3 }),
  K(9.9, [123.6, 1.3, -1.5], [125.2, 1.1, -5.6], 30, { dof: 3 }),
  K(10.0, [133, 1.6, 12.5], [134.5, 1.0, -1.5], 46, { travel: true }),
  K(10.9, [141, 1.6, 12.5], [142.2, 1.0, -1.5], 46),
  // ---- n3: the workshop: Béla and the crew build the prototype ----
  K(11.2, [222, 1.8, -3.2], [237, 1.3, -17], 52, { travel: true }),
  K(12.3, [236.5, 1.6, -8.0], [239, 1.3, -17], 46),
  K(13.4, [238.5, 1.5, -9.4], [238.8, 1.3, -17], 38),
  // ---- n4: the cage holds, then the car is run into the barricade and the nose and tail crush ----
  K(13.55, [240.0, 1.4, -9.6], [239.4, 1.3, -17], 34),
  K(15.2, [238.5, 1.6, -8.2], [240.2, 1.2, -17], 46),
  K(T_HIT_P - 1.2, [240, 1.5, -9], [243.5, 1.1, -17], 46),
  K(T_HIT_P - 0.1, [243.5, 1.3, -9.4], [246.2, 1.0, -17], 36),
  K(T_HIT_P + 0.7, [244.5, 1.2, -9.8], [246.0, 0.9, -17], 30),
  K(le("n4") - 0.05, [241, 1.7, -5.5], [243, 1.0, -17], 50),
  // ---- n5: the executive office: the boss ----
  K(ls("n5"), [264, 1.7, -2.5], [264, 1.5, -17.5], 50, { travel: true }),
  K(ls("n5") + 0.7, [264.4, 1.45, -9.5], [264.2, 1.45, -18], 38),
  K(ls("n5b") + 0.2, [263.7, 1.55, -12.4], [264.2, 1.5, -19.2], 26, { dof: 3 }),
  K(le("n5b") - 0.1, [263.0, 1.5, -10.0], [264.2, 1.4, -19], 30),
  // ---- n6: the rigid car, the wall, the driver who keeps going ----
  K(ls("n6"), [376, 3.5, 12.5], [392, 1.2, 2], 50, { travel: true }),
  K(ls("n6") + 0.85, [404, 1.3, 9.5], [410, 1.1, 2], 42),
  K(T_HIT_A - 0.1, [412.8, 1.45, 7.8], [416.5, 1.1, 2], 34),
  K(T_HIT_A + 0.6, [414.3, 1.4, 6.4], [417.3, 1.2, 2], 30),
  K(T_SLIDE_END - 0.6, [414.8, 1.35, 5.4], [416.6, 1.15, 2], 26, { dof: 3 }),
  K(T_SLIDE_END + 0.4, [410.5, 1.8, 10], [416.0, 1.0, 2], 44),
  // ---- n7: the crumple car, same wall ----
  K(ls("n7") - 0.06, [406, 1.5, 5.0], [413, 1.0, -5], 46),
  K(T_HIT_B + 0.3, [413.5, 1.3, 0.5], [418.2, 0.85, -5], 32),
  K(ls("n7") + 2.4, [415.5, 1.1, -0.5], [419.0, 0.8, -5], 26, { dof: 3 }),
  K(le("n7") - 0.05, [411, 1.4, 0.5], [417.5, 1.0, -5], 36),
  // ---- n8: both cars, side by side, slow motion ----
  K(ls("n8"), [404, 2.8, 17.5], [414, 1.0, -1.5], 52, { travel: true }),
  K(le("n8"), [409, 2.3, 15.5], [415, 1.0, -1.5], 48),
  // ---- n9: the elephants (three), then the stack of twenty ----
  K(ls("n9"), [408, 2.4, 12], [415, 1.4, 2], 42),
  K(T_ELE - 0.3, [410, 2.6, 10.5], [416, 3.4, 2], 52),
  K(T_ELE_OFF - 0.1, [409.5, 2.8, 10.0], [416, 3.4, 2], 52),
  K(T_ELE_OFF + 0.45, [410, 1.8, 0.5], [417, 1.6, -5], 40),
  K(le("n9"), [411, 1.9, 1.0], [416.5, 1.5, -5], 36),
  // ---- n10: one more run, the long stroke against the short one ----
  K(ls("n10"), [406, 3.0, 17.5], [414, 1.0, -1.5], 52, { travel: true }),
  K(le("n10"), [411.5, 2.2, 14.0], [417, 0.9, -1.5], 44),
  // ---- n11: the maker's forecourt: the W111 rolls in ----
  K(ls("n11") - 0.1, [484, 1.8, 10], [498, 1.3, -1], 50, { travel: true }),
  K(ls("n11") + 3.4, [498, 1.4, 7.5], [507, 1.2, 0], 42),
  K(le("n11"), [502, 1.4, 5.5], [508, 1.3, 0.4], 34),
  // ---- n12: the engineer beside it ----
  K(ls("n12") + 0.05, [505.5, 1.5, 11.5], [511.2, 1.3, 1.6], 30),
  K(le("n12") + 0.15, [507.5, 1.5, 9.8], [511.6, 1.35, 1.6], 28),
  // ---- n13: low and around the car, then the cutaway for the last words ----
  K(ls("n13"), [522, 0.7, 9], [508, 0.8, 0], 44),
  K(wt("n13", "break", "s"), [510, 1.0, 9.5], [507.5, 0.9, 0], 40),
  K(T_SKIN_FIN, [504.8, 1.5, 9], [507.5, 0.95, 0], 42),
  K(END_T, [513.5, 1.5, 5.4], [507.3, 0.95, 0], 31),
];

const push = (u: number) => 0.72 * clamp01(u) + 0.28 * ease(u);
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const seg = (t: number) => { let i = 0; for (let k = 0; k < KEYS.length - 1; k++) if (t >= KEYS[k].t) i = k; return i; };
export type Cam = { pos: V3; look: V3; fov: number; dof: number };
export const camAt = (f: number): Cam => {
  const t = f / FPS, i = seg(t), a = KEYS[i], b = KEYS[i + 1] ?? a;
  const drift: V3 = [Math.sin(f * 0.023) * 0.03, Math.sin(f * 0.019 + 1) * 0.02, Math.sin(f * 0.015 + 2) * 0.022];
  if (b.cut && t < b.t) return { pos: a.pos, look: a.look, fov: a.fov, dof: a.dof ?? 5 };
  const raw = (t - a.t) / Math.max(0.04, b.t - a.t);
  const u = b.travel ? smooth(raw) : push(raw);
  const pos = lerp3(a.pos, b.pos, u), look = lerp3(a.look, b.look, u);
  return { pos: [pos[0] + drift[0], pos[1] + drift[1], pos[2] + drift[2]], look, fov: lerp(a.fov, b.fov, u) + (b.travel ? 8 * Math.sin(Math.PI * u) : 0), dof: a.dof ?? 5 };
};
/** the camera is flying between two districts: 0..1 smear, peaks mid-travel */
export const whipBlur = (f: number): number => {
  const t = f / FPS, i = seg(t), b = KEYS[i + 1];
  if (!b || !b.travel) return 0;
  const u = (t - KEYS[i].t) / Math.max(0.04, b.t - KEYS[i].t);
  return Math.sin(Math.PI * clamp01(u)) ** 1.2;
};
export const segAt = (f: number) => { const i = seg(f / FPS); return { a: KEYS[i], b: KEYS[i + 1] ?? KEYS[i] }; };
