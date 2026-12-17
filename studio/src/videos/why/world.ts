// WHY ep1 (v3): ONE connected 1950s European city built in code (no downloads). A road runs west -> east through an old-town street,
// a motor factory, an engineering office, a workshop, an executive office, a crash-test facility and the maker's forecourt.
// Everything alive is animated from the frame number alone (stateless): people walk, weld, hammer, draw; cars drive, fold and roll.
// Locked look: two-tone world shading, ink pass, NOINK cards. No text anywhere except a year on a wall (1952) and a banner (1959).
import * as THREE from "three";
import { getInputProps } from "remotion";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { TONE, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { GradeParams, GRADE_DAY2, GRADE_GOLDEN2 } from "../bridge/grade";
import {
  FPS, WORDS, LightName, lightAt, camAt, segAt, ls, le, wt, smooth, clamp01, ease, lerp, OLD, FACT, ENG, SHOP, EXEC, TEST, MERC,
  T_HIT_A, T_HIT_B, T_CMP1, T_CMP2, T_CAN, T_ELE, T_ELE_OFF, T_TWENTY, T_SKIN_OFF, T_HIT_P, T_SKIN_FIN, T_SLIDE_END, END_T,
} from "./story";
import {
  CardPool, personTex, elephantTex, puffTex, sparkTex, sketchTex, calendarTex, bannerTex, facadeTex, interiorTex, NVAR, factoryWindowsTex, hazardTex,
  asphaltTex, cobbleTex, concreteTex, woodTex, darkWoodTex, linoTex, grassTex, plasterTex, brickWallTex, heatHex, mixHex, hh, Face, Pose,
} from "./chars";

type C3 = [number, number, number];
type Preset = {
  az: number; el: number; lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  sky: string[]; skyE: number[]; fog: string; fogNear: number; fogFar: number; sunCol: string; sunI: number; sat: number; grade: GradeParams;
};
const SKYD = ["#d9e3ee", "#c3d4e8", "#a3bfe2", "#86abd9", "#6b94cf"], SKYE = [0, 3, 8, 16, 40];
// muted vintage palette: lower saturation than the bridge look, slightly warm lit side, cool shade
export const LIGHTS: Record<LightName, Preset> = {
  day: { az: 55, el: 44, lit: [1.46, 1.4, 1.28], shade: [0.36, 0.4, 0.62], lift: [0.04, 0.05, 0.1], lambert: 0.32, sideK: 0.86, term: 0.2,
    sky: SKYD, skyE: SKYE, fog: "#d3dde8", fogNear: 90, fogFar: 420, sunCol: "#fff3e0", sunI: 2.5, sat: 0.9, grade: GRADE_DAY2 },
  factory: { az: 70, el: 50, lit: [1.34, 1.3, 1.2], shade: [0.38, 0.4, 0.58], lift: [0.05, 0.05, 0.09], lambert: 0.3, sideK: 0.88, term: 0.25,
    sky: ["#d6d9de", "#c4cad4", "#aab5c6", "#92a0b8", "#7d8eab"], skyE: SKYE, fog: "#d2d6dc", fogNear: 70, fogFar: 340, sunCol: "#fff0d8", sunI: 2.2, sat: 0.88, grade: GRADE_DAY2 },
  office: { az: 120, el: 34, lit: [1.44, 1.24, 0.98], shade: [0.46, 0.4, 0.5], lift: [0.06, 0.05, 0.08], lambert: 0.35, sideK: 0.86, term: 0.2,
    sky: ["#e6d4b6", "#dac6a8", "#c4b2a6", "#a89cac", "#8e88a8"], skyE: SKYE, fog: "#d9c6aa", fogNear: 60, fogFar: 300, sunCol: "#ffdcb0", sunI: 2.8, sat: 0.92, grade: GRADE_GOLDEN2 },
  overcast: { az: 85, el: 55, lit: [1.18, 1.2, 1.26], shade: [0.44, 0.47, 0.66], lift: [0.05, 0.055, 0.1], lambert: 0.2, sideK: 0.9, term: 0.3,
    sky: ["#cfd5de", "#bcc5d4", "#a6b2c6", "#8f9db6", "#7c8dab"], skyE: SKYE, fog: "#cdd3dc", fogNear: 80, fogFar: 380, sunCol: "#f0f2fc", sunI: 2.0, sat: 0.9, grade: GRADE_DAY2 },
  gold: { az: 110, el: 22, lit: [1.54, 1.22, 0.92], shade: [0.6, 0.47, 0.46], lift: [0.07, 0.05, 0.06], lambert: 0.3, sideK: 0.84, term: 0.12,
    sky: ["#f2dcc0", "#ecd0b4", "#d8bcb8", "#b4a8c0", "#8a92bc"], skyE: [0, 4, 10, 20, 42], fog: "#e8d2b8", fogNear: 70, fogFar: 340, sunCol: "#ffc490", sunI: 3.6, sat: 0.96, grade: GRADE_GOLDEN2 },
};

// ---------------- cars ----------------
type CarOpts = { key: string; color: string; heavy?: boolean; cut?: boolean; fin?: boolean; skin?: boolean; long?: boolean; w111?: boolean };
export class Car {
  g = new THREE.Group(); nose = new THREE.Group(); tail = new THREE.Group(); skinG = new THREE.Group(); ext = new THREE.Group();
  st: { low: THREE.Mesh[]; roof: THREE.Mesh[]; cage: THREE.Mesh[]; seat: THREE.Mesh[] } = { low: [], roof: [], cage: [], seat: [] };
  bodyMats: THREE.MeshLambertMaterial[] = []; cageMat: THREE.MeshLambertMaterial; railMat: THREE.MeshLambertMaterial; railN: THREE.Mesh[] = []; railT: THREE.Mesh[] = [];
  base: string; pleats: THREE.Mesh[] = []; wheels: THREE.Mesh[] = []; hub = 1; seatX = -0.36; h = 1;
  constructor(public o: CarOpts) {
    this.base = o.color;
    const col = (k: string, hex: string) => lam(`car:${o.key}:${k}`, () => ({ color: hex })) as THREE.MeshLambertMaterial;
    const body = col("body", o.color), chrome = lam("chrome", () => ({ color: "#e4e9f0" })), dark = lam("tyre", () => ({ color: "#1f2128" }));
    const glass = lam("glassC", () => ({ color: "#a9cde0", transparent: true, opacity: 0.26, depthWrite: false })), inner = lam("inner", () => ({ color: "#6f5a4c" })), seat = lam("seatC", () => ({ color: "#8a5a3c" }));
    this.bodyMats.push(body); this.cageMat = col("cage", "#3f74e6"); this.railMat = col("rail", "#ffe14d");
    const h = this.h = o.heavy ? 1.1 : 1;
    const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D = this.g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    const bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, parent: THREE.Object3D = this.g) => mesh(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), mat, parent);
    for (const [x, z] of [[-1.35, 0.8], [1.4, 0.8], [-1.35, -0.8], [1.4, -0.8]]) {
      const w = mesh(new THREE.CylinderGeometry(0.36 * h, 0.36 * h, 0.24, 18).rotateX(Math.PI / 2), dark); w.position.set(x, 0.36 * h, z); this.wheels.push(w);
      mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 12).rotateX(Math.PI / 2), chrome, w);
    }
    const cut = !!o.cut;
    // ---- middle: lower body, hollow cabin (near window open so a driver card shows), roof, pillars, glass ----
    if (!cut) this.st.low.push(bx(-1.0, 0.32, -0.85 * h, 0.9, 0.92 * h, 0.85 * h, body));
    else { this.st.low.push(bx(-1.0, 0.32, -0.85, 0.9, 0.42, 0.85, body)); this.st.low.push(bx(-1.0, 0.42, -0.85, 0.9, 0.92, -0.78, body)); }
    const rf = (m: THREE.Mesh) => { this.st.roof.push(m); return m; };
    rf(bx(-1.04, 1.44 * h, -0.8 * h, 0.8, 1.52 * h, 0.8 * h, body));
    for (const x of [-1.04, 0.66]) for (const z of [-0.8 * h, 0.72 * h]) rf(bx(x, 0.92 * h, z, x + 0.14, 1.46 * h, z + 0.08 * h, body));
    rf(bx(-0.9, 0.92 * h, -0.78 * h, 0.66, 1.44 * h, -0.74 * h, glass));
    rf(bx(0.8, 0.92 * h, -0.7 * h, 0.84, 1.44 * h, 0.7 * h, glass));
    rf(bx(-1.08, 0.92 * h, -0.7 * h, -1.04, 1.44 * h, 0.7 * h, glass));
    this.st.seat.push(bx(-0.98, 0.92 * h, -0.62, -0.6, 1.0, 0.62, seat), bx(-1.0, 1.0, -0.58, -0.88, 1.38, 0.58, seat));   // seat
    this.st.seat.push(bx(-0.1, 0.5, -0.6, 0.66, 0.96, 0.6, inner));                                                          // dash
    const wheel = mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20), dark); wheel.rotation.y = Math.PI / 2 + 0.35; wheel.position.set(0.36, 1.04, 0);
    bx(0.3, 0.92, -0.03, 0.46, 1.04, 0.03, chrome);
    // ---- nose (pivot at the front of the cabin, x = 0.9) ----
    this.nose.position.set(0.9, 0, 0); this.g.add(this.nose);
    const nb = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => bx(x0, y0, z0, x1, y1, z1, mat, this.nose);
    if (!cut) { nb(0, 0.32, -0.85 * h, 1.3, 0.64 * h, 0.85 * h, body); nb(0, 0.64 * h, -0.8 * h, 1.28, 0.9 * h, 0.8 * h, body); }
    else { nb(0, 0.32, -0.85, 1.3, 0.4, 0.85, body); nb(0, 0.4, -0.85, 1.3, 0.8, -0.78, body); nb(0.1, 0.44, -0.36, 0.9, 0.8, 0.36, lam("engine", () => ({ color: "#4b4f5e" }))); }
    nb(1.3, 0.36, -0.92 * h, 1.4, 0.54, 0.92 * h, chrome);
    nb(1.27, 0.6 * h, -0.5, 1.34, 0.82 * h, 0.5, chrome);
    for (const s of [-1, 1]) { const lamp = mesh(new THREE.SphereGeometry(0.12, 10, 8), lam("headlamp", () => ({ color: "#fff2b0" })), this.nose); lamp.position.set(1.25, 0.74 * h, s * 0.68 * h); }
    if (o.heavy) for (const s of [-1, 1]) { const fen = mesh(new THREE.SphereGeometry(0.5, 14, 10).scale(1.5, 0.55, 0.5), body, this.nose); fen.position.set(0.55, 0.78, s * 0.84); }
    if (cut) for (const z of [-0.5, 0.5]) for (let i = 0; i < 8; i++) { const r = mesh(boxGeo(V(-0.5, -0.5, -0.5), V(0.5, 0.5, 0.5)), this.railMat, this.nose); r.position.set(0.12 + i * 0.15, 0.58, z); this.railN.push(r); }
    else for (let i = 0; i < 5; i++) { const p = mesh(boxGeo(V(-0.05, 0, -0.78), V(0.05, 0.09, 0.78)), body, this.nose); p.position.set(0.2 + i * 0.22, 0.9 * h, 0); this.pleats.push(p); }
    // ---- tail (pivot at the back of the cabin, x = -1.0) ----
    this.tail.position.set(-1.04, 0, 0); this.g.add(this.tail);
    const tb = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => bx(x0, y0, z0, x1, y1, z1, mat, this.tail);
    if (!cut) { tb(-1.2, 0.32, -0.85 * h, 0, 0.84 * h, 0.85 * h, body); }
    else { tb(-1.2, 0.32, -0.85, 0, 0.4, 0.85, body); tb(-1.2, 0.4, -0.85, 0, 0.8, -0.78, body); }
    tb(-1.3, 0.4, -0.9 * h, -1.2, 0.56, 0.9 * h, chrome);
    for (const s of [-1, 1]) tb(-1.22, 0.6, s * 0.66 - 0.07, -1.18, 0.74, s * 0.66 + 0.07, lam("tail", () => ({ color: "#c03a32" })));
    if (o.fin) for (const s of [-1, 1]) tb(-1.2, 0.84, s * 0.85 - (s > 0 ? 0.14 : 0), -0.2, 1.06, s * 0.85 + (s > 0 ? 0 : 0.14), body);
    if (cut) for (const z of [-0.5, 0.5]) for (let i = 0; i < 7; i++) { const r = mesh(boxGeo(V(-0.5, -0.5, -0.5), V(0.5, 0.5, 0.5)), this.railMat, this.tail); r.position.set(-1.1 + i * 0.15, 0.58, z); this.railT.push(r); }
    if (cut) {   // rigid cage: the blue bars (near side drawn in front of the cabin)
      const cg = (m: THREE.Mesh) => { this.st.cage.push(m); return m; };
      for (const [x0, x1] of [[-1.04, -0.92], [0.66, 0.78], [-0.2, -0.1]]) for (const z of [-0.88, 0.8]) cg(bx(x0, 0.42, z, x1, 1.52, z + 0.08, this.cageMat));
      for (const z of [-0.88, 0.8]) { cg(bx(-1.04, 1.44, z, 0.78, 1.54, z + 0.08, this.cageMat)); cg(bx(-1.04, 0.4, z, 0.78, 0.52, z + 0.08, this.cageMat)); }
      cg(bx(-1.04, 1.44, -0.88, -0.94, 1.54, 0.88, this.cageMat)); cg(bx(0.68, 1.44, -0.88, 0.78, 1.54, 0.88, this.cageMat));
    }
    if (o.w111) {   // a 1959 Mercedes-Benz 220 "Fintail": upright grille with the star, round lamps in chrome rings, belt-line trim, white-wall tyres, hub caps, fins, wrap bumpers
      const dk2 = lam("dkM", () => ({ color: "#2a2c34" })), cr = chrome;
      nb(1.3, 0.62 * h, -0.46, 1.36, 0.84 * h, 0.46, dk2);
      for (let i = -3; i <= 3; i++) nb(1.36, 0.62 * h, i * 0.13 - 0.015, 1.4, 0.84 * h, i * 0.13 + 0.015, cr);
      nb(1.3, 0.84 * h, -0.5, 1.42, 0.9 * h, 0.5, cr); nb(1.3, 0.58 * h, -0.5, 1.42, 0.62 * h, 0.5, cr);
      for (const s of [-1, 1]) { const rim = mesh(new THREE.TorusGeometry(0.15, 0.028, 8, 20).rotateY(Math.PI / 2), cr, this.nose); rim.position.set(1.27, 0.74 * h, s * 0.68 * h); nb(1.34, 0.4, s * 0.5 - 0.03, 1.44, 0.74, s * 0.5 + 0.03, cr); }
      const star = mesh(new THREE.TorusGeometry(0.08, 0.016, 6, 16).rotateY(Math.PI / 2), cr, this.nose); star.position.set(1.3, 0.97 * h, 0);
      for (const a of [0, 2.1, 4.2]) { const sp = mesh(boxGeo(V(-0.01, 0, -0.012), V(0.01, 0.07, 0.012)), cr, this.nose); sp.position.set(1.3, 0.97 * h, 0); sp.rotation.x = a; }
      for (const s of [-1, 1]) { bx(-2.2, 0.76, s * 0.86 - 0.012, 1.0, 0.8, s * 0.86 + 0.012, cr); bx(-0.52, 0.45, s * 0.86 - 0.01, -0.5, 0.92, s * 0.86 + 0.01, dk2); bx(0.42, 0.45, s * 0.86 - 0.01, 0.44, 0.92, s * 0.86 + 0.01, dk2); bx(-0.3, 0.86, s * 0.87 - 0.02, -0.1, 0.89, s * 0.87 + 0.02, cr); }
      for (const w of this.wheels) { const ty = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.27, 18).rotateX(Math.PI / 2), lam("tyreW", () => ({ color: "#1d1d24" })), w); ty.position.z = 0.0; const ww = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.285, 18).rotateX(Math.PI / 2), lam("whitewall", () => ({ color: "#efe9d6" })), w); ww.position.z = 0.0; const hc = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.27, 14).rotateX(Math.PI / 2), cr, w); hc.position.z = 0; }
    }
    if (o.skin) {   // the near-side panel of the prototype: a thin slab the crew lift away
      this.g.add(this.skinG);
      const sb = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => bx(x0, y0, z0, x1, y1, z1, mat, this.skinG);
      sb(-2.3, 0.44, 0.9, 2.3, 0.92, 0.96, body); sb(-1.0, 0.92, 0.9, 0.8, 1.44, 0.94, glass); sb(1.0, 0.44, 0.9, 2.3, 0.62, 0.99, body);
      if (o.w111) { const cr2 = lam("chrome", () => ({ color: "#e4e9f0" })), dk3 = lam("dkM", () => ({ color: "#2a2c34" })); sb(-2.3, 0.76, 0.955, 2.2, 0.8, 0.975, cr2); sb(-0.52, 0.45, 0.955, -0.5, 1.44, 0.97, dk3); sb(0.42, 0.45, 0.955, 0.44, 1.44, 0.97, dk3); sb(-0.3, 0.86, 0.955, -0.1, 0.89, 0.985, cr2); sb(0.1, 0.86, 0.955, 0.3, 0.89, 0.985, cr2); for (const x of [-1.04, 0.66]) sb(x, 0.92, 0.9, x + 0.14, 1.46, 0.97, body); sb(-1.04, 1.44, 0.9, 0.8, 1.52, 0.97, body); }
    }
    if (o.w111) {
      this.buildFintail(o.color);
      const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: "#1b1630", transparent: true, opacity: 0.4, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.scale.set(2.9, 1.25, 1); sh.position.y = 0.05; sh.layers.set(NOINK); this.g.add(sh);
    }
    this.g.traverse((m) => { if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).castShadow = !o.w111; });
  }
  /** the outside of a 1959 Mercedes-Benz W111 (220 / 220 S "Fintail"): a real side profile, raked glasshouse, small fins, chrome bumpers, upright grille with the star; it covers the cutaway and sinks away at the reveal */
  private buildFintail(color: string) {
    const body = lam(`car:${this.o.key}:ext`, () => ({ color })), chrome = lam("chrome", () => ({ color: "#e4e9f0" })), dark = lam("dkM", () => ({ color: "#2a2c34" })), red = lam("tail", () => ({ color: "#c03a32" }));
    const glass = lam("glassW", () => ({ color: "#6a8798", transparent: true, opacity: 0.8, depthWrite: true }));
    const E = this.ext; this.g.add(E);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = true; E.add(m); return m; };
    const prism = (pts0: number[][], depth: number) => {   // a side profile extruded across the car (own triangulation: fan from the centroid, the profiles are star-shaped)
      let ar = 0; pts0.forEach(([x, y], i) => { const [x2, y2] = pts0[(i + 1) % pts0.length]; ar += x * y2 - x2 * y; });
      const P = ar < 0 ? pts0.slice().reverse() : pts0, h = depth / 2, n = P.length, pos: number[] = [];
      const cx = P.reduce((a, p) => a + p[0], 0) / n, cy = P.reduce((a, p) => a + p[1], 0) / n;
      const tri = (a: number[], b: number[], c: number[]) => pos.push(...a, ...b, ...c);
      for (let i = 0; i < n; i++) {
        const p = P[i], q = P[(i + 1) % n];
        tri([cx, cy, h], [p[0], p[1], h], [q[0], q[1], h]); tri([cx, cy, -h], [q[0], q[1], -h], [p[0], p[1], -h]);
        const A = [p[0], p[1], -h], B = [q[0], q[1], -h], C = [q[0], q[1], h], D = [p[0], p[1], h];
        tri(A, B, C); tri(A, C, D);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
    };
    const bar = (p0: number[], p1: number[], z: number, t: number, mat: THREE.Material) => { const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); const m = add(new THREE.BoxGeometry(len, t, t), mat, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, z); m.rotation.z = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); return m; };
    add(prism([[-2.45, 0.42], [2.3, 0.42], [2.45, 0.5], [2.48, 0.72], [2.4, 0.86], [1.9, 0.93], [0.9, 0.99], [-1.4, 1.0], [-2.2, 1.1], [-2.42, 1.04], [-2.46, 0.8]], 1.72), body);
    add(prism([[0.78, 0.99], [0.3, 1.47], [-1.22, 1.47], [-1.78, 1.05], [-1.7, 0.99]], 1.5), glass);
    add(new THREE.BoxGeometry(1.6, 0.07, 1.62), body, -0.46, 1.5, 0);
    for (const z of [-0.75, 0.75]) { bar([0.78, 0.99], [0.3, 1.47], z, 0.09, body); bar([-1.22, 1.47], [-1.78, 1.05], z, 0.1, body); add(new THREE.BoxGeometry(0.08, 0.5, 0.08), body, -0.45, 1.23, z); }
    add(new THREE.BoxGeometry(0.06, 0.48, 1.5), body, -0.3, 1.23, 0);
    for (const z of [-0.88, 0.88]) {
      add(new THREE.BoxGeometry(4.6, 0.035, 0.02), chrome, 0, 0.86, z);
      for (const x of [-0.45, 0.62]) add(new THREE.BoxGeometry(0.02, 0.5, 0.02), dark, x, 0.66, z);
      for (const x of [-0.25, 0.8]) add(new THREE.BoxGeometry(0.16, 0.03, 0.03), chrome, x, 0.84, z);
      for (const x of [-1.35, 1.4]) { const d = add(new THREE.CircleGeometry(0.44, 20), dark, x, 0.36, z * 0.995); if (z < 0) d.rotation.y = Math.PI; }
      add(new THREE.BoxGeometry(0.1, 0.16, 0.1), chrome, 2.52, 0.46, z * 0.6); add(new THREE.BoxGeometry(0.1, 0.16, 0.1), chrome, -2.5, 0.46, z * 0.6);
    }
    add(new THREE.BoxGeometry(0.14, 0.14, 1.9), chrome, 2.5, 0.44, 0); add(new THREE.BoxGeometry(0.14, 0.14, 1.9), chrome, -2.5, 0.46, 0);
    add(new THREE.BoxGeometry(0.08, 0.26, 0.96), dark, 2.46, 0.66, 0);
    for (let i = -4; i <= 4; i++) add(new THREE.BoxGeometry(0.1, 0.26, 0.02), chrome, 2.5, 0.66, i * 0.105);
    add(new THREE.BoxGeometry(0.1, 0.04, 1.0), chrome, 2.5, 0.8, 0); add(new THREE.BoxGeometry(0.1, 0.04, 1.0), chrome, 2.5, 0.53, 0);
    for (const z of [-0.68, 0.68]) { add(new THREE.SphereGeometry(0.13, 12, 8), lam("headlamp", () => ({ color: "#fff2b0" })), 2.4, 0.74, z); add(new THREE.TorusGeometry(0.15, 0.028, 8, 18).rotateY(Math.PI / 2), chrome, 2.43, 0.74, z); add(new THREE.BoxGeometry(0.06, 0.12, 0.14), red, -2.47, 0.82, z * 0.92); }
    add(new THREE.TorusGeometry(0.08, 0.016, 6, 16).rotateY(Math.PI / 2), chrome, 2.22, 0.99, 0);
    for (const a of [0, 2.1, 4.2]) { const sp = add(new THREE.BoxGeometry(0.02, 0.07, 0.02), chrome, 2.22, 0.99, 0); sp.geometry.translate(0, 0.035, 0); sp.rotation.x = a; }
    for (const z of [-0.84, 0.84]) { add(prism([[-2.46, 1.0], [-2.2, 1.18], [-1.7, 1.06], [-1.7, 1.0]], 0.06), body, 0, 0, z); }
  }
  /** u: nose folded 0..1, uT: tail folded 0..1, heat 0..1 body tint (data colour), rail/cage stress 0..1 */
  pose(u: number, uT: number, heat: number, rail: number, cage = 0) {
    const sn = 1 - 0.72 * u, st = 1 - 0.6 * uT;
    this.nose.scale.set(sn, 1 + 0.08 * u, 1); this.nose.rotation.z = (this.o.cut ? 0.015 : 0.28) * u; this.nose.position.y = (this.o.cut ? 0 : 0.2 * u);
    this.tail.scale.set(st, 1 + 0.06 * uT, 1);
    this.pleats.forEach((p, i) => { p.scale.y = 1 + 7 * u; p.position.y = 0.9 * this.h + 0.02 * i * u; p.rotation.z = 0.5 * u * (i % 2 ? 1 : -1); });
    const fold = (rs: THREE.Mesh[], k: number, n: number) => { const a = 0.03 + 0.17 * k; rs.forEach((r, i) => { r.scale.set(0.2 * (1 - n * k), 0.08 + 0.1 * k, 0.1); r.position.y = 0.58 + (i % 2 ? a : -a) * 0.9; r.rotation.z = (i % 2 ? 1 : -1) * (0.12 + 1.15 * k); }); };
    fold(this.railN, u, 0.72); fold(this.railT, uT, 0.6);
    this.wheels[1].position.x = 0.9 + 0.5 * sn; this.wheels[3].position.x = 0.9 + 0.5 * sn;
    const bodyHex = mixHex(this.base, heatHex(heat), clamp01(heat * 1.25) * 0.9);
    this.bodyMats.forEach((m) => m.color.set(bodyHex));
    this.railMat.color.set(heatHex(rail));
    this.cageMat.color.set(cage > 0.01 ? mixHex("#3f74e6", heatHex(cage), 0.9) : "#3f74e6");
  }
  /** build-up for the assembly line: 0 bare chassis -> 1 finished (everything visible) */
  assemble(p: number) {
    const on = p >= 0.999;
    this.wheels.forEach((w) => (w.visible = on || p > 0.04));
    this.st.low.forEach((m) => { m.visible = on || p > 0.16; m.scale.y = on ? 1 : ease((p - 0.16) / 0.2); });
    this.tail.visible = on || p > 0.42; this.nose.visible = on || p > 0.56;
    this.st.cage.forEach((m, i, a) => (m.visible = on || p > 0.3 + 0.35 * (i / a.length)));
    this.st.roof.forEach((m) => (m.visible = on || p > 0.7)); this.st.seat.forEach((m) => (m.visible = on || p > 0.82));
  }
  spin(dist: number) { this.wheels.forEach((w) => (w.rotation.z = -dist / (0.36 * this.h))); }
  /** nose-crush bookkeeping: how far the body has moved forward as the nose folded (m) */
  static pushed(u: number) { return 1.4 * 0.72 * u; }
}

