// Numeric framing pass for the broadcast episode (phase 4). Bundles story.ts, projects each shot's subjects through the real camera
// keys (perspective, 9:16) and reports how much margin each one has. Also writes STORYBOARD.md (the per-shot plan).
// Usage: node scripts/framing.mjs [--md ../episodes/broadcast/ep01/STORYBOARD.md]
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, ".remotion-tmp", "story.mjs");
fs.mkdirSync(path.dirname(out), { recursive: true });
await build({ entryPoints: [path.join(root, `src/videos/${process.env.BC_DIR || "broadcast"}/story.ts`)], bundle: true, platform: "node", format: "esm", outfile: out, loader: { ".json": "json" }, logLevel: "error" });
const S = await import(pathToFileURL(out).href + "?" + Date.now());
const { SHOTS, SHOT_START, FPS, TOTAL, camAt, shotSpan } = S;

// subjects: [name, [x, y0, z], halfWidth(m), height(m)]  (cards are flat, so a box is enough)
const B = (n, x, y, z, w, h) => [n, [x, y, z], w, h];
const SUBJ = {
  family: [B("Nell", 8.4, 0.45, 0.3, 0.3, 0.95), B("Dad", 9.15, 0.45, 0.3, 0.32, 1.0), B("Arlo", 9.9, 0.45, 0.3, 0.32, 0.6)],
  faces: [B("Nell head", 8.4, 0.95, 0.3, 0.25, 0.5), B("Dad head", 9.15, 0.95, 0.3, 0.25, 0.5)],
  lock: [B("deadbolt", 4.7, 1.19, 2.62, 0.08, 0.12), B("hand", 5.0, 1.12, 2.74, 0.14, 0.22)],
  porchlight: [B("porch lantern", 4.0, 1.9, 2.45, 0.15, 0.3)],
  window: [B("Nell upper body", 5.55, 0.8, -2.6, 0.28, 0.85)],
  dad: [B("Dad head+shoulders", 9.15, 0.95, 0.3, 0.35, 0.65)],
  knocks: [B("door", 4.65, 0.6, 2.9, 0.4, 1.1)],
  gap: [B("gap at the foot", 4.66, 0.16, 2.9, 0.15, 0.06)],
  frozen: [B("Dad", 5.3, 0.16, 2.9, 0.3, 1.8), B("Nell", 6.25, 0.16, 2.9, 0.3, 1.62)],
  hand: [B("deadbolt", 4.7, 1.19, 2.62, 0.06, 0.1), B("hand", 5.0, 1.15, 2.74, 0.1, 0.16)],
  harder: [B("door head", 4.65, 1.75, 2.9, 0.2, 0.4)],
  backing: (u) => [B("Dad+Nell", 5.6 + 1.3 * u, 0.9, 2.6, 0.65, 0.9)],
  glass: [B("Easton knees-up", 3.75, 0.6, 3.02, 0.3, 1.3)],
  midknock: [B("Easton knees-up", 3.75, 0.6, 3.02, 0.3, 1.3)],
  twelve_opens: [B("door + light", -4.7, 0, 2.9, 0.5, 2.1)],
  twelve_dark: [B("number twelve front", -4.9, 0.2, 2.3, 3.6, 5.0)],
  dad_certain: [B("Dad head+shoulders", 6.6, 1.0, 0.3, 0.3, 0.6)],
  dark_house: [B("number twelve front", -4.9, 0.2, 2.3, 3.0, 4.6)],
  bell: [B("phone on the table", 6.0, 0.9, 4.1, 0.1, 0.14)],
};
if (process.env.BC_DIR === "broadcast2") {
  const BX = 40, W = (n) => B(n, BX + 6, 1.2, 0, 0.5, 1.0);
  for (const k of Object.keys(SUBJ)) delete SUBJ[k];
  Object.assign(SUBJ, {
    stare: [B("Easton knees-up", 3.75, 0.6, 3.02, 0.3, 1.3)], cellar_in: [W("window")], breeze: [W("window")], scratch: [W("window")], hand: [B("palm", BX + 6, 1.3, 0, 0.2, 0.4)],
    reveal: [W("window"), B("Easton in the corner", BX + 4.35, 0.2, -1.45, 0.3, 1.5)], trapped: [B("Easton behind them", BX + 4.6, 0.2, -0.95, 0.3, 1.5)],
  });
}
const proj = (cam, p) => {
  const [cx, cy, cz] = cam.pos, [lx, ly, lz] = cam.look;
  let f = [lx - cx, ly - cy, lz - cz]; const fl = Math.hypot(...f); f = f.map((v) => v / fl);
  let r = [f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0]; // f x up(0,1,0)
  r = [-f[2], 0, f[0]]; const rl = Math.hypot(...r); r = r.map((v) => v / rl);
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const d = [p[0] - cx, p[1] - cy, p[2] - cz];
  const z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
  if (z < 0.05) return null;
  const x = d[0] * r[0] + d[1] * r[1] + d[2] * r[2], y = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
  const th = Math.tan((cam.fov * Math.PI) / 360);
  return { x: x / (z * th * 0.5625), y: y / (z * th), z };
};
let bad = 0;
const rows = [];
SHOTS.forEach((s, i) => {
  const [a, b] = shotSpan(i);
  const checks = [];
  for (const fr of [a, Math.round((a + b) / 2), b - 1]) {
    const cam = camAt(fr);
    const sv = SUBJ[s.id] || [], subs = typeof sv === "function" ? sv((fr - a) / Math.max(1, b - 1 - a)) : sv;
    for (const [name, [x, y, z], w, h] of subs) {
      const pts = [];
      // a card faces the camera, so its width runs across the view: take the horizontal extent perpendicular to the view direction
      const vx = cam.look[0] - cam.pos[0], vz = cam.look[2] - cam.pos[2], vl = Math.hypot(vx, vz) || 1, px = -vz / vl, pz = vx / vl;
      for (const sgn of [-1, 1]) for (const yy of [y, y + h]) pts.push(proj(cam, [x + sgn * w * px, yy, z + sgn * w * pz]));
      if (pts.some((p) => !p)) { checks.push(`${name}: BEHIND CAMERA at f${fr}`); continue; }
      const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
      const m = Math.min(1 - Math.max(...xs), 1 + Math.min(...xs), 1 - Math.max(...ys), 1 + Math.min(...ys));
      const hfrac = (Math.max(...ys) - Math.min(...ys)) / 2;
      checks.push({ name, fr, margin: m, hfrac, d: pts[0].z });
    }
  }
  const fails = checks.filter((c) => typeof c === "string" || c.margin < 0.02);
  if (fails.length) bad++;
  rows.push({ s, a, b, checks, fails });
});
console.log(`framing pass: ${SHOTS.length} shots, ${TOTAL} frames (${(TOTAL / FPS).toFixed(2)} s)`);
for (const r of rows) {
  const worst = r.checks.filter((c) => typeof c !== "string").sort((p, q) => p.margin - q.margin)[0];
  const tag = r.fails.length ? "FAIL" : "ok  ";
  console.log(`${tag} ${String(r.s.n).padStart(2)} ${r.s.id.padEnd(13)} f${String(r.a).padStart(4)}-${String(r.b).padStart(4)} ${((r.b - r.a) / FPS).toFixed(2)}s  ` +
    (worst ? `tightest ${worst.name}: margin ${worst.margin.toFixed(2)} (1 = full half-frame), fills ${(worst.hfrac * 100).toFixed(0)}% of frame height, d=${worst.d.toFixed(1)} m` : r.s.stage === "screen" || r.s.stage === "phone" || r.s.stage === "vote" ? `(${r.s.stage}: 2D, framed by the overlay)` : "(no subject box)"));
  for (const f of r.fails) console.log("      ", typeof f === "string" ? f : `${f.name} margin ${f.margin.toFixed(2)} at f${f.fr}`);
}
const mdArg = process.argv.indexOf("--md");
if (mdArg > 0) {
  const L = [`# Storyboard: THE EMERGENCY BROADCAST, part ${process.env.BC_DIR === "broadcast2" ? 2 : 1}`, "", `${SHOTS.length} shots, ${TOTAL} frames at ${FPS} fps = ${(TOTAL / FPS).toFixed(2)} s. Generated by studio/scripts/framing.mjs from studio/src/videos/${process.env.BC_DIR || "broadcast"}/story.ts; do not edit by hand.`, "",
    "| # | shot | frames | s | stage | light | dof | intent |", "|--:|---|---|--:|---|---|--:|---|"];
  for (const r of rows) L.push(`| ${r.s.n} | ${r.s.id} | ${r.a}-${r.b} | ${((r.b - r.a) / FPS).toFixed(2)} | ${r.s.stage} | ${r.s.light} | ${r.s.dof} | ${r.s.note} |`);
  fs.writeFileSync(path.resolve(root, process.argv[mdArg + 1]), L.join("\n") + "\n");
}
fs.rmSync(out);
process.exit(bad ? 2 : 0);
