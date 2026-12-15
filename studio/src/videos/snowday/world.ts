// SNOW DAY world: Maple Street in Pinewhistle, built in code (no downloaded models). Reuses the bridge template's
// look engine: two-tone world shading (shade.ts), lit flat character cards (cast.ts Actor/Pool + toon.ts), ink pass.
// update(f, cam, scene) poses everything for frame f (a pure function of f).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad, tri } from "../bridge/build";
import { ctex, rep, roofHD } from "../bridge/paint";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { bodyFront, fxContact, Outfit, Expr, SKINS } from "../bridge/toon";
import { GradeParams } from "../bridge/grade";
import { GRADE_DAY2, GRADE_GOLDEN2 } from "../bridge/grade";
import {
  FPS, V3, LightName, SHOTS, SNOWMEN, S1_TURNED_YAW, JUNE_HOUSE, THEO_HOUSE, PORCH, DRIVE_END, camAt, shotAt, lightAt,
  lampsAt, snowDirAt, WORDS, ls, clamp01,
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
const makeSnowman = (h: number, eyes: boolean) => {
  const g = new THREE.Group(), sm = SNOWMAT(), stick = lam("stick", () => ({ color: "#6b4a36" }));
  const rs = [0.5, 0.37, 0.27].map((r) => r * h);
  let y = 0;
  rs.forEach((r, i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), sm);
    s.scale.set(1, i === 0 ? 0.88 : 0.92, 1);
    y += i === 0 ? r * 0.85 : r * 0.85 + rs[i - 1] * 0.75;
    s.position.y = y; s.castShadow = true; s.receiveShadow = true; g.add(s);
  });
  for (const sgn of [-1, 1]) { // stick arms out to the sides (local x), pointing slightly up
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * h + 0.01, 0.03 * h + 0.01, 0.75 * h, 6), stick);
    const yy = rs[0] * 0.85 * 2 + rs[1] * 0.4;
    a.position.set(sgn * (rs[1] + 0.3 * h), yy + 0.12 * h, 0); a.rotation.z = sgn * -1.05; a.castShadow = true; g.add(a);
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * h + 0.006, 0.016 * h + 0.008, 0.22 * h, 5), stick);
    tw.position.set(sgn * (rs[1] + 0.55 * h), yy + 0.36 * h, 0); tw.rotation.z = sgn * -0.3; g.add(tw);
  }
  const headY = y;
  const eyeG = new THREE.Group();
  if (eyes) {
    const coal = lam("coal", () => ({ color: "#1d1a22" }));
    for (const sgn of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.032 * h + 0.006, 10, 8), coal);
      e.position.set(sgn * rs[2] * 0.36, headY + rs[2] * 0.18, rs[2] * 0.9); e.scale.z = 0.6; eyeG.add(e);
    }
    g.add(eyeG);
  }
  return { g, eyes: eyeG };
};

// ---------------- the cast ----------------
type Kid = { name: string; o: Outfit; scale: number; seed: number };
const KIDS: Record<string, Kid> = {
  june: { name: "june", o: { jacket: "#d9473f", pants: "#2e3d66", boots: "#4a3020", hat: "cap", cap: "#f2c84a", build: "kid", skin: SKINS[0] }, scale: 1.0, seed: 3 },
  theo: { name: "theo", o: { jacket: "#3f8f5a", pants: "#3b3f52", boots: "#2b2230", hat: "cap", cap: "#2f5fb5", build: "kid", skin: SKINS[1] }, scale: 1.04, seed: 5 },
  pip: { name: "pip", o: { jacket: "#f2b632", pants: "#3b5b9a", boots: "#c0353a", hat: "cap", cap: "#e2453c", build: "kid", skin: SKINS[0] }, scale: 0.8, seed: 2 },
  mo: { name: "mo", o: { jacket: "#7b5ac9", pants: "#2e3d66", boots: "#4a3020", hat: "hair", hair: "#2a1d18", build: "kid", skin: SKINS[3] }, scale: 0.98, seed: 6 },
};
type Pose = { kid: string; p: V3; expr: Expr; look?: number; facing?: -1 | 0 | 1; wave?: number };
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const hh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/** 4-frame blinks every 1.5-3.5 s, desynchronised per kid */
const blinkAt = (f: number, seed: number) => {
  let s = Math.round(20 * hh(seed));
  for (let n = 0; s <= f && n < 200; n++) { const k = f - s; if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k]; s += Math.round(45 + 60 * hh(seed * 31 + n)); }
  return 0;
};
const wordEnd = (line: string, word: string) => {
  const w = WORDS.find((x) => x.line === line && x.w.toLowerCase().replace(/[^a-z]/g, "") === word);
  return w ? w.e : ls(line) + 2.5;
};
export const COAL_AT = () => wordEnd("theo1", "pushes") + 0.15;

