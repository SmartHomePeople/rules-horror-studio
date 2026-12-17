// THE EMERGENCY BROADCAST, Episode 2 (Part 2), derived from ../broadcast/Broadcast.tsx. Episode 1: one three.js world (world.ts) posed per frame from the shot plan (story.ts), the bridge
// template's post chain (ink -> lens blur -> bloom -> neutral tone map -> grade), then 2D overlays: the television when it fills
// the frame, the doorbell camera on the phone, one-word captions and the A/B vote card.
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
import { BroadcastWorld, LIGHTS, tvColor } from "./world";
import { TOTAL, FPS, WORDS, ls, le, shotAt, SHOTS, WORDS as W } from "./story";

export const BROADCAST2_FRAMES = TOTAL;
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
  const world = useMemo(() => new BroadcastWorld(), []);
  const p = props().post ?? {};
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(LIGHTS.film.grade, 1),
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
  const g = LIGHTS[SHOTS[shotAt(f)].light].grade;
  fx.grade.set(g, g, 0);
  fx.grade.amount = 1;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

// ---------------- overlays ----------------
const FONT = "'Arial Black', 'Arial Bold', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const UI = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const MONO = "'SF Mono', Menlo, Consolas, monospace";
const outline = (px: number, col = "#000") => {
  const s: string[] = [];
  for (let a = 0; a < 16; a++) s.push(`${(Math.cos((a / 16) * Math.PI * 2) * px).toFixed(1)}px ${(Math.sin((a / 16) * Math.PI * 2) * px).toFixed(1)}px 0 ${col}`);
  return s.join(",");
};
const hh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const BC = /^bc\d$/;

const Grain: React.FC<{ f: number; opacity: number; freq?: number; id: string }> = ({ f, opacity, freq = 0.9, id }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id={id}><feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={1} seed={(f * 7) % 500} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="1080" height="1920" filter={`url(#${id})`} />
  </svg>
);

/** the words of a line, revealed as they are spoken (so the banner reads along with the voice) */
const spoken = (line: string, t: number) => WORDS.filter((w) => w.line === line && t >= w.s - 0.03).map((w) => w.w);
const lineText = (line: string) => WORDS.filter((w) => w.line === line).map((w) => w.w);

