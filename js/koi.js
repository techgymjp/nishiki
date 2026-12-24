// 鯉の形。稚魚と大人の2つの形を同じ頂点に持たせ、uGrow で行き来する。
// 体の前後は x（口先 0.5、尾の付け根 -0.3、尾びれの先 -0.5）、横は z、上は y。
import * as THREE from '../vendor/three.module.min.js';
import { CONFIG } from './config.js';
import { field, sumiField, fryTrait, lerp } from './blueprint.js';

const BODY = 0.8;
const PROFILE = {
  // [u, 半幅, 半分の高さ]
  fry: [[0, 0.012, 0.012], [0.03, 0.04, 0.035], [0.09, 0.066, 0.062], [0.17, 0.084, 0.085], [0.3, 0.09, 0.098], [0.45, 0.082, 0.09], [0.62, 0.06, 0.068], [0.8, 0.037, 0.046], [0.92, 0.024, 0.036], [1, 0.016, 0.034]],
  adult: [[0, 0.016, 0.014], [0.03, 0.042, 0.036], [0.09, 0.064, 0.062], [0.17, 0.088, 0.09], [0.3, 0.111, 0.12], [0.45, 0.116, 0.126], [0.62, 0.096, 0.104], [0.8, 0.061, 0.07], [0.92, 0.037, 0.05], [1, 0.024, 0.044]],
};
function profile(kind, u) {
  const p = PROFILE[kind];
  let i = 0;
  while (i < p.length - 2 && u > p[i + 1][0]) i++;
  const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
  const t = (u - p1[0]) / (p2[0] - p1[0]);
  return [1, 2].map((k) => {
    const m1 = ((p2[k] - p0[k]) / (p2[0] - p0[0])) * (p2[0] - p1[0]);
    const m2 = ((p3[k] - p1[k]) / (p3[0] - p1[0])) * (p2[0] - p1[0]);
    const t2 = t * t, t3 = t2 * t;
    return Math.max(0.004, (2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[k] + (t3 - t2) * m2);
  });
}

class Builder {
  constructor() { this.fry = []; this.adult = []; this.info = []; this.index = []; this.count = 0; }
  // f(kind, a, b) → [x,y,z]、g(a, b) → [u, v, 部位, はためき]
  grid(n, m, f, g) {
    const base = this.count;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const a = i / n, b = j / m;
      this.fry.push(...f('fry', a, b));
      this.adult.push(...f('adult', a, b));
      this.info.push(...g(a, b));
      this.count++;
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const p = base + i * (m + 1) + j, q = p + m + 1;
      this.index.push(p, p + 1, q, q, p + 1, q + 1);
    }
  }
  done() {
    const make = (pos) => {
      const t = new THREE.BufferGeometry();
      t.setIndex(this.index);
      t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      t.computeVertexNormals();
      return t;
    };
    const geo = make(this.fry), adult = make(this.adult);
    geo.setAttribute('aPosA', adult.getAttribute('position'));
    geo.setAttribute('aNorA', adult.getAttribute('normal'));
    geo.setAttribute('aInfo', new THREE.Float32BufferAttribute(this.info, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
    return geo;
  }
}

function buildBody(rings, segs) {
  const b = new Builder();
  b.grid(rings, segs, (kind, a, c) => {
    const u = a ** 1.35, th = Math.PI * (2 * c - 1);
    const [w, h] = profile(kind, u);
    return [0.5 - u * BODY, h * Math.cos(th) * (Math.cos(th) > 0 ? 1 : 0.8), w * Math.sin(th)];
  }, (a, c) => [a ** 1.35, 2 * c - 1, 0, 0]);
  // 目。稚魚は体の割に大きい
  for (const s of [-1, 1]) {
    b.grid(6, 8, (kind, a, c) => {
      const r = kind === 'fry' ? 0.021 : 0.0115, u = kind === 'fry' ? 0.105 : 0.1;
      const [w, h] = profile(kind, u);
      const th = Math.PI * a, ph = -2 * Math.PI * c;
      return [0.5 - u * BODY + r * Math.sin(th) * Math.cos(ph), h * 0.35 + r * Math.cos(th), s * w * 0.9 + r * Math.sin(th) * Math.sin(ph)];
    }, () => [0.1, 0, 1, 0]);
    // ひげ
    b.grid(3, 3, (kind, a, c) => {
      const len = kind === 'fry' ? 0.012 : 0.042, r = 0.004 * (1 - a * 0.8), ph = -2 * Math.PI * c;
      return [0.487 - a * len * 0.3 + r * Math.cos(ph), -0.004 + r * Math.sin(ph), s * (0.026 + a * len)];
    }, () => [0.02, 0.4, 0, 0]);
  }
  return b.done();
}

function buildFins(n, m) {
  const b = new Builder();
  const D = Math.PI / 180;
  // 胸びれと腹びれ
  for (const s of [-1, 1]) {
    for (const [uRoot, len, from, to, flap] of [[0.25, { fry: 0.075, adult: 0.15 }, 98, 160, 1], [0.56, { fry: 0.04, adult: 0.085 }, 125, 165, 0.5]]) {
      b.grid(n, m, (kind, a, t) => {
        const [w, h] = profile(kind, uRoot);
        const th = lerp(from, to, a) * D, l = len[kind] * (0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, a * 0.9 + 0.25)));
        return [0.5 - uRoot * BODY - a * 0.028 + Math.cos(th) * l * t, -h * 0.35 - 0.03 * t, s * (w * 0.84 + Math.sin(th) * l * t)];
      }, (a, t) => [a, t, 2, s * flap * t]);
    }
  }
  // 尾びれ。真上からも二股が分かるよう、上下の葉を少し左右へ開く
  b.grid(n * 2, m, (kind, a, t) => {
    const k = 2 * a - 1, th = k * 27 * D;
    const l = (kind === 'fry' ? 0.12 : 0.13) + 0.085 * Math.abs(k) ** 1.4;
    const [w] = profile(kind, 1);
    return [-0.29 - Math.cos(th) * l * t, -k * (0.03 + 0.07 * t), w * k * 0.8 + Math.sin(th) * l * t];
  }, (a, t) => [a, t, 2, 0]);
  // 背びれ
  b.grid(n * 2, 2, (kind, a, t) => {
    const u = lerp(0.36, 0.78, a), [, h] = profile(kind, u);
    const l = (kind === 'fry' ? 0.03 : 0.05) * Math.sin(Math.PI * Math.min(1, a * 0.75 + 0.22));
    return [0.5 - u * BODY - 0.02 * t, h * 0.96 + l * t, 0.4 * l * t];
  }, (a, t) => [a, t * 0.8, 2, 0]);
  return b.done();
}

