// SNOW DAY world (v2): Maple Street in Pinewhistle and the hallway inside June's house, built in code (no downloads). Reuses the bridge template's
// look engine: two-tone world shading (shade.ts), lit flat character cards (cast.ts Actor/Pool + toon.ts), ink pass.
// update(f, cam, scene) poses everything for frame f (a pure function of f).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, tri } from "../bridge/build";
import { ctex, rep, roofHD } from "../bridge/paint";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Pen, bodyFront, bodySide, fxContact, Outfit, Expr, SKINS, FrontOpts, SideOpts } from "../bridge/toon";
import { GradeParams } from "../bridge/grade";
import { GRADE_DAY2, GRADE_GOLDEN2 } from "../bridge/grade";
import {
  FPS, V3, LightName, SHOTS, SNOWMEN, S1_LOOK_THEO, JUNE_HOUSE, THEO_HOUSE, PORCH, FIGURE, DRIVE_END, THEO_COAL,
  JUNE_YARD, THEO_TALK, PHONE_HELD, PHONE_AT, HALL, hall, LAMPS, camAt, shotAt, lightAt, lampAt, snowDirAt, ls, le, smooth, yawTo, walkAt, Walk,
  THEO_TO_SNOWMAN, THEO_RUN, JUNE_RUN, JUNE_WALK,
} from "./story";

// ---------------- light presets (ours: noon / dusk / night) ----------------
type C3 = [number, number, number];
type Preset = {
  az: number; el: number; lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  sky: string[]; skyE: number[]; fog: string; fogNear: number; fogFar: number; sunCol: string; sunI: number; sat: number;
  snow: string; grade: GradeParams;
};
const GRADE_NIGHT: GradeParams = {
  ky: [0, 0.075, 0.21, 0.48, 0.76, 0.92, 1],
  sat: [0.95, 1.08, 1.15],
  tintS: [0.035, -0.004], tintM: [0.018, 0], tintH: [-0.012, 0.01],
  vig: [0.32, 0.36],
};
export const SNOW_LIGHTS: Record<LightName, Preset> = {
  noon: {
    az: 70, el: 34,
    lit: [1.42, 1.38, 1.3], shade: [0.36, 0.42, 0.68], lift: [0.04, 0.05, 0.12], lambert: 0.3, sideK: 0.86, term: 0.2,
    charTint: [1.0, 0.96, 0.95], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.92, 1.0],
    sky: ["#d3e2f2", "#b9d2ee", "#8fb8e8", "#6c9fe0", "#4f86d6"], skyE: [0, 3, 8, 16, 40],
    fog: "#d6e4f2", fogNear: 40, fogFar: 320, sunCol: "#fff6ea", sunI: 2.6, sat: 1.06, snow: "#ffffff", grade: GRADE_DAY2,
  },
  dusk: {
    az: 115, el: 9,
    lit: [1.62, 1.0, 0.78], shade: [0.34, 0.27, 0.5], lift: [0.06, 0.04, 0.12], lambert: 0.3, sideK: 0.84, term: 0.1,
    charTint: [1.0, 0.82, 0.8], charShade: 0.86, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.98],
    sky: ["#ffb89c", "#f5a0a4", "#cf8fb4", "#8f7ab4", "#4f5c9e"], skyE: [0, 4, 10, 20, 42],
    fog: "#f0b4a8", fogNear: 45, fogFar: 300, sunCol: "#ffb08a", sunI: 4.5, sat: 1.12, snow: "#ffe8f0", grade: GRADE_GOLDEN2,
  },
  night: {
    az: -45, el: 32,
    lit: [0.5, 0.6, 1.0], shade: [0.1, 0.12, 0.28], lift: [0.03, 0.04, 0.11], lambert: 0.3, sideK: 0.84, term: 0.15,
    charTint: [0.66, 0.72, 0.98], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.75, 0.8, 1.0],
    sky: ["#34467e", "#2a3a6e", "#1f2c5a", "#172248", "#101839"], skyE: [0, 3, 9, 18, 40],
    fog: "#2c3b6a", fogNear: 25, fogFar: 190, sunCol: "#b9c8ff", sunI: 1.6, sat: 1.0, snow: "#c9d6ff", grade: GRADE_NIGHT,
  },
  // inside June's house at night: one warm lamp, deep shadows
  hall: {
    az: 135, el: 28,
    lit: [1.3, 0.98, 0.7], shade: [0.3, 0.22, 0.3], lift: [0.05, 0.035, 0.05], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.86, 0.74], charShade: 0.84, charGrad: 0.1, bodyGrad: 0.24, sideTint: [0.88, 0.82, 0.92],
    sky: ["#34467e", "#2a3a6e", "#1f2c5a", "#172248", "#101839"], skyE: [0, 3, 9, 18, 40],
    fog: "#2a2228", fogNear: 80, fogFar: 400, sunCol: "#ffc58a", sunI: 2.0, sat: 1.04, snow: "#ffffff", grade: GRADE_GOLDEN2,
  },
};
const L3 = (a: C3, b: C3, t: number): C3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const LN = (a: number, b: number, t: number) => a + (b - a) * t;
const LC = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export const blendPreset = (a: Preset, b: Preset, t: number): Preset => t <= 0 ? a : t >= 1 ? b : ({
  az: LN(a.az, b.az, t), el: LN(a.el, b.el, t), lit: L3(a.lit, b.lit, t), shade: L3(a.shade, b.shade, t), lift: L3(a.lift, b.lift, t),
  lambert: LN(a.lambert, b.lambert, t), sideK: LN(a.sideK, b.sideK, t), term: LN(a.term, b.term, t),
  charTint: L3(a.charTint, b.charTint, t), charShade: LN(a.charShade, b.charShade, t), charGrad: LN(a.charGrad, b.charGrad, t),
  bodyGrad: LN(a.bodyGrad, b.bodyGrad, t), sideTint: L3(a.sideTint, b.sideTint, t),
  sky: a.sky.map((c, i) => LC(c, b.sky[i], t)), skyE: a.skyE.map((e, i) => LN(e, b.skyE[i], t)),
  fog: LC(a.fog, b.fog, t), fogNear: LN(a.fogNear, b.fogNear, t), fogFar: LN(a.fogFar, b.fogFar, t),
  sunCol: LC(a.sunCol, b.sunCol, t), sunI: LN(a.sunI, b.sunI, t), sat: LN(a.sat, b.sat, t), snow: LC(a.snow, b.snow, t), grade: a.grade,
});
export const presetAt = (f: number) => { const [a, b, t] = lightAt(f); return { P: blendPreset(SNOW_LIGHTS[a], SNOW_LIGHTS[b], t), a, b, t }; };

