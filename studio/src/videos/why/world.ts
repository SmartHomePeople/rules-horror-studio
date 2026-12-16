// WHY ep1 world: seven small sets built in code (no downloads), far apart on one ground plane. Reuses the locked look:
// two-tone world shading (shade.ts), ink pass, NOINK cards. Characters are flat cards: a face card swapped per expression and a body
// tinted by data (magenta = violent stop, orange, yellow = easing). No rigging, no deformation of characters. update(f) poses everything.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { ctex, rep } from "../bridge/paint";
import { TONE, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { GradeParams, GRADE_DAY2, GRADE_GOLDEN2 } from "../bridge/grade";
import {
  FPS, SETS, SetName, at, LightName, SHOTS, shotAt, camAt, ls, le, wt, smooth, clamp01, ease, T_HIT, T_SLIDE_END, T_CRUMPLE_HIT, T_CRUSH, END_T,
} from "./story";

type C3 = [number, number, number];
type Preset = {
  az: number; el: number; lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  sky: string[]; skyE: number[]; fog: string; fogNear: number; fogFar: number; sunCol: string; sunI: number; sat: number; grade: GradeParams;
};
const NIGHTISH: GradeParams = { ...GRADE_GOLDEN2 };
export const LIGHTS: Record<LightName, Preset> = {
  day: { az: 60, el: 42, lit: [1.5, 1.44, 1.3], shade: [0.34, 0.38, 0.62], lift: [0.04, 0.05, 0.11], lambert: 0.32, sideK: 0.86, term: 0.2,
    sky: ["#d3e2f2", "#b9d2ee", "#8fb8e8", "#6c9fe0", "#4f86d6"], skyE: [0, 3, 8, 16, 40], fog: "#d6e4f2", fogNear: 60, fogFar: 300, sunCol: "#fff6ea", sunI: 2.6, sat: 1.06, grade: GRADE_DAY2 },
  overcast: { az: 80, el: 52, lit: [1.18, 1.2, 1.26], shade: [0.42, 0.46, 0.66], lift: [0.05, 0.055, 0.1], lambert: 0.2, sideK: 0.9, term: 0.3,
    sky: ["#cfd6e0", "#bcc6d6", "#a4b2c8", "#8c9cb8", "#7a8cac"], skyE: [0, 3, 8, 16, 40], fog: "#cfd6e0", fogNear: 50, fogFar: 260, sunCol: "#f1f4ff", sunI: 2.0, sat: 1.04, grade: GRADE_DAY2 },
  office: { az: 120, el: 30, lit: [1.5, 1.2, 0.86], shade: [0.34, 0.28, 0.44], lift: [0.05, 0.04, 0.08], lambert: 0.35, sideK: 0.86, term: 0.2,
    sky: ["#e8d2b0", "#dcc4a4", "#c4b0a4", "#a89aa8", "#8e86a4"], skyE: [0, 3, 8, 16, 40], fog: "#d8c4a8", fogNear: 40, fogFar: 200, sunCol: "#ffd9a8", sunI: 3.0, sat: 1.08, grade: GRADE_GOLDEN2 },
  dusk: { az: 115, el: 12, lit: [1.62, 1.0, 0.78], shade: [0.34, 0.27, 0.5], lift: [0.06, 0.04, 0.12], lambert: 0.3, sideK: 0.84, term: 0.1,
    sky: ["#ffb89c", "#f5a0a4", "#cf8fb4", "#8f7ab4", "#4f5c9e"], skyE: [0, 4, 10, 20, 42], fog: "#f0b4a8", fogNear: 60, fogFar: 300, sunCol: "#ffb08a", sunI: 4.2, sat: 1.1, grade: NIGHTISH },
};

const hh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
const INK = "#241726";

// ---------------- data colour: force / deceleration ----------------
const HEAT: [number, string][] = [[0, "#f4efd8"], [0.2, "#ffe14d"], [0.5, "#ff9a2e"], [0.8, "#ff3a8e"], [1, "#e0149c"]];
export const heatHex = (s: number): string => {
  const x = clamp01(s);
  for (let i = 1; i < HEAT.length; i++) if (x <= HEAT[i][0]) {
    const [a, ca] = HEAT[i - 1], [b, cb] = HEAT[i];
    return "#" + new THREE.Color(ca).lerp(new THREE.Color(cb), (x - a) / (b - a)).getHexString();
  }
  return HEAT[HEAT.length - 1][1];
};
const mixHex = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(t)).getHexString();

