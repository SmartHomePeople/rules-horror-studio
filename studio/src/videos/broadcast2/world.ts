// THE EMERGENCY BROADCAST, Episode 2 (Part 2): the same house as Part 1 plus the basement, derived from ../broadcast/world.ts. Episode 1: Halloway Road at night and the living room / front hall of Nell's house, built in code (no
// downloads). Reuses the locked look from the bridge template: two-tone world shading (shade.ts), lit flat character cards
// (cast.ts Actor/Pool + toon.ts), ink pass. update(f, cam, scene) poses everything for frame f (a pure function of f).
// The television is the only practical light inside from shot 3 on; outside there is only the moon and number twelve's windows.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { ctex, rep } from "../bridge/paint";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Pen, bodyFront, bodySide, fxContact, Outfit, Expr, SKINS, FrontOpts, SideOpts } from "../bridge/toon";
import { GradeParams } from "../bridge/grade";
import {
  FPS, V3, LightName, SHOTS, ROOM, DOOR, WINDOW, LOCK, LANTERN, STEP, T12, SOFA, SEAT, NELL_WINDOW, NELL_HALL, DAD_HALL, DAD_STAND,
  camAt, shotAt, ls, le, smooth, walkAt, EASTON_WALK, WORDS, CELLAR_DOOR, BX, BASE, BWIN, EASTON_B, EASTON_B2, WALK_DAD, WALK_NELL,
} from "./story";

// ---------------- light presets ----------------
type C3 = [number, number, number];
type Preset = {
  az: number; el: number; lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  fogNear: number; fogFar: number; sunCol: string; sunI: number; sat: number; grade: GradeParams;
};
const NIGHT_SKY = { sky: ["#25356a", "#1d2a58", "#16204a", "#111a3c", "#0c132e"], skyE: [0, 3, 9, 18, 40], fog: "#1f2c58" };
const G_TV: GradeParams = { ky: [0, 0.06, 0.2, 0.47, 0.76, 0.93, 1], sat: [0.95, 1.1, 1.1], tintS: [0.03, -0.012], tintM: [0.012, -0.004], tintH: [-0.01, 0.006], vig: [0.42, 0.34] };
const G_ALERT: GradeParams = { ky: [0, 0.05, 0.19, 0.46, 0.76, 0.94, 1], sat: [0.9, 1.04, 1.0], tintS: [0.018, 0.012], tintM: [0.004, 0.006], tintH: [0.0, 0.0], vig: [0.46, 0.32] };
const G_NIGHT: GradeParams = { ky: [0, 0.075, 0.21, 0.48, 0.76, 0.92, 1], sat: [0.95, 1.08, 1.15], tintS: [0.035, -0.004], tintM: [0.018, 0], tintH: [-0.012, 0.01], vig: [0.36, 0.36] };
const G_CELLAR: GradeParams = { ky: [0, 0.07, 0.2, 0.46, 0.75, 0.92, 1], sat: [0.92, 1.05, 1.1], tintS: [0.03, 0.0], tintM: [0.014, 0.0], tintH: [-0.01, 0.008], vig: [0.5, 0.36] };
export const LIGHTS: Record<LightName, Preset> = {
  // the basement: moon through one small window, almost nothing else
  cellar: { az: 105, el: 10, lit: [0.42, 0.52, 0.86], shade: [0.04, 0.045, 0.1], lift: [0.012, 0.016, 0.04], lambert: 0.4, sideK: 0.85, term: 0.2,
    charTint: [0.62, 0.7, 1.0], charShade: 0.8, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.7, 0.76, 1.0], fogNear: 1.2, fogFar: 7.5, sunCol: "#a9c0ff", sunI: 1.3, sat: 1.0, grade: G_CELLAR },
  // the road at night, thick: he fades into it
  deepnight: { az: 150, el: 28, lit: [0.5, 0.62, 1.0], shade: [0.07, 0.09, 0.2], lift: [0.02, 0.03, 0.08], lambert: 0.3, sideK: 0.84, term: 0.15,
    charTint: [0.66, 0.74, 1.0], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.75, 0.8, 1.0], fogNear: 5, fogFar: 26, sunCol: "#b9c8ff", sunI: 1.5, sat: 1.0, grade: G_NIGHT },
  // the film they are watching: teal / amber, soft
  film: { az: 165, el: 10, lit: [0.55, 0.95, 1.25], shade: [0.07, 0.1, 0.2], lift: [0.015, 0.025, 0.06], lambert: 0.35, sideK: 0.9, term: 0.3,
    charTint: [0.8, 1.0, 1.2], charShade: 0.78, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.72, 0.8, 1.0], fogNear: 60, fogFar: 400, sunCol: "#9fd6ff", sunI: 1.8, sat: 1.0, grade: G_TV },
  // the broadcast: harder, whiter, a little red in it
  alert: { az: 160, el: 8, lit: [1.28, 1.16, 1.3], shade: [0.1, 0.09, 0.17], lift: [0.02, 0.02, 0.05], lambert: 0.3, sideK: 0.9, term: 0.25,
    charTint: [1.12, 0.98, 1.0], charShade: 0.78, charGrad: 0.12, bodyGrad: 0.28, sideTint: [0.7, 0.72, 0.95], fogNear: 60, fogFar: 400, sunCol: "#eef2ff", sunI: 2.2, sat: 1.02, grade: G_ALERT },
  // the hall in the dark: only spill
  dim: { az: 125, el: 14, lit: [0.5, 0.58, 0.8], shade: [0.045, 0.05, 0.11], lift: [0.012, 0.016, 0.04], lambert: 0.4, sideK: 0.86, term: 0.2,
    charTint: [0.7, 0.78, 1.0], charShade: 0.8, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.7, 0.76, 1.0], fogNear: 60, fogFar: 400, sunCol: "#a9c0ff", sunI: 1.4, sat: 1.0, grade: G_TV },
  // outside, moon
  night: { az: 150, el: 28, lit: [0.5, 0.62, 1.0], shade: [0.07, 0.09, 0.2], lift: [0.02, 0.03, 0.08], lambert: 0.3, sideK: 0.84, term: 0.15,
    charTint: [0.66, 0.74, 1.0], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.75, 0.8, 1.0], fogNear: 25, fogFar: 150, sunCol: "#b9c8ff", sunI: 1.5, sat: 1.0, grade: G_NIGHT },
  // a figure on the step lit only by the television behind the camera
  tvfront: { az: 178, el: 6, lit: [0.95, 1.05, 1.28], shade: [0.07, 0.08, 0.16], lift: [0.02, 0.025, 0.06], lambert: 0.3, sideK: 0.88, term: 0.25,
    charTint: [0.95, 1.02, 1.2], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.24, sideTint: [0.75, 0.8, 1.0], fogNear: 25, fogFar: 150, sunCol: "#d5e4ff", sunI: 2.0, sat: 1.0, grade: G_ALERT },
};
export const gradeOf = (n: LightName) => LIGHTS[n].grade;
const hh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/** the television's colour at time t (multiplies the preset's lit colour): the film cuts between teal and amber scenes; the broadcast is steady and hard */
export const tvColor = (f: number, mode: LightName): C3 => {
  const t = f / FPS, jit = 1 + 0.025 * (hh(Math.floor(f / 3) * 1.3) - 0.5);
  if (mode === "film") {
    const sc = (seg: number): C3 => { const warm = hh(seg * 3.7) > 0.55 ? 1 : 0, br = 0.7 + 0.5 * hh(seg * 5.1); const c: C3 = warm ? [1.5, 0.95, 0.55] : [0.55, 1.0, 1.35]; return [c[0] * br, c[1] * br, c[2] * br]; };
    const seg = Math.floor(t / 1.15), x = Math.min(1, (t / 1.15 - seg) / 0.22), A0 = sc(seg - 1), B0 = sc(seg), m = 0.94 + 0.06 * Math.sin(t * 2.3);
    return [(A0[0] + (B0[0] - A0[0]) * x) * m * jit, (A0[1] + (B0[1] - A0[1]) * x) * m * jit, (A0[2] + (B0[2] - A0[2]) * x) * m * jit];
  }
  if (mode === "alert" || mode === "tvfront") {
    const dip = 1;
    const red = 0.05 * Math.max(0, Math.sin(t * 5.2));                // the banner pulses very slightly
    return [(1 + red * 3) * jit * dip, (1 - red) * jit * dip, (1 - red) * jit * dip];
  }
  if (mode === "dim") return [1 + 0.04 * (hh(f * 0.7) - 0.5), 1, 1 + 0.06 * Math.sin(t * 3.1)];
  return [1, 1, 1];
};

