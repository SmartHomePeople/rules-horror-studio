// SNOW DAY, Episode 1 (v2): our original rules-horror short. One three.js world (world.ts) posed per frame from the shot
// plan (story.ts), the bridge template's post chain (ink -> lens blur -> bloom -> neutral tone map -> grade), then
// 2D overlays: one-word captions, phone text banners, the A/B vote card and the cut to black.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect } from "../bridge/grade";
import { SnowWorld, SNOW_LIGHTS, presetAt } from "./world";
import { TOTAL, FPS, WORDS, ls, le, shotAt, SHOTS } from "./story";

export const SNOWDAY_FRAMES = TOTAL;
type Props = { audio?: boolean; post?: { ink?: boolean; lens?: boolean; dpr?: number }; overlays?: boolean };
const props = () => getInputProps() as Props;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new SnowWorld(), []);
  const p = props().post ?? {};
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(SNOW_LIGHTS.noon.grade, 1),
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
  fx.lens.cInf = SHOTS[shotAt(f)].dof;
  const { a, b, t } = presetAt(f);
  fx.grade.set(SNOW_LIGHTS[a].grade, SNOW_LIGHTS[b].grade, t);
  fx.grade.amount = 1;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

// ---------------- overlays ----------------
const FONT = "'Arial Black', 'Arial Bold', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const UI = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const outline = (px: number, col = "#000") => {
  const s: string[] = [];
  for (let a = 0; a < 16; a++) s.push(`${(Math.cos((a / 16) * Math.PI * 2) * px).toFixed(1)}px ${(Math.sin((a / 16) * Math.PI * 2) * px).toFixed(1)}px 0 ${col}`);
  return s.join(",");
};
const RED = /^(footprints|faces|friendly|run|lock|didn't|stopped|four|freezing|knocked)$/i;

/** the count is seen from inside, through her front window: a dark frame and frost round the edge of the picture */
const WindowFrame: React.FC<{ t: number }> = ({ t }) => {
  const t0 = ls("count") - 0.35, t1 = ls("k1") - 0.35;
  if (t < t0 || t > t1) return null;
  const k = Math.min(1, (t - t0) / 0.25) * Math.min(1, (t1 - t) / 0.25);
  const bar: React.CSSProperties = { position: "absolute", background: "#0b0d1c", opacity: 0.97 };
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <div style={{ ...bar, left: 0, right: 0, top: 0, height: 300 }} />
      <div style={{ ...bar, left: 0, right: 0, bottom: 0, height: 360 }} />
      <div style={{ ...bar, top: 0, bottom: 0, left: 0, width: 74 }} />
      <div style={{ ...bar, top: 0, bottom: 0, right: 0, width: 74 }} />
      <div style={{ position: "absolute", left: 74, right: 74, top: 300, bottom: 360, boxShadow: "inset 0 0 120px 60px rgba(173,199,235,0.5), inset 0 0 26px 10px rgba(255,255,255,0.55)" }} />
      <div style={{ ...bar, left: 0, right: 0, top: 1060, height: 22, opacity: 0.9 }} />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const w = WORDS.find((x, i) => t >= x.s - 0.03 && t < (WORDS[i + 1] && WORDS[i + 1].s - x.e < 0.35 ? WORDS[i + 1].s - 0.03 : x.e + 0.12));
  if (!w || w.line === "n10") return null; // the vote card already shows the question: no captions on top of it
  const age = f - Math.round((w.s - 0.03) * FPS), pop = interpolate(age, [0, 3], [0.82, 1], { extrapolateRight: "clamp" });
  const word = w.w.replace(/[",.?!]/g, "").replace(/\.\.\./g, "");
  const theo = /^t\d/.test(w.line ?? "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1380 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: theo ? 92 : 104, color: RED.test(word) ? "#ff5a5a" : theo ? "#bfe8ff" : "#ffffff",
        textShadow: outline(6), transform: `scale(${pop})`, letterSpacing: 1, textTransform: "uppercase", fontStyle: theo ? "italic" : "normal" }}>{word}</div>
    </AbsoluteFill>
  );
};

/** a phone notification banner (our own generic design): slides down with a buzz, holds, slides away */
const Banner: React.FC<{ t: number; id: string; from: string; text: string; big?: boolean; typing?: [number, number] }> = ({ t, id, from, text, big, typing }) => {
  const t0 = ls(id), t1 = le(id);
  if (t < t0 - 0.05 || t > t1 + 0.4) return null;
  const k = interpolate(t, [t0, t0 + 0.22, t1, t1 + 0.3], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = t - t0 < 0.35 ? Math.sin((t - t0) * 90) * 7 * (1 - (t - t0) / 0.35) : 0;
  const dots = typing && t >= typing[0] && t < typing[1];
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 170 }}>
      <div style={{ width: 960, transform: `translate(${shake}px, ${(1 - k) * -260}px) scale(${0.94 + 0.06 * k})`, opacity: Math.min(1, k * 1.4),
        background: "rgba(246,246,250,0.94)", borderRadius: 44, padding: "30px 36px 34px", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", display: "flex", gap: 28 }}>
        <div style={{ width: 92, height: 92, borderRadius: 24, background: "linear-gradient(#5fe07f, #2fb455)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 54, height: 42, background: "#fff", borderRadius: "50%" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: UI, fontSize: 34, color: "#6d6f7a", letterSpacing: 1 }}>
            <span>MESSAGES</span><span>now</span>
          </div>
          <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 48, color: "#15161c", marginTop: 4 }}>{from}</div>
          <div style={{ fontFamily: UI, fontWeight: big ? 800 : 500, fontSize: big ? 52 : 46, lineHeight: 1.18, color: "#15161c", marginTop: 6 }}>{text}</div>
          {dots && (
            <div style={{ display: "inline-flex", gap: 12, background: "#e4e5ea", borderRadius: 30, padding: "16px 24px", marginTop: 14 }}>
              {[0, 1, 2].map((d) => <div key={d} style={{ width: 18, height: 18, borderRadius: 9, background: "#8a8c96", opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 7 - d * 0.9)) }} />)}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const VoteCard: React.FC<{ t: number }> = ({ t }) => {
  const t0 = ls("vote");
  if (t < t0) return null;
  const k = (d: number) => interpolate(t, [t0 + d, t0 + d + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const box = (col: string, d: number): React.CSSProperties => ({ display: "flex", alignItems: "center", gap: 28, background: col, borderRadius: 26, padding: "24px 34px",
    border: "5px solid #fff", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", transform: `scale(${0.7 + 0.3 * k(d)})`, opacity: k(d), margin: "22px 0" });
  const letter: React.CSSProperties = { fontFamily: FONT, fontSize: 110, color: "#fff", textShadow: outline(5), width: 110, textAlign: "center" };
  const txt: React.CSSProperties = { fontFamily: FONT, fontSize: 60, color: "#fff", lineHeight: 1.05, textShadow: outline(4) };
  const sub: React.CSSProperties = { fontFamily: UI, fontWeight: 700, fontSize: 40, color: "#fff", opacity: 0.92, marginTop: 6, textShadow: outline(2) };
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 250 }}>
      <div style={{ width: 900 }}>
        <div style={{ fontFamily: FONT, fontSize: 70, color: "#fff", textAlign: "center", textShadow: outline(6), opacity: k(0) }}>WHAT SHOULD JUNE DO?</div>
        <div style={box("#c0353a", 0.5)}><div style={letter}>A</div><div><div style={txt}>OPEN THE DOOR</div><div style={sub}>Let Theo in</div></div></div>
        <div style={box("#2f5fb5", 1.3)}><div style={letter}>B</div><div><div style={txt}>KEEP IT LOCKED</div><div style={sub}>Leave him out there</div></div></div>
        <div style={{ fontFamily: FONT, fontSize: 52, color: "#ffd95a", textAlign: "center", textShadow: outline(5), opacity: k(2.4), marginTop: 26 }}>COMMENT A OR B</div>
        <div style={{ fontFamily: FONT, fontSize: 38, color: "#fff", textAlign: "center", textShadow: outline(4), opacity: k(2.8), marginTop: 8 }}>THE MAJORITY DECIDES</div>
      </div>
    </AbsoluteFill>
  );
};

export const SnowdayShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, P = props();
  const dpr = P.post?.dpr;
  const showOver = P.overlays !== false;
  const voteOn = t >= ls("vote");
  const black = interpolate(t, [ls("black"), ls("black") + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#1a2347" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} {...(dpr ? { dpr } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.1, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {voteOn && <AbsoluteFill style={{ background: `rgba(8,10,30,${0.4 * interpolate(t, [ls("vote"), ls("vote") + 0.4], [0, 1], { extrapolateRight: "clamp" })})` }} />}
      {showOver && <WindowFrame t={t} />}
      {showOver && <Banner t={t} id="mom1" from="Mum" big text="NEVER GIVE A SNOWMAN A FACE." />}
      {showOver && <Banner t={t} id="mom2" from="Mum" big text="RUN HOME. LOCK THE DOORS. NOW." />}
      {showOver && <Banner t={t} id="theotext" from="Theo" big text="JUNE. DON'T OPEN THE DOOR. THE REAL THEO IS STILL OUTSIDE." />}
      {showOver && <VoteCard t={t} />}
      {showOver && !voteOn && <Caption t={t} f={f} />}
      {black > 0 && <AbsoluteFill style={{ background: "#000", opacity: black }} />}
      {P.audio && <Audio src={staticFile("snowday/voice.wav")} />}
      {P.audio && <Audio src={staticFile("snowday/bed.wav")} />}
    </AbsoluteFill>
  );
};
