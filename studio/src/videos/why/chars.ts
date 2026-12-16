// WHY ep1: painted textures and the flat character cards. People are cards: a face card swapped per expression, arms drawn at an
// angle per pose (so they hammer, weld, carry, point and write), a body tinted by data (magenta = violent stop). No rigging.
// Nothing here carries explanation: no maths, no labels. The only words in the world are a year on a wall and a year on a banner.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { clamp01 } from "./story";

export const INK = "#241726";
export const hh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
const HEAT: [number, string][] = [[0, "#f4efd8"], [0.2, "#ffe14d"], [0.5, "#ff9a2e"], [0.8, "#ff3a8e"], [1, "#e0149c"]];
export const heatHex = (s: number): string => {
  const x = clamp01(s);
  for (let i = 1; i < HEAT.length; i++) if (x <= HEAT[i][0]) {
    const [a, ca] = HEAT[i - 1], [b, cb] = HEAT[i];
    return "#" + new THREE.Color(ca).lerp(new THREE.Color(cb), (x - a) / (b - a)).getHexString();
  }
  return HEAT[HEAT.length - 1][1];
};
export const mixHex = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(t)).getHexString();

// ---------------- painted surfaces ----------------
const cv = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => ctex(key, w, h, draw);
const VARIANTS = [
  { wall: "#d8c6a8", trim: "#f1e8d6", shutter: "#5b7a5a", awn: ["#b4443a", "#efe6d2"] },
  { wall: "#c9b79a", trim: "#efe4cf", shutter: "#7b4a3a", awn: ["#2f5f8f", "#efe6d2"] },
  { wall: "#d9cdb4", trim: "#f4ecda", shutter: "#3f5f78", awn: ["#c2893a", "#efe6d2"] },
  { wall: "#bfae94", trim: "#ece0c8", shutter: "#6a6a52", awn: ["#7a3a4a", "#efe6d2"] },
  { wall: "#cfc0a2", trim: "#f0e6d0", shutter: "#8a5a34", awn: ["#3f7a5a", "#efe6d2"] },
  { wall: "#c4b8a8", trim: "#eee6d6", shutter: "#4a5a6e", awn: ["#b4443a", "#d8ccb0"] },
];
export const NVAR = VARIANTS.length;
/** one old-town house front: 8 m wide, three levels (shop below, two floors above) */
export const facadeTex = (v: number) => cv("facade" + v, 512, 640, (g, r) => {
  const V = VARIANTS[v % NVAR];
  g.fillStyle = V.wall; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "70,50,30"},0.05)`; g.fillRect(r() * 512, r() * 640, 12 + r() * 30, 4); }
  g.fillStyle = V.trim; g.fillRect(0, 0, 512, 34); g.fillRect(0, 300, 512, 14); g.fillRect(0, 430, 512, 10);
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(0, 0, 512, 34);
  for (const y0 of [60, 336]) for (let c = 0; c < 3; c++) {
    const x0 = 44 + c * 156;
    g.fillStyle = V.shutter; g.fillRect(x0 - 26, y0, 24, 150); g.fillRect(x0 + 92, y0, 24, 150);
    g.fillStyle = V.trim; g.fillRect(x0 - 4, y0 - 6, 100, 166);
    g.fillStyle = "#4a5d72"; g.fillRect(x0, y0, 92, 154);
    g.fillStyle = "rgba(190,215,235,.5)"; g.fillRect(x0 + 6, y0 + 6, 36, 60);
    g.strokeStyle = V.trim; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 46, y0); g.lineTo(x0 + 46, y0 + 154); g.moveTo(x0, y0 + 76); g.lineTo(x0 + 92, y0 + 76); g.stroke();
    g.fillStyle = "#8a7e6e"; g.fillRect(x0 - 8, y0 + 158, 108, 12);
    if (r() > 0.55) { g.fillStyle = "#c8a24a"; g.fillRect(x0 + 6, y0 + 100, 30, 48); }       // a lit lamp behind the glass
  }
  // shop floor: awning, window, door (no signs)
  g.fillStyle = V.awn[0]; g.fillRect(14, 452, 484, 40);
  for (let i = 0; i < 12; i++) { g.fillStyle = V.awn[i % 2]; g.fillRect(14 + i * 40.3, 452, 40.3, 40); }
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(14, 452, 484, 40);
  g.fillStyle = "#b9d0c8"; g.fillRect(34, 502, 270, 120); g.fillStyle = "#e8c88a"; g.fillRect(48, 580, 240, 38);
  for (let i = 0; i < 7; i++) { g.fillStyle = ["#b4443a", "#2f5f8f", "#c2893a", "#3f7a5a"][i % 4]; g.fillRect(56 + i * 34, 556, 22, 26); }
  g.strokeStyle = V.trim; g.lineWidth = 8; g.strokeRect(34, 502, 270, 120);
  g.fillStyle = V.shutter; g.fillRect(344, 498, 120, 142); g.fillStyle = "#c8a24a"; g.beginPath(); g.arc(446, 574, 6, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(344, 498, 120, 142);
});
export const factoryWindowsTex = () => cv("factwin", 512, 512, (g, r) => {
  g.fillStyle = "#8d4b3b"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 10; x++) { g.fillStyle = `hsl(${12 + r() * 8},${40 + r() * 14}%,${32 + r() * 10}%)`; g.fillRect(x * 52 - (y % 2) * 26 + 2, y * 32 + 2, 48, 28); }
  for (let c = 0; c < 3; c++) for (let rr = 0; rr < 2; rr++) {
    const x0 = 22 + c * 160, y0 = 40 + rr * 240;
    g.fillStyle = "#3a3d46"; g.fillRect(x0 - 6, y0 - 6, 132, 212); g.fillStyle = "#a8c4d4"; g.fillRect(x0, y0, 120, 200);
    g.strokeStyle = "#3a3d46"; g.lineWidth = 6; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 30, y0); g.lineTo(x0 + i * 30, y0 + 200); g.stroke(); }
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x0, y0 + i * 33); g.lineTo(x0 + 120, y0 + i * 33); g.stroke(); }
  }
});
export const hazardTex = () => cv("hazard", 256, 256, (g) => { g.fillStyle = "#f2c230"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#23242b"; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, 256); g.lineTo(i * 64 + 32, 256); g.lineTo(i * 64 + 160, 0); g.lineTo(i * 64 + 128, 0); g.fill(); } });
export const asphaltTex = () => cv("asph", 256, 256, (g, r) => { g.fillStyle = "#5e6372"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.09)"; g.fillRect(r() * 256, r() * 256, 3, 3); } });
export const cobbleTex = () => cv("cobbleW", 256, 256, (g, r) => { g.fillStyle = "#7d7568"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = ["#a79d8c", "#9b9181", "#b3a995", "#8f8676"][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x * 32 + 16 + (y % 2) * 14, y * 32 + 16, 14, 12, 0, 0, 7); g.fill(); } });
export const concreteTex = () => cv("conc", 256, 256, (g, r) => { g.fillStyle = "#b4b6bd"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.07)"; g.fillRect(r() * 256, r() * 256, 4, 3); } g.strokeStyle = "rgba(40,40,60,.25)"; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); });
export const woodTex = () => cv("wood", 256, 256, (g, r) => { g.fillStyle = "#a8774c"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(60,30,10,${0.12 + 0.08 * r()})`; g.fillRect(0, i * 32, 256, 3); g.fillStyle = "rgba(255,230,190,.12)"; g.fillRect(r() * 200, i * 32 + 8, 50, 4); } });
export const darkWoodTex = () => cv("dwood", 256, 256, (g, r) => { g.fillStyle = "#5a3a26"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(20,8,0,${0.15 + 0.1 * r()})`; g.fillRect(0, i * 26, 256, 3); } });
export const linoTex = () => cv("lino", 256, 256, (g) => { g.fillStyle = "#b9a36a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#8a7a52"; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64); });
export const grassTex = () => cv("grassW", 256, 256, (g, r) => { g.fillStyle = "#7f9a5a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.fillStyle = ["#6d8a4c", "#8fab66", "#789355"][Math.floor(r() * 3)]; g.fillRect(r() * 256, r() * 256, 2, 5); } });
export const plasterTex = () => cv("plast", 128, 128, (g, r) => { g.fillStyle = "#d8cfbd"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 160; i++) { g.fillStyle = "rgba(90,70,50,.05)"; g.fillRect(r() * 128, r() * 128, 8, 3); } });
export const brickWallTex = () => cv("brickw", 256, 256, (g, r) => { g.fillStyle = "#8d4b3b"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { g.fillStyle = `hsl(${12 + r() * 8},${40 + r() * 14}%,${34 + r() * 10}%)`; g.fillRect(x * 52 - (y % 2) * 26 + 2, y * 32 + 2, 48, 28); } });
export const calendarTex = (year: string) => cv("cal" + year, 512, 640, (g) => {
  g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 512, 640); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 502, 630);
  g.fillStyle = "#c0353a"; g.fillRect(5, 5, 502, 230); g.fillStyle = "#fff"; g.font = "bold 190px 'Arial Black', Arial, sans-serif"; g.textAlign = "center"; g.fillText(year, 256, 190);
  g.fillStyle = "#cdbfa8"; for (let r2 = 0; r2 < 5; r2++) for (let c = 0; c < 7; c++) g.fillRect(40 + c * 64, 268 + r2 * 62, 44, 36);
});
export const bannerTex = (year: string) => cv("ban" + year, 768, 256, (g) => {
  g.fillStyle = "#f2e6c8"; g.fillRect(0, 0, 768, 256); g.strokeStyle = "#8a2a2a"; g.lineWidth = 14; g.strokeRect(10, 10, 748, 236);
  g.fillStyle = "#8a2a2a"; g.font = "bold 190px 'Arial Black', Arial, sans-serif"; g.textAlign = "center"; g.fillText(year, 384, 196);
});
export const glassTex = () => cv("glassS", 64, 64, (g) => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#d8ecf6"); gr.addColorStop(1, "#a9c8dc"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

/** pencil drawings on paper: pictures only. state 0 old rigid car, 1 old car crossed out, 2 the new three-zone car (progress 0..1), 3 blank */
export const sketchTex = (state: number, prog: number) => {
  const q = Math.round(clamp01(prog) * 8);
  return cv(`sketch${state}_${q}`, 512, 360, (g) => {
    g.fillStyle = "#efe6cc"; g.fillRect(0, 0, 512, 360); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(6, 6, 500, 348);
    g.lineJoin = "round"; g.lineCap = "round";
    const car = (x: number, y: number, w: number, fillA: string | null, fillB: string | null, fillC: string | null) => {
      const a = w * 0.3, b = w * 0.4;
      g.lineWidth = 6; g.strokeStyle = INK;
      g.fillStyle = fillA ?? "rgba(0,0,0,0)"; g.beginPath(); g.roundRect(x, y + 50, a, 70, 12); if (fillA) g.fill(); g.stroke();
      g.fillStyle = fillB ?? "rgba(0,0,0,0)"; g.beginPath(); g.roundRect(x + a, y, b, 120, 12); if (fillB) g.fill(); g.stroke();
      g.fillStyle = fillC ?? "rgba(0,0,0,0)"; g.beginPath(); g.roundRect(x + a + b, y + 50, w - a - b, 70, 12); if (fillC) g.fill(); g.stroke();
      for (const wx of [x + 26, x + w - 54]) { g.fillStyle = "#4a4d5a"; g.beginPath(); g.arc(wx + 14, y + 132, 20, 0, 7); g.fill(); g.stroke(); }
    };
    if (state === 0 || state === 1) { car(60, 120, 390, null, null, null); }
    if (state === 1) { g.strokeStyle = "#b02a2a"; g.lineWidth = 12; g.beginPath(); g.moveTo(40, 80); g.lineTo(470, 300); g.moveTo(470, 80); g.lineTo(40, 300); g.stroke(); }
    if (state === 2) {
      const p = q / 8;
      g.save(); g.beginPath(); g.rect(0, 0, 512 * p + 20, 360); g.clip();
      car(60, 110, 390, "#ffd24a", "#4d7de0", "#ffd24a");
      g.restore();
    }
  });
};

// ---------------- people ----------------
export type Face = "neutral" | "worried" | "frown" | "shock" | "relief" | "smile" | "wince" | "confused" | "calm";
export type Item = "none" | "hammer" | "torch" | "paper" | "pencil" | "panel" | "wrench" | "model" | "crossed";
export type Pose = { la?: number; ra?: number; item?: Item; stride?: number };
type Look = { coat: string; pants: string; hair: string; skin: string; hat?: string; hatStyle?: "cap" | "fedora" | "hard"; tie?: string; bald?: boolean; apron?: string; dress?: boolean; dummy?: boolean };
export const LOOKS: Record<string, Look> = {
  bela: { coat: "#e9e4d6", pants: "#2c2f3a", hair: "#2a1e18", skin: "#f1c9a2", tie: "#3a3f58" },
  eng: { coat: "#a9a58f", pants: "#3a3d4a", hair: "#4a3a2a", skin: "#f0c8a4", tie: "#6a3a3a" },
  boss: { coat: "#6b7280", pants: "#3a3d48", hair: "#cfcfcf", skin: "#ecd0b6", tie: "#8a2a2a", bald: true },
  worker: { coat: "#3f6a98", pants: "#3a4a62", hair: "#2a2020", skin: "#e3b98f", hat: "#3f6a98", hatStyle: "cap" },
  worker2: { coat: "#8a6a3a", pants: "#40392e", hair: "#3a2a20", skin: "#d6a67a", hat: "#8a6a3a", hatStyle: "cap" },
  mech: { coat: "#7a6a4a", pants: "#6a5a3a", hair: "#2a2020", skin: "#e6bc94", hat: "#4a4a4a", hatStyle: "cap" },
  super: { coat: "#efece2", pants: "#3a3d4a", hair: "#a8a8a8", skin: "#ecc9a6", tie: "#3a4a72", bald: true },
  ped1: { coat: "#7d7a72", pants: "#3a3d48", hair: "#3a2a20", skin: "#efc9a6", hat: "#5a5a5a", hatStyle: "fedora" },
  ped2: { coat: "#5f7a58", pants: "#4a4238", hair: "#6a4a2a", skin: "#f1cfae", },
  ped3: { coat: "#b4443a", pants: "#b4443a", hair: "#2a1e18", skin: "#f0cfb0", dress: true },
  ped4: { coat: "#46628a", pants: "#2e3446", hair: "#8a8a8a", skin: "#e8c4a0", hat: "#46628a", hatStyle: "fedora" },
  ped5: { coat: "#c8a24a", pants: "#7a6a4a", hair: "#5a3a2a", skin: "#f0cfb0", dress: true },
  crew: { coat: "#ff7a1a", pants: "#3a4358", hair: "#2a2020", skin: "#c99067", hat: "#ff7a1a", hatStyle: "hard" },
  dummy: { coat: "#f2c230", pants: "#e0ae20", hair: "#f2c230", skin: "#f2c230", dummy: true },
};
const drawFace = (g: CanvasRenderingContext2D, cx: number, cy: number, face: Face, L: Look) => {
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 7; g.lineCap = "round";
  if (L.dummy) {
    g.fillStyle = INK; g.beginPath(); g.arc(cx - 70, cy + 10, 34, 0, Math.PI / 2); g.lineTo(cx - 70, cy + 10); g.fill(); g.beginPath(); g.arc(cx + 70, cy + 10, 34, Math.PI / 2, Math.PI); g.lineTo(cx + 70, cy + 10); g.fill();
    g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 52, cy - 22); g.lineTo(cx - 20, cy + 6); g.moveTo(cx - 20, cy - 22); g.lineTo(cx - 52, cy + 6); g.moveTo(cx + 20, cy - 22); g.lineTo(cx + 52, cy + 6); g.moveTo(cx + 52, cy - 22); g.lineTo(cx + 20, cy + 6); g.stroke();
    g.beginPath(); g.moveTo(cx - 24, cy + 56); g.lineTo(cx + 24, cy + 56); g.stroke(); return;
  }
  const big = face === "shock" ? 1.35 : face === "worried" ? 1.1 : 1;
  const eye = (x: number) => { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, cy - 4, 18 * big, 22 * big, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 2, cy - 2, 7 * big, 0, 7); g.fill(); };
  eye(cx - 34); eye(cx + 34); g.lineWidth = 8;
  const brow = (x: number, a: number) => { g.beginPath(); g.moveTo(x - 22, cy - 40 + a); g.lineTo(x + 22, cy - 40 - a); g.stroke(); };
  if (face === "frown") { brow(cx - 34, -14); brow(cx + 34, 14); }
  else if (face === "worried" || face === "wince") { brow(cx - 34, 12); brow(cx + 34, -12); }
  else if (face === "shock") { g.beginPath(); g.moveTo(cx - 56, cy - 56); g.lineTo(cx - 14, cy - 60); g.moveTo(cx + 14, cy - 60); g.lineTo(cx + 56, cy - 56); g.stroke(); }
  else if (face === "confused") { g.beginPath(); g.moveTo(cx - 56, cy - 40); g.lineTo(cx - 14, cy - 40); g.moveTo(cx + 14, cy - 52); g.lineTo(cx + 56, cy - 62); g.stroke(); }
  else if (face === "calm") { g.beginPath(); g.moveTo(cx - 52, cy - 44); g.lineTo(cx - 16, cy - 46); g.moveTo(cx + 16, cy - 46); g.lineTo(cx + 52, cy - 44); g.stroke(); }
  g.lineWidth = 8; g.beginPath();
  if (face === "shock") { g.fillStyle = "#6b1a24"; g.ellipse(cx, cy + 52, 20, 28, 0, 0, 7); g.fill(); g.stroke(); }
  else if (face === "frown") { g.arc(cx, cy + 74, 36, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (face === "smile" || face === "relief") { g.arc(cx, cy + 36, 38, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else if (face === "wince" || face === "confused") { g.moveTo(cx - 28, cy + 56); g.lineTo(cx - 10, cy + 48); g.lineTo(cx + 10, cy + 60); g.lineTo(cx + 28, cy + 50); g.stroke(); }
  else if (face === "worried") { g.arc(cx, cy + 66, 26, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else { g.moveTo(cx - 24, cy + 54); g.lineTo(cx + 24, cy + 54); g.stroke(); }
};
/** 320 x 520 card, feet at y = 500, arms at angles from hanging (0) outward/up (positive), items at the right hand */
const drawPerson = (g: CanvasRenderingContext2D, kind: string, face: Face, tint: string | null, pose: Pose) => {
  const L = LOOKS[kind], cx = 160, st = pose.stride ?? 0, la = pose.la ?? 0.12, ra = pose.ra ?? 0.12, item = pose.item ?? "none";
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 8;
  const coat = tint ?? L.coat;
  g.fillStyle = L.pants;
  if (L.dress) { g.fillStyle = coat; g.beginPath(); g.moveTo(cx - 70, 340); g.lineTo(cx + 70, 340); g.lineTo(cx + 96, 470); g.lineTo(cx - 96, 470); g.closePath(); g.fill(); g.stroke(); g.fillStyle = L.skin;
    for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * 30 + s * st * 12 - 12, 460, 24, 40, 8); g.fill(); g.stroke(); } }
  else for (const s of [-1, 1]) { const dx = s * 34 + s * st * 18; g.beginPath(); g.roundRect(cx + dx - 22, 360, 44, 140, 16); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(cx + dx + s * 6, 498, 34, 14, 0, 0, 7); g.fill(); g.fillStyle = L.pants; }
  const arm = (s: number, ang: number) => {
    const sx = cx + s * 78, sy = 238, len = 122, ex = sx + s * Math.sin(ang) * len, ey = sy + Math.cos(ang) * len;
    g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = coat; g.save(); g.translate(sx, sy); g.rotate(-s * ang); g.beginPath(); g.roundRect(-22, -6, 44, len, 22); g.fill(); g.stroke(); g.restore();
    g.fillStyle = L.skin; g.beginPath(); g.arc(ex, ey, 22, 0, 7); g.fill(); g.stroke();
    return [ex, ey] as const;
  };
  g.fillStyle = coat; g.beginPath(); g.roundRect(cx - 78, 220, 156, 170, 44); g.fill(); g.stroke();
  if (L.apron) { g.fillStyle = L.apron; g.fillRect(cx - 50, 300, 100, 90); }
  const [lx, ly] = arm(-1, la); const [rx, ry] = arm(1, ra);
  if (L.tie) { g.fillStyle = L.tie; g.beginPath(); g.moveTo(cx - 12, 226); g.lineTo(cx + 12, 226); g.lineTo(cx + 18, 322); g.lineTo(cx, 342); g.lineTo(cx - 18, 322); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = L.skin; g.beginPath(); g.ellipse(cx, 150, 112, 106, 0, 0, 7); g.fill(); g.stroke();
  if (L.dummy) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 100, 150); g.lineTo(cx + 100, 150); g.stroke(); }
  else if (!L.bald) { g.fillStyle = L.hair; g.beginPath(); g.ellipse(cx, 78, 108, 52, 0, Math.PI, 0); g.fill(); g.stroke(); }
  else { g.fillStyle = L.hair; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 106, 150, 14, 40, 0, 0, 7); g.fill(); g.stroke(); } }
  if (L.hat) {
    g.fillStyle = L.hat;
    if (L.hatStyle === "fedora") { g.beginPath(); g.ellipse(cx, 76, 142, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(cx - 82, 12, 164, 70, 26); g.fill(); g.stroke(); }
    else if (L.hatStyle === "hard") { g.beginPath(); g.ellipse(cx, 66, 112, 52, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(cx - 124, 62, 248, 14); g.strokeRect(cx - 124, 62, 248, 14); }
    else { g.beginPath(); g.ellipse(cx, 70, 112, 40, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(cx - 112, 66, 224, 14); g.strokeRect(cx - 112, 66, 224, 14); }
  }
  drawFace(g, cx, 156, face, L);
  // items
  g.strokeStyle = INK; g.lineWidth = 7;
  if (item === "hammer") { g.fillStyle = "#7a5230"; g.save(); g.translate(rx, ry); g.rotate(-ra * 0.2); g.beginPath(); g.roundRect(-8, -92, 16, 100, 4); g.fill(); g.stroke(); g.fillStyle = "#6c717c"; g.beginPath(); g.roundRect(-36, -118, 72, 36, 6); g.fill(); g.stroke(); g.restore(); }
  if (item === "torch") { g.fillStyle = "#4a4d58"; g.save(); g.translate(rx, ry); g.beginPath(); g.roundRect(-8, -64, 16, 70, 5); g.fill(); g.stroke(); g.restore(); }
  if (item === "wrench") { g.fillStyle = "#8a909c"; g.save(); g.translate(rx, ry); g.rotate(0.3); g.beginPath(); g.roundRect(-7, -84, 14, 90, 5); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -90, 18, 0, 7); g.fill(); g.stroke(); g.restore(); }
  if (item === "pencil") { g.strokeStyle = "#d8a62a"; g.lineWidth = 9; g.beginPath(); g.moveTo(rx, ry + 8); g.lineTo(rx + 20, ry - 52); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(rx, ry + 8); g.lineTo(rx - 3, ry + 22); g.stroke(); }
  if (item === "paper") { g.fillStyle = "#efe6cc"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(cx - 70, 262, 150, 108, 4); g.fill(); g.stroke(); g.strokeStyle = "#b9ad90"; g.lineWidth = 5; for (const yy of [290, 314, 338]) { g.beginPath(); g.moveTo(cx - 52, yy); g.lineTo(cx + 56, yy); g.stroke(); } g.fillStyle = L.skin; g.strokeStyle = INK; for (const [hx, hy] of [[lx, ly], [rx, ry]]) { g.beginPath(); g.arc(hx, hy, 22, 0, 7); g.fill(); g.stroke(); } }
  if (item === "panel") { g.fillStyle = "#8f98a6"; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(cx - 126, 276, 252, 110, 6); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(cx - 110, 288, 120, 10); g.fillStyle = L.skin; for (const hx of [cx - 112, cx + 112]) { g.beginPath(); g.arc(hx, 340, 22, 0, 7); g.fill(); g.stroke(); } }
  if (item === "model") { g.fillStyle = "#c8a24a"; g.save(); g.translate(rx, ry); g.beginPath(); g.roundRect(-38, -40, 76, 34, 8); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-18, -66, 38, 28, 6); g.fill(); g.stroke(); g.fillStyle = INK; for (const x of [-22, 22]) { g.beginPath(); g.arc(x, -4, 10, 0, 7); g.fill(); } g.restore(); }
  if (item === "crossed") { g.fillStyle = coat; g.beginPath(); g.roundRect(cx - 86, 284, 172, 44, 20); g.fill(); g.stroke(); g.fillStyle = L.skin; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 84, 298, 20, 0, 7); g.fill(); g.stroke(); } }
};
const q = (x: number) => Math.round(x * 4) / 4;
const poseKey = (p: Pose) => `${q(p.la ?? 0.12)}|${q(p.ra ?? 0.12)}|${p.item ?? "none"}|${Math.round((p.stride ?? 0) * 2) / 2}`;
const texCache = new Map<string, THREE.CanvasTexture>();
const cardTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = texCache.get(key);
  if (!t) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t); }
  return t;
};
export const personTex = (kind: string, face: Face, heat: number, pose: Pose = {}) => {
  const qh = Math.round(clamp01(heat) * 6) / 6, tint = qh > 0.01 ? mixHex(LOOKS[kind].coat, heatHex(qh), 0.85) : null;
  return cardTex(`p|${kind}|${face}|${qh}|${poseKey(pose)}`, 320, 520, (g) => drawPerson(g, kind, face, tint, pose));
};
const drawElephant = (g: CanvasRenderingContext2D) => {
  g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = "#9aa3b4";
  g.beginPath(); g.ellipse(190, 330, 150, 112, 0, 0, 7); g.fill(); g.stroke();
  for (const x of [100, 270]) { g.beginPath(); g.roundRect(x - 34, 380, 68, 110, 22); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(86, 250, 76, 74, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#c3c9d6"; g.beginPath(); g.ellipse(112, 236, 52, 66, 0.2, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#9aa3b4";
  g.beginPath(); g.moveTo(40, 270); g.quadraticCurveTo(10, 360, 44, 420); g.lineWidth = 26; g.stroke(); g.lineWidth = 8;
  g.fillStyle = "#fff"; g.beginPath(); g.arc(70, 238, 12, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(72, 240, 6, 0, 7); g.fill();
  g.fillStyle = "#f4efe0"; g.beginPath(); g.moveTo(40, 290); g.quadraticCurveTo(20, 310, 30, 330); g.lineTo(46, 304); g.fill(); g.stroke();
};
export const elephantTex = () => cardTex("ele", 360, 520, drawElephant);
export const puffTex = () => cardTex("puff", 128, 128, (g) => { g.fillStyle = "#f3efe6"; g.strokeStyle = INK; g.lineWidth = 6; for (const [x, y, r] of [[64, 70, 36], [38, 58, 26], [90, 58, 28], [62, 42, 26]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.beginPath(); g.arc(64, 70, 36, 0.6 * Math.PI, 2.2 * Math.PI); g.stroke(); });
export const sparkTex = () => cardTex("spark", 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "#fff7c0"); gr.addColorStop(0.4, "#ffb23a"); gr.addColorStop(1, "rgba(255,120,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

/** a pool of billboard cards: ask for as many as the frame needs, the rest stay hidden */
export class CardPool {
  private cards: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = []; private i = 0;
  constructor(root: THREE.Object3D, n: number) {
    const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    for (let k = 0; k < n; k++) {
      const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat); mesh.layers.set(NOINK); mesh.renderOrder = 3; mesh.visible = false; root.add(mesh); this.cards.push({ mesh, mat });
    }
  }
  begin() { for (let k = 0; k < this.i; k++) this.cards[k].mesh.visible = false; this.i = 0; }
  /** pos = feet; h = height in metres (width follows the texture aspect w/h); tilt = z-rotation (a head shake, a sway) */
  put(tex: THREE.Texture, pos: [number, number, number], cam: THREE.Camera, h: number, aspect = 0.62, o: { flip?: boolean; tilt?: number; tone?: number } = {}) {
    if (this.i >= this.cards.length) return;
    const c = this.cards[this.i++]; c.mat.map = tex; c.mat.color.setScalar(o.tone ?? 1);
    c.mesh.visible = true; c.mesh.position.set(...pos); c.mesh.scale.set((o.flip ? -1 : 1) * h * aspect, h, 1);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]), o.tilt ?? 0, "YXZ");
  }
}