// ---------------- painted props (all on-screen text lives on these) ----------------
const wrapText = (g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number) => {
  const words = text.split(" "); let line = "";
  for (const wd of words) { const t = line ? line + " " + wd : wd; if (g.measureText(t).width > w && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = t; }
  g.fillText(line, x, y);
};
const calendarTex = (year: string) => ctex("cal" + year, 512, 640, (g) => {
  g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 512, 640); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 502, 630);
  g.fillStyle = "#c0353a"; g.fillRect(5, 5, 502, 230);
  g.fillStyle = "#fff"; g.font = "bold 190px 'Arial Black', Arial, sans-serif"; g.textAlign = "center"; g.fillText(year, 256, 190);
  g.fillStyle = INK; g.font = "bold 34px Arial, sans-serif";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { g.fillText(String(r * 7 + c + 1 > 31 ? "" : r * 7 + c + 1), 56 + c * 66, 300 + r * 62); }
});
/** three boxes in side view: soft / rigid / soft, drawn as the patent diagram (a stand-in, not a copy of the document) */
const threeBoxes = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  const a = w * 0.3, b = w * 0.4;
  g.lineWidth = 5; g.strokeStyle = INK;
  g.fillStyle = "#ffd24a"; g.fillRect(x, y + h * 0.25, a, h * 0.5); g.strokeRect(x, y + h * 0.25, a, h * 0.5);
  g.fillStyle = "#4d7de0"; g.fillRect(x + a, y, b, h); g.strokeRect(x + a, y, b, h);
  g.fillStyle = "#ffd24a"; g.fillRect(x + a + b, y + h * 0.25, w - a - b, h * 0.5); g.strokeRect(x + a + b, y + h * 0.25, w - a - b, h * 0.5);
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath();
  for (let i = 1; i < 5; i++) { g.moveTo(x + (a * i) / 5, y + h * 0.25); g.lineTo(x + (a * i) / 5 + 8, y + h * 0.75); }
  g.stroke();
};
const patentTex = () => ctex("patent", 640, 460, (g) => {
  g.fillStyle = "#efe6cc"; g.fillRect(0, 0, 640, 460); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(8, 8, 624, 444);
  g.fillStyle = INK; g.textAlign = "left"; g.font = "bold 30px Georgia, serif"; g.fillText("DEUTSCHES PATENT", 36, 62);
  g.font = "bold 30px Georgia, serif"; g.fillText("Nr. 854 157", 36, 102);
  g.font = "22px Georgia, serif"; wrapText(g, "Kraftfahrzeug, insbesondere zur Beförderung von Personen", 36, 140, 560, 28);
  threeBoxes(g, 60, 220, 520, 170);
  g.font = "italic 20px Georgia, serif"; g.fillText("1952", 36, 432);
});
const boardTex = () => ctex("board", 768, 540, (g) => {
  g.fillStyle = "#16324f"; g.fillRect(0, 0, 768, 540); g.strokeStyle = "#f2efe4"; g.lineWidth = 10; g.strokeRect(10, 10, 748, 520);
  g.fillStyle = "#ffd24a"; g.font = "bold 40px Arial, sans-serif"; g.textAlign = "center"; g.fillText("WORKED EXAMPLE", 384, 66);
  g.fillStyle = "#f2efe4"; g.font = "bold 46px Arial, sans-serif"; g.fillText("50 km/h", 384, 128);
  g.strokeStyle = "#f2efe4"; g.lineWidth = 4; g.beginPath(); g.moveTo(384, 160); g.lineTo(384, 500); g.stroke();
  // left: 5 cm (violent, magenta); right: 50 cm (easy, yellow)
  g.fillStyle = heatHex(1); g.fillRect(110, 170, 160, 110); g.fillStyle = heatHex(0.22); g.fillRect(490, 262, 160, 18);
  g.fillStyle = "#f2efe4"; g.font = "bold 44px Arial, sans-serif"; g.fillText("5 cm", 190, 330); g.fillText("50 cm", 560, 330);
  g.font = "bold 76px 'Arial Black', Arial, sans-serif"; g.fillStyle = heatHex(1); g.fillText("≈ 200 g", 190, 440);
  g.fillStyle = heatHex(0.25); g.fillText("≈ 20 g", 560, 440);
});
const brochureTex = () => ctex("brochure", 400, 560, (g) => {
  g.fillStyle = "#1c2f52"; g.fillRect(0, 0, 400, 560); g.strokeStyle = "#e9e1c8"; g.lineWidth = 8; g.strokeRect(14, 14, 372, 532);
  g.fillStyle = "#e9e1c8"; g.textAlign = "center"; g.font = "bold 110px 'Arial Black', Arial, sans-serif"; g.fillText("W111", 200, 190);
  g.font = "bold 70px Arial, sans-serif"; g.fillStyle = "#ffd24a"; g.fillText("1959", 200, 280);
  g.fillStyle = "#e9e1c8"; g.font = "bold 44px Arial, sans-serif"; g.fillText("SAFETY BODY", 200, 420);
  threeBoxes(g, 60, 450, 280, 56);
});
const slabTex = () => ctex("slab", 128, 128, (g) => {
  g.fillStyle = "#7f8896"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${200 + hh(i) * 40},${210 + hh(i + 3) * 40},230,0.15)`; g.fillRect(hh(i + 9) * 128, hh(i + 5) * 128, 30, 3); }
});
const asphalt = () => ctex("asph", 256, 256, (g, r) => { g.fillStyle = "#5e6372"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.08)"; g.fillRect(r() * 256, r() * 256, 3, 3); } });
const concrete = () => ctex("conc", 256, 256, (g, r) => { g.fillStyle = "#b4b6bd"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.07)"; g.fillRect(r() * 256, r() * 256, 4, 3); } g.strokeStyle = "rgba(40,40,60,.25)"; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); });
const wood = () => ctex("wood", 256, 256, (g, r) => { g.fillStyle = "#a8774c"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(60,30,10,${0.12 + 0.08 * r()})`; g.fillRect(0, i * 32, 256, 3); g.fillStyle = "rgba(255,230,190,.12)"; g.fillRect(r() * 200, i * 32 + 8, 50, 4); } });
const tileTex = () => ctex("tile", 256, 256, (g) => { g.fillStyle = "#e4e8ee"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#aab3c4"; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(0, 128, 128, 128); g.strokeRect(128, 0, 128, 128); });
const brickTex = () => ctex("brickw", 256, 256, (g, r) => { g.fillStyle = "#8d4b3b"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { g.fillStyle = `hsl(${12 + r() * 8},${40 + r() * 14}%,${34 + r() * 10}%)`; g.fillRect(x * 52 - (y % 2) * 26 + 2, y * 32 + 2, 48, 28); } });
const glowTex = () => ctex("glowW", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// ---------------- character cards ----------------
export type Kind = "engineer" | "boss" | "driver" | "crew" | "elephant";
export type Face = "neutral" | "worried" | "frown" | "shock" | "relief" | "smile" | "wince";
type Look = { coat: string; pants: string; hair: string; skin: string; glasses?: boolean; hat?: string; tie?: string; stache?: boolean; bald?: boolean };
const LOOKS: Record<string, Look> = {
  engineer: { coat: "#8a5a3a", pants: "#3b3f52", hair: "#3a2a22", skin: "#f5c9a0", glasses: true, stache: true },
  boss: { coat: "#6b7280", pants: "#3a3d48", hair: "#cfcfcf", skin: "#ecd0b6", tie: "#c0353a", bald: true },
  driver: { coat: "#3f7fd6", pants: "#2e3446", hair: "#5a3b2a", skin: "#ffe2c2", hat: "#e2453c" },
  crew: { coat: "#ff7a1a", pants: "#3a4358", hair: "#2a2020", skin: "#c99067", hat: "#ff7a1a" },
};
const drawFace = (g: CanvasRenderingContext2D, cx: number, cy: number, face: Face, L: Look) => {
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 7; g.lineCap = "round";
  const eye = (x: number, big: number) => { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, cy - 4, 18 * big, 22 * big, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 2, cy - 2, 7 * big, 0, 7); g.fill(); };
  const big = face === "shock" ? 1.35 : face === "worried" ? 1.1 : 1;
  eye(cx - 34, big); eye(cx + 34, big);
  g.lineWidth = 8;
  const brow = (x: number, a: number) => { g.beginPath(); g.moveTo(x - 22, cy - 40 + a); g.lineTo(x + 22, cy - 40 - a); g.stroke(); };
  if (face === "frown") { brow(cx - 34, -14); brow(cx + 34, 14); }
  else if (face === "worried" || face === "wince") { brow(cx - 34, 12); brow(cx + 34, -12); }
  else if (face === "shock") { g.beginPath(); g.moveTo(cx - 56, cy - 52); g.lineTo(cx - 14, cy - 56); g.moveTo(cx + 14, cy - 56); g.lineTo(cx + 56, cy - 52); g.stroke(); }
  if (L.glasses) { g.lineWidth = 6; g.beginPath(); g.arc(cx - 34, cy - 4, 28, 0, 7); g.moveTo(cx + 62, cy - 4); g.arc(cx + 34, cy - 4, 28, 0, 7); g.moveTo(cx - 6, cy - 4); g.lineTo(cx + 6, cy - 4); g.stroke(); }
  g.lineWidth = 8; g.beginPath();
  if (face === "shock") { g.fillStyle = "#6b1a24"; g.ellipse(cx, cy + 52, 20, 28, 0, 0, 7); g.fill(); g.stroke(); }
  else if (face === "frown") { g.arc(cx, cy + 74, 36, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (face === "smile" || face === "relief") { g.arc(cx, cy + 36, 38, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else if (face === "wince") { g.moveTo(cx - 28, cy + 56); g.lineTo(cx - 10, cy + 48); g.lineTo(cx + 10, cy + 60); g.lineTo(cx + 28, cy + 50); g.stroke(); }
  else if (face === "worried") { g.arc(cx, cy + 66, 26, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else { g.moveTo(cx - 24, cy + 54); g.lineTo(cx + 24, cy + 54); g.stroke(); }
  if (L.stache) { g.fillStyle = L.hair; g.beginPath(); g.ellipse(cx - 18, cy + 34, 22, 9, 0.2, 0, 7); g.ellipse(cx + 18, cy + 34, 22, 9, -0.2, 0, 7); g.fill(); }
};
/** one card drawing: 320 x 520 design units, feet at y = 500 */
const drawPerson = (g: CanvasRenderingContext2D, kind: string, face: Face, tint: string | null, stride = 0) => {
  const L = LOOKS[kind], cx = 160;
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 8;
  const coat = tint ?? L.coat;
  // legs
  g.fillStyle = L.pants;
  for (const s of [-1, 1]) { const dx = s * 34 + s * stride * 18; g.beginPath(); g.roundRect(cx + dx - 22, 360, 44, 140, 16); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(cx + dx + s * 6, 498, 34, 14, 0, 0, 7); g.fill(); g.fillStyle = L.pants; }
  // body + arms
  g.fillStyle = coat; g.beginPath(); g.roundRect(cx - 78, 220, 156, 170, 44); g.fill(); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * 88 - 22, 232, 44, 130, 22); g.fill(); g.stroke(); g.fillStyle = L.skin; g.beginPath(); g.arc(cx + s * 88, 372, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = coat; }
  if (L.tie) { g.fillStyle = L.tie; g.beginPath(); g.moveTo(cx - 14, 226); g.lineTo(cx + 14, 226); g.lineTo(cx + 20, 330); g.lineTo(cx, 350); g.lineTo(cx - 20, 330); g.closePath(); g.fill(); g.stroke(); }
  // head
  g.fillStyle = L.skin; g.beginPath(); g.ellipse(cx, 150, 112, 106, 0, 0, 7); g.fill(); g.stroke();
  if (!L.bald) { g.fillStyle = L.hair; g.beginPath(); g.ellipse(cx, 78, 108, 52, 0, Math.PI, 0); g.fill(); g.stroke(); }
  else { g.fillStyle = L.hair; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 106, 150, 14, 40, 0, 0, 7); g.fill(); g.stroke(); } }
  if (L.hat) { g.fillStyle = L.hat; g.beginPath(); g.ellipse(cx, 70, 112, 40, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(cx - 112, 66, 224, 14); g.strokeRect(cx - 112, 66, 224, 14); }
  drawFace(g, cx, 156, face, L);
};
const drawElephant = (g: CanvasRenderingContext2D, squash: number) => {
  g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = "#9aa3b4";
  g.beginPath(); g.ellipse(190, 330, 150, 112 - 14 * squash, 0, 0, 7); g.fill(); g.stroke();
  for (const x of [100, 270]) { g.beginPath(); g.roundRect(x - 34, 380, 68, 110, 22); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(86, 250, 76, 74, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#c3c9d6"; g.beginPath(); g.ellipse(112, 236, 52, 66, 0.2, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#9aa3b4";
  g.beginPath(); g.moveTo(40, 270); g.quadraticCurveTo(10, 360, 44, 420); g.lineWidth = 26; g.stroke(); g.lineWidth = 8;
  g.fillStyle = "#fff"; g.beginPath(); g.arc(70, 238, 12, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(72, 240, 6, 0, 7); g.fill();
};

class Card {
  mesh: THREE.Mesh; private mat: THREE.MeshBasicMaterial;
  constructor(private root: THREE.Object3D, public w: number, public h: number) {
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), this.mat);
    this.mesh.scale.set(w, h, 1); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 3; this.mesh.visible = false; root.add(this.mesh);
  }
  set(tex: THREE.Texture | null, pos: V3, cam: THREE.Camera, scale = 1, flipX = false, tintMul = 1) {
    this.mesh.visible = !!tex;
    if (!tex) return;
    this.mat.map = tex; this.mat.color.setScalar(tintMul); this.mat.needsUpdate = false;
    this.mesh.position.set(...pos); this.mesh.scale.set((flipX ? -1 : 1) * this.w * scale, this.h * scale, 1);
    this.mesh.rotation.y = Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]);
  }
}
type V3 = [number, number, number];
const texCache = new Map<string, THREE.CanvasTexture>();
const cardTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t);
  }
  return t;
};
const personTex = (kind: string, face: Face, heat: number, stride = 0) => {
  const q = Math.round(clamp01(heat) * 6) / 6, s = Math.round(stride * 2) / 2;
  const tint = q > 0.01 ? mixHex(LOOKS[kind].coat, heatHex(q), 0.85) : null;
  return cardTex(`p|${kind}|${face}|${q}|${s}`, 320, 520, (g) => drawPerson(g, kind, face, tint, s));
};
const elephantTex = (sq: number) => cardTex("ele|" + Math.round(sq * 3), 360, 520, (g) => drawElephant(g, Math.round(sq * 3) / 3));
const puffTex = () => cardTex("puff", 128, 128, (g) => {
  g.fillStyle = "#f3efe6"; g.strokeStyle = INK; g.lineWidth = 6;
  for (const [x, y, r] of [[64, 70, 36], [38, 58, 26], [90, 58, 28], [62, 42, 26]] as V3[]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.beginPath(); g.arc(64, 70, 36, 0.6 * Math.PI, 2.2 * Math.PI); g.stroke();
});

// ---------------- cars ----------------
type CarOpts = { key: string; color: string; heavy?: boolean; cut?: boolean; fin?: boolean };
class Car {
  g = new THREE.Group(); nose = new THREE.Group(); tail = new THREE.Group();
  bodyMats: THREE.MeshLambertMaterial[] = []; cageMat: THREE.MeshLambertMaterial; railMat: THREE.MeshLambertMaterial; railMesh: THREE.Mesh[] = [];
  base: string; pleats: THREE.Mesh[] = []; wheels: THREE.Mesh[] = [];
  constructor(public o: CarOpts) {
    this.base = o.color;
    const col = (k: string, hex: string) => lam(`car:${o.key}:${k}`, () => ({ color: hex })) as THREE.MeshLambertMaterial;
    const body = col("body", o.color), chrome = lam("chrome", () => ({ color: "#e9eef6" })), dark = lam("tyre", () => ({ color: "#20222c" }));
    const glass = lam("glass", () => ({ color: "#9cc4e0" })), inner = lam("inner", () => ({ color: "#6f5a4c" }));
    this.bodyMats.push(body);
    this.cageMat = col("cage", "#3f74e6"); this.railMat = col("rail", "#ffe14d");
    const h = o.heavy ? 1.12 : 1, mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = this.g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    // wheels
    for (const [x, z] of [[-1.35, 0.8], [1.4, 0.8], [-1.35, -0.8], [1.4, -0.8]]) {
      const w = mesh(new THREE.CylinderGeometry(0.36 * h, 0.36 * h, 0.24, 18).rotateX(Math.PI / 2), dark); w.position.set(x, 0.36 * h, z); this.wheels.push(w);
      const hub = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 12).rotateX(Math.PI / 2), chrome, w);
      hub.position.set(0, 0, 0);
    }
    const bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, parent: THREE.Object3D = this.g) => {
      const m = mesh(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), mat, parent); return m;
    };
    if (!o.cut) {
      bx(-2.2, 0.32, -0.85 * h, 0.9, 0.92 * h, 0.85 * h, body);
      bx(-1.0, 0.92 * h, -0.78 * h, 0.75, 1.46 * h, 0.78 * h, body);
      for (const s of [-1, 1]) {
        bx(-0.85, 1.0 * h, s * 0.79 * h, 0.6, 1.4 * h, s * 0.8 * h + (s > 0 ? 0.01 : -0.01), glass);
        bx(0.76, 0.98 * h, -0.62, 0.8, 1.36 * h, 0.62, glass);
        bx(-1.04, 1.0 * h, -0.6, -1.0, 1.36 * h, 0.6, glass);
      }
      if (o.fin) for (const s of [-1, 1]) bx(-2.2, 0.92, s * 0.85 - (s > 0 ? 0.16 : 0), -1.5, 1.08, s * 0.85 + (s > 0 ? 0 : 0.16), body);
      bx(-2.3, 0.4, -0.9 * h, -2.2, 0.55, 0.9 * h, chrome);
    } else {
      // cutaway: near side (+z) left open. floor, far wall, roof, cabin, dash, seat, wheel, rigid cage bars
      bx(-2.2, 0.32, -0.85, 0.9, 0.42, 0.85, body);
      bx(-2.2, 0.42, -0.85, 0.9, 0.9, -0.78, body);
      bx(-1.0, 0.92, -0.85, 0.75, 1.46, -0.78, body);
      bx(-1.0, 1.42, -0.85, 0.75, 1.5, 0.85, body);
      bx(0.76, 0.9, -0.85, 0.82, 1.42, 0.85, glass);
      bx(-1.04, 0.9, -0.85, -1.0, 1.44, 0.85, glass);
      bx(-0.1, 0.5, -0.2, 0.62, 0.78, 0.2, inner);          // dash block
      bx(-0.95, 0.5, -0.4, -0.55, 0.85, 0.4, inner);          // seat base
      bx(-1.0, 0.85, -0.4, -0.9, 1.35, 0.4, inner);           // seat back
      const wheel = mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20), lam("wheelrim", () => ({ color: "#232430" })));
      wheel.rotation.y = Math.PI / 2 + 0.3; wheel.rotation.x = 0.0; wheel.position.set(0.42, 1.04, 0);
      bx(0.2, 0.9, -0.02, 0.45, 1.0, 0.02, chrome);
      // cage: bars drawn thick, in the data colour for "rigid"
      for (const [x0, y0, x1, y1] of [[-1.04, 0.42, -0.94, 1.5], [0.7, 0.42, 0.8, 1.5], [-0.14, 0.42, -0.04, 1.5]] as number[][]) {
        bx(x0, y0, 0.8, x1, y1, 0.9, this.cageMat); bx(x0, y0, -0.9, x1, y1, -0.8, this.cageMat);
      }
      bx(-1.04, 1.45, 0.8, 0.8, 1.55, 0.9, this.cageMat); bx(-1.04, 1.45, -0.9, 0.8, 1.55, -0.8, this.cageMat);
      bx(-1.04, 0.38, 0.8, 0.8, 0.5, 0.9, this.cageMat);
      if (o.fin) for (const s of [-1, 1]) bx(-2.2, 0.92, s * 0.85 - (s > 0 ? 0.16 : 0), -1.5, 1.08, s * 0.85 + (s > 0 ? 0 : 0.16), body);
    }
    // nose: pivot at the front of the cabin (x = 0.9), built in local coordinates (x 0..1.3)
    this.nose.position.set(0.9, 0, 0); this.g.add(this.nose);
    const nb = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => bx(x0, y0, z0, x1, y1, z1, mat, this.nose);
    nb(0, 0.32, -0.85 * h, 1.3, 0.62 * h, 0.85 * h, body);
    if (!o.cut) nb(0, 0.62 * h, -0.8 * h, 1.28, 0.9 * h, 0.8 * h, body);
    nb(1.3, 0.36, -0.92 * h, 1.4, 0.52, 0.92 * h, chrome);                                     // bumper
    nb(1.28, 0.58 * h, -0.5, 1.34, 0.8 * h, 0.5, chrome);                                       // grille
    for (const s of [-1, 1]) { const lamp = mesh(new THREE.SphereGeometry(0.12, 10, 8), lam("headlamp", () => ({ color: "#fff2b0" })), this.nose); lamp.position.set(1.26, 0.74 * h, s * 0.68 * h); }
    if (o.heavy) for (const s of [-1, 1]) { const fen = mesh(new THREE.SphereGeometry(0.5, 14, 10).scale(1.5, 0.55, 0.5), body, this.nose); fen.position.set(0.55, 0.78, s * 0.84); }
    if (o.cut) {
      nb(0.2, 0.42, -0.35, 0.9, 0.75, 0.35, lam("engine", () => ({ color: "#4b4f5e" })));      // engine block, folds with the nose
      for (const z of [-0.48, 0.48]) for (let i = 0; i < 8; i++) { const r = mesh(boxGeo(V(-0.5, -0.5, -0.5), V(0.5, 0.5, 0.5)), this.railMat, this.nose); r.position.set(0.12 + i * 0.15, 0.54, z); this.railMesh.push(r); }
    } else {
      for (let i = 0; i < 5; i++) { const p = mesh(boxGeo(V(-0.05, 0, -0.78), V(0.05, 0.09, 0.78)), body, this.nose); p.position.set(0.2 + i * 0.22, 0.9 * h, 0); this.pleats.push(p); }
    }
    this.g.traverse((m) => { if ((m as THREE.Mesh).isMesh) { (m as THREE.Mesh).castShadow = true; } });
  }
  /** u: 0 intact .. 1 folded back to the screen. heat: 0..1 body tint (data colour). rail: 0..1 stress colour of the crush rails */
  pose(u: number, heat: number, rail: number, cage = 0) {
    this.nose.scale.x = 1 - 0.7 * u; this.nose.scale.y = 1 + 0.06 * u; this.nose.rotation.z = (this.o.cut ? 0.02 : 0.3) * u;
    this.nose.position.y = 0.2 * u * (this.o.cut ? 0 : 1);
    this.pleats.forEach((p, i) => { p.scale.y = 1 + 7 * u; p.position.y = (this.o.heavy ? 1.0 : 0.9) + 0.02 * i * u; p.rotation.z = 0.5 * u * (i % 2 ? 1 : -1); });
    const a = 0.03 + 0.16 * u;
    this.railMesh.forEach((r, i) => { const s = this.nose.scale.x; r.scale.set(0.2 * s * 1.3, 0.08, 0.1); r.position.y = 0.54 + (i % 2 ? a : -a); r.rotation.z = (i % 2 ? 1 : -1) * (0.15 + 1.1 * u); });
    const bodyHex = mixHex(this.base, heatHex(heat), clamp01(heat * 1.2) * 0.9);
    this.bodyMats.forEach((m) => m.color.set(bodyHex));
    this.railMat.color.set(heatHex(rail));
    this.cageMat.color.set(cage > 0.01 ? mixHex("#3f74e6", heatHex(cage), 0.9) : "#3f74e6");
  }
}