/** who stands where, per stage */
const castFor = (stage: string, t: number): Pose[] => {
  switch (stage) {
    case "june_card": return [{ kid: "june", p: [6.9, 0.3, -0.9], expr: "nervous", look: -0.4 }];
    case "kids": return [
      { kid: "june", p: [-1.15, 0, 2.2], expr: "nervous", look: 0.3 },
      { kid: "pip", p: [-0.45, 0, 2.6], expr: "neutral", look: -0.2 },
      { kid: "theo", p: [0.35, 0, 2.1], expr: "grin", look: -0.2 },
      { kid: "mo", p: [1.15, 0, 2.4], expr: "neutral", look: -0.5 },
    ];
    case "noon": return [
      { kid: "theo", p: [-4.0, 0, 9.3], expr: "grin" },
      { kid: "june", p: [-2.5, 0, 10.6], expr: "nervous" },
      { kid: "pip", p: [-1.9, 0, 11.2], expr: "neutral" },
      { kid: "mo", p: [-3.3, 0, 12.0], expr: "neutral" },
    ];
    case "coal": {
      const done = t > COAL_AT();
      return [
        { kid: "theo", p: [-5.0, 0, 7.05], expr: done ? "grin" : "whistle", look: -0.6, facing: -1 },
        { kid: "june", p: [-7.2, 0, 9.6], expr: done ? "shock" : "nervous", look: 0.5 },
        { kid: "pip", p: [-6.7, 0, 10.4], expr: done ? "dazed" : "neutral", look: 0.5 },
        { kid: "mo", p: [-7.6, 0, 11.2], expr: done ? "stern" : "neutral", look: 0.3 },
      ];
    }
    default: return [];
  }
};

