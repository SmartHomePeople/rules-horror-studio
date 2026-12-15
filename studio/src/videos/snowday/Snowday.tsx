// SNOW DAY, Episode 1: our original rules-horror short. One three.js world (world.ts) posed per frame from the shot
// plan (story.ts), the bridge template's post chain (ink -> lens blur -> bloom -> neutral tone map -> grade), then
// 2D overlays: one-word captions, the rules card, the 4/4 HOME counter and the A/B vote card.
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
/** depth of field per shot: blur-disc radius in px at infinity (1080x1920) */
const DOF: Record<string, number> = { hook: 4, card: 14, rule_face: 12, rule_house: 8, card_end: 14, kids: 12, noon: 6, coal: 14, count: 8, fourth: 14, turned: 12, lights: 6, knock: 12, porch: 14, up: 8, vote: 0 };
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
  fx.lens.cInf = DOF[SHOTS[shotAt(f)].id] ?? 8;
  const { a, b, t } = presetAt(f);
  fx.grade.set(SNOW_LIGHTS[a].grade, SNOW_LIGHTS[b].grade, t);
  fx.grade.amount = 1;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

// ---------------- overlays ----------------
const FONT = "'Arial Black', 'Arial Bold', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const outline = (px: number, col = "#000") => {
  const s: string[] = [];
  for (let a = 0; a < 16; a++) s.push(`${(Math.cos((a / 16) * Math.PI * 2) * px).toFixed(1)}px ${(Math.sin((a / 16) * Math.PI * 2) * px).toFixed(1)}px 0 ${col}`);
  return s.join(",");
};