// ---------------- the world ----------------
type Puff = { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; t0: number; p: V3; v: V3; s: number };
export class WhyWorld {
  root = new THREE.Group();
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private sun: THREE.DirectionalLight; private fog = new THREE.Fog("#ffffff", 40, 300);
  private cars: Record<string, Car> = {};
  private cards: Record<string, Card> = {};
  private puffs: Puff[] = []; private can!: THREE.Mesh; private calMats: THREE.MeshBasicMaterial[] = [];
  private planLater = false;
  private crew: Card[] = []; private eles: Card[] = []; private wallBoard!: THREE.Mesh;

  constructor() {
    const R = this.root; this.planLater = true;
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
    this.sun = new THREE.DirectionalLight("#fff6ea", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.sun, this.sun.target, new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.45));

    const b = new Batch();
    const O = (s: SetName) => new THREE.Matrix4().makeTranslation(SETS[s][0], SETS[s][1], SETS[s][2]);
    const flat = (s: SetName, tex: THREE.Texture, size = 120, tile = 8, y = 0) => b.add(quad(V(-size, y, size), V(size, y, size), V(size, y, -size), V(-size, y, -size), size / tile * 2, size / tile * 2), lam("g:" + tex.uuid, () => ({ map: tex })), O(s));
    const chrome = lam("chrome", () => ({ color: "#e9eef6" })), steel = lam("steelslab", () => ({ map: slabTex() }));