// ---------------- painted textures ----------------
const floorTex = () => ctex("bcFloor", 512, 1024, (g, r) => {
  // wide boards, low-contrast seams: fine, high-contrast lines alias and crawl at a distance
  for (let x = 0; x < 512; x += 128) {
    for (let y = -r() * 600; y < 1024; y += 600) { g.fillStyle = ["#6a4c3e", "#654839", "#6f503f", "#684b3a"][Math.floor(r() * 4)]; g.fillRect(x, y, 128, 600); g.fillStyle = "rgba(20,10,10,0.28)"; g.fillRect(x, y, 128, 6); }
    g.fillStyle = "rgba(20,10,10,0.3)"; g.fillRect(x, 0, 5, 1024);
  }
});
const wallTex = () => ctex("bcWall", 512, 512, (g, r) => {
  // smooth plaster: a flat base with a few very soft blotches. No hard-edged specks or stripes: this wall fills the frame in the
  // close shots, and anything with an edge in it reads as blocky "glitching" once it is magnified (owner feedback).
  g.fillStyle = "#8f98ab"; g.fillRect(0, 0, 512, 512);
});
const lawnTex = () => ctex("bcLawn", 512, 512, (g, r) => {
  g.fillStyle = "#3d5a52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, r() < 0.5 ? "rgba(90,130,110,0.3)" : "rgba(30,50,48,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(120,160,130,${0.1 + r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 2, 3); }
});
const roadTex = () => ctex("bcRoad", 256, 1024, (g, r) => {
  g.fillStyle = "#4a5060"; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,100,120" : "30,34,46"},${0.12 + r() * 0.2})`; g.fillRect(r() * 256, r() * 1024, 3, 2); }
  g.fillStyle = "rgba(230,230,200,0.5)"; for (let y = 0; y < 1024; y += 128) g.fillRect(124, y, 8, 64);   // faded centre dashes
});
const glowTex = () => ctex("bcGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.4)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const grinTex = () => ctex("bcGrin", 512, 320, (g, r) => {
  const bl = g.createRadialGradient(256, 160, 10, 256, 160, 158); bl.addColorStop(0, "rgba(0,0,6,0.95)"); bl.addColorStop(0.6, "rgba(0,0,6,0.6)"); bl.addColorStop(1, "rgba(0,0,6,0)");
  g.fillStyle = bl; g.fillRect(0, 0, 512, 320);
  g.shadowColor = "#fff"; g.shadowBlur = 22; g.fillStyle = "#fff";
  for (const ex of [176, 336]) { g.beginPath(); g.ellipse(ex, 104, 19, 23, 0, 0, Math.PI * 2); g.fill(); }
  const P = (u: number): [number, number] => [52 + 408 * u, 168 + 92 * Math.sin(u * Math.PI) - 18 * Math.pow(Math.abs(u - 0.5) * 2, 3)];
  g.shadowBlur = 8; g.strokeStyle = "#fff"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath();
  for (let i = 0; i <= 60; i++) { const [x, y] = P(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let i = 0; i < 30; i++) { const u = 0.03 + 0.94 * (i + r() * 0.5) / 30, [x, y] = P(u), h = (10 + 30 * Math.sin(u * Math.PI)) * (0.55 + 0.7 * r()); g.lineWidth = 3 + 3 * r();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - h); g.stroke();
    if (r() < 0.8) { g.lineWidth = 3 + 3 * r(); const h2 = h * (0.5 + 0.6 * r()); g.beginPath(); g.moveTo(x + 3, y + 1); g.lineTo(x + 3 + (r() - 0.5) * 4, y + h2); g.stroke(); } }
  g.lineWidth = 2.5; for (const u of [0.3, 0.52, 0.7]) { const [x, y] = P(u); g.beginPath(); g.moveTo(x, y + 36); g.lineTo(x, y + 60 + 40 * r()); g.stroke(); }
});
const dustTex = () => ctex("bcDust", 32, 32, (g) => {
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
});