const vertex = /* glsl */`
attribute vec3 aPosA, aNorA;
attribute vec4 aInfo;
uniform float uGrow, uPhase, uAmp, uTurn, uKink, uKinkAt, uTime, uFloor, uPond;
varying vec4 vInfo; varying vec3 vN; varying vec3 vW;
float spine(float s){
  float wave = uAmp * (0.12 + s*s) * sin(5.2*s - uPhase);
  float turn = uTurn * (s-0.35)*(s-0.35);
  float d = s - uKinkAt;
  float kink = uKink * (0.5*(d + sqrt(d*d + 0.004)) - 0.1);
  return wave + turn + kink;
}
void main(){
  vec3 p = mix(position, aPosA, uGrow);
  vec3 n = normalize(mix(normal, aNorA, uGrow) + vec3(0.,1e-5,0.));
  if (aInfo.w != 0.) {
    float f = sin(uPhase*0.5 + 1.0) * aInfo.w;
    p.x += abs(aInfo.w) * 0.025 * sin(uPhase*0.5);
    p.y += abs(f) * 0.03;
  }
  float s = 0.5 - p.x;
  float z0 = spine(s), sl = (spine(s + 0.01) - z0) / 0.01;
  float a = atan(sl), c = cos(a), sn = sin(a);
  // 背骨に沿って輪切りごと回す
  vec3 q = vec3(p.x + p.z * sn, p.y, z0 + p.z * c);
  vec3 m = vec3(n.x * c + n.z * sn, n.y, -n.x * sn + n.z * c);
  vec4 w = modelMatrix * vec4(q, 1.);
  // 水ごしの、かすかなゆらぎ
  w.x += 0.035 * sin(w.z * 1.7 + uTime * 1.9);
  w.z += 0.03 * sin(w.x * 1.5 - uTime * 1.6);
#ifdef SHADOW
  // 池は深いので、影は遠くに落ちる
  w.x += 0.28 + 0.55 * uPond; w.z += 0.34 + 0.6 * uPond; w.y = uFloor;
#endif
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * m);
  vInfo = aInfo;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragment = /* glsl */`