// ---------------- painted textures ----------------
const snowTex = () => ctex("snowGround", 1024, 1024, (g, r) => {
  g.fillStyle = "#f3f6fb"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { // soft drifts
    const x = r() * 1024, y = r() * 1024, rad = 30 + r() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(220,228,245,0.35)" : "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(190,205,235,${0.15 + r() * 0.2})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
});
const roadTex = () => ctex("snowRoad", 512, 1024, (g, r) => {
  g.fillStyle = "#dfe5ef"; g.fillRect(0, 0, 512, 1024);
  for (const cx of [120, 175, 337, 392]) { // tyre ruts
    g.fillStyle = "rgba(150,165,195,0.45)"; g.fillRect(cx - 14, 0, 28, 1024);
    for (let y = 0; y < 1024; y += 12) { g.fillStyle = "rgba(120,135,170,0.35)"; g.fillRect(cx - 12 + r() * 4, y, 20, 3); }
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(160,175,205,${0.1 + r() * 0.2})`; g.fillRect(r() * 512, r() * 1024, 3, 2); }
  g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(0, 0, 16, 1024); g.fillRect(496, 0, 16, 1024); // banked edges
});
const sidingTex = (col: string) => ctex("siding" + col, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = "rgba(40,25,40,0.22)"; g.fillRect(0, y + 28, 256, 4);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, y, 256, 5);
  }
});
const glowTex = () => ctex("glowPool", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,200,130,1)"); gr.addColorStop(0.4, "rgba(255,170,100,0.45)"); gr.addColorStop(1, "rgba(255,150,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const flakeTex = () => ctex("flake", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

const printTex = () => ctex("bootPrint", 64, 128, (g) => {
  g.clearRect(0, 0, 64, 128);
  const pr = (cx: number, cy: number, rx: number, ry: number, a: number) => { g.fillStyle = `rgba(40,50,90,${a})`; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  pr(32, 40, 22, 34, 0.55); pr(32, 98, 17, 22, 0.55);   // sole + heel
  pr(32, 40, 15, 26, 0.35); pr(32, 98, 11, 15, 0.35);   // pressed deeper in the middle
  for (let y = 16; y < 70; y += 9) { g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(14, y, 36, 3); } // tread
});
const wallpaperTex = () => ctex("wallpaper", 256, 256, (g, r) => {
  g.fillStyle = "#6f8a7c"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = "rgba(255,240,210,0.13)"; g.fillRect(x, 0, 10, 256); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,235,200,0.18)"; const x = (i % 8) * 32 + 21, y = Math.floor(i / 8) * 52 + 20 + r() * 4; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill(); }
});
const floorTex = () => ctex("woodFloor", 256, 512, (g, r) => {
  for (let x = 0; x < 256; x += 32) {
    for (let y = -r() * 300; y < 512; y += 300) { g.fillStyle = ["#8a5a3a", "#7d5034", "#93623f", "#86573a"][Math.floor(r() * 4)]; g.fillRect(x, y, 32, 300); g.fillStyle = "rgba(40,20,10,0.5)"; g.fillRect(x, y, 32, 3); }
    g.fillStyle = "rgba(40,20,10,0.45)"; g.fillRect(x, 0, 2, 512);
  }
});
const frostTex = () => ctex("frost", 128, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4a66b0"); gr.addColorStop(1, "#22346c");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(200,220,255,${0.05 + r() * 0.12})`; g.fillRect(r() * 128, r() * 512, 2, 2); }
});
/** a small, blurred figure seen through frosted glass (head and shoulders, about Theo's size) */
const shadowTex = () => ctex("frostShadow", 128, 512, (g) => {
  g.clearRect(0, 0, 128, 512); g.filter = "blur(9px)"; g.fillStyle = "rgba(8,10,24,0.9)";
  g.beginPath(); g.ellipse(64, 170, 30, 34, 0, 0, Math.PI * 2); g.fill();           // head
  g.beginPath(); g.moveTo(14, 520); g.quadraticCurveTo(12, 230, 64, 218); g.quadraticCurveTo(116, 230, 114, 520); g.fill(); // shoulders
  g.filter = "none";
});
const phoneTex = (lit: boolean) => ctex(lit ? "phoneLit" : "phoneOff", 256, 512, (g) => {
  g.fillStyle = lit ? "#1c2340" : "#07080d"; g.fillRect(0, 0, 256, 512);
  if (!lit) return;
  g.fillStyle = "rgba(255,255,255,0.92)"; g.beginPath(); g.roundRect(14, 150, 228, 150, 26); g.fill();
  g.fillStyle = "#1b1d26"; g.font = "bold 36px Arial"; g.fillText("June", 34, 200);
  g.font = "32px Arial"; g.fillText("did you get", 34, 244); g.fillText("home?", 34, 282);
  g.fillStyle = "rgba(255,255,255,0.7)"; g.font = "bold 64px Arial"; g.fillText("10:02", 52, 100);
});

// ---------------- houses ----------------
type HouseStyle = { wall: string; roof: string; trim: string; door: string };
const HOUSES: HouseStyle[] = [
  { wall: "#7fa7c9", roof: "#8f97a8", trim: "#f4efe6", door: "#c0353a" },  // June: blue clapboard, red door
  { wall: "#e2b25c", roof: "#b8644f", trim: "#f4efe6", door: "#2f5f6a" },  // mustard
  { wall: "#c9675a", roof: "#6f5a6e", trim: "#f4efe6", door: "#2f6a43" },  // barn red
  { wall: "#8fb38a", roof: "#8f97a8", trim: "#f4efe6", door: "#8c3b4a" },  // sage
  { wall: "#e9dcc2", roof: "#b8644f", trim: "#7a4f33", door: "#3f6fb5" },  // cream
  { wall: "#b79ac9", roof: "#6f5a6e", trim: "#f4efe6", door: "#e0a03a" },  // lilac
];
/** clapboard house facing local +z: walls, gable, roof under a thick snow cap, inset windows (glow at night), door, porch */
const buildHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, st: HouseStyle, glass: THREE.MeshBasicMaterial, porch = false) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const hw = w / 2, hd = d / 2, rh = d * 0.45, o = 0.45;
  const wall = lam("sid" + st.wall, () => ({ map: rep(sidingTex(st.wall), w / 3, h / 3) }));
  const wallS = lam("sidS" + st.wall, () => ({ map: rep(sidingTex(st.wall), d / 3, h / 3) }));
  const plain = lam("wallc" + st.wall, () => ({ color: st.wall }));
  const trim = lam("trim" + st.trim, () => ({ color: st.trim }));
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), wall, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), wall, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), wallS, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), wallS, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), plain, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), plain, m);
  const rm = lam("roofS" + st.roof, () => ({ map: roofHD(st.roof, true), side: THREE.DoubleSide }));
  b.add(quad(V(-hw - o, h - 0.3, hd + o), V(hw + o, h - 0.3, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), 2, 2), rm, m);
  b.add(quad(V(hw + o, h - 0.3, -hd - o), V(-hw - o, h - 0.3, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), 2, 2), rm, m);
  // snow cap: a thick slab on each slope (top face + eave edge), slightly short of the eaves so the roof colour shows
  const sn = lam("snowCap", () => ({ color: "#f6f8fc" }));
  const th = 0.32, e = 0.12;
  for (const s of [1, -1]) {
    const a0 = V(-hw - o + e, h - 0.22 + th, s * (hd + o - e)), a1 = V(hw + o - e, h - 0.22 + th, s * (hd + o - e));
    const r0 = V(-hw - o + e, h + rh + th, 0), r1 = V(hw + o - e, h + rh + th, 0);
    if (s > 0) b.add(quad(a0, a1, r1, r0), sn, m); else b.add(quad(a1, a0, r0, r1), sn, m);
    const d0 = a0.clone().setY(a0.y - th), d1 = a1.clone().setY(a1.y - th);
    if (s > 0) b.add(quad(d0, d1, a1, a0), sn, m); else b.add(quad(d1, d0, a0, a1), sn, m);
  }
  // trim: corner boards and eave fascia
  for (const [cx, cz] of [[-hw, hd], [hw, hd], [-hw, -hd], [hw, -hd]]) b.add(boxGeo(V(cx - 0.12, 0, cz - 0.12), V(cx + 0.12, h, cz + 0.12)), trim, m);
  b.add(boxGeo(V(-hw - 0.1, -0.05, -hd - 0.1), V(hw + 0.1, 0.5, hd + 0.1)), lam("found", () => ({ color: "#9a95a3" })), m);
  // chimney with a snow cap
  b.add(boxGeo(V(hw * 0.5 - 0.45, h + rh * 0.4, -hd * 0.3 - 0.45), V(hw * 0.5 + 0.45, h + rh + 1.2, -hd * 0.3 + 0.45)), lam("chimB", () => ({ color: "#a8574a" })), m);
  b.add(boxGeo(V(hw * 0.5 - 0.5, h + rh + 1.2, -hd * 0.3 - 0.5), V(hw * 0.5 + 0.5, h + rh + 1.45, -hd * 0.3 + 0.5)), sn, m);
  // windows: two floors on the front, frames + glass (glass glows at night)
  const floors = h > 4 ? 2 : 1, n = Math.max(2, Math.floor(w / 2.6));
  for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, wx = -hw + u * w, wy = fl * 2.7 + 1.0;
    if (fl === 0 && Math.abs(wx) < 1.0) continue; // the door goes there
    b.add(boxGeo(V(wx - 0.62, wy - 0.1, hd), V(wx + 0.62, wy + 1.42, hd + 0.08)), trim, m);
    b.add(quad(V(wx - 0.5, wy, hd + 0.09), V(wx + 0.5, wy, hd + 0.09), V(wx + 0.5, wy + 1.3, hd + 0.09), V(wx - 0.5, wy + 1.3, hd + 0.09)), glass, m);
    b.add(boxGeo(V(wx - 0.04, wy, hd + 0.09), V(wx + 0.04, wy + 1.3, hd + 0.14)), trim, m); // mullion
    b.add(boxGeo(V(wx - 0.5, wy + 0.62, hd + 0.09), V(wx + 0.5, wy + 0.7, hd + 0.14)), trim, m);
    b.add(boxGeo(V(wx - 0.7, wy - 0.16, hd + 0.05), V(wx + 0.7, wy - 0.02, hd + 0.3)), sn, m); // snow on the sill
  }
  // side windows (glow too, seen down the street)
  for (const s of [-1, 1]) for (let fl = 0; fl < floors; fl++) {
    const wy = fl * 2.7 + 1.0, xx = s * (hw + 0.09);
    const a = V(xx, wy, s * 0.5), bb = V(xx, wy, -s * 0.5);
    b.add(quad(a, bb, bb.clone().setY(wy + 1.3), a.clone().setY(wy + 1.3)), glass, m);
    b.add(boxGeo(V(xx - 0.08, wy - 0.1, -0.62), V(xx + 0.08, wy + 1.42, 0.62)), trim, m);
  }
  // door
  b.add(boxGeo(V(-0.55, 0.45, hd), V(0.55, 2.55, hd + 0.08)), lam("door" + st.door, () => ({ color: st.door })), m);
  b.add(boxGeo(V(-0.72, 0.45, hd), V(0.72, 2.7, hd + 0.05)), trim, m);
  if (porch) {
    b.add(boxGeo(V(-2.4, 0, hd), V(2.4, 0.3, hd + 1.4)), lam("deck", () => ({ color: "#9c7a5a" })), m);
    b.add(boxGeo(V(-2.4, 0.3, hd + 0.8), V(-1.0, 0.42, hd + 1.4)), sn, m);
    b.add(boxGeo(V(1.2, 0.3, hd + 0.9), V(2.4, 0.4, hd + 1.4)), sn, m);
    for (const px of [-2.3, 2.3]) b.add(boxGeo(V(px - 0.1, 0.3, hd + 1.25), V(px + 0.1, 2.9, hd + 1.45)), trim, m);
    b.add(boxGeo(V(-2.6, 2.9, hd), V(2.6, 3.05, hd + 1.6)), trim, m);
    b.add(boxGeo(V(-2.6, 3.05, hd), V(2.6, 3.3, hd + 1.6)), sn, m);
    b.add(boxGeo(V(-0.18, 2.62, hd + 0.08), V(0.18, 2.86, hd + 0.3)), glass, m); // porch light
    b.add(boxGeo(V(-0.9, 0, hd + 1.4), V(0.9, 0.16, hd + 1.85)), lam("snowCap", () => ({ color: "#f6f8fc" })), m); // snowed-over step
    b.add(boxGeo(V(-2.4, 0.3, hd + 0.15), V(-0.9, 0.36, hd + 0.8)), lam("snowCap", () => ({ color: "#f6f8fc" })), m);
  } else b.add(boxGeo(V(-1.0, 0, hd), V(1.0, 0.25, hd + 0.9)), lam("step", () => ({ color: "#a7a2ae" })), m);
};