// ---------------- the cast ----------------
type Who = "nell" | "dad" | "arlo" | "easton";
type Kid = { o: Outfit; scale: number; seed: number };
const KIDS: Record<Who, Kid> = {
  nell: { o: { jacket: "#d9a441", pants: "#2e3d66", boots: "#4a3020", hat: "hair", hair: "#3a2418", build: "kid", skin: SKINS[2] }, scale: 1.16, seed: 3 },
  dad: { o: { jacket: "#4f7a5a", pants: "#3b3f52", boots: "#2b2230", hat: "hair", hair: "#2e2018", build: "adult", skin: SKINS[1] }, scale: 1.0, seed: 8 },
  arlo: { o: { jacket: "#6fb3c9", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#7a4a2a", build: "kid", skin: SKINS[0] }, scale: 0.7, seed: 5 },
  easton: { o: { jacket: "#8a5a3c", pants: "#3b3f52", boots: "#2b2230", hat: "cap", cap: "#5a6a4a", moustache: "#4a3426", build: "adult", skin: SKINS[1] }, scale: 1.03, seed: 11 },
};
type Pose = { kid: Who; p: V3; view: "front" | "back" | "side" | "auto"; heading?: [number, number]; fo?: FrontOpts; so?: SideOpts; dist?: number; stepLen?: number; noBlob?: boolean; sx?: number };
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const blinkAt = (f: number, seed: number) => {
  let s = Math.round(20 * hh(seed));
  for (let n = 0; s <= f && n < 200; n++) { const k = f - s; if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k]; s += Math.round(45 + 60 * hh(seed * 31 + n)); }
  return 0;
};
/** the mouth of whoever is speaking moves while each of their words is being said (0 closed/expression, 1 small, 2 wide) */
const whoSays = (line: string): Who | null => (line.startsWith("nell") ? "nell" : line.startsWith("dad") ? "dad" : line.startsWith("easton") ? "easton" : null);
const talkLevel = (who: Who, f: number): number => {
  const t = f / FPS, w = WORDS.find((x) => t >= x.s && t < x.e && whoSays(x.line) === who);
  return w ? [2, 1, 2, 0, 1, 2, 1][(f + Math.round(w.s * 97)) % 7] : 0;
};
const q2 = (x: number) => Math.round(x * 100) / 100;
const walker = (who: Who, w: typeof EASTON_WALK, t: number, stepLen: number, expr: Expr): Pose => {
  const a = walkAt(w, t);
  return { kid: who, p: a.p, view: "auto", heading: a.dir, dist: a.dist, stepLen, fo: { mode: "march", expr, lift: 55 }, so: { mode: "march", expr } };
};
const sofaPose = (who: Who, x: number, t: number, expr: Expr, extra: Partial<FrontOpts> = {}): Pose => ({
  kid: who, p: [x, ROOM.floor + 0.15, SOFA.z - 0.37], view: "front", noBlob: true, fo: { mode: "sit", expr, look: 0.7, ...extra },
});
const FAM6: Record<"nell" | "dad", V3> = { nell: [BX + 2.5, BASE.floor, -1.15], dad: [BX + 2.9, BASE.floor, -0.7] };   // arriving: centre-left, the window beyond them
const FAM12: Record<"nell" | "dad", V3> = { nell: [BX + 3.0, BASE.floor, -1.5], dad: [BX + 3.0, BASE.floor, -0.4] };  // later: split either side of the stranger
const cellarFam = (F: Record<"nell" | "dad", V3>): Pose[] => [
  { kid: "arlo", p: [F.dad[0] + 0.02, F.dad[1] + 0.55, F.dad[2] + 0.02], view: "back", noBlob: true, fo: { mode: "sit", back: true } },
  { kid: "dad", p: F.dad, view: "back", fo: { mode: "stand", back: true } },
  { kid: "nell", p: F.nell, view: "back", fo: { mode: "stand", back: true } }];
const eastonOnStep = (t: number): Pose => {
  const a = smooth((t - ls("turn")) / 0.55) * Math.PI;      // 0 = facing the house, pi = back to us
  const heading: [number, number] = [Math.cos(a), Math.sin(a) * 0.9];
  return { kid: "easton", p: STEP, view: a > 0.05 ? "auto" : "front", heading: a > 0.05 ? heading : undefined, sx: a > 0.05 ? Math.max(0.5, Math.cos(a)) : 1,
    fo: { mode: "stand", expr: "fixed", look: a > 0.05 ? -0.6 * Math.sin(a) : 0 }, so: { mode: "stand", expr: "fixed" } };
};
/** who stands where, per shot */
const castFor = (shot: string, t: number): Pose[] => {
  switch (shot) {
    case "stare": {
      if (t < ls("turn") + 0.45) return [eastonOnStep(t)];
      return [walker("easton", EASTON_WALK, t, 0.8, "fixed")];
    }
    case "downstairs": {
      const d = walkAt(WALK_DAD, t), n = walkAt(WALK_NELL, t), out: Pose[] = [];
      if (d.p[2] > -4.7) {
        out.push({ kid: "arlo", p: [d.p[0] + 0.34, d.p[1] + 0.8, d.p[2] + 0.05], view: "back", noBlob: true, fo: { mode: "sit", back: true } });
        out.push({ kid: "dad", p: d.p, view: "back", heading: [d.dir[0], d.dir[1]], dist: d.dist, stepLen: 0.7, fo: { mode: "march", back: true, lift: 55 } });
      }
      if (n.p[2] > -4.7) out.push({ kid: "nell", p: n.p, view: "back", heading: [n.dir[0], n.dir[1]], dist: n.dist, stepLen: 0.7, fo: { mode: "march", back: true, lift: 55 } });
      return out;
    }
    case "cellar_in": return cellarFam(FAM6);
    case "breeze": case "scratch": case "hand": return [];
    case "reveal": return [];
    case "trapped": case "vote": return [];
    default: return [];
  }
};

// ---------------- scenery ----------------
type HouseStyle = { wall: string; roof: string; trim: string };
const HOUSES: HouseStyle[] = [
  { wall: "#7c8fb0", roof: "#454c63", trim: "#c9cfdd" }, { wall: "#b79a76", roof: "#4a4358", trim: "#c9cfdd" },
  { wall: "#8aa28f", roof: "#45506a", trim: "#c9cfdd" }, { wall: "#a98a9a", roof: "#3f4560", trim: "#c9cfdd" },
];
/** a house whose front faces the road: front wall plane at x = fx, body going away from the road. dir = +1 means it is on the +x side (faces -x) */
const buildHouse = (b: Batch, fx: number, zc: number, dir: 1 | -1, w: number, floors: number, st: HouseStyle, glass: THREE.MeshBasicMaterial[], doorGlow?: THREE.MeshBasicMaterial) => {
  const depth = 8, h = floors * 2.7, wall = lam("hw" + st.wall, () => ({ color: st.wall })), trim = lam("ht" + st.trim, () => ({ color: st.trim }));
  const x0 = fx, x1 = fx + dir * depth, z0 = zc - w / 2, z1 = zc + w / 2, rh = 2.2;
  const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
  b.add(boxGeo(V(lo, 0, z0), V(hi, h, z1)), wall);
  // gabled roof along z: two slopes
  const rm = lam("hr" + st.roof, () => ({ color: st.roof, side: THREE.DoubleSide })), xm = (x0 + x1) / 2, o = 0.4;
  b.add(quad(V(x0 - dir * o, h - 0.2, z1 + o), V(xm, h + rh, z1 + o), V(xm, h + rh, z0 - o), V(x0 - dir * o, h - 0.2, z0 - o)), rm);
  b.add(quad(V(xm, h + rh, z1 + o), V(x1 + dir * o, h - 0.2, z1 + o), V(x1 + dir * o, h - 0.2, z0 - o), V(xm, h + rh, z0 - o)), rm);
  for (const zz of [z0, z1]) b.add(quad(V(x0, h, zz), V(x1, h, zz), V(xm, h + rh, zz), V(xm, h + rh, zz)), wall);
  // windows on the front face, glass as given (one material per floor so a floor can go dark on its own)
  const face = fx - dir * 0.0, nx = -dir;  // front normal points toward the road
  const n = Math.max(2, Math.floor(w / 2.8));
  for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
    const wz = z0 + ((i + 0.5) / n) * w, wy = fl * 2.7 + 1.0;
    if (fl === 0 && Math.abs(wz - zc) < 1.0) continue;   // the door goes there
    b.add(boxGeo(V(face - (dir > 0 ? 0.0 : -0.1) - 0.0, wy - 0.1, wz - 0.62), V(face + nx * 0.1, wy + 1.42, wz + 0.62)), trim);
    const gx = face + nx * 0.11;
    b.add(quad(V(gx, wy, wz - 0.5), V(gx, wy, wz + 0.5), V(gx, wy + 1.3, wz + 0.5), V(gx, wy + 1.3, wz - 0.5)), glass[fl] ?? glass[0]);
    b.add(boxGeo(V(gx, wy, wz - 0.04), V(gx + nx * 0.05, wy + 1.3, wz + 0.04)), trim);
  }
  // door frame + step
  b.add(boxGeo(V(face + nx * 0.0, 0, zc - 0.65), V(face + nx * 0.12, 2.5, zc + 0.65)), trim);
  b.add(boxGeo(V(face + nx * 0.0, 0, zc - 1.0), V(face + nx * 0.9, 0.18, zc + 1.0)), lam("hstep", () => ({ color: "#6a6e7c" })));
  void doorGlow;
};
const pine = (b: Batch, x: number, z: number, h: number) => {
  const m = new THREE.Matrix4().makeTranslation(x, 0, z), trunk = lam("bctrunk", () => ({ color: "#3c3030" })), leaf = lam("bcleaf", () => ({ color: "#2d4a44" }));
  b.add(new THREE.CylinderGeometry(0.14, 0.2, h * 0.3, 7).translate(0, h * 0.15, 0), trunk, m);
  for (let i = 0; i < 4; i++) { const r = (1 - i * 0.2) * h * 0.2, y = h * (0.25 + i * 0.2); b.add(new THREE.ConeGeometry(r, h * 0.38, 9).translate(0, y + h * 0.15, 0), leaf, m); }
};