type Screen = { line: string; head: string; tone: "red" | "amber"; sub?: string; emph?: string };
const SCREENS: Record<string, Screen> = {
  screen_bc1: { line: "bc1", head: "EMERGENCY BROADCAST", tone: "red", sub: "ALL STATIONS  ·  ALL CHANNELS" },
};
const TvScreen: React.FC<{ shot: number; t: number; f: number }> = ({ shot, t, f }) => {
  const S = SHOTS[shot], sc = SCREENS[S.id];
  const t0 = S.t0, age = t - t0, tone = sc.tone === "red" ? { bar: "#c4202c", ink: "#fff", glow: "rgba(255,60,70,0.35)" } : { bar: "#e9a416", ink: "#1a1204", glow: "rgba(255,190,60,0.3)" };
  const words = spoken(sc.line, t), all = lineText(sc.line);
  const k = interpolate(age, [0, 0.18], [0, 1], { extrapolateRight: "clamp" });
  const creep = 1 + 0.06 * clamp(age / Math.max(1.5, le(sc.line) - t0 + 0.8));
  const glitch = 6 * Math.sin(t * 1.3);
  const whip = age < 0.13 ? (1 - age / 0.13) : 0;
  // the text, split so the emphasised phrase can take its own line
  const emIdx = sc.emph ? all.findIndex((w) => w.toLowerCase() === sc.emph!.toLowerCase()) : -1;
  const first = emIdx > 0 ? words.slice(0, emIdx) : words, second = emIdx > 0 ? words.slice(emIdx) : [];
  const roll = ((t * 60) % 1920);
  return (
    <AbsoluteFill style={{ background: "#05070f", overflow: "hidden", transform: `translateX(${whip * 160}px) scaleX(${1 + whip * 0.25})`, filter: whip > 0 ? `blur(${whip * 14}px)` : undefined }}>
      <AbsoluteFill style={{ transform: `scale(${creep}) translate(${glitch}px, ${3 * Math.sin(t * 0.9)}px)`, transformOrigin: "50% 58%" }}>
        {/* test-card colour bars, muted, along the top */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 130, height: 150, display: "flex", opacity: 0.55 }}>
          {["#c8c8c8", "#c8c800", "#00c8c8", "#00c800", "#c800c8", "#c80000", "#0000c8"].map((c) => <div key={c} style={{ flex: 1, background: c }} />)}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 40, background: "linear-gradient(90deg,#000,#fff)", opacity: 0.35 }} />
        {/* the alert mark */}
        <svg width={1080} height={520} style={{ position: "absolute", top: 380 }} viewBox="0 0 1080 520">
          <polygon points="540,40 790,470 290,470" fill="none" stroke={tone.bar} strokeWidth={26} strokeLinejoin="round" />
          <rect x={522} y={190} width={36} height={150} rx={14} fill={tone.bar} /><circle cx={540} cy={394} r={22} fill={tone.bar} />
        </svg>
        {/* the banner */}
        <div style={{ position: "absolute", left: 0, right: 0, top: all.length > 16 ? 700 : all.length > 9 ? 880 : 960, opacity: k, transform: `translateY(${(1 - k) * 60}px)` }}>
          <div style={{ background: tone.bar, color: tone.ink, fontFamily: FONT, fontSize: 78, letterSpacing: 4, padding: "26px 54px", boxShadow: `0 0 120px 20px ${tone.glow}` }}>{sc.head}</div>
          <div style={{ background: "#f4f4f4", color: "#0a0c14", fontFamily: UI, fontWeight: 900, fontSize: all.length > 16 ? 50 : all.length > 10 ? 56 : all.length > 9 ? 64 : 82, lineHeight: 1.1, padding: "34px 80px 40px", minHeight: all.length > 16 ? 520 : all.length > 9 ? 440 : 330, letterSpacing: 1 }}>
            <div>{first.join(" ").toUpperCase()}</div>
            {second.length > 0 && <div style={{ color: "#c4202c", marginTop: 14 }}>{second.join(" ").toUpperCase()}</div>}
          </div>
          {sc.sub && <div style={{ background: "#0d1020", color: "#aab4d8", fontFamily: MONO, fontSize: 40, letterSpacing: 6, padding: "22px 54px" }}>{sc.sub}</div>}
        </div>
        {/* ticker */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, height: 66, background: "#0d1020", color: "#aab4d8", fontFamily: MONO, fontSize: 34, letterSpacing: 5, overflow: "hidden", whiteSpace: "nowrap", display: "flex", alignItems: "center" }}>
          <div style={{ transform: `translateX(${-(t * 140) % 900}px)` }}>{"REMAIN INDOORS  ·  LOCK ALL DOORS AND WINDOWS  ·  ".repeat(8)}</div>
        </div>
      </AbsoluteFill>
      {/* the glass: scanlines, a rolling bar, a dark vignette, noise */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: roll - 200, height: 260, background: "linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.05), rgba(255,255,255,0))" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 90px rgba(0,0,0,0.85)" }} />
      <Grain f={f} opacity={0.5} id={`gs${f % 3}`} />
    </AbsoluteFill>
  );
};

