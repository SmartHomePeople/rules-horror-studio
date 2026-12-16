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
    g.clearRect(x0, y0, 92, 154);
    g.strokeStyle = V.trim; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 46, y0); g.lineTo(x0 + 46, y0 + 154); g.moveTo(x0, y0 + 76); g.lineTo(x0 + 92, y0 + 76); g.stroke();
    g.fillStyle = "#8a7e6e"; g.fillRect(x0 - 8, y0 + 158, 108, 12);
  }
  // shop floor: awning, window, door (no signs)
  g.fillStyle = V.awn[0]; g.fillRect(14, 452, 484, 40);
  for (let i = 0; i < 12; i++) { g.fillStyle = V.awn[i % 2]; g.fillRect(14 + i * 40.3, 452, 40.3, 40); }
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(14, 452, 484, 40);
  g.clearRect(34, 502, 270, 120);
  g.strokeStyle = V.trim; g.lineWidth = 8; g.strokeRect(34, 502, 270, 120); g.beginPath(); g.moveTo(169, 502); g.lineTo(169, 622); g.stroke();
  g.fillStyle = V.shutter; g.fillRect(344, 498, 120, 142); g.clearRect(360, 514, 88, 56); g.strokeStyle = V.trim; g.lineWidth = 6; g.strokeRect(360, 514, 88, 56); g.fillStyle = "#c8a24a"; g.beginPath(); g.arc(446, 574, 6, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(344, 498, 120, 142);
});
/** what is behind the glass: lit rooms (curtains, lamp, picture, shelves) and the shop (shelves of goods, a counter): same layout as facadeTex, painted on a panel set back behind it */
export const interiorTex = (v: number) => cv("interior" + v, 512, 640, (g, r) => {
  g.fillStyle = "#6a5848"; g.fillRect(0, 0, 512, 640);
  const room = (x0: number, y0: number, w: number, h: number) => {
    const gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, "#e8cf9a"); gr.addColorStop(1, "#b9965c"); g.fillStyle = gr; g.fillRect(x0 - 10, y0 - 10, w + 20, h + 20);
    g.fillStyle = "#a8423a"; g.fillRect(x0 - 10, y0 - 10, 18, h + 20); g.fillRect(x0 + w - 8, y0 - 10, 18, h + 20);
    if (r() > 0.4) { g.fillStyle = "#6a4a30"; g.fillRect(x0 + 18, y0 + 56, 34, h - 56); g.fillStyle = "#c8a24a"; for (let i = 0; i < 4; i++) g.fillRect(x0 + 22, y0 + 66 + i * 22, 26, 12); }
    g.fillStyle = "#4a5a72"; g.fillRect(x0 + w - 56, y0 + 26, 36, 46); g.strokeStyle = "#e8d8a8"; g.lineWidth = 4; g.strokeRect(x0 + w - 56, y0 + 26, 36, 46);
    g.strokeStyle = "#3a3028"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + w / 2, y0 - 10); g.lineTo(x0 + w / 2, y0 + 30); g.stroke(); g.fillStyle = "#fff0b0"; g.beginPath(); g.arc(x0 + w / 2, y0 + 38, 14, 0, 7); g.fill();
    g.fillStyle = "#8a6a44"; g.fillRect(x0 - 10, y0 + h - 28, w + 20, 38);
  };
  for (const y0 of [60, 336]) for (let c = 0; c < 3; c++) room(44 + c * 156, y0, 92, 154);
  g.fillStyle = "#cdb88c"; g.fillRect(24, 492, 300, 148);
  for (let i = 0; i < 3; i++) { g.fillStyle = "#7a5a3a"; g.fillRect(34, 520 + i * 36, 280, 8); for (let k = 0; k < 9; k++) { g.fillStyle = ["#b4443a", "#2f5f8f", "#c2893a", "#3f7a5a", "#e8d8a8"][(k + i) % 5]; g.fillRect(40 + k * 30, 494 + i * 36 + (i ? 2 : 0), 20, 26); } }
  g.fillStyle = "#5a3a28"; g.fillRect(24, 592, 300, 48); g.fillStyle = "#e8c88a"; g.fillRect(40, 580, 70, 12);
  g.fillStyle = "#5a4a3a"; g.fillRect(340, 492, 140, 148); g.fillStyle = "#cfd8dc"; g.fillRect(352, 506, 80, 50);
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
export type Face = "neutral" | "worried" | "frown" | "shock" | "relief" | "smile" | "wince" | "confused" | "calm" | "talk" | "yell";
export type Item = "none" | "hammer" | "torch" | "paper" | "pencil" | "panel" | "wrench" | "model" | "crossed";
export type Pose = { la?: number; ra?: number; item?: Item; stride?: number };
type Look = { coat: string; pants: string; hair: string; skin: string; hat?: string; hatStyle?: "cap" | "fedora" | "hard" | "bowler" | "cloche"; tie?: string; bald?: boolean; apron?: string; dress?: boolean; dummy?: boolean; stripe?: string; vest?: string; stache?: boolean; glasses?: boolean; pockets?: boolean; buttons?: boolean; bib?: string; dots?: string; scarf?: string; collar?: string };
export const LOOKS: Record<string, Look> = {
  bela: { coat: "#e6e0cf", pants: "#2c2f3a", hair: "#2a1e18", skin: "#f1c9a2", tie: "#3a3f58", collar: "#fbf8ee", pockets: true, vest: "#6a7186" },
  eng: { coat: "#a9a58f", pants: "#3a3d4a", hair: "#4a3a2a", skin: "#f0c8a4", tie: "#6a3a3a", collar: "#f4f0e4", pockets: true, glasses: true },
  boss: { coat: "#59606e", pants: "#3a3d48", hair: "#cfcfcf", skin: "#ecd0b6", tie: "#8a2a2a", bald: true, hat: "#25262d", hatStyle: "bowler", stripe: "#7d8493", vest: "#8a7448", stache: true, glasses: true, collar: "#f4f0e4", pockets: true },
  worker: { coat: "#3f6a98", pants: "#3a4a62", hair: "#2a2020", skin: "#e3b98f", hat: "#3f6a98", hatStyle: "cap", bib: "#35597f", buttons: true, pockets: true },
  worker2: { coat: "#8a6a3a", pants: "#40392e", hair: "#3a2a20", skin: "#d6a67a", hat: "#6a4f2a", hatStyle: "cap", apron: "#4a3a28", pockets: true, stache: true },
  mech: { coat: "#7a6a4a", pants: "#6a5a3a", hair: "#2a2020", skin: "#e6bc94", hat: "#4a4a4a", hatStyle: "cap", bib: "#5f5238", buttons: true, glasses: true },
  super: { coat: "#efece2", pants: "#3a3d4a", hair: "#a8a8a8", skin: "#ecc9a6", tie: "#3a4a72", bald: true, stache: true, pockets: true, collar: "#ffffff", glasses: true },
  ped1: { coat: "#7d7a72", pants: "#3a3d48", hair: "#3a2a20", skin: "#efc9a6", hat: "#5a5a5a", hatStyle: "fedora", stripe: "#9a978e", collar: "#f1ede0", scarf: "#a8433a", buttons: true },
  ped2: { coat: "#5f7a58", pants: "#4a4238", hair: "#6a4a2a", skin: "#f1cfae", collar: "#efe9d6", buttons: true, pockets: true, scarf: "#d8b44a" },
  ped3: { coat: "#b4443a", pants: "#b4443a", hair: "#2a1e18", skin: "#f0cfb0", dress: true, dots: "#f4e6d0", hat: "#2c2a34", hatStyle: "cloche", collar: "#f4e6d0" },
  ped4: { coat: "#46628a", pants: "#2e3446", hair: "#8a8a8a", skin: "#e8c4a0", hat: "#46628a", hatStyle: "fedora", stripe: "#5a77a2", stache: true, buttons: true, collar: "#eee8d8" },
  ped5: { coat: "#c8a24a", pants: "#7a6a4a", hair: "#5a3a2a", skin: "#f0cfb0", dress: true, dots: "#7a5a2a", hat: "#7a5a2a", hatStyle: "cloche", collar: "#f6ecd4" },
  crew: { coat: "#e8e4d6", pants: "#3a4358", hair: "#2a2020", skin: "#c99067", hat: "#ff7a1a", hatStyle: "hard", bib: "#ff7a1a", buttons: true, pockets: true },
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
  if (face === "frown" || face === "yell") { brow(cx - 34, -16); brow(cx + 34, 16); }
  else if (face === "worried" || face === "wince") { brow(cx - 34, 12); brow(cx + 34, -12); }
  else if (face === "shock") { g.beginPath(); g.moveTo(cx - 56, cy - 56); g.lineTo(cx - 14, cy - 60); g.moveTo(cx + 14, cy - 60); g.lineTo(cx + 56, cy - 56); g.stroke(); }
  else if (face === "confused") { g.beginPath(); g.moveTo(cx - 56, cy - 40); g.lineTo(cx - 14, cy - 40); g.moveTo(cx + 14, cy - 52); g.lineTo(cx + 56, cy - 62); g.stroke(); }
  else if (face === "calm") { g.beginPath(); g.moveTo(cx - 52, cy - 44); g.lineTo(cx - 16, cy - 46); g.moveTo(cx + 16, cy - 46); g.lineTo(cx + 52, cy - 44); g.stroke(); }
  g.lineWidth = 8; g.beginPath();
  if (face === "shock") { g.fillStyle = "#6b1a24"; g.ellipse(cx, cy + 52, 20, 28, 0, 0, 7); g.fill(); g.stroke(); }
  else if (face === "yell") { g.fillStyle = "#6b1a24"; g.ellipse(cx, cy + 58, 36, 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.fillRect(cx - 24, cy + 36, 48, 10); }
  else if (face === "talk") { g.fillStyle = "#6b1a24"; g.ellipse(cx, cy + 54, 24, 20, 0, 0, 7); g.fill(); g.stroke(); }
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
  g.save(); g.beginPath(); g.roundRect(cx - 78, 220, 156, 170, 44); g.clip();
  if (L.stripe) { g.strokeStyle = L.stripe; g.lineWidth = 4; for (let x = cx - 78; x < cx + 80; x += 16) { g.beginPath(); g.moveTo(x, 220); g.lineTo(x, 392); g.stroke(); } }
  if (L.dots && !L.dress) { g.fillStyle = L.dots; for (let y = 240; y < 390; y += 34) for (let x = cx - 66; x < cx + 70; x += 34) { g.beginPath(); g.arc(x + (y % 68 ? 17 : 0), y, 6, 0, 7); g.fill(); } }
  if (L.dots && L.dress) { g.fillStyle = L.dots; for (let y = 244; y < 390; y += 34) for (let x = cx - 66; x < cx + 70; x += 34) { g.beginPath(); g.arc(x + (y % 68 ? 17 : 0), y, 6, 0, 7); g.fill(); } }
  g.restore(); g.strokeStyle = INK; g.lineWidth = 8;
  if (L.vest) { g.fillStyle = L.vest; g.beginPath(); g.moveTo(cx - 42, 226); g.lineTo(cx + 42, 226); g.lineTo(cx + 54, 384); g.lineTo(cx - 54, 384); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = "#d9b64a"; for (const y of [276, 316, 352]) { g.beginPath(); g.arc(cx + 18, y, 5, 0, 7); g.fill(); } g.strokeStyle = "#d9b64a"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 30, 300); g.quadraticCurveTo(cx - 6, 336, cx + 28, 300); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8; }
  if (L.bib) { g.fillStyle = L.bib; g.beginPath(); g.roundRect(cx - 46, 280, 92, 108, 10); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = "#e0c060"; for (const x of [cx - 36, cx + 36]) { g.beginPath(); g.arc(x, 290, 6, 0, 7); g.fill(); } g.fillStyle = L.bib; g.lineWidth = 6; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(cx + s2 * 36, 286); g.lineTo(cx + s2 * 52, 226); g.lineTo(cx + s2 * 30, 226); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(cx - 28, 330, 56, 36); g.lineWidth = 8; }
  if (L.apron) { g.fillStyle = L.apron; g.beginPath(); g.roundRect(cx - 52, 276, 104, 112, 10); g.fill(); g.lineWidth = 6; g.stroke(); for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(cx + s2 * 40, 280); g.lineTo(cx + s2 * 58, 226); g.lineTo(cx + s2 * 36, 226); g.closePath(); g.fill(); g.stroke(); } g.lineWidth = 8; }
  if (L.pockets) { g.lineWidth = 5; g.fillStyle = "rgba(0,0,0,.14)"; for (const s2 of [-1, 1]) { g.beginPath(); g.roundRect(cx + s2 * 44 - 18, 330, 36, 34, 5); g.fill(); g.stroke(); } g.lineWidth = 8; }
  if (L.buttons && !L.bib) { g.fillStyle = "#e6dcc0"; for (const y of [266, 304, 342]) { g.beginPath(); g.arc(cx, y, 6, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); } g.lineWidth = 8; }
  if (L.scarf) { g.fillStyle = L.scarf; g.beginPath(); g.roundRect(cx - 52, 216, 104, 30, 14); g.fill(); g.lineWidth = 6; g.stroke(); g.beginPath(); g.roundRect(cx + 10, 232, 28, 62, 8); g.fill(); g.stroke(); g.lineWidth = 8; }
  const [lx, ly] = arm(-1, la); const [rx, ry] = arm(1, ra);
  if (L.tie) { g.fillStyle = L.tie; g.beginPath(); g.moveTo(cx - 12, 226); g.lineTo(cx + 12, 226); g.lineTo(cx + 18, 322); g.lineTo(cx, 342); g.lineTo(cx - 18, 322); g.closePath(); g.fill(); g.stroke(); }
  if (L.collar) { g.fillStyle = L.collar; g.lineWidth = 6; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(cx, 226); g.lineTo(cx + s2 * 40, 222); g.lineTo(cx + s2 * 22, 262); g.closePath(); g.fill(); g.stroke(); } g.lineWidth = 8; }
  g.fillStyle = L.skin; g.beginPath(); g.ellipse(cx, 150, 112, 106, 0, 0, 7); g.fill(); g.stroke();
  if (L.dummy) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 100, 150); g.lineTo(cx + 100, 150); g.stroke(); }
  else if (!L.bald) { g.fillStyle = L.hair; g.beginPath(); g.ellipse(cx, 78, 108, 52, 0, Math.PI, 0); g.fill(); g.stroke(); }
  else { g.fillStyle = L.hair; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 106, 150, 14, 40, 0, 0, 7); g.fill(); g.stroke(); } }
  if (L.hat) {
    g.fillStyle = L.hat;
    if (L.hatStyle === "fedora") { g.beginPath(); g.ellipse(cx, 76, 142, 26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(cx - 82, 12, 164, 70, 26); g.fill(); g.stroke(); }
    else if (L.hatStyle === "bowler") { g.beginPath(); g.ellipse(cx, 70, 138, 24, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(cx, 52, 88, 66, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = "#8a2a2a"; g.fillRect(cx - 86, 52, 172, 14); }
    else if (L.hatStyle === "cloche") { g.beginPath(); g.ellipse(cx, 70, 124, 38, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(cx - 124, 66, 248, 14); g.strokeRect(cx - 124, 66, 248, 14); g.fillStyle = "#e8d8a0"; g.beginPath(); g.moveTo(cx + 70, 60); g.quadraticCurveTo(cx + 130, 0, cx + 120, 70); g.fill(); g.stroke(); }
    else if (L.hatStyle === "hard") { g.beginPath(); g.ellipse(cx, 66, 112, 52, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(cx - 124, 62, 248, 14); g.strokeRect(cx - 124, 62, 248, 14); }
    else { g.beginPath(); g.ellipse(cx, 70, 112, 40, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(cx - 112, 66, 224, 14); g.strokeRect(cx - 112, 66, 224, 14); }
  }
  drawFace(g, cx, 156, face, L);
  if (L.stache) { g.fillStyle = L.hair === "#cfcfcf" || L.bald ? "#bdbdbd" : L.hair; g.lineWidth = 5; g.beginPath(); g.ellipse(cx - 20, 196, 26, 11, 0.25, 0, 7); g.ellipse(cx + 20, 196, 26, 11, -0.25, 0, 7); g.fill(); g.stroke(); }
  if (L.glasses) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(cx - 34, 152, 30, 0, 7); g.moveTo(cx + 64, 152); g.arc(cx + 34, 152, 30, 0, 7); g.moveTo(cx - 4, 152); g.lineTo(cx + 4, 152); g.stroke(); }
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