// ---------------- the world ----------------
export class BroadcastWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#1f2c58", 25, 150);
  private t12 = { upper: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), lower: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), entry: new THREE.MeshBasicMaterial(), glow: new THREE.MeshBasicMaterial(), leaf: new THREE.Group() as THREE.Group, rect: new THREE.Mesh() as THREE.Mesh, pool: new THREE.Mesh() as THREE.Mesh };
  private nbr: THREE.MeshBasicMaterial[] = [];
  private lantern = new THREE.MeshBasicMaterial(); private lanternGlow!: THREE.MeshBasicMaterial; private lanternHalo!: THREE.Mesh;
  private bolt = new THREE.Group(); private gapLight = new THREE.MeshBasicMaterial(); private feet: THREE.Mesh[] = [];
  private tvScreen = new THREE.MeshBasicMaterial(); private ceilGlow!: THREE.MeshBasicMaterial; private wallGlow!: THREE.MeshBasicMaterial; private floorGlow!: THREE.MeshBasicMaterial;
  private sheen!: THREE.MeshBasicMaterial; private paneHaze!: THREE.MeshBasicMaterial; private phoneScreen = new THREE.MeshBasicMaterial();
  private dust: THREE.Points; private dustBase: Float32Array;
  private interior = new THREE.Group(); private outside = new THREE.Group();
  private hand: Fx | null = null;
  private sway: { g: THREE.Group; ph: number }[] = [];
  private cellar = new THREE.Group(); private cdoor = new THREE.Group(); private curtain!: THREE.Mesh; private curtain0!: Float32Array;
  private halo!: THREE.Mesh; private mist: THREE.Mesh[] = []; private lowSash = new THREE.Group(); private upSash = new THREE.Group(); private spill!: THREE.MeshBasicMaterial; private moon!: THREE.MeshBasicMaterial; private moonGlow!: THREE.MeshBasicMaterial;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#8fa4d8", "#2a2a3a", 0.4);
    this.sun = new THREE.DirectionalLight("#b9c8ff", 1.5); this.sun.castShadow = false;
    R.add(this.hemi, this.sun, this.sun.target);
    R.add(this.outside, this.interior, this.cellar);

    this.buildOutside();
    this.buildInterior();
    this.buildCellar();

    // dust that falls off the door frame when it is hammered
    const N = 70, pos = new Float32Array(N * 3); this.dustBase = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { this.dustBase.set([4.78 + 0.5 * hh(i * 3 + 1), 2.05 + 0.15 * hh(i * 7 + 2), 2.5 + 0.9 * hh(i * 5 + 3)], i * 3); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.045, map: dustTex(), transparent: true, depthWrite: false, color: "#aab4cc", opacity: 0.8, sizeAttenuation: true }));
    this.dust.layers.set(NOINK); this.dust.frustumCulled = false; this.dust.visible = false; R.add(this.dust);
  }

  // ---- everything outdoors ----
  private buildOutside() {
    const O = this.outside, b = new Batch();
    b.add(quad(V(-300, 0, 300), V(300, 0, 300), V(300, 0, -300), V(-300, 0, -300)), lam("bclawn", () => ({ map: rep(lawnTex(), 70, 70) })));
    b.add(quad(V(-3.0, 0.012, 200), V(3.0, 0.012, 200), V(3.0, 0.012, -200), V(-3.0, 0.012, -200), 1, 50), lam("bcroad", () => ({ map: roadTex() })));
    for (const s of [-1, 1]) b.add(boxGeo(V(s * 3.0 - 0.1, 0, -200), V(s * 3.0 + 0.1, 0.12, 200)), lam("bckerb", () => ({ color: "#6d7488" })));
    b.add(quad(V(3.2, 0.014, 200), V(4.6, 0.014, 200), V(4.6, 0.014, -200), V(3.2, 0.014, -200)), lam("bcwalk", () => ({ color: "#59607a" })));
    // the front path and the step: poured slabs, each clear of the lawn in y
    b.add(boxGeo(V(3.2, 0, STEP[2] - 0.55), V(4.58, 0.14, STEP[2] + 0.55)), lam("bcstep", () => ({ color: "#767c92" })));
    b.add(boxGeo(V(3.55, 0.14, 2.1), V(4.58, 0.3, 3.7)), lam("bcstep2", () => ({ color: "#838aa0" })));
    // picket fence along the front of Nell's garden with a gap at the gate (Mr Easton fixed it last summer)
    const fence = lam("bcfence", () => ({ color: "#aeb4c8" }));
    for (let z = -8; z <= 8; z += 0.28) { if (z > 1.9 && z < 3.9) continue; b.add(boxGeo(V(3.28, 0, z - 0.04), V(3.34, 0.85, z + 0.04)), fence); }
    b.add(boxGeo(V(3.28, 0.55, -8), V(3.34, 0.62, 1.9)), fence); b.add(boxGeo(V(3.28, 0.55, 3.9), V(3.34, 0.62, 8)), fence);
    // Nell's own porch lantern bracket + the little canopy over the step
    b.add(boxGeo(V(3.9, 2.35, 2.2), V(4.58, 2.42, 3.6)), lam("bccanopy", () => ({ color: "#5a5f78" })));
    b.add(boxGeo(V(3.96, 2.2, 2.42), V(4.04, 2.35, 2.48)), lam("bciron", () => ({ color: "#222633" })));
    // neighbours: +x side then -x side. Number twelve is built separately (its own glass per floor, door that opens)
    const glassDim = () => { const m = new THREE.MeshBasicMaterial({ color: "#1b2748", side: THREE.DoubleSide }); this.nbr.push(m); return m; };
    const plus = [-30, -17, -5.0 - 6.5, 12, 24, 36], minus = [-30, -17, -8, 15, 27, 39];
    plus.forEach((z, i) => { if (Math.abs(z - 0) > 4.5) buildHouse(b, 4.6, z, 1, 9, 2, HOUSES[i % 4], [glassDim(), glassDim()]); });
    minus.forEach((z, i) => buildHouse(b, -4.9, z, -1, 9, i % 2 ? 2 : 1, HOUSES[(i + 1) % 4], [glassDim(), glassDim()]));
    // number twelve
    const T = this.t12; T.upper.color.set("#ffd08a").multiplyScalar(2.8); T.lower.color.set("#ffc477").multiplyScalar(2.6); T.entry.color.set("#ffcb80").multiplyScalar(3.2);
    buildHouse(b, T12.x, (T12.z0 + T12.z1) / 2, -1, T12.z1 - T12.z0, 2, { wall: "#8c7f9c", roof: "#3c4058", trim: "#d3d6e4" }, [T.lower, T.upper]);
    // trees behind the houses, far ones batched
    for (let i = 0; i < 46; i++) { const z = -120 + i * 5.3, s = i % 2 ? 1 : -1; pine(b, s * (22 + 8 * hh(i + 3)), z, 7 + 5 * hh(i + 1)); }
    for (const [x, z, h] of [[2.4, -4.6, 4.8], [-2.4 - 1.0, 9.5, 5.2], [2.3, 10.5, 4.5]] as [number, number, number][]) {
      const tb = new Batch(), g = new THREE.Group(); pine(tb, 0, 0, h); tb.build(g, false); g.position.set(x, 0, z); O.add(g); this.sway.push({ g, ph: hh(x * 7 + z) * 6 });
    }
    b.build(O, false);
    // number twelve's door leaf (swings open) with the warm rectangle behind it, and a warm pool on its step
    const hinge = new THREE.Group(); hinge.position.set(T12.x - 0.1, 0, T12.door + 0.45);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.9), lam("t12door", () => ({ color: "#4a3a52" }))); leaf.position.set(0, 1.05, -0.45);
    hinge.add(leaf); this.t12.leaf = hinge; O.add(hinge);
    this.t12.rect = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.1), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd29a").multiplyScalar(3.4) }));
    this.t12.rect.position.set(T12.x - 0.14, 1.05, T12.door); this.t12.rect.rotation.y = Math.PI / 2; O.add(this.t12.rect);
    this.t12.pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex(), color: "#ffb866", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
    this.t12.pool.position.set(T12.x + 1.5, 0.05, T12.door); this.t12.pool.layers.set(NOINK); O.add(this.t12.pool);
    // number twelve's porch light
    const pl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), this.t12.entry); pl.position.set(T12.x + 0.2, 2.5, T12.door + 1.1); O.add(pl);
    // Nell's lantern: glass + halo
    this.lantern.color.set("#ffc477").multiplyScalar(4.0);
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.26, 8), this.lantern); lg.position.set(...LANTERN); O.add(lg);
    const lcap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 8), lam("bcLcap", () => ({ color: "#222633" }))); lcap.position.set(LANTERN[0], LANTERN[1] + 0.19, LANTERN[2]); O.add(lcap);
    this.lanternGlow = new THREE.MeshBasicMaterial({ map: glowTex(), color: "#ffb866", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9, fog: false });
    this.lanternHalo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), this.lanternGlow); this.lanternHalo.position.set(...LANTERN); this.lanternHalo.layers.set(NOINK); O.add(this.lanternHalo);
    // the step lit by the lantern
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.0).rotateX(-Math.PI / 2), this.lanternGlow); sp.position.set(3.7, 0.33, 2.9); sp.layers.set(NOINK); sp.name = "lanternPool"; O.add(sp);
  }

  // ---- the living room and the front hall (one open room) ----
  private buildInterior() {
    const I = this.interior, b = new Batch(), { x0, x1, z0, z1, h, floor } = ROOM;
    const wall = lam("bcwallI", () => ({ map: rep(wallTex(), 3, 1.5) })), wood = lam("bcfloorI", () => ({ map: rep(floorTex(), 1, 1) })), ceil = lam("bcceil", () => ({ color: "#b9bccc" }));
    const trim = lam("bctrimI", () => ({ color: "#d6d9e6" }));
    b.add(quad(V(x0, floor, z1), V(x1, floor, z1), V(x1, floor, z0), V(x0, floor, z0), 4, 4), wood);
    b.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1)), ceil);
    b.add(quad(V(x1, floor, z1), V(x1, floor, z0), V(x1, h, z0), V(x1, h, z1), 3, 1), wall);                   // back wall
    { const cx = CELLAR_DOOR.x, cw = CELLAR_DOOR.w, zz = z0;                                                    // north (TV) wall, with the cellar door in it
      b.add(quad(V(cx, floor, zz), V(x0, floor, zz), V(x0, h, zz), V(cx, h, zz), 2, 1), wall); b.add(quad(V(x1, floor, zz), V(cx + cw, floor, zz), V(cx + cw, h, zz), V(x1, h, zz), 1, 1), wall);
      b.add(quad(V(cx + cw, floor + CELLAR_DOOR.h, zz), V(cx, floor + CELLAR_DOOR.h, zz), V(cx, h, zz), V(cx + cw, h, zz)), wall);
      const dk = lam("bcdark", () => ({ color: "#04050a" })), rz = zz - 0.9;                                    // the dark stairwell behind it
      b.add(quad(V(cx, floor, rz), V(cx + cw, floor, rz), V(cx + cw, h, rz), V(cx, h, rz)), dk); b.add(quad(V(cx, floor, zz), V(cx, floor, rz), V(cx, h, rz), V(cx, h, zz)), dk);
      b.add(quad(V(cx + cw, floor, rz), V(cx + cw, floor, zz), V(cx + cw, h, zz), V(cx + cw, h, rz)), dk); b.add(quad(V(cx, floor, zz), V(cx + cw, floor, zz), V(cx + cw, floor, rz), V(cx, floor, rz)), dk);
      for (const [xa, xb, ya, yb] of [[cx - 0.07, cx, floor, floor + CELLAR_DOOR.h + 0.07], [cx + cw, cx + cw + 0.07, floor, floor + CELLAR_DOOR.h + 0.07], [cx - 0.07, cx + cw + 0.07, floor + CELLAR_DOOR.h, floor + CELLAR_DOOR.h + 0.07]])
        b.add(boxGeo(V(xa, ya, zz - 0.02), V(xb, yb, zz + 0.06)), trim); }
    // front wall (x = x0), inner face, built around the picture window and the door
    const fw = (za: number, zb: number, ya: number, yb: number) => b.add(quad(V(x0, ya, zb), V(x0, ya, za), V(x0, yb, za), V(x0, yb, zb)), wall);
    fw(z0, WINDOW.z0, floor, h); fw(WINDOW.z1, DOOR.z0, floor, h);
    fw(WINDOW.z0, WINDOW.z1, floor, WINDOW.y0); fw(WINDOW.z0, WINDOW.z1, WINDOW.y1, h);
    fw(DOOR.z1, z1, floor, h); fw(DOOR.z0, DOOR.z1, DOOR.h, h);
    // the wall's outer skin, so the outside of the house is not paper-thin from the step
    const outer = lam("bcouter", () => ({ color: "#7c8fb0", side: THREE.DoubleSide }));
    const ow = (za: number, zb: number, ya: number, yb: number) => b.add(boxGeo(V(x0 - 0.12, ya, za), V(x0 - 0.015, yb, zb)), outer);
    // every edge that meets a window/door reveal is inset by 2 cm, inside the trim boxes' volume: no two faces share a plane
    const e = 0.02;
    ow(z0 - 0.2, WINDOW.z0 - e, 0, h + 0.4); ow(WINDOW.z1 + e, DOOR.z0 - e, 0, h + 0.4); ow(WINDOW.z0 - e, WINDOW.z1 + e, 0, WINDOW.y0 - e); ow(WINDOW.z0 - e, WINDOW.z1 + e, WINDOW.y1 + e, h + 0.4);
    ow(DOOR.z1 + e, z1 + 0.2, 0, h + 0.4); ow(DOOR.z0 - e, DOOR.z1 + e, DOOR.h + e, h + 0.4);
    // window frame + mullions
    for (const [za, zb, ya, yb] of [[WINDOW.z0 - 0.06, WINDOW.z1 + 0.06, WINDOW.y1, WINDOW.y1 + 0.08], [WINDOW.z0 - 0.06, WINDOW.z1 + 0.06, WINDOW.y0 - 0.08, WINDOW.y0], [WINDOW.z0 - 0.06, WINDOW.z0, WINDOW.y0, WINDOW.y1], [WINDOW.z1, WINDOW.z1 + 0.06, WINDOW.y0, WINDOW.y1]])
      b.add(boxGeo(V(x0 - 0.1, ya, za), V(x0 + 0.06, yb, zb)), trim);
    const wm = (WINDOW.z0 + WINDOW.z1) / 2; b.add(boxGeo(V(x0 - 0.02, WINDOW.y0, wm - 0.03), V(x0 + 0.04, WINDOW.y1, wm + 0.03)), trim);
    b.add(boxGeo(V(x0 - 0.1, WINDOW.y0 - 0.1, WINDOW.z0 - 0.15), V(x0 + 0.22, WINDOW.y0 - 0.06, WINDOW.z1 + 0.15)), trim);   // sill
    // skirting
    b.add(boxGeo(V(x0, floor, z0), V(x0 + 0.05, floor + 0.14, z1)), trim); b.add(boxGeo(V(x0, floor, z0), V(x1, floor + 0.14, z0 + 0.05)), trim); b.add(boxGeo(V(x0, floor, z1 - 0.05), V(x1, floor + 0.14, z1)), trim);
    // the front door: slab with a glass pane, frame, foot gap, lock, hooks
    const doorM = lam("bcdoor", () => ({ color: "#6e2f3c" })), pane = DOOR.pane;
    const slab = (za: number, zb: number, ya: number, yb: number) => b.add(boxGeo(V(x0 - 0.02, ya, za), V(x0 + 0.07, yb, zb)), doorM);
    slab(DOOR.z0, DOOR.z1, floor + 0.05, pane.y0); slab(DOOR.z0, DOOR.z1, pane.y1, DOOR.h); slab(DOOR.z0, pane.z0, pane.y0, pane.y1); slab(pane.z1, DOOR.z1, pane.y0, pane.y1);
    for (const [za, zb, ya, yb] of [[DOOR.z0 - 0.1, DOOR.z0, 0, DOOR.h + 0.1], [DOOR.z1, DOOR.z1 + 0.1, 0, DOOR.h + 0.1], [DOOR.z0 - 0.1, DOOR.z1 + 0.1, DOOR.h, DOOR.h + 0.1]])
      b.add(boxGeo(V(x0 - 0.04, ya, za), V(x0 + 0.1, yb, zb)), trim);
    // glazing bars across the pane (they read as "through glass" in every shot taken through it)
    const pm = (pane.z0 + pane.z1) / 2, py = (pane.y0 + pane.y1) / 2;
    void pm; void py; b.add(boxGeo(V(x0 - 0.01, pane.y0 - 0.02, pane.z1 - 0.1), V(x0 + 0.05, pane.y1 + 0.02, pane.z1 - 0.06)), doorM); b.add(boxGeo(V(x0 - 0.01, 1.26, pane.z0 - 0.02), V(x0 + 0.05, 1.30, pane.z1 + 0.02)), doorM);
    // coat hooks with coats on the south wall by the door, a shoe rack
    const coat = (z: number, col: string) => b.add(boxGeo(V(x0 + 0.1, 0.9, z - 0.2), V(x0 + 0.34, 1.9, z + 0.2)), lam("coat" + col, () => ({ color: col })));
    b.add(boxGeo(V(x0 + 0.02, 1.95, 3.5), V(x0 + 0.1, 2.0, 4.3)), trim); coat(3.7, "#3a4a6a"); coat(4.05, "#7a5a3a");
    b.add(boxGeo(V(x0 + 0.1, 0, 2.15), V(x0 + 0.5, 0.12, 2.45)), lam("shoes", () => ({ color: "#2b2230" })));
    // console table + phone on the south wall, a lamp (off)
    const ct = lam("bctable", () => ({ color: "#5a4636" }));
    b.add(boxGeo(V(5.6, 0.82, 3.95), V(6.5, 0.88, 4.38)), ct);
    for (const [x, z] of [[5.65, 4.0], [6.45, 4.0], [5.65, 4.33], [6.45, 4.33]]) b.add(boxGeo(V(x - 0.025, floor, z - 0.025), V(x + 0.025, 0.82, z + 0.025)), ct);
    b.add(boxGeo(V(6.1, 0.88, 4.0), V(6.34, 0.895, 4.2)), lam("bcphone", () => ({ color: "#14161e" })));
    this.phoneScreen.color.set("#05060a"); const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13).rotateX(-Math.PI / 2), this.phoneScreen); ps.position.set(6.22, 0.9, 4.1); ps.layers.set(NOINK); I.add(ps);
    // sofa facing the TV (-z), rug, TV unit, bookcase, picture frames
    const sofa = lam("bcsofa", () => ({ color: "#b0646f" })), sofaD = lam("bcsofaD", () => ({ color: "#8a4a56" }));
    const sx0 = SOFA.x - 1.9, sx1 = SOFA.x + 1.9;
    b.add(boxGeo(V(sx0, floor, SOFA.z - 0.3), V(sx1, floor + 0.25, SOFA.z + 0.55)), sofa);                       // seat
    b.add(boxGeo(V(sx0, floor + 0.25, SOFA.z + 0.35), V(sx1, floor + 0.95, SOFA.z + 0.6)), sofaD);               // back
    for (const x of [sx0 - 0.12, sx1 - 0.0]) b.add(boxGeo(V(x, floor, SOFA.z - 0.3), V(x + 0.12, floor + 0.5, SOFA.z + 0.6)), sofaD);   // arms
    b.add(quad(V(SOFA.x - 2.6, floor + 0.01, SOFA.z - 2.8), V(SOFA.x + 2.6, floor + 0.01, SOFA.z - 2.8), V(SOFA.x + 2.6, floor + 0.01, SOFA.z + 0.8), V(SOFA.x - 2.6, floor + 0.01, SOFA.z + 0.8)), lam("bcrug", () => ({ color: "#3f4a6a" })));
    b.add(boxGeo(V(7.8, floor, z0), V(10.3, 0.55, z0 + 0.5)), lam("bctvunit", () => ({ color: "#4a3a30" })));
    b.add(boxGeo(V(8.1, 0.55, z0 + 0.12), V(9.9, 1.4, z0 + 0.22)), lam("bctv", () => ({ color: "#15161c" })));
    b.add(boxGeo(V(11.2, floor, z0), V(12.5, 2.0, z0 + 0.45)), lam("bcbook", () => ({ color: "#5a4636" })));
    for (let i = 0; i < 12; i++) b.add(boxGeo(V(11.25 + (i % 6) * 0.2, floor + 0.2 + Math.floor(i / 6) * 0.7, z0 + 0.05), V(11.4 + (i % 6) * 0.2, floor + 0.7 + Math.floor(i / 6) * 0.7, z0 + 0.4)), lam("bk" + (i % 4), () => ({ color: ["#8a3b3b", "#3b5b8a", "#c9a45a", "#4a7a5a"][i % 4] })));
    for (const [z, y, col] of [[-1.6, 1.55, "#c9a86a"], [0.6, 1.6, "#6a8fb5"], [2.1, 1.5, "#b5654a"]] as [number, number, string][]) {
      b.add(boxGeo(V(x1 - 0.06, y, z - 0.28), V(x1, y + 0.45, z + 0.28)), lam("frm", () => ({ color: "#3a2a22" }))); b.add(boxGeo(V(x1 - 0.08, y + 0.05, z - 0.22), V(x1 - 0.06, y + 0.4, z + 0.22)), lam("pic" + col, () => ({ color: col })));
    }
    b.build(I, false);
    // the cellar door leaf: hinged at its left edge, swings away from the room into the dark
    this.cdoor.position.set(CELLAR_DOOR.x, floor, z0);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(CELLAR_DOOR.w, CELLAR_DOOR.h, 0.05), lam("bccdoor", () => ({ color: "#6e2f3c" }))); leaf.position.set(CELLAR_DOOR.w / 2, CELLAR_DOOR.h / 2, 0.02); this.cdoor.add(leaf); I.add(this.cdoor);
    // TV screen (self-lit) + the light it throws on the ceiling, the wall and the floor
    this.tvScreen.color.set("#6fd0ff"); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), this.tvScreen); sc.position.set(9.0, 0.95, z0 + 0.225); sc.rotation.y = 0; sc.layers.set(NOINK); I.add(sc);
    this.tvScreen.color.multiplyScalar(2);
    const mkGlow = (w: number, d: number, rotX: number, p: V3) => { const m = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: false });
      const ms = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(rotX), m); ms.position.set(...p); ms.layers.set(NOINK); ms.renderOrder = 3; I.add(ms); return m; };
    this.ceilGlow = mkGlow(5.5, 4.2, Math.PI / 2, [9.0, h - 0.015, -2.6]);
    this.wallGlow = mkGlow(5.0, 3.0, 0, [9.0, 1.3, z0 + 0.04]);
    this.floorGlow = mkGlow(5.0, 4.0, -Math.PI / 2, [9.0, floor + 0.03, -2.2]);
    // windows: a faint sheen on the glass (so the dark window reads as glass), haze on the door pane
    this.sheen = new THREE.MeshBasicMaterial({ map: glowTex(), color: "#8fb4ff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.12, fog: false });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.z1 - WINDOW.z0, WINDOW.y1 - WINDOW.y0), this.sheen); sh.position.set(ROOM.x0 + 0.01, (WINDOW.y0 + WINDOW.y1) / 2, (WINDOW.z0 + WINDOW.z1) / 2); sh.rotation.y = Math.PI / 2; sh.layers.set(NOINK); sh.renderOrder = 4; I.add(sh);
    this.paneHaze = new THREE.MeshBasicMaterial({ color: "#8fa4d0", transparent: true, depthWrite: false, opacity: 0.07, fog: false });
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.pane.z1 - DOOR.pane.z0, DOOR.pane.y1 - DOOR.pane.y0), this.paneHaze); ph.position.set(ROOM.x0 + 0.05, (DOOR.pane.y0 + DOOR.pane.y1) / 2, (DOOR.pane.z0 + DOOR.pane.z1) / 2); ph.rotation.y = Math.PI / 2; ph.layers.set(NOINK); ph.renderOrder = 4; I.add(ph);
    // the deadbolt: a brass rose and a thumb-turn lever that rotates about the x axis
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16).rotateZ(Math.PI / 2), lam("brass", () => ({ color: "#d9b25a" }))); rose.position.set(LOCK[0], LOCK[1], LOCK[2]); I.add(rose);
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.012, 0.085), lam("brass2", () => ({ color: "#e8c46a" }))); lever.position.set(0.02, 0, 0); this.bolt.add(lever);
    this.bolt.position.set(LOCK[0] + 0.03, LOCK[1], LOCK[2]); I.add(this.bolt);
    // the gap at the foot of the door: pale light from outside, and the two dark bars of a visitor's feet
    this.gapLight.color.set("#9db6e8").multiplyScalar(1.7);
    const gap = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.z1 - DOOR.z0, 0.05), this.gapLight); gap.position.set(ROOM.x0 + 0.075, floor + 0.025, (DOOR.z0 + DOOR.z1) / 2); gap.rotation.y = Math.PI / 2; gap.layers.set(NOINK); I.add(gap);
    for (const z of [2.95, 3.1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05), new THREE.MeshBasicMaterial({ color: "#05060c" })); m.position.set(ROOM.x0 + 0.078, floor + 0.025, z); m.rotation.y = Math.PI / 2; m.layers.set(NOINK); m.visible = false; I.add(m); this.feet.push(m); }
    I.traverse((o) => { o.castShadow = false; });
  }

  // ---- the basement: far to +x so it never shows from the house; one small high window in the east wall ----
  private buildCellar() {
    const C = this.cellar, b = new Batch(), { x0, x1, z0, z1, floor, h } = BASE;
    const wall = lam("bccell", () => ({ color: "#59607a" })), wallD = lam("bccellD", () => ({ color: "#4a5068" })), flo = lam("bccellF", () => ({ color: "#454a62" })), ceil = lam("bccellC", () => ({ color: "#34384e" }));
    const wood = lam("bccellW", () => ({ color: "#5a4636" })), trim = lam("bccellT", () => ({ color: "#8a90a8" })), dark = lam("bccellK", () => ({ color: "#262a3c" }));
    b.add(quad(V(x0, floor, z1), V(x1, floor, z1), V(x1, floor, z0), V(x0, floor, z0)), flo);
    b.add(quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, z1), V(x0, h, z1)), ceil);
    b.add(quad(V(x1, floor, z0), V(x0, floor, z0), V(x0, h, z0), V(x1, h, z0)), wall);
    b.add(quad(V(x0, floor, z1), V(x1, floor, z1), V(x1, h, z1), V(x0, h, z1)), wall);
    b.add(quad(V(x0, floor, z1), V(x0, floor, z0), V(x0, h, z0), V(x0, h, z1)), wallD);
    const ew = (za: number, zb: number, ya: number, yb: number) => b.add(quad(V(x1, ya, zb), V(x1, ya, za), V(x1, yb, za), V(x1, yb, zb)), wallD);
    ew(z0, BWIN.z0, floor, h); ew(BWIN.z1, z1, floor, h); ew(BWIN.z0, BWIN.z1, floor, BWIN.y0); ew(BWIN.z0, BWIN.z1, BWIN.y1, h);
    // the window reveal (a thick wall), frame and sill
    const dpt = 0.32;
    b.add(boxGeo(V(x1, BWIN.y0 - 0.06, BWIN.z0 - 0.04), V(x1 + dpt, BWIN.y0, BWIN.z1 + 0.04)), dark); b.add(boxGeo(V(x1, BWIN.y1, BWIN.z0 - 0.04), V(x1 + dpt, BWIN.y1 + 0.06, BWIN.z1 + 0.04)), dark);
    b.add(boxGeo(V(x1, BWIN.y0, BWIN.z0 - 0.06), V(x1 + dpt, BWIN.y1, BWIN.z0)), dark); b.add(boxGeo(V(x1, BWIN.y0, BWIN.z1), V(x1 + dpt, BWIN.y1, BWIN.z1 + 0.06)), dark);
    b.add(boxGeo(V(x1 - 0.1, BWIN.y0 - 0.06, BWIN.z0 - 0.1), V(x1 + 0.02, BWIN.y0, BWIN.z1 + 0.1)), trim);
    // furniture: a shelf of boxes on the north wall, a water heater, stacked crates, a pipe along the ceiling
    b.add(boxGeo(V(x0 + 0.9, floor, z0), V(x0 + 3.0, floor + 0.04, z0 + 0.4)), wood); b.add(boxGeo(V(x0 + 0.9, floor + 0.8, z0), V(x0 + 3.0, floor + 0.84, z0 + 0.4)), wood); b.add(boxGeo(V(x0 + 0.9, floor + 1.6, z0), V(x0 + 3.0, floor + 1.64, z0 + 0.4)), wood);
    for (let i = 0; i < 9; i++) { const sx = x0 + 1.0 + (i % 3) * 0.7, sy = floor + 0.04 + Math.floor(i / 3) * 0.8; b.add(boxGeo(V(sx, sy, z0 + 0.05), V(sx + 0.5, sy + 0.3 + 0.12 * (i % 2), z0 + 0.35)), lam("bcbox" + (i % 3), () => ({ color: ["#7a6a52", "#5a6a7a", "#6a5a6a"][i % 3] })));}
    b.add(boxGeo(V(x0 + 4.9, floor, z1 - 0.7), V(x0 + 5.6, floor + 0.55, z1 - 0.05)), wood); b.add(boxGeo(V(x0 + 5.0, floor + 0.55, z1 - 0.6), V(x0 + 5.5, floor + 1.0, z1 - 0.15)), lam("bccrate2", () => ({ color: "#6a5642" })));
    b.add(boxGeo(V(x0, h - 0.25, z0 + 0.1), V(x1, h - 0.12, z0 + 0.22)), dark);
    b.build(C, false);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.4, 14), lam("bctank", () => ({ color: "#6a7086" }))); tank.position.set(x0 + 2.4, floor + 0.7, z1 - 0.5); C.add(tank);
    // the window: a lower sash (glass, hinged at the bottom) and an upper sash (open, hinged at the top)
    const glass = new THREE.MeshBasicMaterial({ color: "#7c94d8", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const mkSash = (g: THREE.Group, y: number, dir: number) => {
      const w = BWIN.z1 - BWIN.z0, hh2 = (BWIN.y1 - BWIN.y0) / 2;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, hh2).rotateY(Math.PI / 2).translate(0, dir * hh2 / 2, 0), glass); pane.layers.set(NOINK); g.add(pane);
      const bar = (cz: number, cy: number, bw: number, bh: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, bh, bw), trim); m.position.set(0, cy, cz); g.add(m); };
      bar(0, dir * 0.015, w, 0.03); bar(0, dir * (hh2 - 0.015), w, 0.03); bar(-w / 2 + 0.015, dir * hh2 / 2, 0.03, hh2); bar(w / 2 - 0.015, dir * hh2 / 2, 0.03, hh2);
      g.position.set(x1 - 0.04, y, (BWIN.z0 + BWIN.z1) / 2); C.add(g);
    };
    mkSash(this.lowSash, BWIN.y0, 1); mkSash(this.upSash, BWIN.y1, -1);
    // what is behind the glass: pale moonlit night, and its light on the floor and wall
    this.moon = new THREE.MeshBasicMaterial({ color: new THREE.Color("#5f78bb").multiplyScalar(1.2), fog: false });
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.5).rotateY(-Math.PI / 2), this.moon); bk.position.set(x1 + dpt + 0.02, 1.7, 0); bk.layers.set(NOINK); C.add(bk);
    this.moonGlow = new THREE.MeshBasicMaterial({ map: glowTex(), color: "#8fa8ff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4, fog: false });
    const mg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateY(-Math.PI / 2), this.moonGlow); mg.position.set(x1 - 0.12, 1.7, 0); mg.layers.set(NOINK); mg.renderOrder = 3; C.add(mg);
    this.spill = new THREE.MeshBasicMaterial({ map: glowTex(), color: "#8fa8ff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.32, fog: false });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8).rotateX(-Math.PI / 2), this.spill); sp.position.set(x1 - 1.6, floor + 0.02, 0); sp.layers.set(NOINK); sp.renderOrder = 3; C.add(sp);
    // two short side curtains on a rod above the window (the glass, the hand and the open sash must stay clear); vertices move in update()
    const cg = new THREE.PlaneGeometry(1.0, 1.05, 10, 8).rotateY(-Math.PI / 2); cg.translate(x1 - 0.1, BWIN.y1 - 0.5 + 0.1, 0);
    { const ix = cg.index!.array as ArrayLike<number>, keep: number[] = [];
      for (let k = 0; k < ix.length; k += 3) { const cols = [ix[k], ix[k + 1], ix[k + 2]].map((v) => v % 11); if (cols.every((c) => c <= 2) || cols.every((c) => c >= 8)) keep.push(ix[k], ix[k + 1], ix[k + 2]); }
      cg.setIndex(keep); }
    this.curtain = new THREE.Mesh(cg, lam("bccurt", () => ({ color: "#9a90b4", side: THREE.DoubleSide }))); this.curtain0 = new Float32Array(cg.attributes.position.array); C.add(this.curtain);
    this.mist = [1.6, 2.4, 3.1].map((dx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.2), new THREE.MeshBasicMaterial({ color: "#2c3c78", transparent: true, depthWrite: false, opacity: 0.3, fog: false }));
      m.rotation.y = -Math.PI / 2; m.position.set(BX + dx, 1.4, 0); m.layers.set(NOINK); m.renderOrder = 1; C.add(m); return m; });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.72), new THREE.MeshBasicMaterial({ map: grinTex(), transparent: true, depthWrite: false, opacity: 0.0, fog: false }));
    this.halo.rotation.y = -Math.PI / 2; this.halo.layers.set(NOINK); this.halo.renderOrder = 2; C.add(this.halo);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1.3), trim); rod.position.set(x1 - 0.1, BWIN.y1 + 0.12, 0); C.add(rod);
    C.traverse((o) => { o.castShadow = false; });
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, i = shotAt(f), s = SHOTS[i], P = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.35; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look);
    // ---- the television's colour sets the light in the room (the film, then the broadcast) ----
    const tv = tvColor(f, s.light), lit: C3 = [P.lit[0] * tv[0], P.lit[1] * tv[1], P.lit[2] * tv[2]];
    const tint: C3 = [P.charTint[0] * (0.5 + 0.5 * tv[0]), P.charTint[1] * (0.5 + 0.5 * tv[1]), P.charTint[2] * (0.5 + 0.5 * tv[2])];
    const k0 = s.keys[0][1], k1 = s.keys[s.keys.length - 1][1];
    let fx = (k0.look[0] - k0.pos[0]) + (k1.look[0] - k1.pos[0]), fz = (k0.look[2] - k0.pos[2]) + (k1.look[2] - k1.pos[2]);
    const fn = Math.hypot(fx, fz) || 1; fx /= fn; fz /= fn;
    const az = THREE.MathUtils.degToRad(P.az), el = THREE.MathUtils.degToRad(P.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    const sunDir = V(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI; this.sun.position.copy(focus).addScaledVector(sunDir, 60); this.sun.target.position.copy(focus);
    TONE.uLitCol.value.set(...lit); TONE.uShadeCol.value.set(...P.shade); TONE.uShadeLift.value.set(...P.lift);
    TONE.uLambert.value = P.lambert; TONE.uSideK.value = P.sideK; TONE.uTerm.value = P.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = P.sat;
    CHAR.uCharTint.value.set(...tint); CHAR.uCharShade.value = P.charShade; CHAR.uGrad.value = P.charGrad; CHAR.uBodyGrad.value = P.bodyGrad; CHAR.uSideTint.value.set(...P.sideTint);
    const su = this.skyMat.uniforms;
    NIGHT_SKY.sky.forEach((h, k) => untone(h, su["c" + k].value));
    const e = NIGHT_SKY.skyE.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(s.light === "cellar" ? "#2e3f78" : NIGHT_SKY.fog, this.fog.color); this.fog.near = P.fogNear; this.fog.far = P.fogFar; scene.fog = this.fog; scene.background = null;
    // ---- the TV screen and the light it throws ----
    const tvc = new THREE.Color(Math.min(2.6, tv[0] * 1.2), Math.min(2.6, tv[1] * 1.2), Math.min(2.6, tv[2] * 1.2));
    this.tvScreen.color.copy(tvc).multiplyScalar(1.4);
    const film = s.light === "film" ? 1 : 0, glowOp = t < ls("bc1") ? 0.55 : 0.4;
    for (const m of [this.ceilGlow, this.wallGlow, this.floorGlow]) { m.color.setRGB(tv[0], tv[1], tv[2]); m.opacity = glowOp * (0.75 + 0.25 * tv[2]); }
    void film;
    // ---- Part 2 world state: porch light out, number twelve dark and shut, the bolt thrown ----
    this.lantern.color.set("#ffc477").multiplyScalar(0.12); this.lanternGlow.opacity = 0; this.outside.getObjectByName("lanternPool")!.visible = false;
    const T = this.t12, off = "#0b1020";
    T.upper.color.set(off); T.lower.color.set(off); T.entry.color.set(off); T.leaf.rotation.y = 0; T.rect.visible = false; (T.pool.material as THREE.MeshBasicMaterial).opacity = 0;
    this.nbr.forEach((m, k) => m.color.set("#27375f").multiplyScalar(0.7 + 0.4 * hh(k * 3 + Math.floor(t * 0.6) * 0.3)));
    const gust = 0.6 + 0.4 * Math.sin(t * 0.7) * Math.sin(t * 0.23 + 1);
    for (const w of this.sway) { w.g.rotation.z = 0.016 * gust * Math.sin(t * 1.7 + w.ph); w.g.rotation.x = 0.01 * gust * Math.sin(t * 1.3 + w.ph * 1.7); }
    this.bolt.rotation.x = 0.5 * Math.PI; this.bolt.position.x = LOCK[0] + 0.03;
    this.feet.forEach((m) => { m.visible = false; }); this.gapLight.color.set("#9db6e8").multiplyScalar(1.5);
    this.phoneScreen.color.set("#05060a"); this.dust.visible = false;
    // ---- the cellar door in the living room opens on the dark stairs ----
    this.cdoor.rotation.y = 1.55 * smooth((t - ls("dooropen")) / 0.5);
    // ---- the basement window and its curtain ----
    const breeze = smooth((t - ls("breeze")) / 1.2) * 0.9 + 0.1, reveal = smooth((t - ls("reveal")) / 0.35);
    const shiver = [ls("scr1"), ls("scr2"), ls("scr3")].reduce((m, c) => Math.max(m, t >= c && t < c + 0.35 ? 1 - (t - c) / 0.35 : 0), 0) * Math.sin(t * 90) * 0.008;
    { const g0 = ls("grin"), gm = this.halo.material as THREE.MeshBasicMaterial, near = Math.min(1, Math.max(0, (t - g0) / 5)), v = Math.min(1, Math.max(0, (t - ls("vote")) / 12));
      gm.opacity = smooth((t - g0) / 0.9) * (0.5 + 0.3 * near) * (0.92 + 0.08 * Math.sin(t * 2.1));
      this.halo.position.set(BX + 4.6 - 0.8 * near - 0.4 * v, 1.5 + 0.03 * Math.sin(t * 0.8), -1.0 + 0.08 * Math.sin(t * 0.5));
      this.mist.forEach((m, k) => { (m.material as THREE.MeshBasicMaterial).opacity = 0.27 + 0.05 * Math.sin(t * 0.6 + k * 2); m.position.z = 0.12 * Math.sin(t * 0.3 + k * 1.7); m.visible = s.stage === "cellar" || s.stage === "vote"; }); }
    this.upSash.rotation.z = -1.05 + 0.04 * Math.sin(t * 1.1); this.lowSash.rotation.z = reveal * 1.25 + shiver;
    { const pos = this.curtain.geometry.attributes.position.array as Float32Array, y1 = BWIN.y1 + 0.1;
      for (let k = 0; k < pos.length / 3; k++) {
        const vy = (y1 - this.curtain0[k * 3 + 1]) / 1.05, zc = this.curtain0[k * 3 + 2];
        pos[k * 3] = this.curtain0[k * 3] - breeze * 0.3 * vy * (0.55 + 0.45 * Math.sin(t * 2.3 + vy * 2.7 + zc * 5)) - 0.02 * vy;
        pos[k * 3 + 2] = zc + breeze * 0.06 * vy * Math.sin(t * 1.7 + vy * 4);
      }
      this.curtain.geometry.attributes.position.needsUpdate = true; this.curtain.geometry.computeVertexNormals(); }
    this.moon.color.set("#5f78bb").multiplyScalar(1.2 + 0.1 * Math.sin(t * 0.9)); this.moonGlow.opacity = 0.36 + 0.06 * Math.sin(t * 0.9 + 1); this.spill.opacity = 0.3 + 0.05 * Math.sin(t * 0.7);
    // ---- visibility by stage: the room and the street are both always there; only the sky/fog differ ----
    this.interior.visible = true; this.outside.visible = true;
    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const sx = sunDir.dot(right), light = Math.round(Math.atan2(-sunDir.y, sx) / (Math.PI / 4)) * (Math.PI / 4);
    let ai = 0, fi = 0;
    const used: Actor[] = [], fused: Fx[] = [];
    for (const p of castFor(s.id, t)) {
      const K = KIDS[p.kid], sc2 = K.scale, d = cam.position.distanceTo(V(p.p[0], p.p[1] + 1.1, p.p[2])) / sc2;
      const [w, h, k] = tier(d), blink = blinkAt(f, K.seed * 13);
      let view = p.view, mirror = false, fs = 1;
      if (p.heading) {
        const tx = cam.position.x - p.p[0], tz = cam.position.z - p.p[2], tl = Math.hypot(tx, tz) || 1;
        const hl = Math.hypot(p.heading[0], p.heading[1]) || 1, cth = (tx * p.heading[0] + tz * p.heading[1]) / (tl * hl);
        if (view === "auto") view = cth > 0.57 ? "front" : cth < -0.57 ? "back" : "side";
        mirror = (p.heading[0] * right.x + p.heading[1] * right.z) < 0;
        fs = Math.round(Math.sqrt(Math.max(0, 1 - cth * cth)) * 20) / 20;
      }
      const phase = p.dist !== undefined && p.stepLen ? q2((p.dist / (2 * p.stepLen)) % 1) : 0;
      let key: string, draw: (pen: Pen) => void;
      if (view === "side") {
        const so: SideOpts = { mode: "stand", ...p.so, talk: talkLevel(p.kid, f), phase, blink, light: mirror ? Math.PI - light : light, seed: K.seed, stride: q2((p.stepLen ?? 0.8) / 0.83 * Math.max(0.35, fs)) };
        key = `S|${p.kid}|${JSON.stringify(so)}`; draw = (pen) => bodySide(pen, K.o, so);
      } else {
        const fo: FrontOpts = { mode: "stand", ...p.fo, talk: talkLevel(p.kid, f), phase, blink: p.fo?.blink ?? blink, light, seed: K.seed, facing: 0, back: view === "back" || p.fo?.back };
        if (fo.back) { fo.blink = 0; fo.expr = "neutral"; }
        key = `F|${p.kid}|${JSON.stringify(fo)}`; draw = (pen) => bodyFront(pen, K.o, fo);
        mirror = false;
      }
      const a = this.actor(ai++);
      a.r = this.pool.req(key, w, h, k, draw);
      a.mesh.visible = true; a.mesh.position.set(...p.p);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.p[0], cam.position.z - p.p[2]), 0);
      a.mesh.scale.set(mirror ? -sc2 : sc2 * (view === "front" ? (p.sx ?? 1) : 1), sc2, sc2); a.mesh.castShadow = false;
      used.push(a);
      if (p.noBlob) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|#6a7090`, 128, 128, 1, (pen) => fxContact(pen, "#6a7090"));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(p.p[0], p.p[1] + 0.02, p.p[2]);
      e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(0.6 * sc2, 0.45 * sc2, 1);
      fused.push(e2);
    }
    // ---- the hand on the other side of the glass (shots 8-9): an ink-drawn card outside the pane, pressed flat ----
    if ((s.id === "scratch" || s.id === "hand") && t >= ls("handon") - 0.05 && t < ls("reveal")) {
      const e3 = this.fx(fi++), up = smooth((t - ls("handon")) / 0.35), slide = 0.03 * Math.sin((t - ls("handon")) * 2.2);
      e3.r = this.pool.req("palm", 512, 512, 1, (pen) => drawPalm(pen));
      e3.use(false); e3.mesh.visible = true; e3.mesh.position.set(BASE.x1 + 0.1, 1.0 + 0.5 * up + slide, 0.02); e3.mesh.rotation.set(0, -Math.PI / 2, 0); e3.mesh.scale.set(0.8, 0.8, 1);
      fused.push(e3);
    }
    for (let k = ai; k < this.actors.length; k++) this.actors[k].mesh.visible = false;
    for (let k = fi; k < this.fxs.length; k++) this.fxs[k].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}