    // ---- yard: pale concrete, a kerb, the hero W111 ----
    flat("yard", concrete(), 120, 6);
    b.add(boxGeo(V(-30, 0, -9), V(30, 0.25, -7)), lam("kerb", () => ({ color: "#c9c3b6" })), O("yard"));
    // ---- street 1952: asphalt, brick facade with the wall calendar, steel & frames ----
    flat("street", asphalt(), 120, 6);
    b.add(boxGeo(V(-20, 0, -8), V(22, 7.5, -6)), lam("brickwall", () => ({ map: rep(brickTex(), 10, 4) })), O("street"));
    for (const x of [-9, -4, 6, 11]) b.add(boxGeo(V(x, 3.4, -5.9), V(x + 1.6, 5.4, -5.8)), lam("win", () => ({ color: "#b8cde0" })), O("street"));
    b.add(boxGeo(V(-30, 0, -6), V(30, 0.22, -4)), lam("walk", () => ({ color: "#b9b4a8" })), O("street"));
    for (let i = 0; i < 3; i++) b.add(boxGeo(V(-3.2, 0.1 + 0.2 * i, 2.0), V(-1.2, 0.3 + 0.2 * i, 3.4)), steel, O("street"));     // thick steel: plate stack
    for (const z of [3.4, 4.4]) b.add(boxGeo(V(-1.0, 0.1, z), V(2.8, 0.28, z + 0.14)), steel, O("street"));                         // rigid frame: a ladder chassis on the ground
    for (let i = 0; i < 6; i++) b.add(boxGeo(V(-0.9 + i * 0.7, 0.1, 3.4), V(-0.78 + i * 0.7, 0.28, 4.54)), steel, O("street"));
    // ---- office: wood floor, back wall, window, drafting table, plinth ----
    flat("office", wood(), 60, 3);
    b.add(boxGeo(V(-14, 0, -4.6), V(14, 4.4, -4.4)), lam("offwall", () => ({ color: "#d9c9a8" })), O("office"));
    b.add(boxGeo(V(3, 1.2, -4.38), V(6.4, 3.6, -4.3)), lam("offwin", () => ({ color: "#a9c6e0" })), O("office"));
    b.add(boxGeo(V(-1.4, 0.0, 0.6), V(1.8, 0.76, 1.8)), lam("table", () => ({ color: "#7a5236" })), O("office"));
    b.add(boxGeo(V(-7.4, 0.0, -1.2), V(-2.8, 0.2, 1.2)), lam("plinth", () => ({ color: "#6e7280" })), O("office"));
    // ---- track: concrete + the wall ----
    flat("track", concrete(), 120, 5);
    b.add(boxGeo(V(8.0, 0, -9), V(10.6, 3.4, 9)), lam("wallc", () => ({ map: rep(concrete(), 3, 1) })), O("track"));
    for (let z = -8; z < 9; z += 2) b.add(boxGeo(V(7.96, 0.0, z), V(8.0, 3.4, z + 0.08)), lam("jointk", () => ({ color: "#6d7080" })), O("track"));
    b.add(boxGeo(V(7.9, 0.0, -9), V(8.0, 0.14, 9)), lam("yellowline", () => ({ color: "#ffd24a" })), O("track"));
    // ---- lab: white tile, the wall, the board stand ----
    flat("lab", tileTex(), 120, 4);
    b.add(boxGeo(V(8.0, 0, -9), V(10.6, 3.4, 9)), lam("wallc", () => ({ map: rep(concrete(), 3, 1) })), O("lab"));
    b.add(boxGeo(V(13.9, 0, -0.12), V(14.1, 1.0, 0.0)), lam("ink", () => ({ color: "#3a3d4a" })), O("lab"));
    b.add(boxGeo(V(12.2, 0.0, -0.2), V(12.34, 1.0, -0.1)), lam("ink", () => ({ color: "#3a3d4a" })), O("lab"));
    b.add(boxGeo(V(15.7, 0.0, -0.2), V(15.84, 1.0, -0.1)), lam("ink", () => ({ color: "#3a3d4a" })), O("lab"));
    // ---- show: dusk floor, wall with calendar, plinth ----
    flat("show", concrete(), 120, 5);
    b.add(boxGeo(V(-12, 0, -5), V(12, 5, -4.8)), lam("showwall", () => ({ color: "#e0c4b0" })), O("show"));
    b.add(new THREE.CylinderGeometry(3.4, 3.4, 0.22, 36).translate(0, 0.11, 0), lam("plinthW", () => ({ color: "#d9d2c4" })), O("show"));
    // ---- wall: the ending ----
    flat("wall", concrete(), 120, 5);
    b.add(boxGeo(V(8.0, 0, -12), V(10.6, 3.4, 12)), lam("wallc", () => ({ map: rep(concrete(), 3, 1) })), O("wall"));
    b.build(R);

