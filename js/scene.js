// 桶・水・池・網。動かない背景は1回だけ描いて使い回し、毎フレームの負担を減らす。
import * as THREE from '../vendor/three.module.min.js';
import { shared } from './koi.js';

const FOV = 28;

function noiseTexture() {
  const N = 128, d = new Uint8Array(N * N * 4), g = (n) => Array.from({ length: n * n }, Math.random);
  const layers = [4, 8, 16, 32].map((n) => [n, g(n)]);
  const f = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    layers.forEach(([n, a], c) => {
      const u = (x / N) * n, v = (y / N) * n, i = u | 0, j = v | 0, s = f(u - i), t = f(v - j);
      const at = (p, q) => a[(q % n) * n + (p % n)];
      const k = (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
      d[(y * N + x) * 4 + c] = k * 255;
    });
  }
  const tx = new THREE.DataTexture(d, N, N);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.minFilter = tx.magFilter = THREE.LinearFilter;
  tx.needsUpdate = true;
  return tx;
}

// 水底に落ちる光の網。細胞の境目が明るい模様を1枚作り、ずらした2枚の暗いほうを取って揺らす
function causticTexture() {
  const N = 160, C = 5, d = new Uint8Array(N * N), pts = Array.from({ length: C * C }, () => [Math.random(), Math.random()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x / N) * C, v = (y / N) * C, i = Math.floor(u), j = Math.floor(v);
    let a = 9, b = 9;
    for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) {
      const o = pts[((j + q + C) % C) * C + ((i + p + C) % C)], e = Math.hypot(i + p + o[0] - u, j + q + o[1] - v);
      if (e < a) { b = a; a = e; } else if (e < b) b = e;
    }
    d[y * N + x] = 255 * Math.max(0, 1 - (b - a) * 1.7) ** 2.2;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RedFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
const CAUSTIC = 'uniform sampler2D uCaus; float caus(vec2 p, float t){ return min(texture2D(uCaus, p + vec2(t*.021, t*.013)).r, texture2D(uCaus, p*1.17 + vec2(-t*.016, t*.019) + .37).r); }';

const worldVertex = `varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`;
const quadVertex = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

export class Stage {
  constructor(canvas, light) {
    THREE.ColorManagement.enabled = false;
    this.light = light;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !light, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // 色は自前のシェーダーで決めた値をそのまま出す
    this.renderer.autoClear = false;
    this.maxRatio = light ? 1.5 : 2;
    this.level = 0; // 0=きれい … 3=軽い
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 1, 120);
    this.camera.up.set(0, 0, -1);
    this.back = new THREE.Scene(); this.tub = new THREE.Scene(); this.pond = new THREE.Scene();
    this.noise = noiseTexture();
    shared.uCaus.value = causticTexture();
    this.u = {
      uTime: shared.uTime, uNoise: { value: this.noise }, uCaus: shared.uCaus,
      uTub: { value: new THREE.Vector4() }, uOke: { value: new THREE.Vector4() },
      uGlare: { value: new THREE.Vector2(-99, 0) },
      uRipple: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, -99)) }, uRippling: { value: 0 },
      uWipe: { value: 0 }, uWipeAt: { value: new THREE.Vector2(0.5, 0.2) }, uAspect: { value: 1 },
      uShow: { value: 0 }, uShowY: { value: 0.5 }, uShowX: { value: 0.5 },
    };
    this.ripplesAt = 0;
    this.buildFixed();
    this.resize();
  }

  mat(fragmentShader, extra = {}) {
    return new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: worldVertex, fragmentShader, ...extra });
  }

  buildFixed() {
    // 地面：濡れた石畳
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), this.mat(`

      uniform sampler2D uNoise; uniform vec4 uTub, uOke; varying vec3 vW;
      float rr(vec2 p, vec4 b, float k){ float r=min(b.z,b.w)*k; vec2 q=abs(p-b.xy)-b.zw+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
      void main(){
        vec2 p = vW.xz; vec4 n = texture2D(uNoise, p*0.045), m = texture2D(uNoise, p*0.21);
        vec2 q = p/vec2(5.4,3.6); q.x += 0.5*mod(floor(q.y),2.); q += (n.xy-0.5)*0.12;
        vec2 id = floor(q), f = fract(q);
        float gap = min(min(f.x,1.-f.x)*5.4, min(f.y,1.-f.y)*3.6);
        float t = fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);
        vec3 c = mix(vec3(.27,.33,.35), vec3(.37,.42,.42), t) * (0.78+0.35*n.b+0.13*m.a);
        c = mix(mix(vec3(.13,.22,.13),vec3(.24,.36,.17),m.b), c, smoothstep(0.05,0.2,gap+0.12*(m.g-0.5)));
        float d = min(rr(p-vec2(.5,.6),uTub,.36), rr(p-vec2(.35,.45),uOke,1.));
        c *= mix(0.42,1.,smoothstep(-0.2,1.5,d));
        gl_FragColor = vec4(c,1.);
      }`));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -1.3;
    this.back.add(ground);

    this.blit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: { t: { value: null } }, vertexShader: quadVertex,
      fragmentShader: `uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t,vUv).rgb,1.); }`,
      depthTest: false, depthWrite: false,
    }));
    this.blit.frustumCulled = false; this.blit.renderOrder = -10;
    this.tub.add(this.blit);

    // 水面：光の網、すくった跡の輪、まぶしい反射。桶ごとに1枚ずつ張り、桶の外は計算しない
    this.waters = [['uTub', '.36'], ['uOke', '1.']].map(([box, k]) => {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat(`
      uniform sampler2D uNoise; uniform float uTime, uRippling; uniform vec2 uGlare; uniform vec3 uRipple[4]; uniform vec4 ${box}; varying vec3 vW;
      ${CAUSTIC}
      void main(){
        vec2 p = vW.xz; float r0 = min(${box}.z,${box}.w)*${k}; vec2 q = abs(p-${box}.xy)-${box}.zw+r0;
        float d = r0 - length(max(q,0.)); // 縁からの距離
        if (d < 0.) discard;
        vec2 wob = vec2(sin(p.y*1.7+uTime*1.1), sin(p.x*1.6-uTime*.9))*.012;
        float w = caus(p*.092+wob, uTime)*.5;
        float n = texture2D(uNoise, p*.03+vec2(uTime*.012,-uTime*.008)).r;
        w += smoothstep(.52,.85,n)*.13 + smoothstep(.16,0.,d)*.22; // 空の映りこみと、水ぎわ
        if (uRippling > 0.) for (int i=0;i<4;i++){ float t=uTime-uRipple[i].z; float x=length(p-uRipple[i].xy)-t*2.6; w += (smoothstep(.16,0.,abs(x))+.5*smoothstep(.12,0.,abs(x+.42)))*.55*max(0.,1.-t*1.1)*step(0.,t); }
        if (uGlare.y > 0.) w += uGlare.y*exp(-pow((p.y+p.x*.55-uGlare.x)/1.7,2.))*(.55+.8*n);
        gl_FragColor = vec4(vec3(1.), clamp(w,0.,.93));
      }`, { transparent: true, depthTest: false, depthWrite: false }));
      w.rotation.x = -Math.PI / 2; w.renderOrder = 5;
      this.tub.add(w);
      return w;
    });

    // すくう網
    this.net = new THREE.Group();
    const wood = new THREE.MeshBasicMaterial({ color: 0x9a6a3c, depthTest: false, transparent: true });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.07, 6, 28), wood);
    ring.rotation.x = Math.PI / 2;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 5), wood);
    handle.position.z = 3.8;
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(1.35, 28), this.mat(`
      varying vec3 vN; varying vec3 vW; void main(){ vec2 f = abs(fract((vW.xz+vW.zx*vec2(1.,-1.))*2.6)-0.5); gl_FragColor = vec4(.93,.97,.95, max(step(.42,f.x),step(.42,f.y))*.55+.1); }`,
      { transparent: true, depthTest: false }));
    mesh.rotation.x = -Math.PI / 2;
    this.net.add(mesh, ring, handle);
    this.net.children.forEach((m) => { m.renderOrder = 6; });
    this.net.rotation.y = 0.5; this.net.visible = false;
    this.tub.add(this.net);

    // 深い緑の池。uWipe で桶の場所から広がる
    this.pondQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: this.u, vertexShader: quadVertex, depthTest: false, depthWrite: false,
      fragmentShader: `
      uniform sampler2D uNoise; uniform float uTime, uWipe, uAspect, uShow, uShowY, uShowX; uniform vec2 uWipeAt; varying vec2 vUv;
      ${CAUSTIC}
      void main(){
        vec2 p = vec2(vUv.x*uAspect, vUv.y);
        vec4 n = texture2D(uNoise, p*.42+vec2(uTime*.006,-uTime*.008));
        float r = length(p-vec2(uWipeAt.x*uAspect,uWipeAt.y)) + (n.g-.5)*.1;
        float e = uWipe*2.6 - r;
        if (e < 0.) discard;
        float light = smoothstep(1.25,.05,length(p-vec2(uAspect*.28,.92)));
        vec3 c = mix(vec3(.012,.115,.10), vec3(.055,.36,.275), light*.75+n.r*.22);
        float net = caus(p*1.25+(n.ga-.5)*.05, uTime*.8);
        c += vec3(.42,.78,.56)*net*(.08+.32*light);
        // 水面から差しこむ光の筋
        float k = p.x+p.y*.45, ray = sin(k*17.+uTime*.21)*sin(k*7.3-uTime*.13);
        c += vec3(.20,.42,.30)*max(ray,0.)*light*.16;
        // 品評会の会場：木の床に置いた、青い丸水槽
        if (uShow > 0.) {
          float d = length(p-vec2(uShowX,uShowY)) - .375;
          vec3 s = mix(vec3(.10,.45,.80), vec3(.03,.24,.58), smoothstep(-.4,0.,d)) + vec3(.45,.68,.80)*net*.42;
          s = mix(s, vec3(.90,.95,.97)*(.82+.18*smoothstep(.0,.016,d)), smoothstep(-.002,.001,d));
          float plank = fract(p.y*9.); vec3 fl = mix(vec3(.30,.19,.12),vec3(.37,.25,.16),fract(sin(floor(p.y*9.)*41.3)*97.))*(.8+.35*texture2D(uNoise,vec2(p.x*.5,p.y*6.)).b);
          fl *= smoothstep(0.,.03,min(plank,1.-plank))*.35+.65; fl *= mix(.35,.85,smoothstep(.02,.14,d));
          s = mix(s, fl, smoothstep(.022,.025,d));
          c = mix(c, s, uShow);
        }
        c += vec3(.75,.95,.88)*smoothstep(.05,0.,e)*step(uWipe,.98)*.8;
        gl_FragColor = vec4(c,1.);
      }` }));
    this.pondQuad.frustumCulled = false; this.pondQuad.renderOrder = -10;
    this.pond.add(this.pondQuad);

    // 自分の池に浮かぶ睡蓮の葉
    this.lilies = new THREE.Group(); this.lilies.visible = false;
    const leaf = this.mat(`varying vec2 vP; void main(){
        float r = length(vP), a = atan(vP.y, vP.x);
        if (abs(a) < .20*(1.-r*.4)) discard;
        float vein = smoothstep(.05,.0,abs(fract(a*2.55)-.5)*r);
        vec3 c = mix(vec3(.20,.48,.20), vec3(.36,.62,.27), r) * (1.-.12*vein) * mix(1.,.72,smoothstep(.93,1.,r));
        gl_FragColor = vec4(c,1.); }`, { transparent: true, depthTest: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }' });
    const disc = new THREE.CircleGeometry(1, 40);
    this.leaves = [[-1, -0.62, 1.5, 0.4], [-0.72, -0.7, 0.9, 2], [1, 0.36, 1.7, 2.8], [0.78, 0.5, 1, 4.4], [-0.95, 0.6, 1.2, 5.5]].map(([x, z, r, rot]) => {
      const m = new THREE.Mesh(disc, leaf); m.rotation.set(-Math.PI / 2, 0, rot); m.scale.setScalar(r); m.renderOrder = 7; m.userData = { x, z };
      this.lilies.add(m); return m;
    });
    this.pond.add(this.lilies);

    // 育つときに上がる泡
    const N = 70, seed = new Float32Array(N * 3).map(() => Math.random());
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(seed, 3));
    this.bubbleU = { uTime: shared.uTime, uOn: { value: 0 }, uPx: { value: 1 } };
    this.bubbles = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.bubbleU, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: `uniform float uTime,uPx; varying float vA; void main(){ float t=fract(position.y+uTime*(.12+.2*position.z)); vA=sin(3.14*t); gl_Position=vec4(position.x*2.-1.+.03*sin(uTime*2.+position.z*30.),t*2.2-1.1,0.,1.); gl_PointSize=(3.+9.*position.z*position.z)*uPx; }`,
      fragmentShader: `uniform float uOn; varying float vA; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(.85,1.,.94,smoothstep(.5,.4,r)*(.25+.75*smoothstep(.25,.45,r))*.6*vA*uOn); }`,
    }));
    this.bubbles.frustumCulled = false; this.bubbles.renderOrder = 8;
    this.pond.add(this.bubbles);
  }

  // 画面の形に合わせて桶の大きさを決める
  resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight), aspect = w / h;
    const H = this.H = Math.max(17.5, 10 / aspect), W = this.W = H * aspect;
    this.px = h / H; // 1単位が何ピクセルか
    this.camera.aspect = aspect;
    this.camera.position.set(0, H / 2 / Math.tan((FOV * Math.PI) / 360), 0);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    const top = -H / 2 + 78 / this.px, okeH = 1.9, okeZ = H / 2 - 0.55 - okeH;
    const room = okeZ - okeH - 1.45 - top, len = Math.min(14, room);
    this.tubBox = { x: 0, z: top + room / 2, hx: 4.62, hz: len / 2 };
    this.okeBox = { x: -1.45, z: okeZ, hx: 3.15, hz: okeH };
    for (const [u, b] of [[this.u.uTub, this.tubBox], [this.u.uOke, this.okeBox]]) u.value.set(b.x, b.z, b.hx, b.hz);
    this.u.uAspect.value = aspect;
    this.wide = aspect >= 1.3; // 横長なら、品評会の点数を横に置く
    this.u.uShowY.value = this.wide ? 0.5 : 0.56;
    // 横長では、右に得点表（board、px）を置き、池が重なるときだけ左へずらす。池の半径は高さの0.375倍
    this.board = this.wide ? Math.min(300, Math.max(196, innerWidth - innerHeight * 0.75 - 32)) : 0;
    this.u.uShowX.value = this.wide ? Math.min(aspect / 2, (innerWidth - this.board - 22) / innerHeight - 0.375) : aspect / 2;
    this.u.uWipeAt.value.set(0.5 + this.okeBox.x / W, 0.5 - okeZ / H);
    [this.tubBox, this.okeBox].forEach((b, i) => {
      this.waters[i].scale.set(b.hx * 2, b.hz * 2, 1); this.waters[i].position.set(b.x, 0, b.z);
    });
    for (const m of this.leaves) m.position.set(m.userData.x * W / 2, 0.2, m.userData.z * H / 2);
    this.buildTubs();
    this.applyRatio();
  }

  buildTubs() {
    this.tubs?.traverse((m) => m.geometry?.dispose());
    this.tubs?.removeFromParent();
    this.tubs = new THREE.Group();
    const rounded = (T, b, grow, k) => {
      const hx = b.hx + grow, hz = b.hz + grow, r = Math.min(b.hx, b.hz) * k + grow, s = new T();
      s.moveTo(-hx + r, -hz); s.lineTo(hx - r, -hz); s.absarc(hx - r, -hz + r, r, -Math.PI / 2, 0);
      s.lineTo(hx, hz - r); s.absarc(hx - r, hz - r, r, 0, Math.PI / 2);
      s.lineTo(-hx + r, hz); s.absarc(-hx + r, hz - r, r, Math.PI / 2, Math.PI);
      s.lineTo(-hx, -hz + r); s.absarc(-hx + r, -hz + r, r, Math.PI, Math.PI * 1.5);
      return s;
    };
    for (const [b, k, wood] of [[this.tubBox, 0.36, 0], [this.okeBox, 1, 1]]) {
      const shape = rounded(THREE.Shape, b, wood ? 0.24 : 0.2, k);
      shape.holes.push(rounded(THREE.Path, b, 0, k));
      const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 28 }), this.mat(`
        uniform sampler2D uNoise; varying vec3 vW; varying vec3 vN;
        void main(){
          vec3 N = normalize(vN); float l = 0.55+0.5*max(dot(N,normalize(vec3(-.45,.8,-.4))),0.);
          ${wood
    ? `vec2 q = vW.xz-vec2(${b.x.toFixed(3)},${b.z.toFixed(3)}); float a = atan(q.y,q.x)*7.; float id = floor(a); vec3 c = mix(vec3(.70,.47,.25),vec3(.86,.64,.39),fract(sin(id*91.7)*431.)); c *= .82+.36*texture2D(uNoise,vec2(a*.6,length(q)*.1)).a; c *= smoothstep(0.,.05,min(fract(a),1.-fract(a)))*.35+.65;`
    : 'vec3 c = vec3(.95,.98,.98);'}
          gl_FragColor = vec4(c*l,1.); }`));
      rim.rotation.x = -Math.PI / 2; rim.position.set(b.x, -1.2, b.z);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(b.hx * 2 + 0.2, b.hz * 2 + 0.2), this.mat(`
        uniform sampler2D uNoise; uniform vec4 uTub, uOke; varying vec3 vW;
        float rr(vec2 p, vec4 b, float k){ float r=min(b.z,b.w)*k; vec2 q=abs(p-b.xy)-b.zw+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
        void main(){
          vec2 p = vW.xz; float d = -rr(p, ${wood ? 'uOke, 1.' : 'uTub, .36'});
          if (d < -.12) discard;
          float sh = smoothstep(-.1,1.1,-rr(p-vec2(.5,.6), ${wood ? 'uOke, 1.' : 'uTub, .36'}));
          vec3 c = mix(vec3(.60,.77,.79), vec3(.80,.91,.91), smoothstep(0.,1.4,d));
          ${wood ? 'c = mix(c, vec3(.72,.70,.55), .35);' : ''}
          gl_FragColor = vec4(c*(.76+.24*sh)*(.97+.05*texture2D(uNoise,p*.05).r),1.);
        }`));
      floor.rotation.x = -Math.PI / 2; floor.position.set(b.x, -1.12, b.z);
      this.tubs.add(rim, floor);
    }
    this.back.add(this.tubs);
  }

  applyRatio() {
    this.renderer.setPixelRatio(Math.max(0.8, Math.min(devicePixelRatio || 1, this.maxRatio) * [1, 0.8, 0.66, 0.55][this.level]));
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.bubbleU.uPx.value = this.renderer.getPixelRatio();
    const s = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.baked?.dispose();
    this.baked = new THREE.WebGLRenderTarget(s.x, s.y, { samples: 4 });
    this.renderer.setRenderTarget(this.baked);
    this.renderer.clear();
    this.renderer.render(this.back, this.camera);
    this.renderer.setRenderTarget(null);
    this.baked.depthBuffer = false;
    this.blit.material.uniforms.t.value = this.baked.texture;
  }

  // 端末に合わせた軽さ。1:解像度を下げる 2:さらに影をなくす 3:さらに解像度を下げる
  setLevel(n) { this.level = Math.max(0, Math.min(3, n)); this.applyRatio(); }
  get shadows() { return this.level < 2; }

  ripple(x, z) { this.lastRipple = shared.uTime.value; this.u.uRipple.value[this.ripplesAt++ % 4].set(x, z, shared.uTime.value); }

  render() {
    const r = this.renderer, wipe = this.u.uWipe.value;
    this.u.uRippling.value = shared.uTime.value - (this.lastRipple ?? -9) < 1 ? 1 : 0;
    r.setRenderTarget(null);
    r.clear();
    if (wipe < 1) r.render(this.tub, this.camera);
    if (wipe > 0) { r.clearDepth(); r.render(this.pond, this.camera); }
  }

  toWorld(px, py) { return { x: (px / innerWidth - 0.5) * this.W, z: (py / innerHeight - 0.5) * this.H }; }
  toScreen(x, z) { return { x: (x / this.W + 0.5) * innerWidth, y: (z / this.H + 0.5) * innerHeight }; }
}
