// Render stills of a composition: node scripts/bridge-stills.mjs <outPrefix> <f1,f2,...> [scale] [compositionId]
// Bundles once (entry = $BRIDGE_ENTRY or src/index.ts), then renderStill per frame -> <outPrefix><frame>.jpg.
// Temp files go to <project>/.remotion-tmp (git-ignored); old webpack bundles there are deleted afterwards.
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = path.join(root, ".remotion-tmp");
fs.mkdirSync(tmp, { recursive: true });
process.env.TMPDIR = tmp; process.env.TEMP = tmp; process.env.TMP = tmp;

const [outPrefix, frameList, scaleArg, compArg] = process.argv.slice(2);
if (!outPrefix || !frameList) {
  console.error("usage: node scripts/bridge-stills.mjs <outPrefix> <f1,f2,...> [scale=0.5] [composition=BridgeShort]");
  process.exit(1);
}
const frames = frameList.split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => Number.isFinite(n));
const scale = scaleArg ? parseFloat(scaleArg) : 0.5;
const compId = compArg || process.env.BRIDGE_COMP || "BridgeShort";
const entry = path.resolve(root, process.env.BRIDGE_ENTRY || "src/index.ts");

// import after TMPDIR is set so os.tmpdir() picks it up
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");

const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: entry, publicDir: path.join(root, "public") });
console.log(`bundled in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const chromiumOptions = { gl: process.env.STILLS_GL || "angle" };
const inputProps = process.env.STILLS_PROPS ? JSON.parse(process.env.STILLS_PROPS) : {};
const composition = await selectComposition({ serveUrl, id: compId, chromiumOptions, inputProps });
fs.mkdirSync(path.dirname(path.resolve(root, outPrefix)), { recursive: true });
try {
  for (const frame of frames) {
    const output = path.resolve(root, `${outPrefix}${String(frame).padStart(4, "0")}.jpg`);
    const t = Date.now();
    await renderStill({ serveUrl, composition, frame, output, inputProps, scale, imageFormat: "jpeg", jpegQuality: 90, chromiumOptions, timeoutInMilliseconds: 120000 });
    console.log(`frame ${frame} -> ${path.relative(root, output)} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
  }
} finally {
  for (const d of fs.readdirSync(tmp)) {
    if (d.startsWith("remotion-webpack-bundle-")) fs.rmSync(path.join(tmp, d), { recursive: true, force: true });
  }
}