    // calendars + patent + board + brochure (unlit planes, so the text stays readable)
    const plane = (tex: THREE.Texture, w: number, h: number, pos: V3, rotY = 0, rotX = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
      m.position.set(...pos); m.rotation.set(rotX, rotY, 0); R.add(m); return m;
    };
    plane(calendarTex("1952"), 1.5, 1.88, at("street", -1.5, 3.0, -5.78));
    plane(calendarTex("1959"), 1.5, 1.88, at("show", -4.5, 2.6, -4.7));
    plane(patentTex(), 0.9, 0.65, at("office", 0.2, 0.8, 1.35), 0, -1.12);
    plane(patentTex(), 2.2, 1.58, at("office", -5.2, 2.7, -4.28));
    this.wallBoard = plane(boardTex(), 2.8, 1.97, at("lab", 14, 1.85, 0.02));
    plane(brochureTex(), 0.8, 1.12, at("show", 0.9, 0.78, 3.6), -0.25, -0.1);
    const bst = new THREE.Mesh(boxGeo(V(-0.04, 0, -0.02), V(0.04, 0.32, 0.02)), lam("ink", () => ({ color: "#3a3d4a" }))); bst.position.set(...at("show", 0.9, 0.0, 3.6)); R.add(bst);

    // ---- cars ----
    const mk = (k: string, o: Omit<CarOpts, "key">, set: SetName, x: number, z: number, yaw = 0) => { const c = new Car({ key: k, ...o }); c.g.position.set(...at(set, x, 0, z)); c.g.rotation.y = yaw; R.add(c.g); this.cars[k] = c; return c; };
    mk("hero", { color: "#c2392f", fin: true }, "yard", 0, 0);
    mk("t1", { color: "#4d6a63", heavy: true }, "street", 2.0, 0);
    mk("t2", { color: "#6a4d63", heavy: true }, "street", 8.2, -0.6);
    mk("t3", { color: "#5a6a78", heavy: true }, "street", -9, -1.6);
    mk("model", { color: "#f0cc4a", cut: true, fin: true }, "office", -5.1, 0);
    this.cars.model.g.position.y = 0.2;
    mk("rigid", { color: "#a9b3c4", heavy: true, cut: true }, "track", -10, 0);
    mk("crumple", { color: "#d8d2c4", cut: true, fin: true }, "lab", -4, 0);
    mk("w111", { color: "#2f5f8f", fin: true }, "show", 0, 0, -0.45);
    mk("endW111", { color: "#e8c040", fin: true }, "wall", 6.6, 3.2);
    mk("endTank", { color: "#4d6a63", heavy: true }, "wall", 5.7, -3.2);
    this.cars.w111.g.position.y = 0.22;