// ---------------- the city ----------------
type Dyn = { m: THREE.Mesh };
type Em = { p: [number, number, number]; t0: number; t1: number; n: number; life: number; period?: number; v: [number, number, number]; spread: number; grav: number; size: number; kind: "spark" | "puff"; steady?: boolean; op?: number };
const CAR_HALF = 2.3;

export class WhyWorld {
  root = new THREE.Group();
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private sun: THREE.DirectionalLight; private fog = new THREE.Fog("#ffffff", 40, 300);
  private cars: Record<string, Car> = {};
  private blobs: THREE.Mesh[] = []; private people!: CardPool; private fxPuff: THREE.Mesh[] = []; private fxSpark: THREE.Mesh[] = [];
  private puffI = 0; private sparkI = 0;
  private em: Em[] = [];
  private dyn: Record<string, THREE.Mesh> = {};
  private can!: THREE.Mesh; private sketch!: THREE.Mesh; private sketchMat!: THREE.MeshBasicMaterial; private blueprint!: THREE.Mesh; private bpMat!: THREE.MeshBasicMaterial;

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.sun = new THREE.DirectionalLight("#fff6ea", 2.5); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.sun, this.sun.target, new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.45));
    this.buildStatic();
    this.buildDynamic();
  }

  // ======================================================================== static geometry
  private buildStatic() {
    const R = this.root, b = new Batch();
    const M = (k: string, c: string) => lam(k, () => ({ color: c }));
    const MT = (k: string, t: THREE.Texture) => lam(k, () => ({ map: t }));
    const bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), mat);
    const flr = (x0: number, x1: number, z0: number, z1: number, y: number, mat: THREE.Material, tu: number, tv: number) => b.add(quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), tu, tv), mat);
    const fN = (x0: number, x1: number, y0: number, y1: number, z: number, mat: THREE.Material, tu = 1, tv = 1) => b.add(quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), tu, tv), mat);   // faces +z
    const fS = (x0: number, x1: number, y0: number, y1: number, z: number, mat: THREE.Material, tu = 1, tv = 1) => b.add(quad(V(x1, y0, z), V(x0, y0, z), V(x0, y1, z), V(x1, y1, z), tu, tv), mat);   // faces -z
    const fE = (z0: number, z1: number, y0: number, y1: number, x: number, mat: THREE.Material, tu = 1, tv = 1) => b.add(quad(V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1), tu, tv), mat);   // faces +x
    const fW = (z0: number, z1: number, y0: number, y1: number, x: number, mat: THREE.Material, tu = 1, tv = 1) => b.add(quad(V(x, y0, z0), V(x, y0, z1), V(x, y1, z1), V(x, y1, z0), tu, tv), mat);   // faces -x
    const stone = M("kerbS", "#bdb6a6"), wallC = M("wallC", "#cdc3ae"), roofM = M("roofM", "#6a4a40"), dkM = M("dkM", "#3a3d4a");

    // ---- ground, the road, pavements ----
    flr(-90, 640, -90, 90, -0.04, MT("gnd", grassTex()), 90, 22);
    const road = MT("road", asphaltTex());
    flr(-60, FACT.x0, -4.5, 4.5, 0, road, 20, 1.2); flr(FACT.x1, TEST.x0 + 4, -4.5, 4.5, 0, road, 30, 1.2); flr(TEST.x0 + 4, 580, -4.5, 4.5, 0, road, 60, 1.2);
    const cob = MT("cobW", cobbleTex());
    flr(-60, FACT.x0, 4.5, 8, 0.1, cob, 28, 2); flr(-60, FACT.x0, -8, -4.5, 0.1, cob, 28, 2);
    flr(FACT.x1, 330, 4.5, 8, 0.1, cob, 50, 2); flr(FACT.x1, 330, -8, -4.5, 0.1, cob, 50, 2);
    flr(440, 580, 4.5, 8, 0.1, cob, 60, 2); flr(440, 580, -8, -4.5, 0.1, cob, 60, 2);
    const white = M("paintW", "#e8e4d6");
    for (let x = -58; x < 600; x += 8) { if (x > FACT.x0 - 6 && x < FACT.x1 + 2) continue; if (x > 326 && x < 446) continue; bx(x, 0, -0.08, x + 3.4, 0.012, 0.08, white); }
    for (const z of [-4.5, 4.5]) { bx(-60, 0, z - 0.1, FACT.x0, 0.11, z + 0.1, stone); bx(FACT.x1, 0, z - 0.1, 330, 0.11, z + 0.1, stone); bx(440, 0, z - 0.1, 580, 0.11, z + 0.1, stone); }
    // concrete aprons: factory floor, the test facility, the forecourt
    const conc = MT("concA", concreteTex());
    flr(FACT.x0, FACT.x1, FACT.z0, FACT.z1, 0.02, conc, 24, 8);
        flr(MERC.x0, MERC.x1, -16, 9, 0.02, lam("cobF2", () => ({ map: cobbleTex(), color: "#f4dfb0" })), 38, 10);
    // ---- old town: both sides of the street: real window openings with lit rooms and shops behind the glass ----
    const nV = NVAR;
    const GLASS = lam("glassW", () => ({ color: "#bcd6e6", transparent: true, opacity: 0.16, depthWrite: false }));
    const FM = (v: number) => lam("facW" + v, () => ({ map: facadeTex(v), alphaTest: 0.5 }));
    const IM = (v: number) => lam("intW" + v, () => ({ map: interiorTex(v) }));
    const bldg = (x: number, w: number, sd: number, zf: number, zEnd: number, v: number, H: number) => {
      const dz = sd * -1.7;                                   // the room behind the facade is 1.7 m deep (toward the block's back)
      const zi = zf + (sd < 0 ? -1.7 : 1.7);
      bx(x, 0, Math.min(zi, zEnd), x + w, H, Math.max(zi, zEnd), wallC);
      if (sd < 0) { fN(x, x + w, 0, 10, zi + 0.02, IM(v)); fN(x, x + w, 0, 10, zf + 0.03, FM(v)); }
      else { fS(x, x + w, 0, 10, zi - 0.02, IM(v)); fS(x, x + w, 0, 10, zf - 0.03, FM(v)); }
      void dz;
      const zlo = Math.min(zf, zi), zhi = Math.max(zf, zi);
      bx(x, 5.5, zlo, x + w, 5.62, zhi, wallC); bx(x, 2.2, zlo, x + w, 2.32, zhi, wallC);        // floors between the rooms
      bx(x - 0.1, H, Math.min(zf, zEnd) - 0.1, x + w + 0.1, H + 0.5, Math.max(zf, zEnd) + 0.1, roofM);
    };
    for (let k = 0, x = OLD.x0 - 8; x < FACT.x0 - 12; x += 8.3, k++) {
      for (const side of [-1, 1]) {
        const v = (k * 2 + (side > 0 ? 3 : 0)) % nV, H = 10 + ((k + (side > 0 ? 1 : 0)) % 3) * 0.9;
        bldg(x, 8.3, side, side * 7.5, side * 17, v, H);
        if (k % 2 === 0) bx(x + 5, H + 0.5, side * 11, x + 5.9, H + 2.2, side * 11.9, M("chim", "#8a5f4e"));
      }
    }
    // the rest of the city: blocks beside the rooms, behind them, along the forecourt road and the test road
    for (const [xa, xb, sd, zf] of [[196, 330, 1, 13], [446, 580, 1, 13], [276, 330, -1, 8.5], [446, MERC.x0 - 6, -1, 8.5], [186, 296, -1, 30], [296, 330, -1, 30]] as number[][]) {
      for (let k = 0, x = xa; x < xb; x += 8.3, k++) bldg(x, 8.3, sd, sd * zf, sd * (zf + 12), (k * 5 + (sd > 0 ? 1 : 4)) % nV, 9 + (k % 3) * 1.1);
    }
    // lamps and trees along the old town
    const poleM = M("pole", "#3a4046");
    for (let x0 = -44; x0 < OLD.x1; x0 += 16) for (const s of [-1, 1]) {
      const x = x0 + (s > 0 ? 12 : 0);
      if (s > 0 && x > -8 && x < 50) continue;
      bx(x, 0.1, s * 5.6 - 0.07, x + 0.14, 4.6, s * 5.6 + 0.07, poleM); bx(x - 0.5, 4.5, s * 5.6 - 0.05, x + 0.14, 4.62, s * 5.6 + 0.05, poleM);
      b.add(new THREE.SphereGeometry(0.28, 10, 8).translate(x - 0.5, 4.38, s * 5.6), M("lampG", "#f6e8b4"));
    }
    for (let x = -36; x < OLD.x1; x += 24) for (const s of [-1, 1]) {
      if (x > 30 && x < 52) continue;
      if (x > -14 && x < 50 && s > 0) continue;
      const tz = s * 5.8; bx(x, 0.1, tz - 0.14, x + 0.28, 2.4, tz + 0.14, M("trunk", "#6a4a34"));
      b.add(new THREE.SphereGeometry(1.5, 10, 8).translate(x + 0.14, 3.7, tz), M("leaf1", "#6f8f58")); b.add(new THREE.SphereGeometry(1.1, 10, 8).translate(x + 0.9, 4.5, tz + 0.2), M("leaf2", "#7ea064"));
    }
    // the barrier that closes the street (steel beam, striped, on posts) and the roadworks furniture
    const haz = MT("hazM", hazardTex());
    bx(OLD.barrier, 0, -4.4, OLD.barrier + 0.34, 1.2, -4.0, dkM); bx(OLD.barrier, 0, 4.0, OLD.barrier + 0.34, 1.2, 4.4, dkM);
    bx(OLD.barrier, 0.5, -4.4, OLD.barrier + 0.34, 1.0, 4.4, M("steelB", "#8a909c"));
    fW(-4.4, 4.4, 0.5, 1.0, OLD.barrier - 0.01, haz, 8, 1);
    bx(OLD.barrier + 0.34, 0, -4.4, OLD.barrier + 0.8, 0.3, 4.4, M("sand", "#b9a98a"));
    // ---- the factory hall (open gates west and east, road runs through as the central aisle) ----
    const brickM = MT("brickF", factoryWindowsTex());
    bx(FACT.x0, 0, FACT.z0 - 0.4, FACT.x1, FACT.h, FACT.z0, wallC); fS(FACT.x0, FACT.x1, 0, FACT.h, FACT.z0 + 0.0, M("brickIn", "#8d4b3b"));
    fN(FACT.x0, FACT.x1, 0, FACT.h, FACT.z0 + 0.02, MT("brickIn2", brickWallTex()), 28, 4);
    bx(FACT.x0, 0, FACT.z1, FACT.x1, FACT.h, FACT.z1 + 0.4, wallC); fS(FACT.x0, FACT.x1, 0, FACT.h, FACT.z1 - 0.02, MT("brickIn3", brickWallTex()), 28, 4);
    fN(FACT.x0, FACT.x1, 0, FACT.h, FACT.z1 + 0.42, brickM, 12, 1);
    for (const [x, z0, z1] of [[FACT.x0, 7, 14], [FACT.x0, -14, -7], [FACT.x1, 7, 14], [FACT.x1, -14, -7]] as number[][]) {
      bx(x - 0.2, 0, z0, x + 0.2, FACT.h, z1, wallC); const side = x === FACT.x0 ? 1 : -1;
      if (side > 0) fE(z0, z1, 0, FACT.h, x + 0.22, MT("brickIn4", brickWallTex()), 3, 4); else fW(z0, z1, 0, FACT.h, x - 0.2 - 0.02, MT("brickIn4", brickWallTex()), 3, 4);
    }
    bx(FACT.x0 - 0.2, 6.2, -7, FACT.x0 + 0.2, FACT.h, 7, wallC); bx(FACT.x1 - 0.2, 6.2, -7, FACT.x1 + 0.2, FACT.h, 7, wallC);
    // trusses and rails overhead, hanging lamps
    for (let x = FACT.x0 + 6; x < FACT.x1; x += 15) { bx(x, 8.2, FACT.z0, x + 0.4, 8.7, FACT.z1, dkM); bx(x, 7.6, -0.2, x + 0.1, 8.2, 0.2, dkM); b.add(new THREE.SphereGeometry(0.4, 10, 8).translate(x + 0.2, 7.2, 8), M("lampF", "#f6e8b4")); b.add(new THREE.SphereGeometry(0.4, 10, 8).translate(x + 0.2, 7.2, -8), M("lampF", "#f6e8b4")); }
    bx(FACT.x0 + 1, 8.0, 6.4, FACT.x1 - 1, 8.25, 6.7, M("craneR", "#c08a2a")); bx(FACT.x0 + 1, 8.0, -6.7, FACT.x1 - 1, 8.25, -6.4, M("craneR", "#c08a2a"));
    // assembly line: low belt with rollers, steel stacks, frames, the test station
    bx(108, 0.1, 2.0, 172, 0.5, 5.4, M("belt", "#4d5260")); bx(108, 0.5, 2.0, 172, 0.56, 5.4, MT("hazB", hazardTex()));
    for (let x = 108; x < 172; x += 4) bx(x, 0.1, 1.8, x + 0.3, 0.9, 2.0, dkM), bx(x, 0.1, 5.4, x + 0.3, 0.9, 5.6, dkM);
    const slab = M("steelSlab", "#8c93a0");
    for (let i = 0; i < 4; i++) bx(106, 0.1 + 0.22 * i, -12.4, 110.4, 0.3 + 0.22 * i, -10.6, slab);
    for (const z of [-12.5, -9.0]) bx(112, 0.1, z, 120, 0.4, z + 0.3, slab);
    for (let i = 0; i < 8; i++) bx(112 + i, 0.1, -12.5, 112.15 + i, 0.4, -9.0, slab);
    bx(124.0, 0.1, -6.5, 126.8, 0.36, -4.5, M("anvilB", "#555b68"));
    bx(125.4, 0.36, -5.85, 125.5, 1.5, -5.15, slab);     // the thick steel plate
    bx(124.5, 0.36, -6.2, 125.0, 1.4, -6.0, dkM); bx(124.5, 0.36, -4.8, 125.0, 1.4, -4.6, dkM);
    // ---- the hall dressed like a real motor works: painted dado, steel columns, high windows, sawtooth roof, pipework, machine tools, a second line, forklifts, pallets ----
    {
      const grn = M("dadoG", "#4f7a6a"), cream = M("dadoC", "#d8d0b6"), colB = M("colB", "#34436a"), yel = M("yelF", "#e0b43a"), macG = M("macG", "#5a7a68"), macO = M("macO", "#c8742a"), macD = M("macD", "#3d4250"), rub = M("rubF", "#2a2a30");
      const pipeR = M("pipeR", "#b4443a"), pipeB = M("pipeB", "#3f6a9a"), pipeG = M("pipeG", "#6a8a5a"), wood = M("pallet", "#a9814f"), crate = M("crateF", "#b88f5c"), sky = M("winSkyF", "#e4eef6"), roofD = M("roofDk", "#454a5c"), shade = M("shadeL", "#2f3a50"), dBlue = M("drumB", "#2f5f8f"), dRed = M("drumR", "#b4443a"), chain = M("chainF", "#2a2d38");
      const x0 = FACT.x0, x1 = FACT.x1;
      const wheel = (x: number, y: number, z: number, r: number) => b.add(new THREE.CylinderGeometry(r, r, 0.26, 12).rotateX(Math.PI / 2).translate(x, y, z), rub);
      // painted dado both long walls, cream rail on top
      bx(x0 + 0.3, 0, -13.97, x1 - 0.3, 2.3, -13.9, grn); bx(x0 + 0.3, 2.3, -13.97, x1 - 0.3, 2.4, -13.88, cream);
      bx(x0 + 0.3, 0, 13.9, x1 - 0.3, 2.3, 13.97, grn); bx(x0 + 0.3, 2.3, 13.88, x1 - 0.3, 2.4, 13.97, cream);
      // tall steel-framed daylight windows high on both long walls
      for (let x = x0 + 5; x < x1 - 5; x += 6) {
        for (const [zA, zB] of [[-13.97, -13.9], [13.9, 13.97]] as number[][]) {
          bx(x, 4.6, zA, x + 3.6, 8.0, zB, sky);
          for (let k = 0; k <= 3; k++) bx(x + k * 1.2 - 0.04, 4.6, Math.min(zA, zB) - 0.01, x + k * 1.2 + 0.04, 8.0, Math.max(zA, zB) + 0.01, colB);
          for (const y of [4.6, 5.75, 6.9, 8.0]) bx(x, y - 0.04, Math.min(zA, zB) - 0.01, x + 3.6, y + 0.04, Math.max(zA, zB) + 0.01, colB);
        }
      }
      // steel columns with yellow footings, either side of the aisle, and roof frames between them
      for (let x = x0 + 8; x < x1; x += 14) for (const z of [-9.2, 9.2]) { if (z > 0 && x < 146) continue; bx(x, 0, z - 0.28, x + 0.56, 8.4, z + 0.28, colB); bx(x - 0.12, 0, z - 0.4, x + 0.68, 0.7, z + 0.4, yel); bx(x - 0.1, 8.0, z - 0.45, x + 0.66, 8.4, z + 0.45, colB); }
      for (let x = x0 + 8; x < x1; x += 14) { bx(x, 8.4, -9.5, x + 0.56, 8.75, 9.5, colB); for (let k = 0; k < 6; k++) { bx(x + 0.1, 8.75, -9 + k * 3.6, x + 0.18, 9.0, -8.5 + k * 3.6, colB); } }
      // the sawtooth roof: solid strips with daylight between them (light bars fall across the floor)
      for (let x = x0; x < x1 - 4; x += 9) bx(x, 9.0, -14.4, x + 5, 9.3, 14.4, roofD);
      // lamp shades over the hanging lamps
      for (let x = x0 + 6; x < x1; x += 15) for (const z of [-8, 8]) { b.add(new THREE.CylinderGeometry(0.12, 0.7, 0.55, 12).translate(x + 0.2, 7.55, z), shade); bx(x + 0.18, 7.9, z - 0.02, x + 0.22, 8.2, z + 0.02, chain); }
      // pipework along both walls
      bx(x0 + 0.3, 5.1, -13.85, x1 - 0.3, 5.3, -13.65, pipeR); bx(x0 + 0.3, 5.5, -13.85, x1 - 0.3, 5.66, -13.69, pipeB); bx(x0 + 0.3, 3.0, -13.85, x1 - 0.3, 3.14, -13.71, pipeG);
      bx(x0 + 0.3, 5.1, 13.65, x1 - 0.3, 5.3, 13.85, pipeR); bx(x0 + 0.3, 5.5, 13.69, x1 - 0.3, 5.66, 13.85, pipeB);
      for (let x = x0 + 9; x < x1; x += 14) { bx(x, 0.4, -13.84, x + 0.14, 5.3, -13.7, pipeR); bx(x + 0.5, 0.4, -13.84, x + 0.64, 3.1, -13.7, pipeG); }
      // floor safety lanes
      for (const z of [-6.05, 6.0, -11.0]) bx(x0 + 2, 0.025, z - 0.07, x1 - 2, 0.04, z + 0.07, yel);
      // north wall: machine tools in a row (presses, lathes, drill presses, a parts rack)
      for (let i = 0, x = 130; x < x1 - 4; i++, x += 9) {
        const kind = i % 4;
        if (kind === 0) { bx(x, 0, -13.8, x + 2.6, 0.55, -11.9, macD); bx(x + 0.2, 0.55, -13.6, x + 0.65, 3.4, -12.1, macG); bx(x + 1.95, 0.55, -13.6, x + 2.4, 3.4, -12.1, macG); bx(x, 3.4, -13.7, x + 2.6, 4.3, -11.9, macG); bx(x + 1.0, 1.9, -13.1, x + 1.6, 3.4, -12.4, macO); bx(x + 0.5, 0.55, -13.2, x + 2.1, 0.95, -12.2, macD); }
        else if (kind === 1) { bx(x, 0.8, -13.7, x + 3.4, 1.2, -12.4, macG); bx(x + 0.2, 0, -13.5, x + 0.5, 0.8, -12.6, macD); bx(x + 2.9, 0, -13.5, x + 3.2, 0.8, -12.6, macD); bx(x, 1.2, -13.7, x + 1.0, 2.2, -12.4, macO); b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.4, 14).rotateZ(Math.PI / 2).translate(x + 1.25, 1.75, -13.05), macD); bx(x + 2.6, 1.2, -13.4, x + 3.2, 1.8, -12.7, macG); }
        else if (kind === 2) { bx(x, 0, -13.7, x + 0.3, 3.3, -13.4, colB); bx(x - 0.3, 0, -13.8, x + 0.6, 0.35, -12.8, macD); bx(x - 0.2, 2.3, -13.7, x + 0.7, 3.3, -12.8, macO); bx(x + 0.1, 1.2, -13.0, x + 0.2, 2.3, -12.9, macD); bx(x - 0.5, 1.0, -13.4, x + 0.9, 1.1, -12.4, macD); }
        else { for (const dx of [0, 3.2]) bx(x + dx, 0, -13.7, x + dx + 0.12, 3.0, -13.5, colB); for (const y of [0.4, 1.3, 2.2]) { bx(x, y, -13.8, x + 3.32, y + 0.08, -13.0, macD); for (let k = 0; k < 4; k++) bx(x + 0.15 + k * 0.8, y + 0.08, -13.6, x + 0.8 + k * 0.8, y + 0.7, -13.1, crate); } }
      }
      // the second assembly line: bare chassis frames on a belt, engines waiting
      bx(130, 0.1, -11.4, 188, 0.5, -9.2, M("belt2", "#4d5260")); bx(130, 0.5, -11.4, 188, 0.56, -9.2, MT("hazB", hazardTex()));
      for (let x = 132; x < 186; x += 8) {
        bx(x, 0.62, -10.9, x + 4.8, 0.82, -10.7, macD); bx(x, 0.62, -9.9, x + 4.8, 0.82, -9.7, macD);
        for (const dx of [0.3, 1.7, 3.1, 4.5]) bx(x + dx, 0.62, -10.9, x + dx + 0.15, 0.78, -9.7, macD);
        bx(x + 3.6, 0.82, -10.7, x + 4.6, 1.5, -9.9, macO);
        for (const dx of [0.7, 4.1]) for (const z of [-11.05, -9.55]) wheel(x + dx, 0.62 + 0.4, z, 0.4);
      }
      // overhead chain hoists with hanging chassis
      for (const x of [150, 163, 176]) { bx(x + 0.1, 5.6, -6.58, x + 0.14, 8.0, -6.5, chain); bx(x, 5.0, -6.8, x + 4.2, 5.14, -6.3, macD); bx(x, 4.6, -6.8, x + 0.14, 5.0, -6.3, macD); bx(x + 4.06, 4.6, -6.8, x + 4.2, 5.0, -6.3, macD); bx(x + 4.0, 5.6, -6.58, x + 4.04, 8.0, -6.5, chain); bx(x + 1.4, 5.14, -6.7, x + 1.5, 5.8, -6.4, macD); }
      // south side (beyond the camera's low path): forklifts, pallets, crates, drums
      for (const fx of [152, 176]) { bx(fx, 0.25, 8.2, fx + 2.2, 1.0, 9.4, M("forkY", "#e2a82a")); bx(fx + 0.1, 1.0, 8.3, fx + 1.4, 2.4, 9.3, macD); bx(fx + 0.2, 2.35, 8.25, fx + 1.5, 2.45, 9.35, M("forkY", "#e2a82a")); bx(fx + 2.2, 0.2, 8.4, fx + 2.34, 2.8, 8.6, macD); bx(fx + 2.2, 0.2, 9.0, fx + 2.34, 2.8, 9.2, macD); bx(fx + 2.34, 0.25, 8.4, fx + 3.6, 0.35, 8.55, macD); bx(fx + 2.34, 0.25, 9.05, fx + 3.6, 0.35, 9.2, macD); wheel(fx + 0.5, 0.3, 8.2, 0.3); wheel(fx + 1.8, 0.3, 8.2, 0.3); wheel(fx + 0.5, 0.3, 9.4, 0.3); wheel(fx + 1.8, 0.3, 9.4, 0.3); }
      for (let i = 0; i < 9; i++) { const px = 150 + i * 4.4, pz = 11.2 + (i % 2) * 1.2; bx(px, 0.1, pz, px + 1.6, 0.3, pz + 1.2, wood); const hgt = 0.6 + (i % 3) * 0.55; bx(px + 0.1, 0.3, pz + 0.1, px + 1.5, 0.3 + hgt, pz + 1.1, i % 2 ? crate : M("crateD", "#8a6a44")); }
      for (let i = 0; i < 7; i++) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.95, 12).translate(186 - (i % 4) * 0.9, 0.58, 12.4 - Math.floor(i / 4) * 0.9), i % 2 ? dBlue : dRed);
      // west gate area: stacks of crates and a wheel rack beside the entrance
      for (let i = 0; i < 4; i++) bx(103 + i * 0.1, 0.1 + i * 0.7, 9.8, 105.4, 0.8 + i * 0.7, 11.6, i % 2 ? crate : M("crateD", "#8a6a44"));
    }
    // wall year: 1952 on the factory's west wall (a calendar, text-free apart from the year)
    // ---- engineering office, workshop, executive office: open-fronted rooms, floors, back walls, furniture ----
    const GL = lam("glassR", () => ({ color: "#bcd6e6", transparent: true, opacity: 0.14, depthWrite: false })), dk = lam("dkM", () => ({ color: "#3a3d4a" }));
    type Rm = { x0: number; x1: number; z0: number; z1: number; h: number };
    /** a room with an open front (the dolls-house cut) and a back wall with REAL window openings (see the street behind) */
    const room = (r: Rm, floor: THREE.Material, wall: THREE.Material, tu: number, tv: number, wins: number[][] = []) => {
      flr(r.x0, r.x1, r.z0, r.z1, 0.11, floor, tu, tv);
      const seg = (xa: number, xb: number, y0: number, y1: number) => { if (xb > xa + 0.01) { bx(xa, y0, r.z0 - 0.3, xb, y1, r.z0, wall); fN(xa, xb, y0, y1, r.z0 + 0.01, wall, (xb - xa) / 2, Math.max(0.5, (y1 - y0) / 2)); } };
      let xc = r.x0;
      for (const [xa, xb] of wins) { seg(xc, xa, 0, r.h); seg(xa, xb, 0, 1.2); seg(xa, xb, 3.2, r.h); xc = xb; bx(xa, 1.2, r.z0 - 0.12, xb, 3.2, r.z0 - 0.1, GL); bx((xa + xb) / 2 - 0.04, 1.2, r.z0 - 0.14, (xa + xb) / 2 + 0.04, 3.2, r.z0 - 0.04, dk); bx(xa, 2.15, r.z0 - 0.14, xb, 2.23, r.z0 - 0.04, dk); }
      seg(xc, r.x1, 0, r.h);
      bx(r.x0 - 0.3, 0, r.z0 - 0.3, r.x0, r.h, r.z1, wall); bx(r.x1, 0, r.z0 - 0.3, r.x1 + 0.3, r.h, r.z1, wall);
      fE(r.z0, r.z1, 0.1, r.h, r.x0 + 0.001, wall, 3, 1);
      b.add(quad(V(r.x1, 0.1, r.z0), V(r.x1, 0.1, r.z1), V(r.x1, r.h, r.z1), V(r.x1, r.h, r.z0), 3, 1), wall);
      bx(r.x0 - 0.3, r.h, r.z0 - 0.3, r.x1 + 0.3, r.h + 0.4, r.z0, M("cornice", "#8a7a66"));
    };
    // ground between the rooms and the road: a paved yard
    flr(196, 280, -24, -8, 0.04, cob, 30, 7);
    const plaster = MT("plast", plasterTex()), wood = MT("woodF", woodTex()), dwood = MT("dwood", darkWoodTex());
    const W3 = [[256.5, 259.5], [262.5, 265.5], [268.5, 271.5]];
    room({ x0: ENG.x0, x1: ENG.x1, z0: ENG.z0, z1: ENG.z1, h: ENG.h }, wood, plaster, 6, 4, [[203, 206], [209, 212], [215, 218]]);
    room({ x0: SHOP.x0, x1: SHOP.x1, z0: SHOP.z0, z1: SHOP.z1, h: SHOP.h }, conc, MT("brickWk", brickWallTex()), 12, 6);
    room({ x0: EXEC.x0, x1: EXEC.x1, z0: EXEC.z0, z1: EXEC.z1, h: EXEC.h }, dwood, plaster, 6, 4, W3);
    // trees between the back windows and the blocks behind them
    for (let x = 200; x < 290; x += 9) { b.add(new THREE.SphereGeometry(1.6, 10, 8).translate(x, 3.6, -27 - hh(x) * 2), M("leaf1", "#6f8f58")); bx(x - 0.12, 0.04, -27.1 - hh(x) * 2, x + 0.12, 2.4, -26.8 - hh(x) * 2, M("trunk", "#6a4a34")); }
    // workshop: platform, workbenches, hoist beam, tool panels, the concrete barricade the prototype is run into
    bx(SHOP.x0 + 9.0, 0.11, -19.6, SHOP.x0 + 25.4, 0.3, -14.4, M("platform", "#6e7280"));
    bx(SHOP.x0 + 1, 0.1, SHOP.z0 + 0.6, SHOP.x0 + 5.5, 1.0, SHOP.z0 + 1.8, M("bench", "#7a5a3a")); bx(SHOP.x1 - 6, 0.1, SHOP.z0 + 0.6, SHOP.x1 - 1.5, 1.0, SHOP.z0 + 1.8, M("bench", "#7a5a3a"));
    bx(SHOP.x0 + 1, 4.8, -19.2, SHOP.x1 - 1, 5.05, -18.8, M("hoistB", "#c08a2a"));
    bx(SHOP.x0 + 6.0, 0.11, -23.4, SHOP.x0 + 7.4, 3.6, -22.9, M("toolP", "#8a6a3a"));
    bx(SHOP.x0 + 25.5, 0.3, -19.4, SHOP.x0 + 27.8, 1.7, -14.6, MT("barr", concreteTex())); bx(SHOP.x0 + 25.4, 0.3, -19.4, SHOP.x0 + 25.5, 1.7, -14.6, M("noopS", "#000"));
    fW(-19.4, -14.6, 0.3, 1.7, SHOP.x0 + 25.49, MT("hazS", hazardTex()), 4, 1);
    for (const z of [-18.6, -17.2, -15.8]) b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.8, 10).translate(SHOP.x0 + 3.0, 0.5, z - 3), M("drum", "#b4443a"));
    // the engineers' office furniture
    for (const x of [209.6, 202.4]) { bx(x, 0.1, -18.8, x + 3.2, 0.82, -17.6, M("drTab", "#7a5236")); bx(x + 0.2, 0.1, -18.6, x + 0.4, 0.82, -17.8, dk); }
    // executive office: big desk, bookcase, rug
    bx(260.6, 0.1, -18.8, 267.4, 0.88, -17.0, M("deskB", "#4a2e20")); bx(255, 0.1, -21.4, 258, 2.6, -20.6, M("bookc", "#5a3a28")); bx(261, 0.11, -15.6, 268, 0.13, -12.8, M("rug", "#8a3a3a"));
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) bx(255.1 + 0.5 * i, 0.5 + 0.8 * j, -21.0, 255.5 + 0.5 * i, 1.1 + 0.8 * j, -20.7, M("bk" + ((i + j) % 4), ["#8a3a3a", "#3a5a8a", "#c8a24a", "#3f7a5a"][(i + j) % 4]));
    bx(270, 0.1, -21.0, 273, 1.2, -20.2, M("cab2", "#6a5a48"));
    // ---- crash-test facility: a proper test centre: asphalt apron, concrete lanes, the reinforced wall with load cells, halls, fences, gantries ----
    flr(TEST.x0, TEST.x1 + 12, -34, 34, 0.025, MT("asphT", asphaltTex()), 40, 20);
    for (const z of [TEST.laneA, TEST.laneB]) flr(TEST.x0 + 4, TEST.wall, z - 1.5, z + 1.5, 0.03, MT("laneC", concreteTex()), 30, 1);
    const wallMat = M("wallW", "#cdb894");
    bx(TEST.wall, 0, -15.4, TEST.wall + 7, 4.6, 12.4, wallMat);
    bx(TEST.wall - 0.4, 0, -15.4, TEST.wall, 4.6, 12.4, wallMat);
    bx(TEST.wall - 1.0, 0, -15.4, TEST.wall, 0.45, 12.4, M("plinth", "#8a8478"));
    for (let z = -15.4; z <= 12.4; z += 2.8) bx(TEST.wall - 0.43, 0.45, z, TEST.wall - 0.38, 4.6, z + 0.07, M("seamW", "#6f6558"));
    for (const y of [1.6, 3.4]) bx(TEST.wall - 0.43, y, -15.4, TEST.wall - 0.38, y + 0.07, 12.4, M("seamW", "#6f6558"));
    b.add(quad(V(TEST.wall - 0.44, 2.4, 12.4), V(TEST.wall - 0.44, 2.4, -15.4), V(TEST.wall - 0.44, 3.0, -15.4), V(TEST.wall - 0.44, 3.0, 12.4), 46, 1), MT("hazW", hazardTex()));
    const cell = M("loadcell", "#3a3f4c");
    for (let z = -13.4; z < 11; z += 5.6) { bx(TEST.wall - 0.6, 0.75, z, TEST.wall - 0.4, 1.65, z + 1.5, cell); bx(TEST.wall - 0.62, 1.05, z + 0.5, TEST.wall - 0.58, 1.25, z + 1.0, M("cellL", "#e8c040")); }
    bx(TEST.wall - 0.5, 4.6, -15.4, TEST.wall, 4.75, 12.4, M("wallCap", "#7f7668"));
    bx(TEST.wall - 16, 0, -16.3, TEST.wall + 7, 3.6, -15.4, M("wallW", "#cdb894"));    // wing wall (north only: the cameras live on the south side)
    for (let i = 0; i < 14; i++) bx(TEST.wall - 12 + 0.5 * i, 0.03, (i % 2 ? 1 : -4.8), TEST.wall - 11.8 + 0.5 * i + hh(i) * 2, 0.05, (i % 2 ? 1.2 : -4.6) + hh(i + 3) * 0.2, M("skid", "#26272e"));
    for (const z of [TEST.laneA, TEST.laneB]) { bx(TEST.x0 + 5, 0.035, z - 1.3, TEST.wall, 0.05, z - 1.2, M("laneY", "#e9d26a")); bx(TEST.x0 + 5, 0.035, z + 1.2, TEST.wall, 0.05, z + 1.3, M("laneY", "#e9d26a")); bx(TEST.x0 + 5, 0.035, z - 0.04, TEST.wall, 0.05, z + 0.04, dk); }
    for (let x = TEST.x0 + 20; x < TEST.wall - 6; x += 10) for (const z of [TEST.laneA, TEST.laneB]) bx(x, 0.035, z - 0.7, x + 0.3, 0.05, z + 0.7, M("mark", "#e8e4d6"));
    // halls with windows and lit rooms behind them, on both sides, plus a tall observation hut and a tower
    for (let x = TEST.x0 + 8, k = 0; x < TEST.wall - 6; x += 8.3, k++) { bldg(x, 8.3, -1, -26, -38, (k * 3) % nV, 7.5); bldg(x, 8.3, 1, 30, 42, (k * 3 + 2) % nV, 7.5); }
    const lit = M("winLit", "#efca84");
    bx(TEST.x0 + 30, 0, 22, TEST.x0 + 38, 3.4, 28, M("hut", "#c9b79a")); for (const x of [TEST.x0 + 31, TEST.x0 + 35]) { bx(x, 1.4, 21.94, x + 1.4, 2.6, 22.0, lit); bx(x + 0.65, 1.4, 21.9, x + 0.75, 2.6, 22.02, dk); }
    bx(TEST.x0 + 28, 3.4, 21, TEST.x0 + 40, 3.7, 29, roofM);
    bx(TEST.x0 + 60, 0, -22, TEST.x0 + 64, 12, -18, M("tower", "#9aa0ac")); bx(TEST.x0 + 59, 12, -23, TEST.x0 + 65, 14.6, -17, M("towerTop", "#c9b79a")); bx(TEST.x0 + 58.8, 12.6, -17.1, TEST.x0 + 65.2, 13.9, -17.0, lit);
    for (let x = TEST.x0 + 20; x < TEST.wall - 8; x += 12) for (const z of [-9, 5.5]) { if (x > 392 && z > 0) continue; bx(x, 0.02, z, x + 0.5, 0.55, z + 0.5, M("cone", "#ff7a1a")); bx(x - 0.05, 0.02, z - 0.05, x + 0.55, 0.06, z + 0.55, M("coneb", "#2a2a30")); }
    for (let x = TEST.x0 + 14; x < TEST.wall; x += 26) for (const z of [-11, 8]) { if (x > 390 && z > 0) continue; bx(x, 0.1, z, x + 0.16, 6.5, z + 0.16, poleM); b.add(new THREE.SphereGeometry(0.4, 10, 8).translate(x + 0.08, 6.5, z + 0.08), M("lampT", "#f6ebb8")); }
    for (const gx of [TEST.wall - 40, TEST.wall - 75]) { for (const z of [-10, 8]) bx(gx, 0.04, z, gx + 0.35, 7.4, z + 0.35, dk); bx(gx - 0.2, 7.2, -10.2, gx + 0.55, 7.6, 8.4, M("gantry", "#c08a2a")); for (const z of [-5, 2]) b.add(new THREE.SphereGeometry(0.35, 8, 6).translate(gx + 0.15, 6.9, z), M("lampT", "#f6ebb8")); }
    for (const [cx2, cz] of [[TEST.wall - 28, 9.5], [TEST.wall - 16, -10]]) { for (const a of [0, 2.1, 4.2]) bx(cx2 + Math.cos(a) * 0.4 - 0.03, 0.03, cz + Math.sin(a) * 0.4 - 0.03, cx2 + Math.cos(a) * 0.4 + 0.03, 1.3, cz + Math.sin(a) * 0.4 + 0.03, dk); bx(cx2 - 0.3, 1.3, cz - 0.2, cx2 + 0.3, 1.7, cz + 0.2, M("hsCam", "#c8cdd6")); bx(cx2 + 0.3, 1.38, cz - 0.1, cx2 + 0.55, 1.62, cz + 0.1, dk); }
    for (let x = TEST.x0 + 4; x < TEST.wall + 6; x += 3) for (const z of [-27.5, 27.5]) { bx(x, 0.03, z, x + 0.1, 1.9, z + 0.1, dk); }
    for (const z of [-27.5, 27.5]) { bx(TEST.x0 + 4, 1.7, z, TEST.wall + 6, 1.76, z + 0.06, dk); bx(TEST.x0 + 4, 0.8, z, TEST.wall + 6, 0.86, z + 0.06, dk); }
    for (let x = TEST.x0 + 2; x < TEST.wall + 14; x += 11) for (const z of [-50, 52]) { b.add(new THREE.SphereGeometry(3.2 + hh(x) * 1.2, 10, 8).translate(x, 5.2, z + hh(x + 1) * 6), M("leaf" + (Math.floor(x) % 2), ["#6f8f58", "#7ea064"][Math.floor(x) % 2])); bx(x - 0.2, 0.04, z - 0.2, x + 0.2, 3, z + 0.2, M("trunk", "#6a4a34")); }
    // ---- the forecourt: brick works with a gate and banner, lawns, hedges, trees, flags, benches, a fountain, the city around it ----
    const bw = MT("brickMerc", brickWallTex());
    bx(MERC.x0, 0, -34, MERC.x1, 12, -18, wallC); b.add(quad(V(MERC.x0, 0, -17.98), V(MERC.x1, 0, -17.98), V(MERC.x1, 12, -17.98), V(MERC.x0, 12, -17.98), 22, 3), bw);
    bx(MERC.x0 - 0.2, 12, -34.2, MERC.x1 + 0.2, 12.6, -17.7, roofM);
    for (let x = MERC.x0 + 5; x < MERC.x1 - 6; x += 12) {
      if (Math.abs(x + 1.5 - MERC.gate) < 6) continue;
      const zA = -17.97, zB = -17.88, fr = M("silC", "#cfc8b8");
      bx(x, 2.2, zA, x + 3.0, 9.0, zB - 0.02, M("winRoom", "#b8844c"));                                   // the room beyond the glass
      for (const yy of [3.0, 5.7]) { bx(x + 0.2, yy, zB - 0.02, x + 1.3, yy + 1.1, zB, M("winShelf", "#5a3a28")); bx(x + 1.7, yy + 0.4, zB - 0.02, x + 2.8, yy + 1.4, zB, M("winPic", "#3f6a8a")); bx(x + 1.9, yy + 0.2, zB - 0.02, x + 2.3, yy + 0.35, zB, lit); }
      bx(x, 2.2, zB - 0.02, x + 0.5, 9.0, zB, M("winCurt", "#9a4a42")); bx(x + 2.5, 2.2, zB - 0.02, x + 3.0, 9.0, zB, M("winCurt", "#9a4a42"));
      bx(x - 0.15, 2.05, zA, x + 3.15, 2.25, zB + 0.04, fr); bx(x - 0.15, 8.95, zA, x + 3.15, 9.15, zB + 0.04, fr); bx(x - 0.15, 2.05, zA, x + 0.0, 9.15, zB + 0.04, fr); bx(x + 3.0, 2.05, zA, x + 3.15, 9.15, zB + 0.04, fr);
      for (let k = 1; k < 4; k++) bx(x + k * 0.75 - 0.04, 2.2, zB, x + k * 0.75 + 0.04, 9.0, zB + 0.05, dk);
      for (let k = 1; k < 4; k++) bx(x, 2.2 + k * 1.7 - 0.04, zB, x + 3.0, 2.2 + k * 1.7 + 0.04, zB + 0.05, dk);
    }
    bx(MERC.gate - 5, 0, -18.1, MERC.gate + 5, 6.4, -17.94, M("gateD", "#3e4a56")); bx(MERC.gate - 5.4, 0, -18.4, MERC.gate - 4.6, 7.0, -17.93, stone); bx(MERC.gate + 4.6, 0, -18.4, MERC.gate + 5.4, 7.0, -17.93, stone); bx(MERC.gate - 5.4, 6.4, -18.4, MERC.gate + 5.4, 7.0, -17.93, stone);
    for (let k = -4; k <= 4; k++) bx(MERC.gate + k * 1.1 - 0.05, 0.05, -17.95, MERC.gate + k * 1.1 + 0.05, 6.4, -17.88, M("gateBar", "#5a6674"));
    bx(MERC.gate - 5, 3.0, -17.97, MERC.gate + 5, 3.08, -17.9, M("gateBar", "#5a6674"));
    for (let i = 0; i < 0; i++) { const fx2 = MERC.gate - 12 + i * 12; bx(fx2, 0.04, -15.2, fx2 + 0.16, 10.5, -15.04, poleM); bx(fx2 + 0.16, 8.6, -15.14, fx2 + 2.2, 10.4, -15.1, M("flag" + i, ["#b4443a", "#efe6d2", "#2f5f8f"][i])); }
    for (const [x, z] of [[MERC.x0 + 14, -8], [MERC.x1 - 12, -8], [MERC.gate - 14, -12], [MERC.gate + 14, -12]]) { bx(x, 0.04, z, x + 1.8, 0.5, z + 0.5, M("bench", "#7a5a3a")); bx(x, 0.5, z + 0.4, x + 1.8, 1.0, z + 0.5, M("bench", "#7a5a3a")); }
    b.add(new THREE.CylinderGeometry(3.0, 3.2, 0.7, 24).translate(MERC.gate, 0.35, -4), M("fountainB", "#cfc8b8")); b.add(new THREE.CylinderGeometry(2.5, 2.5, 0.72, 24).translate(MERC.gate, 0.36, -4), M("water", "#8fc0d8")); b.add(new THREE.CylinderGeometry(0.4, 0.5, 2.2, 10).translate(MERC.gate, 1.4, -4), M("fountainB", "#cfc8b8"));
    flr(MERC.x0, MERC.x1, 13, 24, 0.03, MT("lawn", grassTex()), 24, 4);
    for (let x = MERC.x0 + 2; x < MERC.x1 - 2; x += 3.5) bx(x, 0.03, 14.5, x + 3.3, 0.9, 15.5, M("hedge", "#4f7a48"));
    for (let x = MERC.x0 + 6; x < MERC.x1; x += 14) { b.add(new THREE.SphereGeometry(2.4, 10, 8).translate(x, 5.4, 14), M("leaf2", "#7ea064")); bx(x - 0.2, 0.04, 13.8, x + 0.2, 3.4, 14.2, M("trunk", "#6a4a34")); }
    for (let x = 466, k = 0; x < 640; x += 8.3, k++) { if (x < MERC.x1 + 2 && x > MERC.x0 - 8) { if (x > MERC.x0 - 8) continue; } }
    for (const [xa, xb, sd, zf] of [[566, 640, 1, 13], [566, 640, -1, 18]] as number[][]) for (let k = 0, x = xa; x < xb; x += 8.3, k++) bldg(x, 8.3, sd, sd * zf, sd * (zf + 12), (k * 5 + 2) % nV, 9 + (k % 3));
    for (const [xa, xb] of [] as number[][]) for (let k = 0, x = xa; x < xb; x += 8.3, k++) bldg(x, 8.3, 1, 13, 25, (k * 5 + 3) % nV, 9 + (k % 3));
    bx(MERC.x0 + 6, 0.1, 6, MERC.x0 + 6.2, 11, 6.2, poleM); bx(MERC.x1 - 14, 0.1, 8, MERC.x1 - 13.8, 9, 8.2, poleM);
    for (let x = MERC.x0 + 10; x < MERC.x1; x += 20) { bx(x, 0.1, 8, x + 0.14, 4.6, 8.14, poleM); b.add(new THREE.SphereGeometry(0.28, 10, 8).translate(x, 4.4, 8.07), M("lampG", "#f6e8b4")); }
    // test-facility backdrop hills and the far city
    for (let i = 0; i < 18; i++) { const x = 120 + i * 32, z = -120 - hh(i) * 30; b.add(new THREE.SphereGeometry(30 + hh(i + 2) * 18, 12, 8).scale(1.6, 0.55, 1).translate(x, -6, z), M("hill", "#8aa27a")); }
    b.build(R);
    // static dynamic-in-place planes: calendars, banner
    const plane = (tex: THREE.Texture, w: number, h: number, pos: [number, number, number], rotY = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(...pos); m.rotation.y = rotY; R.add(m); return m; };
    plane(calendarTex("1952"), 1.5, 1.88, [FACT.x0 + 0.5, 3.6, 10.6], Math.PI / 2);
    plane(bannerTex("1959"), 6.4, 2.13, [MERC.gate, 7.9, -17.7]);
  }

  // ======================================================================== animated props
  private buildDynamic() {
    const R = this.root;
    const mk = (k: string, o: Omit<CarOpts, "key">) => { const c = new Car({ key: k, ...o }); R.add(c.g); this.cars[k] = c; return c; };
    mk("limo", { color: "#3a4054", heavy: true, fin: false });
    mk("oncoming", { color: "#4f7a63" });
    ["#8a4a3f", "#4a6a8a", "#b69a5a", "#6a6f78", "#7a5a7a", "#9a8f78"].forEach((c, i) => mk("pk" + i, { color: c, heavy: i % 2 === 0 }));
    for (let i = 0; i < 4; i++) mk("shell" + i, { color: "#8a909c", heavy: true, cut: false });
    mk("fin1", { color: "#5a7a9a", fin: true }); mk("fin2", { color: "#a85a4a", heavy: true });
    mk("proto", { color: "#e8d9a8", cut: true, fin: true });
    mk("A", { color: "#a3adc0", heavy: true }); mk("B", { color: "#e1d6a8", cut: true, fin: true });
    mk("w111", { color: "#e9dfb8", cut: true, fin: true, w111: true });
    mk("mp0", { color: "#7a5a4a", heavy: true }); mk("mp1", { color: "#86886a" });
    mk("tst0", { color: "#b4443a", heavy: true });
    this.people = new CardPool(R, 150);
    for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: "#0d0a18", transparent: true, opacity: 0.8, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); m.visible = false; R.add(m); this.blobs.push(m); }
    const bm = (tex: THREE.Texture, add = false) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    const pg = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 110; i++) { const m = new THREE.Mesh(pg, bm(puffTex())); m.layers.set(NOINK); m.renderOrder = 4; m.visible = false; R.add(m); this.fxPuff.push(m); }
    for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(pg, bm(sparkTex(), true)); m.layers.set(NOINK); m.renderOrder = 5; m.visible = false; (m.material as THREE.MeshBasicMaterial).color.setScalar(3); R.add(m); this.fxSpark.push(m); }
    this.can = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 18), lam("can", () => ({ color: "#d94a3a" }))); this.can.castShadow = true; R.add(this.can);
    const dm = (k: string, geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; R.add(m); this.dyn[k] = m; return m; };
    const steel = lam("steelDyn", () => ({ color: "#8c93a0" })), dk = lam("dkM", () => ({ color: "#3a3d4a" }));
    dm("carry1", boxGeo(V(-1.2, -0.35, -0.04), V(1.2, 0.35, 0.04)), steel); dm("carry2", boxGeo(V(-1.2, -0.35, -0.04), V(1.2, 0.35, 0.04)), steel);
    dm("crane", boxGeo(V(-1.0, -0.8, -0.5), V(1.0, 0, 0.5)), steel); dm("craneCable", boxGeo(V(-0.04, 0, -0.04), V(0.04, 1, 0.04)), dk);
    dm("hoistCable", boxGeo(V(-0.04, 0, -0.04), V(0.04, 1, 0.04)), dk);
    dm("ramN", boxGeo(V(0, 0.45, -0.7), V(0.9, 1.15, 0.7)), lam("ram", () => ({ color: "#c08a2a" }))); dm("ramT", boxGeo(V(-0.9, 0.45, -0.7), V(0, 1.15, 0.7)), lam("ram", () => ({ color: "#c08a2a" })));
    dm("limoBarrier", boxGeo(V(0, 0, -4), V(0.05, 0.001, 4)), steel);
    this.sketchMat = new THREE.MeshBasicMaterial({ map: sketchTex(0, 0), side: THREE.DoubleSide });
    this.sketch = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.84), this.sketchMat); this.sketch.visible = false; R.add(this.sketch);
    this.bpMat = new THREE.MeshBasicMaterial({ map: sketchTex(2, 1), side: THREE.DoubleSide });
    this.blueprint = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.63), this.bpMat); R.add(this.blueprint);
    this.dyn.mini = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), dk); this.dyn.mini.visible = false; R.add(this.dyn.mini);
    // toy cars on the boss's desk: a rigid one and the blueprint's
    this.dyn.toyA = new THREE.Mesh(boxGeo(V(-0.2, 0, -0.08), V(0.2, 0.14, 0.08)), lam("toyA", () => ({ color: "#8e95a4" }))); R.add(this.dyn.toyA);
    this.dyn.toyB = new THREE.Mesh(boxGeo(V(-0.2, 0, -0.08), V(0.2, 0.14, 0.08)), lam("toyB", () => ({ color: "#d8b84a" }))); R.add(this.dyn.toyB);
  }

  /** mouth opens once per spoken word of a narration line (open for most of each word, closed in the gaps) */
  private speech(t: number, line: string) {
    let open = false, talking = false;
    for (const w of WORDS) if (w.line === line) { if (t >= w.s - 0.05 && t < w.e + 0.1) talking = true; if (t >= w.s && t < w.e - 0.03) open = true; }
    return { open, talking };
  }

  // ======================================================================== per-frame: stateless emitters
  private emit(e: Em, t: number, cam: THREE.Camera) {
    if (t < e.t0 || t > e.t1 + e.life) return;
    const pool = e.kind === "puff" ? this.fxPuff : this.fxSpark;
    for (let k = 0; k < e.n; k++) {
      let age: number;
      if (e.period) {
        if (e.steady) { if (t > e.t1) continue; age = (t - e.t0 + hh(k * 7) * e.life) % e.life; }
        else { const n = Math.floor((t - e.t0) / e.period), birth = e.t0 + n * e.period + hh(k + 3) * 0.04; if (birth > e.t1) continue; age = t - birth; }
      } else age = t - e.t0 - hh(k * 5 + 1) * 0.06;
      if (age < 0 || age > e.life) continue;
      const i = e.kind === "puff" ? this.puffI++ % this.fxPuff.length : this.sparkI++ % this.fxSpark.length, m = pool[i];
      const rx = hh(k * 3 + 11) - 0.5, ry = 0.55 + hh(k * 5 + 2) * 0.9, rz = hh(k * 7 + 5) - 0.5, kk = age / e.life;
      m.visible = true;
      m.position.set(e.p[0] + (e.v[0] + rx * e.spread) * age, e.p[1] + (e.v[1] * ry + 0) * age - 0.5 * e.grav * age * age, e.p[2] + (e.v[2] + rz * e.spread) * age);
      const s = e.kind === "puff" ? e.size * (0.5 + 1.2 * Math.sqrt(kk)) * (0.7 + 0.6 * hh(k)) : e.size * (1 - 0.7 * kk) * (0.7 + 0.6 * hh(k + 9));
      m.scale.setScalar(s); (m.material as THREE.MeshBasicMaterial).opacity = (e.op ?? 0.9) * (1 - kk) * Math.min(1, age / 0.05);
      m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), 0, "YXZ");
    }
  }

  // ======================================================================== the frame
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const dbg = (getInputProps() as { dbg?: { pos: [number, number, number]; look: [number, number, number]; fov?: number } }).dbg;
    const t = f / FPS, c = dbg ? { ...camAt(f), pos: dbg.pos, look: dbg.look, fov: dbg.fov ?? 40 } : camAt(f), name = lightAt(t), P = LIGHTS[name];
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.near = 0.05; cam.far = 2000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const cx = c.pos[0], tgt = V(...c.look);
    // sun fixed relative to the mean view direction of this stretch of the journey
    const sg = segAt(f); let fx = (sg.a.look[0] - sg.a.pos[0]) + (sg.b.look[0] - sg.b.pos[0]), fz = (sg.a.look[2] - sg.a.pos[2]) + (sg.b.look[2] - sg.b.pos[2]);
    const fn = Math.hypot(fx, fz) || 1; fx /= fn; fz /= fn;
    const az = THREE.MathUtils.degToRad(P.az), el = THREE.MathUtils.degToRad(P.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    const sunDir = V(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    const dist = cam.position.distanceTo(tgt), Rr = THREE.MathUtils.clamp(dist * 1.25 + 10, 14, 70);
    this.sun.position.copy(tgt).addScaledVector(sunDir, 200); this.sun.target.position.copy(tgt);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 10; sc.far = 440; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02 * (Rr / 12);
    TONE.uLitCol.value.set(...P.lit); TONE.uShadeCol.value.set(...P.shade); TONE.uShadeLift.value.set(...P.lift);
    TONE.uLambert.value = P.lambert; TONE.uSideK.value = P.sideK; TONE.uTerm.value = P.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = P.sat;
    const su = this.skyMat.uniforms; P.sky.forEach((h, k) => untone(h, su["c" + k].value));
    const e = P.skyE.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(P.fog, this.fog.color); this.fog.near = P.fogNear; this.fog.far = P.fogFar; scene.fog = this.fog; scene.background = null;

    // reset per-frame pools
    this.people.begin(); this.puffI = 0; this.sparkI = 0;
    for (const m of this.fxPuff) m.visible = false; for (const m of this.fxSpark) m.visible = false;
    const near = (x: number, r = 120) => Math.abs(x - cx) < r;
    const person = (kind: string, x: number, z: number, o: { face?: Face; heat?: number; pose?: Pose; h?: number; flip?: boolean; y?: number; tilt?: number } = {}) => {
      if (!near(x, 130)) return;
      this.people.put(personTex(kind, o.face ?? "neutral", o.heat ?? 0, o.pose ?? {}), [x, o.y ?? 0.1, z], cam, o.h ?? 1.75, 0.615, { flip: o.flip, tilt: o.tilt });
    };
    const walker = (kind: string, a: number, bnd: number, z: number, v: number, ph: number, o: { face?: Face; item?: Pose["item"]; h?: number } = {}) => {
      const L = bnd - a, x = a + (((v > 0 ? 0 : L) + v * t + ph * 7) % L + L) % L, sp = Math.sin(t * 6.6 * Math.sign(v || 1) + ph * 3);
      person(kind, x, z, { face: o.face, h: o.h, flip: v < 0, y: 0.1 + Math.abs(sp) * 0.035, pose: { stride: Math.round(sp * 2) / 2, la: 0.18 + 0.2 * -sp, ra: 0.18 + 0.2 * sp, item: o.item } });
    };
    const car = (k: string, x: number, z: number, yaw = 0, y = 0) => { const cr = this.cars[k]; cr.g.position.set(x, y, z); cr.g.rotation.y = yaw; cr.g.visible = near(x, 150); return cr; };
    const hide = (k: string) => { this.cars[k].g.visible = false; };
    this.em = [];
    const EM = (o: Em) => this.em.push(o);

    // ---------------------------------------------------------------- n1: the hook (a street in the old town)
    const T1 = 1.05, xHit = OLD.barrier - CAR_HALF;
    const uN = smooth((t - T1) / 1.65) * 0.84;
    {
      const limo = car("limo", t < T1 ? xHit - 9.5 * (T1 - t) : xHit + Car.pushed(uN), 1.4);
      limo.pose(t < T1 ? 0 : uN, 0, 0, 0);
      limo.spin(t < T1 ? 9.5 * t : 0);
      const ev = (t - T1);
      EM({ p: [OLD.barrier - 0.2, 0.8, 1.4], t0: T1, t1: T1, n: 14, life: 1.8, v: [-0.5, 1.4, 0], spread: 3.4, grav: 0.6, size: 1.0, kind: "puff" });
      EM({ p: [OLD.barrier - 0.2, 0.7, 1.4], t0: T1, t1: T1, n: 22, life: 0.7, v: [-1.5, 3, 0], spread: 5, grav: 9, size: 0.2, kind: "spark" });
      EM({ p: [OLD.barrier - 1.3, 1.0, 1.4], t0: T1 + 0.9, t1: T1 + 2.4, n: 6, life: 1.4, period: 0.7, steady: true, v: [0, 1.4, 0], spread: 0.7, grav: -0.2, size: 0.7, kind: "puff", op: 0.55 });
      void ev;
      const on = car("oncoming", 58 - 14 * t, -1.4, Math.PI); on.spin(14 * t);
      // pedestrians, shoppers, a cyclist-height gap of life
      walker("ped1", 8, 52, -5.7, 1.1, 0.1); walker("ped2", 8, 52, -5.2, -0.9, 0.5); walker("ped3", 20, 56, 5.6, 0.8, 0.7); walker("ped4", 20, 56, 5.9, -1.2, 0.2); walker("ped5", 4, 50, -5.9, 1.4, 0.35);
      walker("ped2", 22, 60, 5.3, 1.0, 0.8); walker("ped3", 16, 58, -5.6, -0.8, 0.9);
      // the bystander who flinches when the car hits, and the one who leans out of a window above (card in a window)
      person("ped4", 44.5, 5.6, { face: t < T1 ? "neutral" : "shock", pose: { la: t < T1 ? 0.2 : 1.5, ra: t < T1 ? 0.2 : 1.5 }, y: 0.1 + (t > T1 && t < T1 + 0.3 ? 0.18 * Math.sin((t - T1) / 0.3 * Math.PI) : 0) });
      person("ped5", 44, -5.5, { face: t < T1 ? "neutral" : "worried", flip: true, pose: { la: t < T1 ? 0.2 : 1.1, ra: 0.2 } });
      // parked cars (north kerb near the hook; south kerb away from the lens)
      car("pk0", 21, -3.55, 0); car("pk1", 29, -3.55, 0); car("pk2", 3, 3.6, 0); car("pk3", -14, 3.6, 0); car("pk4", 55, -3.55, 0); car("pk5", -10, -3.55, 0);
      // the drinks can on the road beside the nose, squashed on the word "can"
      const uc = smooth((t - T_CAN) / 0.18);
      this.can.position.set(OLD.barrier - 1.35, 0.275 * (1 - 0.72 * uc), 2.6); this.can.scale.set(1 + 0.3 * uc, 1 - 0.72 * uc, 1 + 0.3 * uc);
      EM({ p: [OLD.barrier - 1.35, 0.3, 2.6], t0: T_CAN, t1: T_CAN, n: 6, life: 0.9, v: [0, 0.8, 0], spread: 1.8, grav: 0.4, size: 0.4, kind: "puff" });
    }
    // ---------------------------------------------------------------- n2: 1952, the motor factory
    {
      // the assembly line: body shells ride the belt, welders throw sparks, panel carriers cross, a finished car rolls out
      for (let i = 0; i < 4; i++) { const sx = 112 + (((16 * i + 0.9 * t) % 64) + 64) % 64; const cr = car("shell" + i, sx, 3.7, 0, 0.56); cr.pose(0, 0, 0, 0); cr.assemble(clamp01((sx - 114) / 46)); }
      {   // a worker hammers a body panel onto the shell at the start of the line, another bolts a door on further along
        const u = ((t - 3.2) % 0.8) / 0.8, sw = u < 0.5 ? 0.5 + 2.0 * (u / 0.5) : u < 0.62 ? 2.5 - 2.0 * ((u - 0.5) / 0.12) : 0.5;
        const sxA = 112 + (((16 * 0 + 0.9 * t) % 64) + 64) % 64;
        person("worker", 119.6, 6.4, { face: u > 0.6 ? "wince" : "neutral", pose: { la: 0.9, ra: Math.round(sw * 4) / 4, item: "hammer" }, h: 1.8 });
        EM({ p: [120.6, 1.3, 5.8], t0: 3.2 + 0.4, t1: 14, n: 8, life: 0.4, period: 0.8, v: [0.5, 1.4, -0.3], spread: 2.6, grav: 9, size: 0.14, kind: "spark" });
        void sxA;
        person("mech", 136.4, 6.5, { face: "neutral", pose: { la: 1.0, ra: 1.0 + 0.15 * Math.sin(t * 6), item: "wrench" }, flip: true });
      }
      const wxs = [128, 148];
      wxs.forEach((wx, i) => {
        const on = Math.sin(t * 9 + i * 2) > -0.3;
        person("worker" + (i ? "2" : ""), wx, 6.3 + i * 0.3, { face: "neutral", pose: { la: 0.9, ra: 1.35 + (on ? 0.08 : 0), item: "torch" }, flip: false });
        EM({ p: [wx + 0.7, 1.55, 5.7], t0: 3.0, t1: 12, n: 14, life: 0.55, period: 0.55, steady: true, v: [0.2, 1.5, -0.4], spread: 2.4, grav: 9, size: 0.14, kind: "spark" });
      });
      // two on the belt side lifting a steel panel, two carrying one the length of the hall, the crane lifting another
      const cax = 108 + ((t * 2.6) % 60);
      person("worker", cax, -7.2, { face: "neutral", pose: { la: 1.1, ra: 1.1, stride: Math.round(Math.sin(t * 7) * 2) / 2 }, y: 0.1 + Math.abs(Math.sin(t * 7)) * 0.03 });
      person("worker2", cax + 2.5, -7.2, { face: "neutral", pose: { la: 1.1, ra: 1.1, stride: Math.round(Math.sin(t * 7 + 1) * 2) / 2 }, flip: true, y: 0.1 + Math.abs(Math.sin(t * 7 + 1)) * 0.03 });
      this.dyn.carry1.position.set(cax + 1.25, 1.1, -7.2); this.dyn.carry1.visible = near(cax, 130);
      const cbx = 190 - ((t * 2.2 + 20) % 70);
      person("worker2", cbx, -7.9, { face: "neutral", flip: true, pose: { la: 1.1, ra: 1.1, stride: Math.round(Math.sin(t * 7 + 2) * 2) / 2 } });
      person("mech", cbx - 2.5, -7.9, { face: "neutral", pose: { la: 1.1, ra: 1.1, stride: Math.round(Math.sin(t * 7 + 3) * 2) / 2 } });
      this.dyn.carry2.position.set(cbx - 1.25, 1.1, -7.9); this.dyn.carry2.visible = near(cbx, 130);
      const crx = 106 + ((t - 3) * 2.2 % 70), cr0 = Math.max(106, crx);
      this.dyn.crane.position.set(cr0, 5.6, 6.55); this.dyn.craneCable.position.set(cr0, 5.6, 6.55); this.dyn.craneCable.scale.set(1, 2.4, 1); this.dyn.craneCable.position.y = 5.6; this.dyn.crane.visible = this.dyn.craneCable.visible = near(cr0, 140);
      // the hammer test: a worker hits a thick steel plate; it rings, sparks fly, it does not bend
      {
        const u = ((t - 3) % 0.9) / 0.9, swing = u < 0.52 ? 0.5 + 2.1 * (u / 0.52) : u < 0.64 ? 2.6 - 2.1 * ((u - 0.52) / 0.12) : 0.5;
        const ra = Math.round(swing * 4) / 4;
        person("worker2", 124.1, -5.55, { face: u > 0.62 ? "frown" : "neutral", pose: { la: 0.8, ra, item: "hammer" }, h: 1.8 });
        EM({ p: [125.4, 1.1, -5.5], t0: 3 + 0.576, t1: 14, n: 12, life: 0.45, period: 0.9, v: [1.2, 1.8, 0.2], spread: 3.4, grav: 9, size: 0.16, kind: "spark" });
        EM({ p: [125.4, 1.1, -5.5], t0: 3 + 0.576, t1: 14, n: 3, life: 0.7, period: 0.9, v: [0.4, 0.5, 0], spread: 1.0, grav: 0, size: 0.5, kind: "puff", op: 0.5 });
      }
      // finished cars rolling down the east aisle, the supervisor and inspectors watching
      const fx = 100 + 5.4 * (t - 3.6); car("fin1", fx, -1.5, 0).spin(fx - 100); this.cars.fin1.pose(0, 0, 0, 0);
      car("fin2", fx + 22, -1.5, 0).pose(0, 0, 0, 0);
      person("super", 150, 11, { face: "neutral", pose: { la: 0.3, ra: 1.5 }, h: 1.8 }); person("ped4", 155, 11.6, { face: "neutral" }); person("worker", 140, -8, { face: "neutral" });
      walker("worker2", 108, 186, -10.5, 1.2, 0.4); walker("mech", 110, 185, 11.6, -1.3, 0.1);
      for (const [x, z] of [[116, -12], [160, -11.5]] as number[][]) person("worker", x, z, { face: "neutral", pose: { la: 0.6, ra: 1.2, item: "wrench" } });
    }
    // ---------------------------------------------------------------- n3 + n4: the workshop: Béla builds the car, the cage holds, the prototype is run into the barricade
    {
      const X0 = SHOP.x0 + 16.7, xH = SHOP.x0 + 25.5 - CAR_HALF, tHP = T_HIT_P, T = 1.05;
      const proto = this.cars.proto;
      const bp = clamp01((t - ls("n3") + 0.2) / (le("n3") - ls("n3") + 0.2)) * 0.5 + 0.5;
      const tau = tHP - t, roll = tau > 0 && tau < T;
      const x = t < tHP - T ? X0 : t < tHP ? xH - 13 * tau + (13 / (2 * T)) * tau * tau : xH;
      const uP = t >= tHP ? smooth((t - tHP) / 1.0) * 0.84 : 0, uTl = t >= tHP + 0.55 ? smooth((t - tHP - 0.55) / 0.8) * 0.8 : 0;
      car("proto", x + Car.pushed(uP) - (t >= tHP ? 0 : 0), -17.0, 0, 0.3);
      const tStrong = wt("n4", "strong", "s"), pulse = t > tStrong && t < tStrong + 1.6 ? Math.abs(Math.sin((t - tStrong) * 5)) : 0;
      proto.pose(uP, uTl, 0, t >= tHP ? clamp01(1.0 - 0.8 * smooth((t - tHP) / 1.3)) : 0.14, pulse * 0.0 + (pulse > 0 ? 0.2 + 0.0 : 0));
      proto.cageMat.color.set(pulse > 0.01 ? mixHex("#3f74e6", "#8fc0ff", pulse) : "#3f74e6");
      if (t < le("n3") + 0.05) proto.assemble(bp); else proto.assemble(1);
      proto.spin(roll || t >= tHP - T ? x - X0 : 0);
      // the tail ram (a heavy trolley) closes on the rear and crushes it
      const tailEnd = proto.g.position.x - 1.04 - 1.3 * (1 - 0.6 * uTl);
      const e = clamp01((t - (tHP + 0.15)) / 0.4);
      this.dyn.ramT.position.set(tailEnd - 3.0 * (1 - ease(e)), 0, -17.0); this.dyn.ramT.visible = t > tHP - 0.3 && t < tHP + 3.5; this.dyn.ramN.visible = false; this.dyn.hoistCable.visible = false;
      EM({ p: [SHOP.x0 + 25.4, 0.8, -17.0], t0: tHP, t1: tHP, n: 16, life: 1.6, v: [-0.6, 1.2, 0], spread: 4.4, grav: 0.4, size: 1.1, kind: "puff" });
      EM({ p: [SHOP.x0 + 25.4, 0.8, -17.0], t0: tHP, t1: tHP, n: 18, life: 0.7, v: [-1.5, 3, 0], spread: 5, grav: 9, size: 0.18, kind: "spark" });
      EM({ p: [tailEnd + 0.1, 0.7, -17.0], t0: tHP + 0.55, t1: tHP + 0.55, n: 8, life: 1.2, v: [-0.6, 1.0, 0], spread: 2.6, grav: 0.4, size: 0.8, kind: "puff" });
      // people: Béla and the crew build (hammer, torch, wrench); at "strong" two tap the cage; they stand clear for the run
      const swing = (per: number, ph: number) => { const u = (((t - ph) % per) + per) % per / per; return u < 0.5 ? 0.5 + 2.1 * (u / 0.5) : u < 0.62 ? 2.6 - 2.1 * ((u - 0.5) / 0.12) : 0.5; };
      const building = t < le("n3") + 0.05, tapping = t >= le("n3") + 0.05 && t < tHP - T;
      person("bela", X0 - 2.4, -18.9, { face: building ? "neutral" : tapping ? "smile" : t < tHP + 0.2 ? "worried" : "relief", pose: building || tapping ? { la: 0.7, ra: Math.round(swing(0.85, 0) * 4) / 4, item: "hammer" } : { la: 0.3, ra: 0.3 }, h: 1.8, flip: false });
      person("mech", X0 + 0.9, -18.9, { face: "neutral", pose: building ? { la: 0.9, ra: 1.3, item: "torch" } : tapping ? { la: 0.7, ra: Math.round(swing(0.85, 0.4) * 4) / 4, item: "hammer" } : { la: 0.3, ra: 0.3 }, flip: true });
      person("worker2", X0 + 2.9, -18.9, { face: building ? "neutral" : "smile", pose: building ? { la: 0.9, ra: 1.1 + 0.2 * Math.sin(t * 9), item: "wrench" } : { la: 0.3, ra: t > tHP ? 1.4 : 0.3 }, flip: true });
      if (building) EM({ p: [X0 + 1.4, 1.5, -16.4], t0: ls("n3") - 0.3, t1: le("n3") + 0.05, n: 14, life: 0.5, period: 0.5, steady: true, v: [0.1, 1.4, 0.3], spread: 2.4, grav: 9, size: 0.14, kind: "spark" });
      if (tapping) EM({ p: [X0 - 0.2, 1.5, -16.4], t0: le("n3") + 0.05, t1: tHP - T, n: 10, life: 0.35, period: 0.85, v: [0.2, 1.2, 0.2], spread: 2.6, grav: 9, size: 0.12, kind: "spark" });
      person("worker", SHOP.x0 + 5.8, -20.2, { face: "neutral", pose: { la: 0.9, ra: Math.round(swing(1.1, 0.2) * 4) / 4, item: "hammer" } });
      walker("ped1", SHOP.x0 + 3, SHOP.x1 - 3, -10.5, 1.1, 0.6);
    }
    // ---------------------------------------------------------------- n5: the executive office: the boss speaks (mouth opens once per word)
    {
      const tb = ls("n5"), place = smooth((t - (tb + 0.15)) / 0.45), sp = this.speech(t, "n5b");
      person("bela", 262.4, -14.0, { face: sp.talking ? "worried" : "neutral", pose: { la: t < tb + 0.6 ? 0.4 : 0.9, ra: 1.0 }, flip: false, h: 1.78 });
      this.blueprint.position.set(264.2, lerp(1.45, 0.92, place), lerp(-13.9, -17.8, place)); this.blueprint.rotation.set(-Math.PI / 2 + lerp(1.3, 0.0, place), 0, 0, "YXZ"); this.bpMat.map = sketchTex(2, 1);
      this.blueprint.visible = t > tb - 0.2 && t < le("n5b") + 0.3;
      const speaking = t >= ls("n5b") - 0.05 && t < le("n5b") + 0.2, face: Face = !speaking ? (t < tb + 0.5 ? "neutral" : "confused") : sp.open ? "yell" : "frown";
      const holdModel = t > ls("n5b") + 0.3 && t < le("n5b") + 0.1;
      person("boss", 264.2, -19.4, { face, tilt: speaking ? 0.06 * Math.sin((t - ls("n5b")) * 14) : 0, pose: { la: speaking ? 1.5 : 0.3, ra: holdModel ? 1.35 : 0.3, item: holdModel ? "model" : "none" }, h: 1.85, y: 0.1 + (speaking && sp.open ? 0.04 : 0) });
      this.dyn.toyA.position.set(262.4, 0.88, -17.8); this.dyn.toyB.position.set(263.2, 0.88, -17.6);
      this.dyn.toyA.visible = this.dyn.toyB.visible = t >= tb - 0.2 && t < le("n5b") + 0.3;
      person("super", 258.2, -12.4, { face: "worried", pose: { la: 0.3, ra: 0.3, item: "paper" }, flip: true });
      walker("ped1", EXEC.x0 + 2, EXEC.x1 - 2, -10, 0.5, 0.2);
    }
    // ---------------------------------------------------------------- n6-n10: the crash-test facility
    const xW = TEST.wall - CAR_HALF, zA = TEST.laneA, zB = TEST.laneB;
    {
      // run helper: where is a car in a run, and how folded is it
      const run = (tH: number, T: number, v = 13.9) => { const tau = tH - t; return { x: tau > 0 ? xW - v * tau + 0.5 * (v * 0.9 / T) * tau * tau * 0 - 2.6 * tau * tau * 0 + 0 : xW, tau, pre: tau > 0 }; };
      const xAt = (tH: number, T: number) => { const tau = tH - t; return tau > 0 ? xW - 13.9 * tau + (13.9 / (2 * T)) * tau * tau : xW; };
      void run;
      // visibility: A runs at T_HIT_A, T_CMP1, T_CMP2; B at T_HIT_B, T_CMP1, T_CMP2
      const tapA = 1.45, tapB = 1.0, tap2 = 0.85;
      const aOn = (t > T_HIT_A - tapA - 0.2 && t < ls("n7") - 0.1) || (t >= T_CMP1 - tap2 - 0.05 && t < ls("n11") - 0.1);
      const bOn = (t > T_HIT_B - tapB - 0.1 && t < ls("n11") - 0.1);
      // ---- A: the rigid car ----
      let tHA = t < ls("n7") ? T_HIT_A : t < T_CMP2 - tap2 - 0.05 ? T_CMP1 : T_CMP2, tpA = t < ls("n7") ? tapA : tap2;
      const A = car("A", xAt(tHA, tpA), zA, 0); A.g.visible = aOn && near(xW, 400);
      const sinceA = t - tHA, hitA = t >= tHA;
      A.pose(hitA ? 0.03 * Math.exp(-sinceA * 3) + 0.02 : 0, 0, hitA ? 1 - 0.3 * smooth(sinceA / 4) : 0, 0, hitA ? 1 - 0.3 * smooth(sinceA / 4) : 0);
      A.spin(hitA ? 0 : xAt(tHA, tpA)); A.g.scale.y = 1;
      if (t >= T_ELE && t < T_ELE_OFF) A.g.scale.y = 1 - 0.07 * smooth((t - T_ELE) / 0.3);
      // ---- B: the crumple car ----
      let tHB = t < T_CMP1 - 0.3 ? T_HIT_B : t < T_CMP2 - tap2 - 0.05 ? T_CMP1 : T_CMP2, tpB = t < T_CMP1 - 0.3 ? tapB : tap2;
      const B = car("B", 0, zB, 0); B.g.visible = bOn && near(xW, 400);
      const sinceB = t - tHB, TnB = 1.7, uB = tHB > 0 && t >= tHB ? smooth(sinceB / TnB) * 0.84 : 0;
      const stressB = t >= tHB ? clamp01(1.0 - 0.85 * smooth(sinceB / TnB)) : 0;
      B.g.position.x = (t < tHB ? xAt(tHB, tpB) : xW) + Car.pushed(uB); B.pose(uB, uB * 0.15, t >= tHB ? Math.max(0.2, stressB * 0.6) * (1 - 0.0) : 0, t >= tHB ? Math.max(0.05, stressB) : 0.12, 0);
      B.spin(t < tHB ? xAt(tHB, tpB) : 0);
      if (t >= tHB) B.pose(uB, uB * 0.15, Math.max(0.12, stressB * 0.55), Math.max(0.1, stressB), 0);
      // drivers (dummies) inside
      const slideA = hitA ? ease(sinceA / 0.22) * 0.78 : 0, slideB = t >= tHB ? ease(sinceB / (TnB * 0.95)) * 0.52 : 0;
      const faceA: Face = !hitA ? "neutral" : sinceA < 0.18 ? "shock" : "wince", faceB: Face = t < tHB ? "neutral" : sinceB < TnB * 0.9 ? "worried" : "relief";
      if (A.g.visible) person("dummy", A.g.position.x + A.seatX - 0.05 + slideA, zA + 0.0, { face: faceA, heat: hitA ? 1 - 0.3 * smooth(sinceA / 4) : 0, h: 0.95, y: 0.52, pose: { la: 0.35, ra: hitA ? 1.2 : 0.4 } });
      if (B.g.visible) person("dummy", B.g.position.x + B.seatX - 0.05 + slideB, zB + 0.0, { face: faceB, heat: t >= tHB ? stressB * 0.5 : 0, h: 0.95, y: 0.52, pose: { la: 0.35, ra: 0.4 } });
      // impact effects for every run
      for (const [tH, z, big, kk] of [[T_HIT_A, zA, 1, "a"], [T_HIT_B, zB, 0.6, "b"], [T_CMP1, zA, 1, "a2"], [T_CMP1, zB, 0.6, "b2"], [T_CMP2, zA, 1, "a3"], [T_CMP2, zB, 0.6, "b3"]] as [number, number, number, string][]) {
        EM({ p: [TEST.wall - 0.4, 0.9, z], t0: tH, t1: tH, n: big > 0.8 ? 16 : 8, life: big > 0.8 ? 1.6 : 1.9, v: [-1.0, 1.2, 0], spread: big > 0.8 ? 4.8 : 2.4, grav: 0.4, size: big > 0.8 ? 1.3 : 0.9, kind: "puff" });
        if (big > 0.8) EM({ p: [TEST.wall - 0.4, 0.8, z], t0: tH, t1: tH, n: 20, life: 0.7, v: [-2, 3.2, 0], spread: 5.6, grav: 9, size: 0.2, kind: "spark" });
        void kk;
      }
      // the elephants (three, dropped onto the rigid car's cabin on "three"), twenty little dummies onto the crumple car's on "twenty"
      { const on = t > T_ELE && t < T_ELE_OFF + 0.2; const bl = this.blobs[0]; bl.visible = on; if (on) { bl.position.set(xW + 0.2, 1.5, zA); bl.scale.set(1.5, 0.9, 1); } }
      for (let k = 0; k < 3; k++) {
        const age = t - T_ELE - k * 0.16;
        if (age > 0 && t < T_ELE_OFF + 0.2) { const y = lerp(9 + k * 3, 1.32 + k * 1.3, ease(age / 0.34)); const dir = t > T_ELE_OFF ? ease((t - T_ELE_OFF) / 0.2) : 0;
          this.people.put(elephantTex(), [xW + 0.2 + (k % 2 ? 0.25 : -0.2), y + dir * 6, zA], cam, 2.6, 0.69, { flip: true }); }
      }
      { const on = t > T_TWENTY && t < ls("n10") - 0.15; const bl = this.blobs[1]; bl.visible = on; if (on) { bl.position.set(B.g.position.x, 1.62, zB + 0.2); bl.scale.set(0.9, 0.5, 1); } }
      const nMini = 20;
      for (let k = 0; k < nMini; k++) {
        const age = t - T_TWENTY - k * 0.045;
        if (age > 0 && t < ls("n10") - 0.15) { const col = k % 5, row = Math.floor(k / 5), yy = lerp(8 + k * 0.1, 1.5 + row * 0.34, ease(age / 0.3)); const xk = B.g.position.x - 0.55 + col * 0.34;
          person("dummy", xk, zB + 0.2 + (k % 2) * 0.2, { face: "calm", heat: 0, h: 0.5, y: yy }); }
      }
      // crew: they walk, point, one carries a clipboard, one waves clear before the run
      walker("crew", TEST.x0 + 8, TEST.wall - 18, 7.5, 0.8, 0.2); walker("crew", TEST.x0 + 20, TEST.wall - 10, -9.5, -0.7, 0.5, { item: "paper" });
      person("crew", 396, 6.4, { face: t > T_HIT_A - 0.2 && t < T_HIT_A + 1.0 ? "shock" : "neutral", pose: { la: 0.3, ra: t < T_HIT_A ? 1.6 : 0.4 } });
      person("crew", 399, -9, { face: "neutral", pose: { la: 1.2, ra: 0.3, item: "paper" } });
      person("crew", 402, 4.5, { face: "neutral", pose: { la: 0.3, ra: 0.3 }, flip: true }); person("super", TEST.x0 + 32, 22.3, { face: "neutral", pose: { la: 0.3, ra: 1.0, item: "paper" } });
      car("tst0", TEST.x0 + 48, 12, 0).pose(0, 0, 0, 0);
    }
    // ---------------------------------------------------------------- n11-n13: 1959, the maker's forecourt
    {
      const tStop = ls("n11") + 4.7, wx = 507.5, vx = 3.6;
      const x = t < tStop ? wx - vx * (tStop - t) : wx;
      const W = car("w111", x, 0, 0); W.spin(t < tStop ? vx * t : 0);
      const lift = smooth((t - T_SKIN_FIN) / 1.1); W.ext.position.y = -lift * 1.7; W.ext.visible = lift < 0.99; W.st.cage.forEach((m) => (m.visible = lift > 0.02));
      const tC = T_SKIN_FIN + 0.6, uC = smooth((t - tC) / 1.0) * 0.55, uTt = smooth((t - tC - 0.15) / 1.0) * 0.45;
      W.pose(uC, uTt, 0, clamp01(0.2 + 0.6 * smooth((t - tC) / 0.8)), 0);
      if (t >= ls("n11")) EM({ p: [x - 2.6, 0.45, 0], t0: ls("n11") + 0.2, t1: tStop, n: 5, life: 0.9, period: 0.45, steady: true, v: [-1.0, 0.5, 0], spread: 0.5, grav: 0, size: 0.4, kind: "puff", op: 0.4 });
      EM({ p: [wx + 0.5, 0.2, 0.2], t0: T_SKIN_FIN, t1: T_SKIN_FIN, n: 10, life: 1.0, v: [0, 0.5, 0], spread: 2, grav: -0.1, size: 0.7, kind: "puff", op: 0.6 });
      car("mp0", 490, -6, 0).pose(0, 0, 0, 0); car("mp1", 528, -6, 0).pose(0, 0, 0, 0);
      const swayB = 0.1 * Math.sin(t * 2);
      person("bela", 512.0, 1.6, { face: t < ls("n12") ? "neutral" : "smile", pose: { la: 0.25, ra: t > ls("n12") && t < le("n12") ? 1.4 : 0.25 }, h: 1.78, tilt: swayB * 0.3 });
      // staff: suits and caps walking the forecourt, two at the gate, one opening the gate doors
      walker("ped1", MERC.x0 + 4, MERC.x1 - 4, -12.5, 0.9, 0.1); walker("ped4", MERC.x0 + 4, MERC.x1 - 4, -9.5, -1.1, 0.6); walker("worker", MERC.x0 + 6, MERC.x1 - 6, -4.2, 1.0, 0.4);
      walker("ped2", MERC.x0 + 6, MERC.x1 - 6, -6.2, -0.8, 0.8); walker("ped3", MERC.x0 + 6, MERC.x1 - 6, -7.6, 0.7, 0.3); walker("ped5", MERC.x0 + 4, MERC.x1 - 4, -14, 0.8, 0.9);
      person("super", MERC.gate - 4.6, -16, { face: "smile", pose: { la: 0.3, ra: t > ls("n11") ? 1.5 : 0.3 } }); person("worker2", 524, 3.4, { face: "neutral", pose: { la: 0.3, ra: 1.2 }, flip: true });
    }
    // ---------------------------------------------------------------- emitters
    for (const em of this.em) if (near(em.p[0], 140)) this.emit(em, t, cam);
    return tgt;
  }
}
export { END_T };