// ---------------- trees, lamps, mountains ----------------
const pine = (b: Batch, x: number, z: number, h: number) => {
  const m = new THREE.Matrix4().makeTranslation(x, 0, z);
  const g = lam("pine", () => ({ color: "#2f6b52" })), sn = lam("snowCap", () => ({ color: "#f6f8fc" }));
  b.add(new THREE.CylinderGeometry(0.12 * h / 6, 0.18 * h / 6, h * 0.2, 8).translate(0, h * 0.1, 0), lam("bark", () => ({ color: "#6b4a36" })), m);
  for (let k = 0; k < 3; k++) {
    const y0 = h * (0.15 + k * 0.24), r = h * (0.36 - k * 0.09), hh = h * (0.42 - k * 0.06);
    b.add(new THREE.ConeGeometry(r, hh, 12).translate(0, y0 + hh / 2, 0), g, m);
    b.add(new THREE.ConeGeometry(r * 0.62, hh * 0.45, 12).translate(0, y0 + hh * 0.78, 0), sn, m);
  }
};
const bush = (b: Batch, x: number, z: number, s: number) =>
  b.add(new THREE.SphereGeometry(s, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.4, 0.8, 1), lam("snowCap", () => ({ color: "#f6f8fc" })), new THREE.Matrix4().makeTranslation(x, 0, z));

// ---------------- snowmen ----------------
const SNOWMAT = () => lam("snowman", () => ({ color: "#f8f9fd" }));
type Snowman = { g: THREE.Group; head: THREE.Group; eyes: THREE.Mesh[] };
/** three balls, stick arms; the head (+ coal eyes) is its own group so it can turn */
const makeSnowman = (h: number, eyes: boolean): Snowman => {
  const g = new THREE.Group(), sm = SNOWMAT(), stick = lam("stick", () => ({ color: "#6b4a36" }));
  const rs = [0.5, 0.37, 0.27].map((r) => r * h);
  let y = 0;
  const head = new THREE.Group();
  rs.forEach((r, i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), sm);
    s.scale.set(1, i === 0 ? 0.88 : 0.92, 1);
    y += i === 0 ? r * 0.85 : r * 0.85 + rs[i - 1] * 0.75;
    s.castShadow = true; s.receiveShadow = true;
    if (i < 2) { s.position.y = y; g.add(s); } else { head.position.y = y; head.add(s); }
  });
  for (const sgn of [-1, 1]) { // stick arms out to the sides (local x), pointing slightly up
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * h + 0.01, 0.03 * h + 0.01, 0.75 * h, 6), stick);
    const yy = rs[0] * 0.85 * 2 + rs[1] * 0.4;
    a.position.set(sgn * (rs[1] + 0.3 * h), yy + 0.12 * h, 0); a.rotation.z = sgn * -1.05; a.castShadow = true; g.add(a);
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * h + 0.006, 0.016 * h + 0.008, 0.22 * h, 5), stick);
    tw.position.set(sgn * (rs[1] + 0.55 * h), yy + 0.36 * h, 0); tw.rotation.z = sgn * -0.3; g.add(tw);
  }
  const ev: THREE.Mesh[] = [];
  if (eyes) {
    const coal = lam("coal", () => ({ color: "#1d1a22" }));
    for (const sgn of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.034 * h + 0.007, 10, 8), coal);
      e.position.set(sgn * rs[2] * 0.36, rs[2] * 0.18, rs[2] * 0.9); e.scale.z = 0.6; e.visible = false; head.add(e); ev.push(e);
    }
  }
  g.add(head);
  return { g, head, eyes: ev };
};