    // can prop next to the wing (the drinks can of the hook)
    this.can = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 18), lam("can", () => ({ color: "#d94a3a" })));
    this.can.position.set(...at("yard", 3.3, 0.275, 0.55)); this.can.castShadow = true; R.add(this.can);

    // ---- cards ----
    const cd = (k: string, w: number, h: number) => { this.cards[k] = new Card(R, w, h); };
    cd("engineer", 1.0, 1.62); cd("boss", 1.0, 1.7); cd("driver1", 0.62, 1.0); cd("driver2", 0.62, 1.0); cd("barenyi", 1.0, 1.62);
    for (let i = 0; i < 3; i++) this.crew.push(new Card(R, 0.9, 1.45));
    for (let i = 0; i < 3; i++) this.eles.push(new Card(R, 1.7, 1.2));

    // ---- dust / steam puffs (cards) ----
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshBasicMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0 });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.layers.set(NOINK); m.renderOrder = 4; R.add(m);
      this.puffs.push({ m, mat, t0: -99, p: [0, 0, 0], v: [0, 0, 0], s: 0.5 });
    }
  }

  private plan: { t: number; p: V3; n: number; spread: number; up: number; s: number }[] = [];
  private pu: { q: Puff; ev: number; k: number }[] = [];
  private makePlan() {
    const P = (t: number, p: V3, n = 6, spread = 2.2, up = 1.3, s = 0.9) => this.plan.push({ t, p, n, spread, up, s });
    P(wt("n1", "can", "s"), at("yard", 3.6, 0.35, 0.3), 5, 1.4, 0.9, 0.6);
    P(T_HIT, at("track", 7.6, 0.8, 0.0), 8, 2.6, 1.6, 1.1);
    P(T_CRUMPLE_HIT, at("lab", 7.6, 0.8, 0.0), 6, 1.4, 1.0, 0.9);
    P(ls("n13") + 0.3, at("wall", 7.4, 0.9, 2.9), 8, 3.0, 1.8, 1.2);
    P(ls("n13") + 1.6, at("wall", 7.2, 0.9, 2.9), 6, 2.4, 1.6, 1.0);
    P(ls("n13") + 3.0, at("wall", 7.4, 1.0, 2.9), 6, 2.0, 1.8, 1.1);
    P(ls("n13") + 4.4, at("wall", 7.4, 1.0, 2.9), 6, 2.0, 1.8, 1.1);
    this.plan.forEach((ev, e) => { for (let k = 0; k < ev.n; k++) this.pu.push({ q: this.puffs[(this.pu.length) % this.puffs.length], ev: e, k }); });
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    if (this.planLater) { this.makePlan(); this.planLater = false; }
    const t = f / FPS, i = shotAt(f), s = SHOTS[i], P = LIGHTS[s.light];
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...s.b.look), dist = cam.position.distanceTo(focus);
    // sun frozen relative to the shot's mean view direction
    const k0 = s.a, k1 = s.b;
    let fx = (k0.look[0] - k0.pos[0]) + (k1.look[0] - k1.pos[0]), fz = (k0.look[2] - k0.pos[2]) + (k1.look[2] - k1.pos[2]);
    const fn = Math.hypot(fx, fz) || 1; fx /= fn; fz /= fn;
    const az = THREE.MathUtils.degToRad(P.az), el = THREE.MathUtils.degToRad(P.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    const sunDir = V(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 8, 12, 60), tgt = V(...c.look);
    this.sun.position.copy(tgt).addScaledVector(sunDir, 200); this.sun.target.position.copy(tgt);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 10; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02 * (Rr / 12);
    TONE.uLitCol.value.set(...P.lit); TONE.uShadeCol.value.set(...P.shade); TONE.uShadeLift.value.set(...P.lift);
    TONE.uLambert.value = P.lambert; TONE.uSideK.value = P.sideK; TONE.uTerm.value = P.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = P.sat;
    const su = this.skyMat.uniforms; P.sky.forEach((h, k) => untone(h, su["c" + k].value));
    const e = P.skyE.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(P.fog, this.fog.color); this.fog.near = P.fogNear; this.fog.far = P.fogFar; scene.fog = this.fog; scene.background = null;

    const camp = cam as THREE.Camera;
    // ---------------- yard: the hook ----------------
    const u1 = smooth((t - 1.05) / 1.5), heatA = (1 - smooth((t - 2.25) / 1.2)) * smooth((t - 2.0) / 0.12);
    this.cars.hero.pose(u1, Math.min(0.55, heatA * 0.6), 0);
    const uCan = smooth((t - wt("n1", "can", "s")) / 0.2); this.can.scale.set(1 + 0.25 * uCan, 1 - 0.7 * uCan, 1 + 0.25 * uCan); this.can.position.y = 0.275 * (1 - 0.7 * uCan);
    // ---------------- street: nothing moves but the camera; the steel is still ----------------
    for (const k of ["t1", "t2", "t3"]) this.cars[k].pose(0, 0, 0);
    // ---------------- office: the model, the engineer, the boss ----------------
    const tc = wt("n4", "crush", "s"), uM = smooth((t - tc) / 0.8) * 0.78, uRear = smooth((t - tc - 0.9) / 0.8) * 0.5;
    this.cars.model.pose(uM, 0, 0.2 + 0.5 * smooth((t - tc) / 0.6) * (1 - smooth((t - tc - 0.9) / 1.2)));
    this.cars.model.tail.scale.x = 1 - uRear;
    const cc = this.cards;
    const engFace: Face = t < ls("n4") ? "neutral" : "smile";
    cc.engineer.set(personTex("engineer", engFace, 0), at("office", 0.2, 0, 0), camp, 1);
    const bossFace: Face = t < ls("n5") ? "neutral" : "frown";
    cc.boss.set(personTex("boss", bossFace, 0), at("office", 4.2, 0, 0), camp, 1);
    // ---------------- track: rigid car vs the wall ----------------
    const speed = 4.5, xHit = 5.7, rc = this.cars.rigid;
    const preX = xHit - speed * Math.max(0, T_HIT - t);
    rc.g.position.x = SETS.track[0] + (t < T_HIT ? preX : xHit);
    const since = t - T_HIT, hotR = t < T_HIT ? 0 : 1 - 0.35 * smooth(since / 4);
    rc.pose(t < T_HIT ? 0 : 0.03, hotR, 0, hotR);
    rc.wheels.forEach((w) => (w.rotation.z = -(rc.g.position.x - SETS.track[0]) / 0.4));
    const slide = ease((t - T_HIT - 0.15) / (T_SLIDE_END - T_HIT - 0.4));
    const dx1 = -0.4 + 0.72 * (t < T_HIT ? 0 : slide);
    const face1: Face = t < T_HIT - 0.2 ? "neutral" : t < T_HIT + 0.2 ? "worried" : "shock";
    const heatD1 = t < T_HIT ? 0 : clamp01(0.4 + 0.6 * slide);
    cc.driver1.set(personTex("driver", face1, heatD1), [rc.g.position.x + dx1 + 0.1, 0.54, rc.g.position.z + 0.12], camp, 0.98);
    // ---------------- lab: the crumple car, the stop stretched ----------------
    const lc = this.cars.crumple, Tn = 1.7;
    const uC = smooth((t - T_CRUMPLE_HIT) / Tn) * 0.82;
    const xC = t < T_CRUMPLE_HIT ? 5.7 - 6 * (T_CRUMPLE_HIT - t) : 5.7 + 0.98 * uC;
    lc.g.position.x = SETS.lab[0] + xC;
    const railStress = t < T_CRUMPLE_HIT ? 0 : clamp01(1.02 - 0.82 * smooth((t - T_CRUMPLE_HIT) / Tn));
    lc.pose(t < T_CRUMPLE_HIT ? 0 : uC, t < T_CRUMPLE_HIT ? 0 : Math.max(0.22, railStress), t < T_CRUMPLE_HIT ? 0 : railStress, 0);
    lc.wheels.forEach((w) => (w.rotation.z = -xC / 0.4));
    const slide2 = ease((t - T_CRUMPLE_HIT - 0.05) / 2.0), dx2 = -0.4 + 0.3 * (t < T_CRUMPLE_HIT ? 0 : slide2);
    const face2: Face = t < T_CRUMPLE_HIT ? "neutral" : t < T_CRUMPLE_HIT + 1.7 ? "worried" : "relief";
    cc.driver2.set(personTex("driver", face2, t < T_CRUMPLE_HIT ? 0 : railStress * 0.55), [lc.g.position.x + dx2 + 0.1, 0.54, lc.g.position.z + 0.12], camp, 0.98);
    // the board and its elephants (three, stacked on the 5 cm side, the moment the narrator says so)
    const te = wt("n9", "three", "s");
    this.eles.forEach((el, k) => {
      const age = t - te - k * 0.12, on = age > 0 ? ease(age / 0.18) : 0;
      const off = smooth((t - wt("n9", "give", "s")) / 0.35);
      el.set(on > 0 && off < 1 ? elephantTex(clamp01((age - 0.2) * 1.2)) : null, at("lab", 12.95 + 0.08 * (k % 2), 2.84 + 1.0 * k - (1 - on) * 2.5 + 3.0 * off, 0.06), camp, 0.85 * (0.6 + 0.4 * on));
    });
    // ---------------- show: 1959, the engineer by the car ----------------
    cc.barenyi.set(t > ls("n11") + 0.6 ? personTex("engineer", "smile", 0) : null, at("show", 3.4, 0, 1.4), camp, 1);
    this.cars.w111.pose(0, 0, 0);
    // ---------------- wall: the ending ----------------
    const tAfter = ls("n13"), tLook = wt("n13", "made", "s") - 0.2;
    this.cars.endTank.pose(0.04, 0.8, 0, 0);
    this.cars.endW111.pose(1.0, 0.18, 0.12, 0);
    this.crew.forEach((cw, k) => {
      const tk = t - tAfter - k * 0.18, walkU = clamp01(tk / (tLook - tAfter)), run = smooth((t - tLook) / 1.5);
      const xw = 1.6 + 4.2 * walkU - 0.3 * run - k * 1.2 * (1 - 0.7 * run), zw = 0.4 - 2.4 * run + (k - 1) * 0.5 * (1 - 0.5 * run);
      cw.set(t >= tAfter ? personTex("crew", t > tLook ? "worried" : "neutral", 0, Math.sin(t * (t > tLook ? 14 : 7) + k) > 0 ? 1 : -1) : null,
        [SETS.wall[0] + xw, Math.abs(Math.sin(t * (t > tLook ? 14 : 7) + k)) * (t > tLook ? 0.1 : 0.04), SETS.wall[2] + zw], camp, 0.95);
    });
    // ---------------- puffs ----------------
    for (const q of this.puffs) { q.mat.opacity = 0; q.m.visible = false; }
    for (const { q, ev: e, k } of this.pu) {
      const ev = this.plan[e], age = t - ev.t - hh(e * 31 + k) * 0.08;
      if (age < 0 || age > 1.8) continue;
      const kk = age / 1.8, vx = (hh(k + 9 + e * 5) - 0.4) * ev.spread, vy = ev.up * (0.6 + 0.8 * hh(k + 4 + e)), vz = (hh(k + 17 + e * 3) - 0.5) * ev.spread;
      q.m.visible = true;
      q.m.position.set(ev.p[0] + vx * age * (1 - 0.4 * kk), ev.p[1] + vy * age, ev.p[2] + vz * age);
      q.m.scale.setScalar(ev.s * (0.6 + 0.8 * hh(k + e * 2)) * (0.5 + 1.3 * Math.sqrt(kk))); q.mat.opacity = 0.9 * (1 - kk) * Math.min(1, age / 0.06);
      q.m.rotation.y = Math.atan2(cam.position.x - q.m.position.x, cam.position.z - q.m.position.z);
    }
    // the ending's smoke keeps coming off the folded car
    return tgt;
  }
}
export { END_T };