uniform sampler2D uMap, uCaus;
uniform vec3 uRedF, uRedA, uBaseF, uBaseA, uDeep;
uniform float uEdgeF, uEdgeA, uGrow, uTime, uPond, uShade;
varying vec4 vInfo; varying vec3 vN; varying vec3 vW;
const vec3 SUN = vec3(-0.36, 0.86, -0.36);
void main(){
#ifdef SHADOW
  gl_FragColor = vec4(mix(vec3(0.10, 0.24, 0.27), vec3(0., 0.05, 0.09), uPond), mix(0.20, 0.30, uPond));
#else
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vW);
  float g = smoothstep(0.1, 1., uGrow);
  vec3 base = mix(uBaseF, uBaseA, g);
  vec3 red = mix(uRedF, uRedA, g);
  vec3 col; float alpha = 1.;
  if (vInfo.z > 1.5) {
    N = dot(N, V) < 0. ? -N : N;
    float ray = 0.5 + 0.5 * sin(vInfo.x * 62.);
    col = mix(base, vec3(1.), 0.4) * (0.86 + 0.14 * ray);
    alpha = mix(0.5, 0.78, g) * (1. - 0.5 * vInfo.y) * (0.72 + 0.28 * ray);
    col *= 0.8 + 0.2 * abs(N.y);
  } else if (vInfo.z > 0.5) {
    col = vec3(0.05, 0.06, 0.08) + 0.7 * pow(max(dot(N, normalize(SUN + V)), 0.), 30.);
  } else {
    N = dot(N, V) < 0. ? -N : N;
    float u = vInfo.x, v = vInfo.y;
    vec2 map = texture2D(uMap, vec2(u, v * 0.5 + 0.5)).rg;
    float sd = map.r;
    float w = mix(uEdgeF, uEdgeA, g);
    float r = smoothstep(-w, w, sd);
    col = mix(base, red, r);
    // 大正三色の黒：稚魚ではうっすらした影で、育つにつれて墨になる
    float sumi = smoothstep(-1., 1., map.g / mix(0.011, 0.004, g));
    col = mix(col, mix(vec3(0.33, 0.40, 0.50), vec3(0.07, 0.075, 0.10), smoothstep(0.1, 0.8, g)), sumi * mix(uShade, 1., g));
    // 稚魚は体が薄く、背骨と腹の中が少し透ける
    float inner = exp(-pow((u - 0.33) / 0.13, 2.)) * smoothstep(0.42, 0.1, abs(v));
    float bone = smoothstep(0.035, 0.0, abs(v)) * smoothstep(0.2, 0.35, u);
    col *= 1. - (1. - g) * (0.10 * inner + 0.10 * bone);
    // 大人はうろこが出る
    float sc = g * smoothstep(0.2, 0.28, u) * smoothstep(0.62, 0.45, abs(v));
    vec2 q = vec2(u * 34., v * 15.);
    vec2 f = vec2(fract(q.x + 0.5 * mod(floor(q.y), 2.)), fract(q.y)) - vec2(0.5);
    float scale = smoothstep(0.30, 0.55, length(f * vec2(1., 0.9) + vec2(0.16, 0.)));
    col *= 1. - 0.13 * sc * scale;
    // えらと鼻
    float gill = smoothstep(0.012, 0., abs(u - 0.205 + 0.10 * v * v)) * smoothstep(0.12, 0.3, abs(v));
    float nose = smoothstep(0.011, 0.004, length(vec2(u - 0.045, (abs(v) - 0.17) * 0.12)));
    col *= 1. - 0.22 * gill - 0.35 * nose * g;
    float up = clamp(N.y, 0., 1.);
    col *= mix(vec3(0.55, 0.60, 0.62), vec3(1.05), pow(up, 0.75));
    col *= 0.86 + 0.2 * max(dot(N, SUN), 0.);
    float spec = pow(max(dot(N, normalize(SUN + V)), 0.), mix(26., 60., g));
    col += spec * mix(0.16, 0.38, g);
  }
  // 池では水の色をかぶせ、光の網を落とす
  float net = texture2D(uCaus, vW.xz * mix(0.092, 0.07, uPond) + vec2(uTime * 0.021, uTime * 0.013)).r;
  col *= 1. + mix(0.05, 0.20, uPond) * (net - 0.15);
  col = mix(col, col * vec3(0.97, 1., 0.98) + uDeep * 0.03, uPond);
  gl_FragColor = vec4(col, alpha);