/** an ink-drawn forearm in a green cardigan cuff and a hand pinching the thumb-turn; the card is 512 logical px for 0.5 m, lock at its centre */
const drawPalm = (pen: Pen) => {
  const skin = "#f5c9a0", sleeve = "#8a5a3c";
  pen.ol = 7;
  pen.line([[256, 520], [256, 380]], sleeve, 118);
  pen.poly([[176, 390], [160, 300], [196, 252], [316, 252], [352, 300], [336, 390], [296, 430], [216, 430]], skin);
  for (const [x0, y0, x1, y1, w] of [[196, 276, 176, 140, 34], [238, 262, 232, 100, 36], [280, 262, 288, 104, 36], [318, 280, 346, 150, 32]] as [number, number, number, number, number][]) pen.line([[x0, y0], [x1, y1]], skin, w);
  pen.line([[170, 360], [122, 322], [104, 290]], skin, 36);
};
const drawHand = (pen: Pen, ang: number, _fall: number) => {
  const skin = "#f5c9a0", sleeve = "#4f7a5a", cuff = "#3c5f46";
  pen.ol = 7;
  pen.rot = [ang, 256, 256, -110, -40];
  pen.line([[40, 500], [120, 420], [190, 340]], sleeve, 96);
  pen.line([[168, 362], [204, 326]], cuff, 104);
  pen.poly([[196, 322], [222, 276], [262, 250], [300, 262], [306, 296], [270, 330], [226, 352]], skin);
  pen.line([[268, 262], [292, 246], [312, 244]], skin, 26);
  pen.line([[276, 284], [304, 276], [322, 276]], skin, 24);
  pen.line([[258, 322], [286, 316], [306, 296]], skin, 26);
};