// ---------------- the cast ----------------
type Kid = { o: Outfit; scale: number; seed: number };
const KIDS: Record<"june" | "theo", Kid> = {
  june: { o: { jacket: "#d9473f", pants: "#2e3d66", boots: "#4a3020", hat: "cap", cap: "#f2c84a", hair: "#4a2c1e", build: "kid", skin: SKINS[0] }, scale: 1.0, seed: 3 },
  theo: { o: { jacket: "#3f8f5a", pants: "#3b3f52", boots: "#2b2230", hat: "cap", cap: "#2f5fb5", hair: "#2a1d18", build: "kid", skin: SKINS[1] }, scale: 1.04, seed: 5 },
};
/** view "auto" picks front / back / side from the heading against the camera (like the bridge template's viewOf) */
type Pose = {
  kid: "june" | "theo"; p: V3; view: "front" | "back" | "side" | "auto"; heading?: [number, number];
  fo?: FrontOpts; so?: SideOpts; dist?: number; stepLen?: number; noBlob?: boolean;
};
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const hh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/** 4-frame blinks every 1.5-3.5 s */
const blinkAt = (f: number, seed: number) => {
  let s = Math.round(20 * hh(seed));
  for (let n = 0; s <= f && n < 200; n++) { const k = f - s; if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k]; s += Math.round(45 + 60 * hh(seed * 31 + n)); }
  return 0;
};
const q2 = (x: number) => Math.round(x * 100) / 100;
/** pushing a hand forward at time tc: 0 -> 1 -> back */
const pushAt = (t: number, tc: number) => smooth((t - (tc - 0.42)) / 0.38) * (1 - smooth((t - (tc + 0.18)) / 0.35));
/** walker pose along a path (jog / run / walk), auto view */
const walker = (kid: "june" | "theo", w: Walk, t: number, stepLen: number, expr: Expr, stand?: Partial<Pose>): Pose => {
  const a = walkAt(w, t);
  if (!a.moving && a.done && stand) return { kid, p: a.p, view: "front", heading: a.dir, fo: { mode: "stand", expr }, ...stand };
  return { kid, p: a.p, view: "auto", heading: a.dir, dist: a.dist, stepLen, fo: { mode: "march", expr, lift: 70 }, so: { mode: "march", expr } };
};

/** who stands where, per stage */
const castFor = (stage: string, shot: string, t: number): Pose[] => {
  const juneHead = (t: number) => {  // she is looking down at the phone while each message is up
    const m1 = smooth((t - ls("mom1") + 0.35) / 0.3) * (1 - smooth((t - le("mom1") - 0.1) / 0.3));
    const m2 = smooth((t - ls("mom2") + 0.3) / 0.25) * (1 - smooth((t - le("mom2") - 0.1) / 0.3));
    return Math.max(m1, m2);
  };
  switch (stage) {
    case "talk": {  // June at the kerb with her phone; Theo across the road, then walking over to the snowman
      const down = juneHead(t);
      const june: Pose = { kid: "june", p: JUNE_YARD, view: "front", heading: [-1, 0.15],
        fo: { mode: "stand", expr: t > ls("j1") - 0.2 ? "nervous" : "neutral", headTilt: q2(0.5 * down), look: q2(-0.8 * (1 - down)) } };
      const a = walkAt(THEO_TO_SNOWMAN, t);
      if (t < THEO_TO_SNOWMAN.t0) return [june, { kid: "theo", p: THEO_TALK, view: "front", heading: [1, -0.2],
        fo: { mode: "stand", expr: t > ls("t1") - 0.2 ? "grin" : "neutral", look: 0.6 } }];
      if (!a.done) return [june, walker("theo", THEO_TO_SNOWMAN, t, 0.6, "grin")];
      // he crouches to the snow and picks the coal up
      const pick = smooth((t - (ls("coal1") - 1.1)) / 0.45) * (1 - smooth((t - (ls("coal1") - 0.35)) / 0.3));
      return [june, { kid: "theo", p: THEO_COAL, view: "side", heading: [SNOWMEN[0].p[0] - THEO_COAL[0], SNOWMEN[0].p[2] - THEO_COAL[2]],
        so: { mode: "push", pose: q2(pick), hand: [470, 930], expr: "grin" } }];
    }
    case "coal": {  // the two eyes go in; from 'phone2' on, June is reading the second message behind him
      const done = t > ls("coal2") + 0.2;
      const down = juneHead(t);
      const june: Pose = { kid: "june", p: JUNE_YARD, view: "front", heading: [-1, 0.15],
        fo: { mode: "stand", expr: t > ls("mom2") ? "shock" : "nervous", headTilt: q2(0.5 * down), look: q2(-0.8 * (1 - down)),
          wave: t > ls("j2") - 0.2 ? q2(smooth((t - ls("j2") + 0.2) / 0.3)) : undefined } };
      const pose = Math.max(pushAt(t, ls("coal1")), pushAt(t, ls("coal2")));
      const theo: Pose = { kid: "theo", p: THEO_COAL, view: "side", heading: [SNOWMEN[0].p[0] - THEO_COAL[0], SNOWMEN[0].p[2] - THEO_COAL[2]],
        so: { mode: "push", pose: q2(pose), hand: [560, 355], expr: done ? "grin" : "whistle" } };
      return shot === "phone2" || shot === "tellhim" ? [june, theo] : [theo];
    }
    case "run": {  // both of them: June cuts to her own door and gets there, Theo keeps going and does not
      const out: Pose[] = [];
      const j = walkAt(JUNE_RUN, t);
      out.push(j.done
        ? { kid: "june", p: j.p, view: "front", heading: [-0.3, 1], fo: { mode: "stand", expr: "shock", look: -0.5 } }
        : walker("june", JUNE_RUN, t, 0.8, "shock"));
      if (t < ls("gone")) out.push(walker("theo", THEO_RUN, t, 0.85, "shock"));
      return out;
    }
    case "hall": {
      if (shot === "walk" || shot === "lock") {
        const a = walkAt(JUNE_WALK, t);
        if (!a.done) return [walker("june", JUNE_WALK, t, 0.5, "nervous")];
        const reach = smooth((t - (JUNE_WALK.t0 + 1.9)) / 0.5) * (1 - smooth((t - ls("theotext") - 0.1) / 0.25));
        return [{ kid: "june", p: a.p, view: "side", heading: [0.35, -1], so: { mode: "push", pose: q2(0.15 + 0.5 * reach), hand: [500, 470], expr: t > ls("theotext") ? "shock" : "nervous" } }];
      }
      return [{ kid: "june", p: hall(-1.32, 0.2, 4.45), view: "front", noBlob: true,
        fo: { mode: "sit", expr: t > ls("k1") + 0.1 ? "shock" : "nervous", look: t > ls("k1") + 0.05 ? -0.8 : 0.1 } }];
    }
    case "porch": return [{ kid: "theo", p: FIGURE, view: "back", fo: { mode: "stand", back: true } }];
    default: return [];
  }
};