const Caption: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const cardOn = t > ls("card") + 0.4 && t < le("r6") + 0.9; // keep clear of the rules card
  const w = WORDS.find((x, i) => t >= x.s - 0.03 && t < (WORDS[i + 1] && WORDS[i + 1].s - x.e < 0.35 ? WORDS[i + 1].s - 0.03 : x.e + 0.12));
  if (!w) return null;
  const age = f - Math.round((w.s - 0.03) * FPS), pop = interpolate(age, [0, 3], [0.82, 1], { extrapolateRight: "clamp" });
  const red = /^(never|face|four|up|basement|outside|closer)/i.test(w.w.replace(/[^a-z]/gi, ""));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: cardOn ? 1330 : 1180 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: red ? "#ff5a5a" : "#ffffff", textShadow: outline(6), transform: `scale(${pop})`,
        letterSpacing: 1, textTransform: "uppercase" }}>{w.w.replace(/[",]/g, "")}</div>
    </AbsoluteFill>
  );
};

const RULES = [
  { id: "r1", n: "1", text: "Be home before the streetlights come on." },
  { id: "r2", n: "2", text: "You may build a snowman. Never give it a face." },
  { id: "r3", n: "3", text: "Count the snowmen at noon. Count them again at dusk." },
  { id: "r4", n: "4", text: "If one is closer to your house than this morning, do not go outside." },
  { id: "r5", n: "5", text: "If the snow starts falling UP, go to the basement." },
];
const RulesCard: React.FC<{ t: number }> = ({ t }) => {
  const t0 = ls("card") + 0.6, t1 = le("r6") + 0.5;
  if (t < t0 - 0.1 || t > t1 + 0.5) return null;
  const k = interpolate(t, [t0 - 0.1, t0 + 0.35, t1, t1 + 0.45], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const torn = t >= ls("r6") - 0.1;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 250 }}>
      <div style={{ width: 860, transform: `translateY(${(1 - k) * 900}px) rotate(-2deg)`, opacity: k, background: "#fbf3e2", borderRadius: 10,
        boxShadow: "0 30px 60px rgba(20,10,30,0.45)", padding: "40px 52px 70px", position: "relative",
        clipPath: "polygon(0 0,100% 0,100% 93%,94% 96%,88% 92%,80% 97%,72% 93%,63% 98%,55% 93%,46% 97%,37% 92%,28% 97%,19% 93%,10% 98%,4% 94%,0 97%)" }}>
        <div style={{ fontFamily: FONT, fontSize: 30, color: "#7a6a5a", letterSpacing: 6, textAlign: "center" }}>TOWN OF PINEWHISTLE</div>
        <div style={{ fontFamily: FONT, fontSize: 82, color: "#c0353a", textAlign: "center", lineHeight: 1.05, margin: "6px 0 22px" }}>SNOW DAY RULES</div>
        {RULES.map((r) => {
          const on = t >= ls(r.id) - 0.1, now = on && t < le(r.id) + 0.1;
          return (
            <div key={r.id} style={{ display: "flex", gap: 22, margin: "14px 0", opacity: on ? 1 : 0.12, transition: "none" }}>
              <div style={{ fontFamily: FONT, fontSize: 44, color: "#2c2433", width: 40 }}>{r.n}.</div>
              <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: "#2c2433",
                background: now ? "linear-gradient(transparent 55%, #ffd95a 55%)" : "none" }}>{r.text}</div>
            </div>
          );
        })}
        <div style={{ display: "flex", gap: 22, margin: "14px 0", opacity: torn ? 1 : 0.12 }}>
          <div style={{ fontFamily: FONT, fontSize: 44, color: "#2c2433", width: 40 }}>6.</div>
          <div style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 44, color: "#2c2433" }}>If you hear</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Badges: React.FC<{ t: number }> = ({ t }) => {
  const pill: React.CSSProperties = { fontFamily: FONT, fontSize: 40, color: "#fff", padding: "10px 26px", borderRadius: 40, background: "rgba(20,16,40,0.62)",
    border: "3px solid rgba(255,255,255,0.85)", letterSpacing: 2 };
  const home = t >= ls("lights") + 1.2 ? 3 : 4; // Theo is not home
  const blink = home === 3 && Math.floor((t - ls("lights") - 1.2) * 3) % 2 === 0 && t < ls("lights") + 3;
  return (
    <AbsoluteFill style={{ padding: "160px 56px 0", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div style={{ ...pill, background: home < 4 ? "rgba(170,30,40,0.8)" : pill.background, opacity: blink ? 0.4 : 1 }}>{home}/4 HOME</div>
      <div style={pill}>SNOW DAY · EP 1</div>
    </AbsoluteFill>
  );
};

const VoteCard: React.FC<{ t: number }> = ({ t }) => {
  const t0 = ls("vote1") - 0.2;
  if (t < t0) return null;
  const k = (d: number) => interpolate(t, [t0 + d, t0 + d + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const box = (col: string, d: number): React.CSSProperties => ({ display: "flex", alignItems: "center", gap: 28, background: col, borderRadius: 26, padding: "28px 34px",
    border: "5px solid #fff", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", transform: `scale(${0.7 + 0.3 * k(d)})`, opacity: k(d), margin: "22px 0" });
  const letter: React.CSSProperties = { fontFamily: FONT, fontSize: 110, color: "#fff", textShadow: outline(5), width: 110, textAlign: "center" };
  const txt: React.CSSProperties = { fontFamily: FONT, fontSize: 52, color: "#fff", lineHeight: 1.1, textShadow: outline(4) };
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 300 }}>
      <div style={{ width: 900 }}>
        <div style={{ fontFamily: FONT, fontSize: 74, color: "#fff", textAlign: "center", textShadow: outline(6), opacity: k(0) }}>WHAT DOES JUNE DO?</div>
        <div style={box("#c0353a", 0.9)}><div style={letter}>A</div><div style={txt}>Open the door for Theo</div></div>
        <div style={box("#2f5fb5", 2.2)}><div style={letter}>B</div><div style={txt}>Take Pip to the basement. Leave Theo outside.</div></div>
        <div style={{ fontFamily: FONT, fontSize: 56, color: "#ffd95a", textAlign: "center", textShadow: outline(5), opacity: k(4.2), marginTop: 26 }}>COMMENT A OR B</div>
      </div>
    </AbsoluteFill>
  );
};

export const SnowdayShort: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, P = props();
  const dpr = P.post?.dpr;
  const showOver = P.overlays !== false;
  const voteOn = t >= ls("vote1") - 0.2;
  return (
    <AbsoluteFill style={{ background: "#1a2347" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} {...(dpr ? { dpr } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.1, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {voteOn && <AbsoluteFill style={{ background: "rgba(8,10,30,0.35)" }} />}
      {showOver && <RulesCard t={t} />}
      {showOver && <VoteCard t={t} />}
      {showOver && <Badges t={t} />}
      {showOver && !voteOn && <Caption t={t} f={f} />}
      {P.audio && <Audio src={staticFile("snowday/voice.wav")} />}
      {P.audio && <Audio src={staticFile("snowday/bed.wav")} volume={0.55} />}
    </AbsoluteFill>
  );
};