// ---------------- the doorbell camera on Dad's phone ----------------
const FeedScene: React.FC<{ t: number; f: number; man: number; back?: boolean; u?: number }> = ({ t, f, man, back = false, u = 0 }) => {
  const sway = Math.sin(t * 0.8) * 3;
  return (
    <svg width={900} height={900} viewBox="0 0 900 900" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="fish" cx="50%" cy="50%" r="75%"><stop offset="0.55" stopColor="#1b4a30" /><stop offset="1" stopColor="#050f09" /></radialGradient>
        <radialGradient id="lantern" cx="50%" cy="22%" r="60%"><stop offset="0" stopColor="#d9ffe0" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></radialGradient>
      </defs>
      <rect width="900" height="900" fill="url(#fish)" />
      {/* the road far off and the fence, bent by the fisheye */}
      <path d="M0 250 Q450 190 900 250 L900 330 Q450 270 0 330 Z" fill="#12301f" />
      {[...Array(11)].map((_, i) => <path key={i} d={`M${40 + i * 82} ${300 - Math.abs(i - 5) * 3} L${40 + i * 82} ${230 - Math.abs(i - 5) * 3}`} stroke="#3d8a55" strokeWidth={9} strokeLinecap="round" />)}
      {/* the path and step, from above the door */}
      <path d="M350 330 L550 330 L760 900 L140 900 Z" fill="#2c6b43" />
      <path d="M300 640 L600 640 L640 760 L260 760 Z" fill="#39834f" stroke="#0c2416" strokeWidth={6} />
      <path d="M250 760 L650 760 L690 880 L210 880 Z" fill="#43975a" stroke="#0c2416" strokeWidth={6} />
      <ellipse cx={450 + sway} cy={600} rx={150} ry={40} fill="#0d2417" opacity={0.5} />
      {/* a moth at the lens, so the empty step is alive */}
      <circle cx={140 + ((t * 70) % 700)} cy={110 + 40 * Math.sin(t * 5)} r={5} fill="#d8ffe4" opacity={0.8} />
      {man > 0 && (
        <g opacity={man} transform={`translate(${450 + 10 * u} ${600 - 300 * u}) scale(${1 - 0.7 * u})`}>
          {/* a man seen from above, looking straight up into the lens */}
          <ellipse cx={0} cy={250} rx={230} ry={120} fill="#3b8a56" stroke="#06140c" strokeWidth={9} />
          <ellipse cx={0} cy={60} rx={150} ry={170} fill={back ? "#1f4d33" : "#69b883"} stroke="#06140c" strokeWidth={10} />
          <path d="M-150 20 Q0 -140 150 20 Q150 -10 120 -60 Q0 -150 -120 -60 Q-150 -10 -150 20Z" fill="#2c6b43" stroke="#06140c" strokeWidth={9} />
          {!back && (<><ellipse cx={-52} cy={52} rx={22} ry={30} fill="#eafff0" stroke="#06140c" strokeWidth={7} /><ellipse cx={52} cy={52} rx={22} ry={30} fill="#eafff0" stroke="#06140c" strokeWidth={7} />
          <circle cx={-52} cy={52} r={0} fill="#06140c" />
          <path d="M-100 98 Q0 128 100 98 Q60 200 0 204 Q-60 200 -100 98Z" fill="#0b1410" stroke="#06140c" strokeWidth={9} strokeLinejoin="round" />
          {[...Array(11)].map((_, k) => { const x = -86 + k * 17.2, h = 22 + 8 * Math.sin((k / 10) * Math.PI); return <path key={k} d={`M${x - 7} ${104 + 3 * Math.sin((k / 10) * Math.PI)} L${x + 7} ${104 + 3 * Math.sin((k / 10) * Math.PI)} L${x} ${104 + h}Z`} fill="#eafff0" />; })}
          {[...Array(9)].map((_, k) => { const th = Math.PI * ((k + 1) / 10), x = -80 * Math.cos(th), y = 118 + 82 * Math.sin(th); return <path key={k} d={`M${x - 6} ${y} L${x + 6} ${y} L${x} ${y - 20}Z`} fill="#eafff0" />; })}
          <path d="M-52 94 Q-26 82 0 92 Q26 82 52 94 Q26 106 0 98 Q-26 106 -52 94Z" fill="#244a33" stroke="#06140c" strokeWidth={6} />
          </>)}
          <path d="M-70 106 Q0 90 70 106" fill="none" stroke="#2c6b43" strokeWidth={14} strokeLinecap="round" />
        </g>
      )}
      <rect width="900" height="900" fill="url(#lantern)" />
    </svg>
  );
};

