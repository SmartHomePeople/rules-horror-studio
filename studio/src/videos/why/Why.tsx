// WHY, Episode 1: THE MAN WHO BUILT CARS TO BREAK. One three.js world (world.ts) posed per frame from the shot plan (story.ts),
// the bridge template's post chain (ink -> lens blur -> bloom -> neutral tone map -> grade). The only 2D overlay is the small
// caption (1-3 words, bottom-centre) and the whip blur. All facts live on props inside the 3D world. No vote, no CTA.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect } from "../bridge/grade";
import { WhyWorld, LIGHTS } from "./world";
import { TOTAL, FPS, WORDS, BLACK, whipBlur, camAt, lightAt } from "./story";

export const WHY_FRAMES = TOTAL;
type Props = { audio?: boolean; post?: { ink?: boolean; lens?: boolean; dpr?: number }; overlays?: boolean };
const props = () => getInputProps() as Props;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new WhyWorld(), []);
  const p = props().post ?? {};
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(LIGHTS.day.grade, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {p.ink !== false ? <primitive object={fx.ink} dispose={null} /> : null}
      {p.lens !== false ? <primitive object={fx.lens.pre} dispose={null} /> : null}
      {p.lens !== false ? <primitive object={fx.lens.main} dispose={null} /> : null}
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx, p.ink, p.lens]);
  const cam = camera as THREE.PerspectiveCamera;
  const target = world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = camAt(f).dof;
  const g = LIGHTS[lightAt(f / FPS)].grade;
  fx.grade.set(g, g, 0);
  fx.grade.amount = 1;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const FONT = "'Arial Black', 'Arial Bold', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const outline = (px: number, col = "#1a1a1f") => {
  const s: string[] = [];
  for (let a = 0; a < 12; a++) s.push(`${(Math.cos((a / 12) * Math.PI * 2) * px).toFixed(1)}px ${(Math.sin((a / 12) * Math.PI * 2) * px).toFixed(1)}px 0 ${col}`);
  return s.join(",");
};
/** one to three words at a time: break on sentence ends, a long gap, or three words */
type Grp = { text: string; s: number; e: number };
const GROUPS: Grp[] = (() => {
  const out: Grp[] = []; let cur: typeof WORDS = [];
  const SOFT = /^(a|an|the|to|of|in|on|at|and|but|is|like|by|you|it|so|that|your)$/i;
  const flush = () => { if (cur.length) out.push({ text: cur.map((w) => w.w.replace(/[",.]/g, "").replace(/!/g, "").replace("-", " ")).join(" "), s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
  const WS: typeof WORDS = [];
  for (const w of WORDS) { if (/^[-\u2013]/.test(w.w) && WS.length) { const p = WS[WS.length - 1]; WS[WS.length - 1] = { ...p, w: p.w + w.w.replace(/^[-\u2013]/, "-"), e: w.e }; } else WS.push(w); }
  // whisper sometimes starts the word after a short content word too early (e.g. "thick"+"steel" 0.06 s apart): a content word gets 0.2 s before the next may appear
  for (let i = 0; i < WS.length - 1; i++) { const a = WS[i], b = WS[i + 1], bare = a.w.replace(/[^a-z]/gi, ""); if (a.line === b.line && !SOFT.test(bare) && b.s - a.s < 0.2) WS[i + 1] = { ...b, s: Math.min(a.s + 0.2, b.e - 0.08) }; }
  // one word at a time (exact sync); a short function word rides with the word it leads into (max 2 words)
  WS.forEach((w, i) => {
    cur.push(w);
    const nx = WS[i + 1], end = /[.?!,]$/.test(w.w), gap = nx ? nx.s - w.e > 0.25 : true;
    const bare = w.w.replace(/[^a-z]/gi, "");
    const lead = SOFT.test(bare) && bare.length <= 3 && cur.length === 1 && !end && !gap;
    if (!lead) flush();
  });
  flush();
  return out;
})();
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const g = GROUPS.find((x, i) => { const nx = GROUPS[i + 1], end = Math.max(x.e + 0.1, x.s + 0.3); return t >= x.s - 0.04 && t < (nx ? Math.min(end, nx.s - 0.04) : end); });
  if (!g) return null;
  const fix = g.text.replace(/\bbela\b/i, "Béla").replace(/\bbarenyi\b/i, "Barényi");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1480 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: "#fff", textShadow: outline(3), letterSpacing: 0.5, textTransform: "uppercase", textAlign: "center", padding: "0 80px" }}>{fix}</div>
    </AbsoluteFill>
  );
};

export const WhyShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, P = props();
  const dpr = P.post?.dpr;
  const blur = whipBlur(f);
  const dark = f >= TOTAL - BLACK;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="whip" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${(blur * 110).toFixed(1)} ${(blur * 6).toFixed(1)}`} /></filter></svg>
      <AbsoluteFill style={{ filter: blur > 0.02 ? `url(#whip) brightness(${(1 + 0.4 * blur).toFixed(2)})` : undefined }}>
        <ThreeCanvas width={1080} height={1920} {...(dpr ? { dpr } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.05, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {blur > 0.02 && <AbsoluteFill style={{ background: `rgba(244,240,232,${(0.45 * blur).toFixed(2)})`, pointerEvents: "none" }} />}
      {P.overlays !== false && !dark && <Caption t={t} />}
      {dark && <AbsoluteFill style={{ background: "#000" }} />}
      {P.audio && <Audio src={staticFile("why/voice.wav")} />}
      {P.audio && <Audio src={staticFile("why/bed.wav")} />}
    </AbsoluteFill>
  );
};