// ---------------- the world ----------------
export class SnowWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#d6e4f2", 40, 320);
  private glass: THREE.MeshBasicMaterial; private juneGlass: THREE.MeshBasicMaterial; private theoGlass: THREE.MeshBasicMaterial;
  private lampGlass: THREE.MeshBasicMaterial; private pools: THREE.MeshBasicMaterial;
  private snowmen: { g: THREE.Group; eyes: THREE.Group }[] = [];
  private crowd: THREE.Group[] = [];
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

    // ---- ground, road, driveway ----
    const b = new Batch();
    this.groundMat = lam("snowGround", () => ({ map: rep(snowTex(), 60, 60) }));
    b.add(quad(V(-300, 0, 300), V(300, 0, 300), V(300, 0, -300), V(-300, 0, -300)), this.groundMat);
    b.add(quad(V(-3.6, 0.012, 200), V(3.6, 0.012, 200), V(3.6, 0.012, -200), V(-3.6, 0.012, -200), 1, 40), lam("snowRoad", () => ({ map: roadTex() })));
    b.add(quad(V(3.6, 0.014, -2.0), V(8.0, 0.014, -2.0), V(8.0, 0.014, -4.6), V(3.6, 0.014, -4.6), 1, 1), lam("drive", () => ({ color: "#cdd5e4" })));
    b.add(quad(V(3.6, 0.014, 0.8), V(6.6, 0.014, 0.8), V(6.6, 0.014, -0.8), V(3.6, 0.014, -0.8), 1, 1), lam("drive", () => ({ color: "#cdd5e4" })));
    // snowbanks along the road
    const bank = lam("snowCap", () => ({ color: "#f6f8fc" }));
    for (let z = -150; z < 150; z += 3.2) for (const s of [-1, 1]) {
      if (s > 0 && Math.abs(z + 1.6) < 4) continue; // June's driveway + path
      if (s < 0 && Math.abs(z + 16) < 2.5) continue; // Theo's path
      b.add(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.75, 0.22 + 0.1 * hh(z * 3 + s), 2.3), bank,
        new THREE.Matrix4().makeTranslation(s * 4.1, 0, z + 0.4 * hh(z)));
    }
    // ---- houses ----
    this.glass = new THREE.MeshBasicMaterial({ color: "#5b6f96" });
    this.juneGlass = new THREE.MeshBasicMaterial({ color: "#5b6f96" });
    this.theoGlass = new THREE.MeshBasicMaterial({ color: "#5b6f96" });
    buildHouse(b, JUNE_HOUSE[0], JUNE_HOUSE[2], -Math.PI / 2, 10, 8, 5.4, HOUSES[0], this.juneGlass, true);
    buildHouse(b, THEO_HOUSE[0], THEO_HOUSE[2], Math.PI / 2, 9, 8, 5.4, HOUSES[2], this.theoGlass);
    let k = 1;
    for (const z of [-64, -48, -32, -16, 16, 32, 48, 64]) buildHouse(b, 12.5, z, -Math.PI / 2, 9 + (k % 2), 8, k % 3 ? 5.4 : 3.6, HOUSES[(k++ % 5) + 1], this.glass);
    for (const z of [-64, -48, -32, 0, 16, 32, 48, 64]) buildHouse(b, -12.5, z, Math.PI / 2, 9 + (k % 2), 8, k % 3 ? 5.4 : 3.6, HOUSES[(k++ % 5) + 1], this.glass);
    // ---- trees, bushes, far mountains ----
    for (let i = 0; i < 70; i++) {
      const z = -110 + i * 3.3, s = i % 2 ? 1 : -1, x = s * (21 + 9 * hh(i + 3));
      pine(b, x, z + 2 * hh(i + 9), 6 + 5 * hh(i + 1));
      if (i % 3 === 0) pine(b, s * (34 + 12 * hh(i + 5)), z, 8 + 6 * hh(i + 7));
    }
    for (const z of [-56, -40, -24, -8, 8, 24, 40, 56]) { pine(b, 9.2, z, 4.5 + 2 * hh(z)); pine(b, -9.2, z + 3, 4 + 2 * hh(z + 1)); }
    for (const [x, z] of [[8.6, 4.6], [8.6, -6.0], [-8.6, -12], [-8.6, -20], [8.8, 12], [-8.8, 4]]) bush(b, x, z, 0.8);
    const mt = lam("mountain", () => ({ color: "#e6ecf7" }));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.2, d = 760 + 120 * hh(i), hgt = 90 + 90 * hh(i + 2);
      b.add(new THREE.ConeGeometry(hgt * 1.6, hgt, 7).translate(0, hgt / 2 - 10, 0), mt, new THREE.Matrix4().makeTranslation(Math.cos(a) * d, 0, Math.sin(a) * d));
    }
    // ---- street lamps ----
    this.lampGlass = new THREE.MeshBasicMaterial({ color: "#8a8f9e" });
    const iron = lam("iron", () => ({ color: "#2b2f3a" }));
    this.pools = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const poolGeo = new THREE.PlaneGeometry(7.5, 7.5).rotateX(-Math.PI / 2);
    for (let z = -88; z <= 88; z += 22) for (const s of [-1, 1]) {
      const x = s * 4.6, zz = z + (s > 0 ? 11 : 0);
      const m = new THREE.Matrix4().makeTranslation(x, 0, zz);
      b.add(new THREE.CylinderGeometry(0.09, 0.13, 4.2, 8).translate(0, 2.1, 0), iron, m);
      b.add(boxGeo(V(-s * 0.9, 4.1, -0.06), V(0, 4.22, 0.06)), iron, m);
      b.add(new THREE.CylinderGeometry(0.22, 0.32, 0.45, 8).translate(-s * 0.9, 3.85, 0), this.lampGlass, m);
      b.add(new THREE.ConeGeometry(0.42, 0.3, 8).translate(-s * 0.9, 4.2, 0), iron, m);
      const pm = new THREE.Mesh(poolGeo, this.pools); pm.position.set(x - s * 0.9, 0.03, zz); pm.layers.set(NOINK); pm.renderOrder = 2; R.add(pm);
    }
    // warm pools under June's windows and porch light (night)
    for (const [x, z, s] of [[7.0, 0.6, 5], [6.4, -3.0, 4], [6.4, 3.8, 4], [-7.0, -16, 5]] as [number, number, number][]) {
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), this.pools); pm.position.set(x, 0.035, z); pm.layers.set(NOINK); pm.renderOrder = 2; R.add(pm);
    }
    b.build(R);

    // ---- snowmen: S1 (coal eyes), S2, S3, S4 (the new one), plus the hook crowd ----
    SNOWMEN.forEach((s, i) => { const sm = makeSnowman(s.h * 0.95, i === 0); sm.g.position.set(...s.p); sm.g.rotation.y = s.yaw; this.snowmen.push(sm); R.add(sm.g); });
    const s4 = makeSnowman(1.0, false); this.snowmen.push(s4); R.add(s4.g);
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1, z = 25 - i * 3.4 - (s > 0 ? 1.7 : 0);
      const c = makeSnowman(0.82 + 0.22 * hh(i + 11), false).g;
      c.position.set(s * (5.4 + 0.8 * hh(i + 4)), 0, z); c.rotation.y = -s * Math.PI / 2 + 0.3 * (hh(i) - 0.5);
      this.crowd.push(c); R.add(c);
    }

    // ---- falling snow ----
    const N = 7000; this.flakeBase = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { this.flakeBase[i * 3] = hh(i + 0.1) * 60 - 30; this.flakeBase[i * 3 + 1] = hh(i + 0.2) * 24; this.flakeBase[i * 3 + 2] = hh(i + 0.3) * 60 - 30; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.flakeMat = new THREE.PointsMaterial({ map: flakeTex(), size: 0.075, sizeAttenuation: true, transparent: true, depthWrite: false, color: "#ffffff", fog: true });
    this.flakes = new THREE.Points(g, this.flakeMat); this.flakes.frustumCulled = false; this.flakes.layers.set(NOINK); R.add(this.flakes);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  /** snow travel (m) by frame f: integral of the fall direction, so the reversal is continuous */
  private snowOffset(f: number) {
    while (this.snowAcc.length <= f) { const n = this.snowAcc.length; this.snowAcc.push(this.snowAcc[n - 1] + snowDirAt(n) * (1.1 / FPS)); }
    return this.snowAcc[f];
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, i = shotAt(f), s = SHOTS[i], { P } = presetAt(f);
    // ---- camera ----
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    // ---- light: sun / moon relative to the shot's mean view direction ----
    const c0 = s.cams[0], c1 = s.cams[1];
    let fx = (c0.look[0] - c0.pos[0]) + (c1.look[0] - c1.pos[0]), fz = (c0.look[2] - c0.pos[2]) + (c1.look[2] - c1.pos[2]);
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
    TONE.uLitCol.value.set(...P.lit); TONE.uShadeCol.value.set(...P.shade); TONE.uShadeLift.value.set(...P.lift);
    TONE.uLambert.value = P.lambert; TONE.uSideK.value = P.sideK; TONE.uTerm.value = P.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = P.sat;
    CHAR.uCharTint.value.set(...P.charTint); CHAR.uCharShade.value = P.charShade; CHAR.uGrad.value = P.charGrad;
    CHAR.uBodyGrad.value = P.bodyGrad; CHAR.uSideTint.value.set(...P.sideTint);
    const su = this.skyMat.uniforms;
    P.sky.forEach((h, k) => untone(h, su["c" + k].value));
    const e = P.skyE.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(P.fog, this.fog.color); this.fog.near = P.fogNear; this.fog.far = P.fogFar; scene.fog = this.fog; scene.background = null;
    // ---- lamps and windows ----
    const lamps = lampsAt(f), win = Math.max(lamps, 0.25 * clamp01(lightAt(f)[0] === "dusk" ? 1 : 0));
    const warm = new THREE.Color("#ffb766");
    this.lampGlass.color.set("#8a8f9e").lerp(warm.clone().multiplyScalar(6), lamps);
    this.glass.color.set("#5b6f96").lerp(warm.clone().multiplyScalar(2.6), win * 0.85);
    this.juneGlass.color.set("#5b6f96").lerp(warm.clone().multiplyScalar(3.2), win);
    this.theoGlass.color.set("#5b6f96").lerp(new THREE.Color("#2a3150"), lamps); // Theo's house stays dark
    this.pools.opacity = 0.75 * lamps;
    // ---- snowmen by stage ----
    const st = s.stage, noonOn = !["june_card", "kids", "crowd", "street"].includes(st), dusky = ["dusk", "night", "porch", "night_porch"].includes(st);
    this.snowmen[0].g.visible = noonOn || st === "crowd";
    this.snowmen[1].g.visible = this.snowmen[2].g.visible = noonOn || st === "crowd";
    this.snowmen[0].g.rotation.y = dusky ? S1_TURNED_YAW : SNOWMEN[0].yaw;
    this.snowmen[0].eyes.visible = dusky || (st === "coal" && t > COAL_AT());
    const s4 = this.snowmen[3].g;
    s4.visible = dusky;
    if (st === "dusk") { s4.position.set(...DRIVE_END); s4.rotation.y = Math.atan2(JUNE_HOUSE[0] - DRIVE_END[0], JUNE_HOUSE[2] - DRIVE_END[2]); }
    else { s4.position.set(...PORCH); s4.rotation.y = -Math.PI / 2 + 0.35; }
    for (const cg of this.crowd) cg.visible = st === "crowd";
    // ---- snow ----
    const dir = snowDirAt(f), off = this.snowOffset(f), pos = this.flakes.geometry.attributes.position.array as Float32Array;
    const N = pos.length / 3, cx = cam.position.x, cz = cam.position.z, by = Math.max(0, cam.position.y - 6);
    this.flakes.visible = Math.abs(dir) > 0.01 || s.snow === "rise" || s.snow === "up";
    for (let k = 0; k < N; k++) {
      const bx = this.flakeBase[k * 3], bz = this.flakeBase[k * 3 + 2];
      const sway = Math.sin(t * 0.9 + k) * 0.35;
      pos[k * 3] = cx + ((((bx - cx + sway) % 60) + 90) % 60) - 30;
      pos[k * 3 + 2] = cz + ((((bz - cz) % 60) + 90) % 60) - 30;
      pos[k * 3 + 1] = by + ((((this.flakeBase[k * 3 + 1] - off) % 24) + 24) % 24);
    }
    this.flakes.geometry.attributes.position.needsUpdate = true;
    this.flakeMat.color.set(P.snow);
    this.flakeMat.opacity = s.snow === "none" ? 0 : 0.9;
    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const sx = sunDir.dot(right), light = Math.round(Math.atan2(-sunDir.y, sx) / (Math.PI / 4)) * (Math.PI / 4);
    let ai = 0, fi = 0;
    const used: Actor[] = [], fused: Fx[] = [];
    for (const p of castFor(st, t)) {
      const K = KIDS[p.kid], sc2 = K.scale, d = cam.position.distanceTo(V(p.p[0], p.p[1] + 1.1, p.p[2])) / sc2;
      const [w, h, k] = tier(d), blink = blinkAt(f, K.seed * 13);
      const opts = { mode: "stand" as const, expr: p.expr, look: p.look ?? 0, blink, light, seed: K.seed, facing: p.facing ?? 0, phase: 0 };
      const key = `F|${K.name}|${JSON.stringify(opts)}`;
      const a = this.actor(ai++);
      a.r = this.pool.req(key, w, h, k, (pen) => bodyFront(pen, K.o, opts));
      a.mesh.visible = true; a.mesh.position.set(...p.p);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.p[0], cam.position.z - p.p[2]), 0);
      a.mesh.scale.set(sc2, sc2, sc2); a.mesh.castShadow = true;
      used.push(a);
      const cc = "#b9bfd8";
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