const PhoneFeed: React.FC<{ shot: number; t: number; f: number }> = ({ shot, t, f }) => {
  const S = SHOTS[shot], age = t - S.t0;
  const appear = 0, man = 1;
  const burst = 0;     // the feed tears for a moment as he arrives
  const sid = SHOTS[shot].id, push = sid === "recap" ? 0.45 * clamp(age / 4.4) : 0;       // 0 until the reveal, then in on the lens until only grain is left
  const scale = 1 + 5.2 * (push * push * (3 - 2 * push)), grainK = 0.25 + 0.75 * push;
  const ring = 0;
  const w0 = ls("turn") + 0.35, w1 = le("nell_3") + 0.6, walkU = sid === "leaves" ? clamp((t - w0) / (w1 - w0)) : 0, manA = sid === "leaves" ? 1 - clamp((walkU - 0.25) / 0.45) : 1;
  const stamp = `10:${String(27 + Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(40 + (t % 60))).padStart(2, "0")}`;
  const intro = clamp(age / 0.18);
  return (
    <AbsoluteFill style={{ background: "#03060a" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #0e1630 0%, #03060a 70%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${0.96 + 0.04 * intro + 0.06 * clamp(age / 3.5)}) translateY(${4 * Math.sin(t * 0.8)}px)` }}>
        <div style={{ width: 930, height: 1620, borderRadius: 96, background: "#0a0c12", border: "10px solid #1b1f2c", padding: 22, boxShadow: "0 40px 120px rgba(0,0,0,0.8)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 34, left: "50%", marginLeft: -90, width: 180, height: 48, borderRadius: 24, background: "#000" }} />
          <div style={{ marginTop: 100, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 40px", fontFamily: UI, color: "#dfe6ff" }}>
            <div><div style={{ fontSize: 48, fontWeight: 800 }}>Front door</div><div style={{ fontSize: 34, color: "#8a94b8" }}>Halloway Road</div></div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 36, fontWeight: 700 }}><div style={{ width: 22, height: 22, borderRadius: 11, background: "#ff4040", opacity: 0.4 + 0.6 * (Math.floor(t * 1.6) % 2) }} />LIVE</div>
          </div>
          <div style={{ margin: "36px 0 0 0", width: 886, height: 886, borderRadius: 40, overflow: "hidden", position: "relative", background: "#000" }}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(${scale})`, transformOrigin: "50% 66%", filter: `blur(${push * 3.5}px) brightness(${1 + push * 0.5}) contrast(${1 + push * 0.6})` }}>
              <div style={{ position: "absolute", left: -7, top: -7, width: 900, height: 900, transform: `scale(0.985)` }}><FeedScene t={t} f={f} man={manA} back={sid === "leaves"} u={walkU} /></div>
            </div>
            <div style={{ position: "absolute", inset: 0, transform: `translateX(${burst * (hh(f) - 0.5) * 60}px)` }}>
              <Grain f={f} opacity={grainK + burst * 0.6} freq={0.55 + push * 0.5} id={`gf${f % 3}`} />
            </div>
            {burst > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 300 + 200 * hh(f), height: 40, background: "rgba(200,255,220,0.5)" }} />}
            <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,20,8,0.28) 0px, rgba(0,20,8,0.28) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 6px)", mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", left: 22, bottom: 18, fontFamily: MONO, fontSize: 32, color: "#b9ffd0", textShadow: "0 0 8px #3aff7a" }}>{stamp}</div>
            <div style={{ position: "absolute", right: 22, bottom: 18, fontFamily: MONO, fontSize: 32, color: "#b9ffd0", textShadow: "0 0 8px #3aff7a" }}>CAM 1</div>
          </div>
          <div style={{ marginTop: 46, display: "flex", justifyContent: "center", gap: 36, fontFamily: UI, color: "#dfe6ff" }}>
            <div style={{ width: 190, height: 190, borderRadius: 95, background: "#1d2233", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700 }}>Talk</div>
            <div style={{ width: 190, height: 190, borderRadius: 95, background: "#1d2233", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700 }}>Lights</div>
          </div>
          {/* the bell: a banner that drops in with a buzz while it rings */}
          {false && (
            <div style={{ position: "absolute", left: 40, right: 40, top: 96 + ring, background: "rgba(246,246,250,0.96)", borderRadius: 44, padding: "26px 34px", display: "flex", gap: 24, alignItems: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }}>
              <div style={{ width: 88, height: 88, borderRadius: 22, background: "linear-gradient(#5aa0ff,#2f6fe0)", flexShrink: 0 }} />
              <div style={{ fontFamily: UI }}><div style={{ fontSize: 34, color: "#6d6f7a" }}>DOORBELL · now</div><div style={{ fontSize: 46, fontWeight: 800, color: "#15161c" }}>Someone is at your door</div></div>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- captions (one word at a time, white bold, thin black outline) ----------------
const Caption: React.FC<{ t: number; f: number; phone?: boolean }> = ({ t, f, phone }) => {
  const w = W.find((x) => t >= x.s && t < x.e);
  if (!w) return null;
  const age = f - Math.round(w.s * FPS), pop = interpolate(age, [0, 3], [0.86, 1], { extrapolateRight: "clamp" });
  const word = w.w.replace(/[",.?!]/g, "").toUpperCase();
  const machine = BC.test(w.line ?? "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: phone ? 1540 : 1300 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: machine ? "#dbe8ff" : "#ffffff", textShadow: outline(5), transform: `scale(${pop})`, letterSpacing: 1 }}>{word}</div>
    </AbsoluteFill>
  );
};

// ---------------- the vote: two equal cards, A on the left, no glow, no tick ----------------
const VoteCard: React.FC<{ t: number }> = ({ t }) => {
  const t0 = ls("vote");
  if (t < t0) return null;
  const k = (d: number) => interpolate(t, [t0 + d, t0 + d + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const kAt = (ts: number) => interpolate(t, [ts, ts + 0.22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const card = (letter: string, head: string, sub: string, ka: number) => (
    <div style={{ width: 470, height: 720, boxSizing: "border-box", background: "rgba(14,18,34,0.92)", border: "6px solid #f2f4ff", borderRadius: 34, padding: "44px 36px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
      opacity: ka, transform: `translateY(${(1 - ka) * 40}px)`, boxShadow: "0 18px 50px rgba(0,0,0,0.55)" }}>
      <div style={{ fontFamily: FONT, fontSize: 190, color: "#fff", lineHeight: 1, textShadow: outline(5) }}>{letter}</div>
      <div style={{ fontFamily: FONT, fontSize: 64, color: "#fff", lineHeight: 1.08, marginTop: 40, textShadow: outline(4) }}>{head}</div>
      <div style={{ fontFamily: UI, fontWeight: 700, fontSize: 44, color: "#dfe5ff", lineHeight: 1.25, marginTop: 36 }}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 330 }}>
      <div style={{ width: 1000, transform: `scale(${0.9 + 0.09 * clamp((t - t0) / 12)}) translateY(${-30 * clamp((t - t0) / 12)}px)`, transformOrigin: "50% 40%" }}>
        <div style={{ fontFamily: FONT, fontSize: 82, color: "#fff", textAlign: "center", textShadow: outline(6), opacity: k(0), marginBottom: 56 }}>WHAT SHOULD THEY DO?</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {card("A", "HIDE IN THE BASEMENT", "", kAt(ls("optA")))}
          {card("B", "ESCAPE THROUGH THE BASEMENT WINDOW", "", kAt(ls("optB")))}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 52, color: "#fff", textAlign: "center", textShadow: outline(5), opacity: kAt(ls("ctaon")) * (0.8 + 0.2 * Math.sin(t * 5)), marginTop: 64 }}>COMMENT A OR B</div>
      </div>
    </AbsoluteFill>
  );
};

export const Broadcast2Short: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, P = props();
  const dpr = P.post?.dpr;
  const showOver = P.overlays !== false;
  const si = shotAt(f), S = SHOTS[si];
  const voteOn = t >= ls("vote");
  const hideCap = S.stage === "screen" || S.stage === "vote" || voteOn;
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} {...(dpr ? { dpr } : {})} gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      </AbsoluteFill>
      {voteOn && <AbsoluteFill style={{ background: `rgba(3,5,12,${0.86 * interpolate(t, [ls("vote"), ls("vote") + 0.4], [0, 1], { extrapolateRight: "clamp" })})` }} />}
      {voteOn && <Grain f={f} opacity={0.18} freq={0.8} id={`gv${f % 3}`} />}
      {showOver && S.stage === "screen" && <TvScreen shot={si} t={t} f={f} />}
      {showOver && S.stage === "phone" && !voteOn && <PhoneFeed shot={si} t={t} f={f} />}
      {showOver && <VoteCard t={t} />}
      {showOver && !hideCap && <Caption t={t} f={f} phone={S.stage === "phone"} />}
      {P.audio && <Audio src={staticFile("broadcast2/voice.wav")} />}
      {P.audio && <Audio src={staticFile("broadcast2/bed.wav")} />}
    </AbsoluteFill>
  );
};
void tvColor;