// ---------------- the world ----------------
type Lamp = { glass: THREE.MeshBasicMaterial; pool: THREE.MeshBasicMaterial };
export class SnowWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#d6e4f2", 40, 320);
  private houseGlass: { m: THREE.MeshBasicMaterial; who: "june" | "theo" | "other"; order: number }[] = [];
  private lamps: Lamp[] = [];
  private homePools: THREE.MeshBasicMaterial;
  private snowmen: Snowman[] = [];
  private sway: { g: THREE.Group; ph: number }[] = [];
  private prints: { m: THREE.Mesh; t: number }[] = [];
  private printMat: THREE.MeshBasicMaterial;
  private phone: THREE.Group; private phoneScreen: THREE.MeshBasicMaterial; private phoneGlow: THREE.Mesh;
  private jPhone!: THREE.Group; private jScreen!: THREE.MeshBasicMaterial; private jGlow!: THREE.Mesh;
  private interior = new THREE.Group();
  private knob!: THREE.Mesh; private frostShadow!: THREE.Mesh; private hallPhone!: THREE.MeshBasicMaterial; private lampShade!: THREE.MeshBasicMaterial;
  private flakes: THREE.Points; private flakeBase: Float32Array; private flakeMat: THREE.PointsMaterial;
  private snowAcc: number[] = [0];
  private groundMat: THREE.MeshLambertMaterial;

  constructor() {
    const R = this.root;
    // ---- sky dome (5 stops by elevation, tone-map inverted) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
    this.sun = new THREE.DirectionalLight("#fff6ea", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    // ---- ground, road, driveway (June's front walk stays under smooth snow) ----
    const b = new Batch();
    this.groundMat = lam("snowGround", () => ({ map: rep(snowTex(), 60, 60) }));
    b.add(quad(V(-300, 0, 300), V(300, 0, 300), V(300, 0, -300), V(-300, 0, -300)), this.groundMat);
    b.add(quad(V(-3.6, 0.012, 200), V(3.6, 0.012, 200), V(3.6, 0.012, -200), V(-3.6, 0.012, -200), 1, 40), lam("snowRoad", () => ({ map: roadTex() })));
    b.add(quad(V(3.6, 0.014, -2.0), V(8.0, 0.014, -2.0), V(8.0, 0.014, -4.6), V(3.6, 0.014, -4.6), 1, 1), lam("drive", () => ({ color: "#cdd5e4" })));
    const bank = lam("snowCap", () => ({ color: "#f6f8fc" }));
    for (let z = -150; z < 150; z += 3.2) for (const s of [-1, 1]) {
      if (s > 0 && Math.abs(z + 1.6) < 4) continue; // June's driveway + walk
      b.add(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.75, 0.22 + 0.1 * hh(z * 3 + s), 2.3), bank,
        new THREE.Matrix4().makeTranslation(s * 4.1, 0, z + 0.4 * hh(z)));
    }
    for (const z of [-1.05, 1.05]) // low ridges either side of June's buried front walk
      b.add(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.3, 0.1, 0.22), bank, new THREE.Matrix4().makeTranslation(5.0, 0, z));
    // ---- houses, each with its own window glass so they can light one by one ----
    const glass = (who: "june" | "theo" | "other") => {
      const m = new THREE.MeshBasicMaterial({ color: "#5b6f96" });
      this.houseGlass.push({ m, who, order: hh(this.houseGlass.length * 7 + 3) }); return m;
    };
    buildHouse(b, JUNE_HOUSE[0], JUNE_HOUSE[2], -Math.PI / 2, 10, 8, 5.4, HOUSES[0], glass("june"), true);
    buildHouse(b, THEO_HOUSE[0], THEO_HOUSE[2], Math.PI / 2, 9, 8, 5.4, HOUSES[2], glass("theo"));
    let k = 1;
    for (const z of [-64, -48, -32, -16, 16, 32, 48, 64]) buildHouse(b, 12.5, z, -Math.PI / 2, 9 + (k % 2), 8, k % 3 ? 5.4 : 3.6, HOUSES[(k++ % 5) + 1], glass("other"));
    for (const z of [-64, -48, -32, 0, 16, 32, 48, 64]) buildHouse(b, -12.5, z, Math.PI / 2, 9 + (k % 2), 8, k % 3 ? 5.4 : 3.6, HOUSES[(k++ % 5) + 1], glass("other"));
    // ---- trees: far ones batched, near ones their own groups so they sway ----
    for (let i = 0; i < 70; i++) {
      const z = -110 + i * 3.3, s = i % 2 ? 1 : -1, x = s * (21 + 9 * hh(i + 3));
      pine(b, x, z + 2 * hh(i + 9), 6 + 5 * hh(i + 1));
      if (i % 3 === 0) pine(b, s * (34 + 12 * hh(i + 5)), z, 8 + 6 * hh(i + 7));
    }
    const near: [number, number, number][] = [];
    for (const z of [-56, -40, -24, -8, 8, 24, 40, 56]) { near.push([9.2, z, 4.5 + 2 * hh(z)], [-9.2, z + 3, 4 + 2 * hh(z + 1)]); }
    near.push([-8.4, 13.5, 5.2], [-7.6, -12.5, 4.6]);
    near.forEach(([x, z, h], i) => {
      const tb = new Batch(), g = new THREE.Group(); pine(tb, 0, 0, h); tb.build(g); g.position.set(x, 0, z); R.add(g); this.sway.push({ g, ph: hh(i + 40) * 6 });
    });
    for (const [x, z] of [[8.6, 4.6], [8.6, -6.0], [-8.6, -12], [-8.6, -20], [8.8, 12], [-8.8, 4]]) bush(b, x, z, 0.8);
    const mt = lam("mountain", () => ({ color: "#e6ecf7" }));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.2, d = 760 + 120 * hh(i), hgt = 90 + 90 * hh(i + 2);
      b.add(new THREE.ConeGeometry(hgt * 1.6, hgt, 7).translate(0, hgt / 2 - 10, 0), mt, new THREE.Matrix4().makeTranslation(Math.cos(a) * d, 0, Math.sin(a) * d));
    }
    // ---- street lamps: each its own glass + light pool, so they strike one at a time ----
    const iron = lam("iron", () => ({ color: "#2b2f3a" }));
    const poolGeo = new THREE.PlaneGeometry(7.5, 7.5).rotateX(-Math.PI / 2);
    for (const [x, zz] of LAMPS) {
      const s = Math.sign(x);
      const lg = new THREE.MeshBasicMaterial({ color: "#8a8f9e" });
      const pl = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const m = new THREE.Matrix4().makeTranslation(x, 0, zz);
      b.add(new THREE.CylinderGeometry(0.09, 0.13, 4.2, 8).translate(0, 2.1, 0), iron, m);
      b.add(boxGeo(V(-s * 0.9, 4.1, -0.06), V(0, 4.22, 0.06)), iron, m);
      b.add(new THREE.CylinderGeometry(0.22, 0.32, 0.45, 8).translate(-s * 0.9, 3.85, 0), lg, m);
      b.add(new THREE.ConeGeometry(0.42, 0.3, 8).translate(-s * 0.9, 4.2, 0), iron, m);
      const pm = new THREE.Mesh(poolGeo, pl); pm.position.set(x - s * 0.9, 0.03, zz); pm.layers.set(NOINK); pm.renderOrder = 2; R.add(pm);
      this.lamps.push({ glass: lg, pool: pl });
    }
    // warm pools under June's windows and porch light (night)
    this.homePools = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    for (const [x, y, z, s] of [[7.0, 0.035, 0.6, 5], [6.4, 0.035, -3.0, 4], [6.4, 0.035, 3.8, 4], [7.2, 0.33, 0.0, 3.2]] as [number, number, number, number][]) {
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), this.homePools); pm.position.set(x, y, z); pm.layers.set(NOINK); pm.renderOrder = 2; R.add(pm);
    }
    b.build(R);

    // ---- snowmen: S1 (coal eyes), S2, S3, S4 (the fourth) ----
    SNOWMEN.forEach((s, i) => { const sm = makeSnowman(s.h * 0.95, i === 0); sm.g.position.set(...s.p); sm.g.rotation.y = s.yaw; this.snowmen.push(sm); R.add(sm.g); });
    const s4 = makeSnowman(0.95, false); this.snowmen.push(s4); R.add(s4.g);

    // ---- footprints: Theo's jog in at noon, his sprint at dusk (each print appears as the foot lands) ----
    this.printMat = new THREE.MeshBasicMaterial({ map: printTex(), transparent: true, depthWrite: false, color: "#ffffff",
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const pgeo = new THREE.PlaneGeometry(0.13, 0.27).rotateX(-Math.PI / 2);
    const lay = (w: Walk, stride: number, len: number) => {
      const L = (() => { let s = 0; for (let i = 1; i < w.pts.length; i++) s += Math.hypot(w.pts[i][0] - w.pts[i - 1][0], w.pts[i][2] - w.pts[i - 1][2]); return s; })();
      let side = 1;
      for (let d = 0.25; d <= L - 0.05; d += stride) {
        const a = walkAt(w, w.t0 + d / w.speed), nx = -a.dir[1], nz = a.dir[0];
        const m = new THREE.Mesh(pgeo, this.printMat);
        m.position.set(a.p[0] + nx * 0.09 * side, 0.02, a.p[2] + nz * 0.09 * side);
        m.rotation.y = Math.atan2(a.dir[0], a.dir[1]) + 0.12 * (hh(d * 13) - 0.5); m.scale.set(1, 1, len);
        m.layers.set(NOINK); m.renderOrder = 1; R.add(m); this.prints.push({ m, t: w.t0 + d / w.speed });
        side = -side;
      }
      return L;
    };
    lay(THEO_TO_SNOWMAN, 0.6, 1.0);
    lay(THEO_RUN, 0.85, 1.25);
    lay(JUNE_RUN, 0.8, 1.1);

    // ---- Theo's phone, face up in the last footprint ----
    this.phone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.012, 0.17), lam("phoneBody", () => ({ color: "#22252e" })));
    this.phoneScreen = new THREE.MeshBasicMaterial({ map: phoneTex(false) });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.076, 0.155).rotateX(-Math.PI / 2), this.phoneScreen); scr.position.y = 0.0065;
    this.phoneGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: "#9fb4ff", fog: false }));
    this.phoneGlow.position.y = -0.004; this.phoneGlow.layers.set(NOINK);
    this.phone.add(body, scr, this.phoneGlow); this.phone.position.set(...PHONE_AT); this.phone.rotation.y = 0.5; R.add(this.phone);
    // ---- June's own phone, held up while she reads each message ----
    this.jPhone = new THREE.Group();
    const jb = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.145, 0.011), lam("phoneBody", () => ({ color: "#22252e" })));
    this.jScreen = new THREE.MeshBasicMaterial({ map: phoneTex(true) });
    const js = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.132), this.jScreen); js.position.z = 0.0062;
    this.jGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55),
      new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: "#bcd0ff", fog: false }));
    this.jGlow.position.z = 0.012; this.jGlow.layers.set(NOINK);
    this.jPhone.add(jb, js, this.jGlow); this.jPhone.position.set(...PHONE_HELD); this.jPhone.rotation.set(-0.5, 0.25, 0.08); R.add(this.jPhone);

    // ---- the hallway inside June's house ----
    this.buildHall();
    R.add(this.interior);

    // ---- falling snow ----
    const N = 7000; this.flakeBase = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { this.flakeBase[i * 3] = hh(i + 0.1) * 60 - 30; this.flakeBase[i * 3 + 1] = hh(i + 0.2) * 24; this.flakeBase[i * 3 + 2] = hh(i + 0.3) * 60 - 30; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.flakeMat = new THREE.PointsMaterial({ map: flakeTex(), size: 0.075, sizeAttenuation: true, transparent: true, depthWrite: false, color: "#ffffff", fog: true });
    this.flakes = new THREE.Points(g, this.flakeMat); this.flakes.frustumCulled = false; this.flakes.layers.set(NOINK); R.add(this.flakes);
  }

  /** hallway, local frame: door wall at z = 0 (door x -0.5..0.5, frosted side window x 0.68..1.08), room to +z.
   *  Stairs on the left rise toward the door; side table + lamp and a clock on the right. */
  private buildHall() {
    const b = new Batch(), W = 1.8, D = 6.4, Ht = 2.9, m = new THREE.Matrix4().makeTranslation(...HALL);
    const wall = lam("hallWall", () => ({ map: rep(wallpaperTex(), 3, 2) })), wood = lam("hallFloor", () => ({ map: rep(floorTex(), 2, 3) }));
    const trim = lam("hallTrim", () => ({ color: "#efe6d6" })), ceil = lam("hallCeil", () => ({ color: "#d9cdb8" })), stair = lam("stair", () => ({ color: "#7a4e33" }));
    b.add(quad(V(-W, 0, D), V(W, 0, D), V(W, 0, 0), V(-W, 0, 0)), wood, m);
    b.add(quad(V(-W, Ht, 0), V(W, Ht, 0), V(W, Ht, D), V(-W, Ht, D)), ceil, m);
    b.add(quad(V(-W, 0, 0), V(W, 0, 0), V(W, Ht, 0), V(-W, Ht, 0)), wall, m);           // door wall (faces +z)
    b.add(quad(V(W, 0, D), V(-W, 0, D), V(-W, Ht, D), V(W, Ht, D)), wall, m);           // back wall
    b.add(quad(V(-W, 0, D), V(-W, 0, 0), V(-W, Ht, 0), V(-W, Ht, D)), wall, m);         // left
    b.add(quad(V(W, 0, 0), V(W, 0, D), V(W, Ht, D), V(W, Ht, 0)), wall, m);             // right
    for (const [x0, x1, z0, z1] of [[-W, W, 0.01, 0.06], [-W, -W + 0.05, 0, D], [W - 0.05, W, 0, D]]) b.add(boxGeo(V(x0, 0, z0), V(x1, 0.16, z1)), trim, m); // skirting
    // door + frame + side window frame
    b.add(boxGeo(V(-0.5, 0, 0.0), V(0.5, 2.12, 0.07)), lam("door#c0353a", () => ({ color: "#c0353a" })), m);
    for (const [x0, y0, x1, y1] of [[-0.62, 2.1, 1.2, 2.24], [-0.62, 0, -0.5, 2.1], [0.5, 0, 0.68, 2.1], [1.08, 0, 1.2, 2.1], [0.68, 2.05, 1.08, 2.1], [0.68, 0, 1.08, 0.25]])
      b.add(boxGeo(V(x0, y0, 0), V(x1, y1, 0.09)), trim, m);
    for (const [y0, y1] of [[0.3, 0.95], [1.15, 1.95]]) b.add(boxGeo(V(-0.38, y0, 0.07), V(0.38, y1, 0.09)), lam("doorPanel", () => ({ color: "#a92e33" })), m);
    // stairs: ten steps rising toward the door, plus a banister
    for (let i = 0; i < 10; i++) b.add(boxGeo(V(-W, 0, 4.4 - 0.3 * i), V(-0.85, 0.19 * (i + 1), 4.7 - 0.3 * i)), stair, m);
    b.add(boxGeo(V(-0.95, 0, 4.62), V(-0.83, 1.15, 4.74)), stair, m);
    const rail = new THREE.CylinderGeometry(0.035, 0.035, Math.hypot(3.1, 1.9), 6).rotateX(Math.atan2(3.1, 1.9)).translate(-0.89, 1.0 + 0.95, 3.15);
    b.add(rail, stair, m);
    for (let i = 1; i < 10; i++) b.add(boxGeo(V(-0.91, 0.19 * (i + 1), 4.52 - 0.3 * i), V(-0.87, 0.19 * (i + 1) + 0.9, 4.56 - 0.3 * i)), trim, m);
    // rug, side table, picture, clock
    b.add(quad(V(-0.55, 0.005, 5.2), V(0.75, 0.005, 5.2), V(0.75, 0.005, 1.0), V(-0.55, 0.005, 1.0)), lam("rug", () => ({ color: "#7d3b4a" })), m);
    b.add(boxGeo(V(1.3, 0.75, 2.0), V(1.8, 0.8, 2.9)), stair, m);
    for (const [x, z] of [[1.35, 2.05], [1.75, 2.05], [1.35, 2.85], [1.75, 2.85]]) b.add(boxGeo(V(x - 0.025, 0, z - 0.025), V(x + 0.025, 0.75, z + 0.025)), stair, m);
    b.add(new THREE.CylinderGeometry(0.06, 0.09, 0.36, 10).translate(1.55, 0.98, 2.45), lam("lampBase", () => ({ color: "#3f5a7a" })), m);
    b.add(boxGeo(V(1.78, 1.45, 3.6), V(1.8, 2.05, 4.4)), lam("frame", () => ({ color: "#4a3324" })), m);
    b.add(boxGeo(V(1.77, 1.5, 3.66), V(1.79, 2.0, 4.34)), lam("painting", () => ({ color: "#c9a86a" })), m);
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24).rotateZ(Math.PI / 2).translate(1.78, 2.2, 5.2), lam("clockFace", () => ({ color: "#f2ead8" })), m);
    b.build(this.interior, false);
    // lamp shade (glows), knob, frosted window + the shadow behind it, June's phone on the stairs
    this.lampShade = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf8a").multiplyScalar(2.2) });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.24, 16, 1, true), this.lampShade); shade.position.set(...hall(1.55, 1.25, 2.45));
    this.knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), lam("brass", () => ({ color: "#d9b25a" }))); this.knob.position.set(...hall(0.36, 1.0, 0.11));
    const frost = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.8), new THREE.MeshBasicMaterial({ map: frostTex() })); frost.position.set(...hall(0.88, 1.15, 0.03));
    this.frostShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.8), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: 0 }));
    this.frostShadow.position.set(...hall(0.88, 1.15, 0.035)); this.frostShadow.layers.set(NOINK); frost.layers.set(NOINK);
    this.hallPhone = new THREE.MeshBasicMaterial({ color: "#0b0d14" });
    const hp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.16), this.hallPhone); hp.position.set(...hall(-1.05, 0.4, 4.25)); hp.rotation.y = 0.3;
    this.interior.add(shade, this.knob, frost, this.frostShadow, hp);
    this.interior.traverse((o) => { o.castShadow = false; });
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  /** snow travel (m) by frame f */
  private snowOffset(f: number) {
    while (this.snowAcc.length <= f) { const n = this.snowAcc.length; this.snowAcc.push(this.snowAcc[n - 1] + snowDirAt(n) * (1.1 / FPS)); }
    return this.snowAcc[f];
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, i = shotAt(f), s = SHOTS[i], { P } = presetAt(f), st = s.stage, inside = st === "hall";
    // ---- camera ----
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = inside ? 0.05 : 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // ---- light: sun / moon / lamp relative to the shot's mean view direction ----
    const k0 = s.keys[0][1], k1 = s.keys[s.keys.length - 1][1];
    let fx = (k0.look[0] - k0.pos[0]) + (k1.look[0] - k1.pos[0]), fz = (k0.look[2] - k0.pos[2]) + (k1.look[2] - k1.pos[2]);
    const fn = Math.hypot(fx, fz) || 1; fx /= fn; fz /= fn;
    const az = THREE.MathUtils.degToRad(P.az), el = THREE.MathUtils.degToRad(P.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    const sunDir = V(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 10, 14, 90);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02 * (Rr / 12);
    this.sun.castShadow = !inside;
    TONE.uLitCol.value.set(...P.lit); TONE.uShadeCol.value.set(...P.shade); TONE.uShadeLift.value.set(...P.lift);
    TONE.uLambert.value = P.lambert; TONE.uSideK.value = P.sideK; TONE.uTerm.value = P.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = P.sat;
    CHAR.uCharTint.value.set(...P.charTint); CHAR.uCharShade.value = P.charShade; CHAR.uGrad.value = P.charGrad;
    CHAR.uBodyGrad.value = P.bodyGrad; CHAR.uSideTint.value.set(...P.sideTint);
    const su = this.skyMat.uniforms;
    P.sky.forEach((h, k) => untone(h, su["c" + k].value));
    const e = P.skyE.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(P.fog, this.fog.color); this.fog.near = P.fogNear; this.fog.far = P.fogFar; scene.fog = this.fog; scene.background = null;
    // ---- streetlights (one by one), windows (house by house at night), home glow ----
    const warm = new THREE.Color("#ffb766");
    this.lamps.forEach((L, k) => {
      const on = lampAt(k, t);
      L.glass.color.set("#8a8f9e").lerp(warm.clone().multiplyScalar(6), on); L.pool.opacity = 0.75 * on;
    });
    const [la, lb, lt] = lightAt(f), lv = (n: LightName) => (n === "noon" ? 0 : n === "dusk" ? 0.4 : 1);
    const base = lv(la) + (lv(lb) - lv(la)) * lt;
    for (const h of this.houseGlass) {
      let w = base;
      if (t >= ls("run") && t < ls("inside")) w = t >= ls("run") + 0.4 + 0.5 * h.order ? 1 : 0.4; // light up one by one
      if (h.who === "june" && t >= ls("gone")) w = 1;
      if (h.who === "theo" && t >= ls("gone")) w = 0; // nobody home
      const col = h.who === "theo" && t >= ls("gone") ? new THREE.Color("#262c48") : new THREE.Color("#5b6f96").lerp(warm.clone().multiplyScalar(h.who === "june" ? 3.2 : 2.6), w * (h.who === "june" ? 1 : 0.85));
      h.m.color.copy(col);
    }
    this.homePools.opacity = t >= ls("gone") ? 0.75 : 0;
    // ---- trees sway in the gusts ----
    const gust = 0.6 + 0.4 * Math.sin(t * 0.7) * Math.sin(t * 0.23 + 1);
    for (const w of this.sway) { w.g.rotation.z = 0.016 * gust * Math.sin(t * 1.7 + w.ph); w.g.rotation.x = 0.01 * gust * Math.sin(t * 1.3 + w.ph * 1.7); }
    // ---- snowmen by stage ----
    const outside = !inside, S1 = this.snowmen[0], S4 = this.snowmen[3];
    const nightish = ["gone", "yard_night", "porch"].includes(st);
    for (const k of [1, 2]) this.snowmen[k].g.visible = outside;
    S1.g.visible = outside && st !== "gone";
    S1.g.position.set(...(st === "porch" ? PORCH : SNOWMEN[0].p));
    const toFigure = yawTo(PORCH, FIGURE);
    S1.g.rotation.y = st === "porch" ? toFigure : SNOWMEN[0].yaw;
    let headYaw = 0;
    const lookTheo = S1_LOOK_THEO - SNOWMEN[0].yaw;
    // once it has eyes it watches him: by the run its head has turned after him down the road
    if (st === "run" || st === "gone") headYaw = lookTheo;
    else if (st === "yard_night") headYaw = lookTheo * 0.65;
    else if (t > ls("hush")) headYaw = lookTheo * 0.3 * smooth((t - ls("hush")) / 1.2);
    if (st === "porch") { const toCam = Math.atan2(cam.position.x - PORCH[0], cam.position.z - PORCH[2]) - toFigure; headYaw = toCam * smooth((t - ls("headturn")) / 1.1); }
    S1.head.rotation.y = headYaw;
    S1.eyes[0].visible = t >= ls("coal1") + 0.05; S1.eyes[1].visible = t >= ls("coal2") + 0.05;
    S4.g.visible = outside && (["yard_night", "porch"].includes(st));  // nobody sees the fourth until she counts
    S4.g.position.set(...DRIVE_END); S4.g.rotation.y = yawTo(DRIVE_END, JUNE_HOUSE);
    // ---- footprints, phone ----
    const pc = new THREE.Color(P.shade[0] * 2.2, P.shade[1] * 2.2, P.shade[2] * 2.2);
    this.printMat.color.copy(pc);
    for (const p of this.prints) p.m.visible = outside && t >= p.t;
    this.phone.visible = outside && t >= ls("gone") - 0.05;  // his, face up where the prints stop
    const buzz = t >= ls("buzz1") ? 1 : 0;
    this.phoneScreen.map = phoneTex(buzz > 0); this.phoneScreen.color.setScalar(buzz ? 1.6 : 1);
    (this.phoneGlow.material as THREE.MeshBasicMaterial).opacity = buzz ? 0.55 + 0.1 * Math.sin(t * 9) : 0;
    this.phone.position.x = PHONE_AT[0] + (t >= ls("buzz1") && t < ls("buzz1") + 0.8 ? 0.003 * Math.sin(t * 160) : 0);
    // June's phone: up while each message is on screen, with a short buzz as it lands
    const up = (a: string) => smooth((t - ls(a) + 0.4) / 0.3) * (1 - smooth((t - le(a) - 0.15) / 0.3));
    const held = Math.max(up("mom1"), up("mom2"));
    this.jPhone.visible = outside && held > 0.02 && ["talk", "coal"].includes(st);
    const jbz = (t >= ls("mom1") && t < ls("mom1") + 0.5) || (t >= ls("mom2") && t < ls("mom2") + 0.5) ? 0.004 * Math.sin(t * 150) : 0;
    this.jPhone.position.set(PHONE_HELD[0] + jbz, PHONE_HELD[1] - 0.26 * (1 - held), PHONE_HELD[2]);
    this.jScreen.color.setScalar(1.5); (this.jGlow.material as THREE.MeshBasicMaterial).opacity = 0.5 * held;
    // ---- the hallway ----
    this.interior.visible = inside;
    if (inside) {
      (this.frostShadow.material as THREE.MeshBasicMaterial).opacity = 0.85 * smooth((t - ls("k1") + 0.6) / 0.6);
      this.frostShadow.position.x = HALL[0] + 0.88 + 0.015 * Math.sin(t * 2.1);
      const r = t >= ls("rattle") && t < le("rattle") ? Math.sin((t - ls("rattle")) * 55) * 0.35 * (1 - (t - ls("rattle")) / (le("rattle") - ls("rattle"))) : 0;
      this.knob.rotation.z = r; this.knob.position.x = HALL[0] + 0.36 + 0.004 * r;
      const lit = (t >= ls("mom4") && t < ls("mom4") + 3) || t >= ls("theotext");
      this.hallPhone.color.set(lit ? "#9fb4ff" : "#0b0d14");
    }
    // ---- snow ----
    const dir = snowDirAt(f), off = this.snowOffset(f), pos = this.flakes.geometry.attributes.position.array as Float32Array;
    const N = pos.length / 3, cx = cam.position.x, cz = cam.position.z, by = Math.max(0, cam.position.y - 6);
    this.flakes.visible = outside && s.snow !== "none";
    for (let k = 0; k < N; k++) {
      const bx = this.flakeBase[k * 3], bz = this.flakeBase[k * 3 + 2];
      const sway = Math.sin(t * 0.9 + k) * 0.35 + gust * 0.25 * Math.sin(t * 0.5 + k * 0.1);
      pos[k * 3] = cx + ((((bx - cx + sway) % 60) + 90) % 60) - 30;
      pos[k * 3 + 2] = cz + ((((bz - cz) % 60) + 90) % 60) - 30;
      pos[k * 3 + 1] = by + ((((this.flakeBase[k * 3 + 1] - off) % 24) + 24) % 24);
    }
    this.flakes.geometry.attributes.position.needsUpdate = true;
    this.flakeMat.color.set(P.snow);
    this.flakeMat.opacity = s.snow === "light" ? 0.45 : 0.9;
    void dir; void nightish;
    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const sx = sunDir.dot(right), light = Math.round(Math.atan2(-sunDir.y, sx) / (Math.PI / 4)) * (Math.PI / 4);
    let ai = 0, fi = 0;
    const used: Actor[] = [], fused: Fx[] = [];
    for (const p of castFor(st, s.id, t)) {
      const K = KIDS[p.kid], sc2 = K.scale, d = cam.position.distanceTo(V(p.p[0], p.p[1] + 1.1, p.p[2])) / sc2;
      const [w, h, k] = tier(d), blink = blinkAt(f, K.seed * 13);
      // view: front / back / side (+ mirror) from the heading against the camera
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
        const so: SideOpts = { mode: "stand", ...p.so, phase, blink, light: mirror ? Math.PI - light : light, seed: K.seed, stride: q2((p.stepLen ?? 0.8) / 0.83 * Math.max(0.35, fs)) };
        key = `S|${p.kid}|${JSON.stringify(so)}`; draw = (pen) => bodySide(pen, K.o, so);
      } else {
        const fo: FrontOpts = { mode: "stand", ...p.fo, phase, blink, light, seed: K.seed, facing: 0, back: view === "back" || p.fo?.back };
        if (fo.back) { fo.blink = 0; fo.expr = "neutral"; }
        key = `F|${p.kid}|${JSON.stringify(fo)}`; draw = (pen) => bodyFront(pen, K.o, fo);
        mirror = false;
      }
      const a = this.actor(ai++);
      a.r = this.pool.req(key, w, h, k, draw);
      a.mesh.visible = true; a.mesh.position.set(...p.p);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.p[0], cam.position.z - p.p[2]), 0);
      a.mesh.scale.set(mirror ? -sc2 : sc2, sc2, sc2); a.mesh.castShadow = !inside;
      used.push(a);
      if (p.noBlob) continue;
      const cc = inside ? "#8a6f72" : "#b9bfd8";
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (pen) => fxContact(pen, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(p.p[0], p.p[1] + 0.02, p.p[2]);
      e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(0.6 * sc2, 0.45 * sc2, 1);
      fused.push(e2);
    }
    for (let k = ai; k < this.actors.length; k++) this.actors[k].mesh.visible = false;
    for (let k = fi; k < this.fxs.length; k++) this.fxs[k].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