#endif
}`;

const hex = (s) => { const n = parseInt(s.slice(1), 16); return new THREE.Vector3(n >> 16, (n >> 8) & 255, n & 255).divideScalar(255); };
const mix2 = ([a, b], t) => hex(a).lerp(hex(b), t);

let geos = null;
export function prepareGeometry(light) {
  geos = light
    ? { body: buildBody(26, 14), fins: buildFins(5, 2) }
    : { body: buildBody(48, 24), fins: buildFins(9, 4) };
}

export const shared = { uTime: { value: 0 }, uCaus: { value: null }, uDeep: { value: new THREE.Vector3(0.05, 0.28, 0.22) } };

function patternTexture(bp) {
  const W = 144, H = 72, data = new Uint16Array(W * H * 2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / W, v = ((y + 0.5) / H) * 2 - 1, i = (y * W + x) * 2; // 1つ目が赤、2つ目が黒
    data[i] = THREE.DataUtils.toHalfFloat(field(bp, u, v));
    data[i + 1] = THREE.DataUtils.toHalfFloat(sumiField(bp, u, v));
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export class Koi {
  constructor(bp) {
    this.bp = bp;
    const { fry, adult } = CONFIG.look, f = (k) => fryTrait(bp, k);
    this.kinkFry = bp.bendSide * lerp(...fry.bend, Math.min(1, f('body') * 1.12));
    this.kinkAdult = bp.bendSide * lerp(...adult.bend, Math.min(1, bp.body * 1.12));
    this.map = patternTexture(bp);
    this.u = {
      ...shared,
      uMap: { value: this.map },
      uRedF: { value: mix2(fry.red, f('red')) }, uRedA: { value: mix2(adult.red, bp.red) },
      uBaseF: { value: mix2(fry.base, f('red')) }, uBaseA: { value: mix2(adult.base, bp.red) },
      uEdgeF: { value: lerp(...fry.edge, f('edge')) }, uEdgeA: { value: lerp(...adult.edge, bp.edge) },
      uGrow: { value: 0 }, uPhase: { value: Math.random() * 6 }, uAmp: { value: 0.12 }, uTurn: { value: 0 },
      uKink: { value: this.kinkFry }, uKinkAt: { value: bp.bendAt }, uPond: { value: 0 }, uShade: { value: fry.shade * (0.4 + 0.6 * CONFIG.clue) }, uFloor: { value: -1.05 },
    };
    const mat = (o, defines = {}) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vertex, fragmentShader: fragment, defines, ...o });
    this.body = new THREE.Mesh(geos.body, mat({ side: THREE.DoubleSide }));
    this.fins = new THREE.Mesh(geos.fins, mat({ side: THREE.DoubleSide, transparent: true, depthWrite: false }));
    this.shadow = new THREE.Mesh(geos.body, mat({ transparent: true, depthWrite: false }, { SHADOW: 1 }));
    this.fins.renderOrder = 2; this.shadow.renderOrder = 1;
    this.group = new THREE.Group();
    this.group.add(this.shadow, this.body, this.fins);
    for (const m of this.group.children) m.frustumCulled = false;
  }
  // 1回目に残した鯉の目印
  set mine(on) {
    if (!on) { this.halo?.removeFromParent(); this.halo?.geometry.dispose(); this.halo?.material.dispose(); this.halo = null; return; }
    this.halo = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.305, 40), new THREE.MeshBasicMaterial({ color: 0xffc22e, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.halo.rotation.x = Math.PI / 2; this.halo.position.set(0.1, -0.05, 0); this.halo.renderOrder = 1;
    this.group.add(this.halo);
  }
  set grow(g) {
    this.u.uGrow.value = g;
    this.u.uKink.value = lerp(this.kinkFry, this.kinkAdult, g);
  }
  // h: 進む向き。(cos h, sin h) が (x, z)
  place(x, y, z, h, length) {
    this.group.position.set(x, y, z);
    this.group.rotation.y = -h;
    this.group.scale.setScalar(length);
  }
  // 体の上の点（u,v）が、背骨の曲がりを含めてどこに来るか（全長=1）
  point(u, v, g) {
    const x = 0.5 - u * BODY, s = 0.5 - x;
    const [wf] = profile('fry', u), [wa] = profile('adult', u);
    const d = s - this.bp.bendAt;
    const k = lerp(this.kinkFry, this.kinkAdult, g) * (0.5 * (d + Math.sqrt(d * d + 0.004)) - 0.1);
    return { x, z: k + lerp(wf, wa, g) * Math.sin(Math.PI * v) };
  }
  dispose() {
    this.mine = false;
    this.group.removeFromParent();
    this.map.dispose();
    for (const m of this.group.children) m.material.dispose();
  }
}

// 答え合わせ用の1枚絵。頭を上にして写す
const shotScene = new THREE.Scene(), shotCam = new THREE.OrthographicCamera();
shotCam.up.set(0, 0, -1); shotCam.position.set(0, 5, 0); shotCam.lookAt(0, 0, 0);
export function snapshot(renderer, koi, g, w, h, bg) {
  const span = 1.14, rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 });
  Object.assign(shotCam, { left: -span * w / h / 2, right: span * w / h / 2, top: span / 2, bottom: -span / 2, near: 0.1, far: 10 });
  shotCam.updateProjectionMatrix();
  const u = koi.u, keep = [u.uAmp.value, u.uTurn.value, u.uPond.value, u.uGrow.value];
  const parent = koi.group.parent, time = shared.uTime.value, vis = koi.shadow.visible;
  u.uAmp.value = 0; u.uTurn.value = 0; u.uPond.value = g; shared.uTime.value = 0;
  koi.shadow.visible = false; koi.grow = g; koi.group.visible = true; // 品評会で画面の外へ帰った鯉も写す
  koi.place(0, 0, 0, -Math.PI / 2, 1);
  shotScene.add(koi.group);
  const c = hex(bg);
  renderer.setRenderTarget(rt);
  renderer.setClearColor(new THREE.Color(c.x, c.y, c.z), 1);
  renderer.clear();
  renderer.render(shotScene, shotCam);
  const px = new Uint8Array(w * h * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
  renderer.setRenderTarget(null);
  rt.dispose();
  [u.uAmp.value, u.uTurn.value, u.uPond.value] = keep; koi.grow = keep[3];
  shared.uTime.value = time; koi.shadow.visible = vis;
  koi.group.removeFromParent(); if (parent) parent.add(koi.group);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const img = new ImageData(w, h);
  for (let y = 0; y < h; y++) img.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  cv.getContext('2d').putImageData(img, 0, 0);
  const at = (q) => { const p = koi.point(q.u, q.v, g); return { x: 50 + (p.z / span) * (h / w) * 100, y: 50 - (p.x / span) * 100 }; };
  return { canvas: cv, at };
}
