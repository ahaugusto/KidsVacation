// 3D renderer for "Corre, Rael!" (Three.js, WebGL).
// It only DRAWS: the game rules, collisions and missions stay in index.html and keep working
// in 2D too. Every frame the game passes its state G and its projection numbers; the 3D camera
// reproduces exactly the 2D projection P(x, y, z), so particles and anything still drawn in 2D
// (unknown obstacle types) land in the right place on top of the 3D picture.
//
// Game coordinates: x to the right, y up, z forward (away from the camera). Three.js uses -z
// forward, so every position goes through at(x, y, z) = (x, y, -z).
//
// Usage (index.html):  const r3d = await create3D(canvas2d);   // null when WebGL is missing
//                      r3d.render(G, time, view);  r3d.handles(obstacle);  r3d.show(bool)
export const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js';

const TAU = Math.PI * 2;
const TOK_R = 0.42;            // radius of the mission stones: they rest on the ground at this height
const EGG_H = 0.27;            // half height of an egg

export async function create3D(under, { url = THREE_URL } = {}) {
  let THREE;
  try { THREE = await import(url); } catch (e) { console.warn('[3D] three.js did not load', e); return null; }
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;
  try { return new Runner3D(THREE, under); } catch (e) { console.warn('[3D] WebGL failed', e); return null; }
}

// ---------- small helpers ----------
function canvasTex(THREE, w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.anisotropy = 4;
  return t;
}
// deterministic noise for textures and shapes (looks the same every load)
function seeded(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/** Reads the player's look. Other parts of the project may save an avatar in jogos.avatar. */
function avatarColors() {
  const def = { skin: '#e8a978', hair: '#4a2c17', outfit: '#f2a33a', spots: '#7a4a1e', shoes: '#7a4a2a' };
  try { const a = JSON.parse(localStorage.getItem('jogos.avatar') || 'null'); if (a && typeof a === 'object') return { ...def, ...Object.fromEntries(Object.entries(a).filter(([k, v]) => k in def && typeof v === 'string')) }; } catch { /* default look */ }
  return def;
}

class Runner3D {
  constructor(THREE, under) {
    this.T = THREE;
    const canvas = document.createElement('canvas');
    canvas.id = 'g3';
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block';
    under.parentNode.insertBefore(canvas, under);
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    r.setSize(innerWidth, innerHeight, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    addEventListener('resize', () => r.setSize(innerWidth, innerHeight, false));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera();
    this.scene.fog = new THREE.Fog(0xffd9a0, 20, 80);
    this.mats = {}; this.geos = {};
    this.scenMap = new Map(); this.obsMap = new Map();
    this.#lights(); this.#sky(); this.#ground(); this.#player();
    this.templates = { palm: this.#palm(), fern: this.#fern(), rock: this.#rockScen(), brachio: this.#brachio(),
      coin: () => this.#egg(), low: () => this.#log(), high: () => this.#ptero(), rock2: () => this.#boulder(), trike: () => this.#trike() };
    this.tokTex = new Map();
  }

  show(on) { this.canvas.style.display = on ? 'block' : 'none'; }
  /** Obstacle kinds drawn in 3D. Anything else stays with the 2D drawObs. */
  handles(o) { return o.t === 'coin' || o.t === 'low' || o.t === 'high' || o.t === 'box' || o.t === 'tok'; }

  // ---------- materials ----------
  mat(key, make) { return this.mats[key] ||= make(); }
  std(color, o = {}) { return this.mat('s' + color + JSON.stringify(o), () => new this.T.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o })); }
  mesh(geo, mat, { cast = true, receive = false } = {}) { const m = new this.T.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; return m; }

  // ---------- world ----------
  #lights() {
    const T = this.T, s = this.scene;
    s.add(new T.HemisphereLight(0xcfe9ff, 0x5e7a3a, 1.35));
    const sun = this.sun = new T.DirectionalLight(0xfff0d0, 2.6);
    sun.position.set(7, 13, -4); sun.target.position.set(0, 0, -14);
    sun.castShadow = true;
    const sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 22; sc.bottom = -14; sc.near = 1; sc.far = 50;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
    s.add(sun, sun.target);
    const rim = new T.DirectionalLight(0xffc89a, 0.7); rim.position.set(-6, 4, -30); s.add(rim);
  }

  #sky() {
    const T = this.T;
    // screen-aligned background: the horizon of the 2D game sits at 40% of the height
    this.scene.background = canvasTex(T, 16, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3f9fd1'); g.addColorStop(0.26, '#9fd3d8'); g.addColorStop(0.4, '#ffd9a0'); g.addColorStop(1, '#ffd9a0');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    const far = this.far = new T.Group(); this.scene.add(far);
    // sun disc with a soft glow (sprites ignore fog)
    const glowTex = canvasTex(T, 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.18, '#fff3b8'); g.addColorStop(0.35, '#fff1b055'); g.addColorStop(1, '#fff1b000'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    this.sunSprite = new T.Sprite(new T.SpriteMaterial({ map: glowTex, fog: false, depthWrite: false, transparent: true }));
    far.add(this.sunSprite);
    // mountain ridges: strips with a wavy top, colours already faded by distance
    const ridge = (color, dist, base, amp, f, seed) => {
      const geo = new T.PlaneGeometry(1, 1, 160, 1), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5, top = p.getY(i) > 0;
        p.setX(i, (u - 0.5) * 2);
        p.setY(i, top ? base + amp * (Math.sin(u * f + seed) * 0.6 + Math.sin(u * f * 2.7 + seed * 2) * 0.4) : -4);
      }
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, fog: false }));
      m.userData = { dist }; far.add(m); return m;
    };
    this.ridges = [ridge('#b494b0', 140, 0.1, 0.04, 7, 1), ridge('#8db57a', 120, 0.035, 0.025, 11, 3), ridge('#5ea25f', 100, 0.012, 0.02, 17, 5)];
    // volcanoes with glowing lava and rising smoke
    this.volcanoes = [];
    const smokeTex = canvasTex(T, 64, 64, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#ffffffcc'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    for (const [vx, vh, vw] of [[0.2, 0.2, 0.17], [0.86, 0.14, 0.13]]) {
      const g = new T.Group();
      const cone = new T.Mesh(new T.CylinderGeometry(0.16, 1, 1, 24, 1, true), new T.MeshBasicMaterial({ color: '#6d4c63', fog: false }));
      cone.position.y = 0.5; g.add(cone);
      const lava = new T.Mesh(new T.CylinderGeometry(0.1, 0.16, 0.12, 24), new T.MeshBasicMaterial({ color: '#ff7b29', fog: false }));
      lava.position.y = 1.0; g.add(lava);
      const streak = new T.Mesh(new T.CylinderGeometry(0.03, 0.08, 0.35, 8), new T.MeshBasicMaterial({ color: '#ff5a1a', fog: false }));
      streak.position.set(0.05, 0.85, 0.1); streak.rotation.z = -0.25; g.add(streak);
      const puffs = [];
      for (let i = 0; i < 6; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, color: '#6e5f69', transparent: true, depthWrite: false, fog: false })); g.add(s); puffs.push(s); }
      far.add(g); this.volcanoes.push({ g, vx, vh, vw, puffs });
    }
    // pterosaurs gliding far away
    this.flyers = [];
    for (let i = 0; i < 3; i++) {
      const f = new T.Group(), m = new T.MeshBasicMaterial({ color: '#4a3550', fog: false, side: T.DoubleSide });
      for (const d of [-1, 1]) { const w = new T.Mesh(new T.PlaneGeometry(1, 0.18), m); w.position.x = d * 0.5; f.add(w); f.userData[d] = w; }
      far.add(f); this.flyers.push(f);
    }
  }

  #ground() {
    const T = this.T, rnd = seeded(7);
    const grass = canvasTex(T, 256, 256, (c, w, h) => {
      c.fillStyle = '#6cb64f'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { c.fillStyle = `hsl(${95 + rnd() * 25},${40 + rnd() * 20}%,${30 + rnd() * 22}%)`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 5 + rnd() * 7); }
      for (let i = 0; i < 18; i++) { c.fillStyle = ['#ffe36b', '#ff8fb0', '#ffffff'][i % 3]; c.beginPath(); c.arc(rnd() * w, rnd() * h, 2.5, 0, TAU); c.fill(); }
    }, { repeat: [60, 60] });
    this.grassTex = grass;
    const g = this.mesh(new T.PlaneGeometry(240, 240), new T.MeshStandardMaterial({ map: grass, roughness: 1 }), { cast: false, receive: true });
    g.rotation.x = -Math.PI / 2; g.position.z = -100; this.scene.add(g);
    // the dirt track: darker edges, wheel-like ruts, little stones; scrolls with the run
    const path = canvasTex(T, 256, 256, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, '#a8743c'); gr.addColorStop(0.06, '#c99556'); gr.addColorStop(0.5, '#dcae6b'); gr.addColorStop(0.94, '#c99556'); gr.addColorStop(1, '#a8743c');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${120 + rnd() * 60},${80 + rnd() * 40},${40 + rnd() * 20},${0.15 + rnd() * 0.25})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 4); }
      for (let i = 0; i < 26; i++) { c.fillStyle = '#b98a4f'; c.beginPath(); c.ellipse(w * (0.08 + rnd() * 0.84), rnd() * h, 3 + rnd() * 4, 2 + rnd() * 3, 0, 0, TAU); c.fill(); }
    }, { repeat: [1, 12] });
    this.pathTex = path;
    const rw = 1.5 * 1.6 + 0.35, len = 80;
    const p = this.mesh(new T.PlaneGeometry(rw * 2, len), new T.MeshStandardMaterial({ map: path, roughness: 0.95 }), { cast: false, receive: true });
    p.rotation.x = -Math.PI / 2; p.position.set(0, 0.01, -(len / 2 - 7)); this.scene.add(p);
    this.pathLen = len;
    // stones between the lanes (instanced)
    const stoneGeo = new T.IcosahedronGeometry(1, 1);
    this.stones = new T.InstancedMesh(stoneGeo, this.std('#9b6a35', { flatShading: true }), 80);
    this.stones.castShadow = true; this.stones.receiveShadow = true; this.scene.add(this.stones);
    this.pebbles = new T.InstancedMesh(stoneGeo, this.std('#b98a4f', { flatShading: true }), 40);
    this.pebbles.receiveShadow = true; this.scene.add(this.pebbles);
    this.dummy = new T.Object3D();
  }

  // ---------- scenery templates ----------
  #palm() {
    const T = this.T, g = new T.Group();
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(0.05, 1.6, 0), new T.Vector3(0.5, 2.8, 0));
    const trunk = this.mesh(new T.TubeGeometry(curve, 12, 0.1, 8), this.std('#8a5a2b'));
    g.add(trunk);
    for (let i = 1; i < 6; i++) { const p = curve.getPoint(i / 6), ring = this.mesh(new T.TorusGeometry(0.105, 0.025, 5, 10), this.std('#6e4420')); ring.position.copy(p); ring.rotation.x = Math.PI / 2; g.add(ring); }
    const crown = new T.Group(); crown.position.set(0.5, 2.8, 0); crown.name = 'crown'; g.add(crown);
    const leafGeo = new T.SphereGeometry(1, 12, 6);
    for (let i = 0; i < 8; i++) {
      const arm = new T.Group(); arm.rotation.y = i / 8 * TAU; arm.rotation.z = 0.0;
      const leaf = this.mesh(leafGeo, this.std(i % 2 ? '#2f8f3a' : '#3fa94a'));
      leaf.scale.set(0.8, 0.05, 0.17); leaf.position.x = 0.7; leaf.rotation.z = -0.35;
      arm.add(leaf); crown.add(arm);
    }
    for (const [x, z] of [[-0.08, 0.05], [0.08, -0.04], [0, 0.1]]) { const c = this.mesh(new T.SphereGeometry(0.1, 8, 6), this.std('#7a4a1e')); c.position.set(x, -0.1, z); crown.add(c); }
    return g;
  }
  #fern() {
    const T = this.T, g = new T.Group(), geo = new T.SphereGeometry(1, 10, 6);
    for (let i = 0; i < 9; i++) {
      const arm = new T.Group(); arm.rotation.y = i / 9 * TAU + 0.3;
      const leaf = this.mesh(geo, this.std(i % 2 ? '#2e8a3a' : '#43a84c')); leaf.scale.set(0.6, 0.06, 0.13); leaf.position.set(0.45, 0.35, 0); leaf.rotation.z = 0.75;
      arm.add(leaf); g.add(arm);
    }
    return g;
  }
  /** A lumpy rock. flat = cut flat at the bottom (y = 0 is the ground); otherwise a whole pebble centred on 0. */
  rockGeo(seed, sx, sy, sz, flat = true) {
    const T = this.T, geo = new T.IcosahedronGeometry(1, 2), p = geo.attributes.position, r = seeded(seed), v = new T.Vector3();
    const bumps = Array.from({ length: 6 }, () => [new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.08 + r() * 0.12]);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const n = v.clone().normalize(); let k = 1;
      for (const [d, a] of bumps) k += a * Math.max(0, n.dot(d)) ** 3;
      v.multiplyScalar(k); p.setXYZ(i, v.x * sx, (flat ? Math.max(0, v.y) : v.y) * sy, v.z * sz);
    }
    geo.computeVertexNormals(); return geo;
  }
  #rockScen() {
    const T = this.T, g = new T.Group();
    const rock = this.mesh(this.rockGeo(3, 0.6, 0.45, 0.5), this.std('#8f8b86', { flatShading: true }), { receive: true }); g.add(rock);
    const moss = this.mesh(new T.SphereGeometry(1, 10, 6), this.std('#5d9a4a')); moss.scale.set(0.22, 0.06, 0.18); moss.position.set(0.15, 0.43, 0); g.add(moss);
    return g;
  }
  #brachio() {
    const T = this.T, g = new T.Group(), m = this.std('#5f8a6e'), belly = this.std('#7da98b');
    const body = this.mesh(new T.SphereGeometry(1, 20, 14), m); body.scale.set(1.3, 0.65, 0.7); body.position.y = 1.5; g.add(body);
    const under = this.mesh(new T.SphereGeometry(1, 16, 10), belly); under.scale.set(1.05, 0.4, 0.55); under.position.y = 1.32; g.add(under);
    const neck = this.mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0.9, 1.6, 0), new T.Vector3(1.9, 2.5, 0), new T.Vector3(1.8, 3.6, 0)), 12, 0.17, 8), m); g.add(neck);
    const head = this.mesh(new T.SphereGeometry(1, 12, 8), m); head.scale.set(0.38, 0.2, 0.22); head.position.set(1.95, 3.7, 0); g.add(head);
    const tail = this.mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-1.1, 1.5, 0), new T.Vector3(-2.2, 1.2, 0), new T.Vector3(-2.9, 0.9, 0)), 12, 0.12, 6), m); g.add(tail);
    for (const [x, z] of [[-0.8, 0.35], [-0.6, -0.35], [0.6, 0.35], [0.85, -0.35]]) {
      const leg = this.mesh(new T.CylinderGeometry(0.15, 0.13, 1.3, 10), m); leg.position.set(x, 0.65, z); leg.name = 'leg'; g.add(leg);
    }
    return g;
  }

  // ---------- obstacles ----------
  #egg() {
    const T = this.T, g = new T.Group();
    const tex = this.eggTex ||= canvasTex(T, 128, 64, (c, w, h) => { const r = seeded(11); c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = r() < 0.5 ? '#7cc0a0' : '#9fd2b6'; c.beginPath(); c.ellipse(r() * w, h * 0.15 + r() * h * 0.7, 3 + r() * 5, 2 + r() * 4, 0, 0, TAU); c.fill(); } });
    const egg = this.mesh(this.geos.egg ||= (() => { const geo = new T.SphereGeometry(1, 20, 16), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = y > 0 ? 1 - y * 0.18 : 1; p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k); } geo.computeVertexNormals(); return geo; })(), this.mat('egg', () => new T.MeshStandardMaterial({ map: tex, roughness: 0.4, emissive: '#fff2c0', emissiveIntensity: 0.18 })));
    egg.scale.set(0.2, 0.27, 0.2); egg.name = 'egg'; g.add(egg);
    return g;
  }
  #log() {
    const T = this.T, g = new T.Group();
    const bark = this.barkTex ||= canvasTex(T, 256, 64, (c, w, h) => { const r = seeded(5); c.fillStyle = '#8b5a2b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.strokeStyle = r() < 0.5 ? '#6e4420' : '#9c6a36'; c.lineWidth = 2 + r() * 3; const x = r() * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 20, h); c.stroke(); } });
    const end = this.endTex ||= canvasTex(T, 128, 128, (c, w) => { c.fillStyle = '#d8a66a'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, TAU); c.fill(); c.strokeStyle = '#a8743c'; c.lineWidth = 3; for (let r = 10; r < w / 2; r += 11) { c.beginPath(); c.arc(w / 2, w / 2, r, 0, TAU); c.stroke(); } });
    const mats = [this.mat('bark', () => new T.MeshStandardMaterial({ map: bark, roughness: 0.95 })), this.mat('end', () => new T.MeshStandardMaterial({ map: end, roughness: 0.9 })), this.mat('end', () => null)];
    const log = this.mesh(new T.CylinderGeometry(0.25, 0.25, 1.4, 18), mats); log.rotation.z = Math.PI / 2; log.position.y = 0.25; g.add(log);
    const moss = this.mesh(new T.SphereGeometry(1, 10, 6), this.std('#4c9a52')); moss.scale.set(0.22, 0.06, 0.14); moss.position.set(-0.25, 0.49, 0); g.add(moss);
    const branch = this.mesh(new T.CylinderGeometry(0.04, 0.06, 0.35, 6), mats[0]); branch.position.set(0.3, 0.5, 0.05); branch.rotation.z = -0.6; g.add(branch);
    return g;
  }
  #ptero() {
    const T = this.T, g = new T.Group(), m = this.std('#7b4fa3'), dark = this.std('#5c3a80'), light = this.std('#9b6cc4');
    const fly = new T.Group(); fly.position.y = 1.35; fly.name = 'fly'; g.add(fly);
    const body = this.mesh(new T.SphereGeometry(1, 14, 10), dark); body.scale.set(0.2, 0.17, 0.34); fly.add(body);
    const head = this.mesh(new T.SphereGeometry(0.14, 12, 10), light); head.position.set(0, 0.17, 0.28); fly.add(head);
    const crest = this.mesh(new T.ConeGeometry(0.06, 0.4, 6), light); crest.position.set(0, 0.3, 0.12); crest.rotation.x = -1.1; fly.add(crest);
    const beak = this.mesh(new T.ConeGeometry(0.06, 0.38, 6), this.std('#ffc94a')); beak.position.set(0, 0.12, 0.52); beak.rotation.x = Math.PI / 2 + 0.25; fly.add(beak);
    const eyeM = this.mat('eyeW', () => new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })), pupil = this.std('#1b1020');
    for (const d of [-1, 1]) {
      const e = this.mesh(new T.SphereGeometry(0.04, 8, 6), eyeM); e.position.set(d * 0.08, 0.22, 0.38); fly.add(e);
      const p = this.mesh(new T.SphereGeometry(0.022, 6, 4), pupil); p.position.set(d * 0.085, 0.22, 0.415); fly.add(p);
      const shape = new T.Shape(); shape.moveTo(0, 0.1); shape.quadraticCurveTo(0.55, 0.35, 1.15, 0.05); shape.lineTo(0.5, -0.18); shape.lineTo(0, -0.12);
      const wing = this.mesh(new T.ShapeGeometry(shape), this.mat('wing', () => new T.MeshStandardMaterial({ color: '#7b4fa3', side: T.DoubleSide, roughness: 0.8 })));
      wing.rotation.x = -0.35; const pivot = new T.Group(); pivot.scale.x = d; pivot.add(wing); pivot.position.x = d * 0.12; fly.add(pivot);
      g.userData[d] = pivot;
    }
    return g;
  }
  #boulder() {
    const T = this.T, g = new T.Group();
    const rock = this.mesh(this.rockGeo(21, 0.72, 1.35, 0.6), this.std('#8f8b86', { flatShading: true }), { receive: true }); g.add(rock);
    const moss = this.mesh(new T.SphereGeometry(1, 10, 6), this.std('#5d9a4a')); moss.scale.set(0.32, 0.08, 0.28); moss.position.set(0.05, 1.38, 0); g.add(moss);
    const small = this.mesh(this.rockGeo(4, 0.3, 0.25, 0.3), this.std('#6f6b66', { flatShading: true })); small.position.set(0.6, 0, 0.35); g.add(small);
    return g;
  }
  #trike() {
    const T = this.T, g = new T.Group(), skin = this.std('#c96a2c'), frillM = this.std('#a14f1e'), face = this.std('#e27f3a'), horn = this.std('#f3e6c8', { roughness: 0.5 });
    const body = this.mesh(new T.SphereGeometry(1, 20, 14), skin); body.scale.set(0.7, 0.45, 0.95); body.position.set(0, 0.78, -0.35); g.add(body);
    g.userData.legs = [];
    for (const [x, z] of [[-0.42, 0.15], [0.42, 0.15], [-0.42, -0.8], [0.42, -0.8]]) { const l = this.mesh(new T.CylinderGeometry(0.12, 0.1, 0.6, 10), skin); l.position.set(x, 0.3, z); g.add(l); g.userData.legs.push(l); }
    const frill = this.mesh(new T.CylinderGeometry(0.62, 0.62, 0.08, 28, 1, false, -Math.PI / 2, Math.PI), frillM); frill.rotation.x = Math.PI / 2 - 0.25; frill.rotation.y = Math.PI; frill.position.set(0, 1.05, 0.2); g.add(frill);
    for (let i = -3; i <= 3; i++) { const a = (i + 3) / 6 * Math.PI, s = this.mesh(new T.SphereGeometry(0.06, 8, 6), this.std('#ffd08a')); s.position.set(Math.cos(a) * 0.6, 1.05 + Math.sin(a) * 0.58, 0.2 - Math.sin(a) * 0.15); g.add(s); }
    const head = this.mesh(new T.SphereGeometry(1, 18, 12), face); head.scale.set(0.32, 0.36, 0.38); head.position.set(0, 0.95, 0.45); g.add(head);
    const beak = this.mesh(new T.ConeGeometry(0.12, 0.3, 10), frillM); beak.rotation.x = Math.PI / 2 + 0.6; beak.position.set(0, 0.7, 0.78); g.add(beak);
    for (const d of [-1, 1]) { const h = this.mesh(new T.ConeGeometry(0.06, 0.55, 10), horn); h.position.set(d * 0.15, 1.3, 0.62); h.rotation.x = 0.9; h.rotation.z = -d * 0.15; g.add(h); }
    const nose = this.mesh(new T.ConeGeometry(0.05, 0.22, 8), horn); nose.position.set(0, 0.95, 0.85); nose.rotation.x = 1.1; g.add(nose);
    const eyeM = this.mat('eyeW', () => new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })), pupil = this.std('#2a1a12');
    for (const d of [-1, 1]) {
      const e = this.mesh(new T.SphereGeometry(0.075, 10, 8), eyeM); e.position.set(d * 0.15, 1.05, 0.76); g.add(e);
      const p = this.mesh(new T.SphereGeometry(0.04, 8, 6), pupil); p.position.set(d * 0.15, 1.06, 0.825); g.add(p);
    }
    return g;
  }
  #tok(val) {
    const T = this.T, g = new T.Group(), s = String(val);
    let tex = this.tokTex.get(s);
    if (!tex) {
      tex = canvasTex(T, 256, 256, (c, w, h) => {
        c.fillStyle = '#efe4cf'; c.fillRect(0, 0, w, h);
        c.font = `800 ${s.length > 2 ? 120 : 170}px "Baloo 2",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 14; c.strokeStyle = '#ffffff'; c.strokeText(s, w / 2, h / 2 + 12); c.fillStyle = '#2a1a12'; c.fillText(s, w / 2, h / 2 + 12);
      });
      this.tokTex.set(s, tex);
    }
    const stone = this.mesh(this.geos.tok ||= this.rockGeo(9, 0.42, 0.42, 0.16, false), this.std('#b8ad98', { flatShading: true }));
    g.add(stone);
    const face = new T.Mesh(this.geos.tokFace ||= new T.CircleGeometry(0.33, 32), new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
    face.position.z = 0.17; g.add(face);
    g.position.y = TOK_R;
    const wrap = new T.Group(); wrap.add(g); wrap.userData.float = g;
    return wrap;
  }

  // ---------- the player ----------
  #player() {
    const T = this.T, c = this.look = avatarColors(), u = 0.33;
    const skin = new T.MeshStandardMaterial({ color: c.skin, roughness: 0.7 }), hair = new T.MeshStandardMaterial({ color: c.hair, roughness: 0.9 });
    const shoe = new T.MeshStandardMaterial({ color: c.shoes, roughness: 0.9 });
    const furTex = canvasTex(T, 256, 128, (x, w, h) => { const r = seeded(2); x.fillStyle = c.outfit; x.fillRect(0, 0, w, h); x.fillStyle = c.spots; for (let i = 0; i < 18; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 8 + r() * 6, 6 + r() * 4, r() * 3, 0, TAU); x.fill(); } });
    const fur = new T.MeshStandardMaterial({ map: furTex, roughness: 0.95 });
    this.pm = { skin, hair, fur };
    const P = this.player = new T.Group(); this.scene.add(P);
    const body = this.pbody = new T.Group(); P.add(body);
    // legs pivot at the hips and swing forward/back like real running
    const legGeo = new T.CapsuleGeometry(u * 0.17, u * 0.85, 4, 10);
    this.legs = [-1, 1].map(d => {
      const pivot = new T.Group(); pivot.position.set(d * u * 0.3, u * 1.25, 0);
      const leg = this.mesh(legGeo, skin); leg.position.y = -u * 0.6; pivot.add(leg);
      const foot = this.mesh(new T.SphereGeometry(1, 10, 8), shoe); foot.scale.set(u * 0.24, u * 0.13, u * 0.32); foot.position.set(0, -u * 1.2, u * 0.08); pivot.add(foot);
      body.add(pivot); return pivot;
    });
    const tunic = this.mesh(new T.CylinderGeometry(u * 0.6, u * 0.75, u * 1.5, 20, 1), fur); tunic.scale.z = 0.72; tunic.position.y = u * 1.72; body.add(tunic);
    const strap = this.mesh(new T.TorusGeometry(u * 0.62, u * 0.06, 6, 20, Math.PI), fur); strap.position.set(0, u * 2.42, 0); strap.rotation.set(0, Math.PI / 2, 0.5); strap.scale.set(1, 0.6, 0.72); body.add(strap);
    const armGeo = new T.CapsuleGeometry(u * 0.14, u * 0.7, 4, 10);
    this.arms = [-1, 1].map(d => {
      const pivot = new T.Group(); pivot.position.set(d * u * 0.68, u * 2.3, 0);
      const arm = this.mesh(armGeo, skin); arm.position.y = -u * 0.45; pivot.add(arm);
      const hand = this.mesh(new T.SphereGeometry(u * 0.16, 10, 8), skin); hand.position.y = -u * 0.92; pivot.add(hand);
      body.add(pivot); return pivot;
    });
    const head = this.head = new T.Group(); head.position.y = u * 2.95; body.add(head);
    head.add(this.mesh(new T.SphereGeometry(u * 0.55, 20, 16), skin));
    for (const d of [-1, 1]) { const ear = this.mesh(new T.SphereGeometry(u * 0.13, 8, 6), skin); ear.position.set(d * u * 0.55, 0, 0); head.add(ear); }
    // face (looking forward, away from the camera; seen when he turns between lanes)
    const eye = new T.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.4 });
    for (const d of [-1, 1]) { const e = this.mesh(new T.SphereGeometry(u * 0.07, 8, 6), eye); e.position.set(d * u * 0.2, u * 0.05, -u * 0.5); head.add(e); }
    // messy hair: a cap plus tufts
    const cap = this.mesh(new T.SphereGeometry(u * 0.6, 20, 14, 0, TAU, 0, Math.PI * 0.62), hair); cap.rotation.x = 0.35; head.add(cap);
    const rr = seeded(4);
    for (let i = 0; i < 14; i++) { const a = rr() * TAU, b = 0.2 + rr() * 1.1, t = this.mesh(new T.SphereGeometry(u * (0.14 + rr() * 0.08), 8, 6), hair); t.position.set(Math.sin(b) * Math.cos(a) * u * 0.56, Math.cos(b) * u * 0.56, Math.sin(b) * Math.sin(a) * u * 0.56 + u * 0.06); head.add(t); }
    // the bone in his hair
    const bone = new T.Group(), boneM = new T.MeshStandardMaterial({ color: '#f5efe0', roughness: 0.5 });
    bone.add(this.mesh(new T.CylinderGeometry(u * 0.05, u * 0.05, u * 0.8, 8), boneM)); bone.children[0].rotation.z = Math.PI / 2;
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) { const k = this.mesh(new T.SphereGeometry(u * 0.08, 8, 6), boneM); k.position.set(dx * u * 0.42, dy * u * 0.06, 0); bone.add(k); }
    bone.position.set(0, u * 0.55, 0.05); bone.rotation.z = -0.25; head.add(bone);
    // forward roll: a tucked fur ball with head, hands and feet going round it
    const ball = this.ball = new T.Group(); ball.visible = false; P.add(ball);
    const spin = this.spin = new T.Group(); ball.add(spin);
    spin.add(this.mesh(new T.SphereGeometry(1, 24, 18), fur));
    const bh = this.mesh(new T.SphereGeometry(0.55 / 1.2, 14, 10), hair); bh.position.set(0, 0.95, 0); spin.add(bh); this.ballHead = bh;
    for (const d of [-1, 1]) {
      const h = this.mesh(new T.SphereGeometry(0.17 / 1.2, 8, 6), skin); h.position.set(d * 0.82, Math.cos(0.55 * Math.PI) * 0.82, -Math.sin(0.55 * Math.PI) * 0.82); spin.add(h);
      const f = this.mesh(new T.SphereGeometry(1, 8, 6), shoe); f.scale.set(0.2, 0.12, 0.28); f.position.set(d * 0.34, -0.95, 0); spin.add(f);
    }
    // soft contact shadow under him (in addition to the real one) so jumps read well
    const blob = this.blobTex = canvasTex(T, 64, 64, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#000000aa'); g.addColorStop(1, '#00000000'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
    this.blob = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.scene.add(this.blob);
  }

  #updatePlayer(G, time) {
    const u = 0.33, P = this.player, air = G.py > 0, duck = (G.duck > 0 || G.duckHold) && !air, run = G.state === 'run' && !air && !duck;
    P.position.set(G.px, G.py, 0);
    P.visible = !(G.inv > 0 && Math.floor(time * 12) % 2);
    const lean = Math.max(-0.35, Math.min(0.35, (G.lane * 1.5 - G.px) * 0.4));
    this.blob.position.set(G.px, 0.02, 0); const bs = 0.9 / (1 + G.py * 0.5); this.blob.scale.set(bs, bs * 0.8, 1);
    this.pbody.visible = !duck; this.ball.visible = duck;
    if (duck) {
      const tk = Math.min(1, (G.rollT || 0) / 0.12), R = u * (1.6 - 0.65 * tk);
      this.ball.position.y = R; this.ball.scale.setScalar(R); this.ball.rotation.z = -lean * 0.5;
      this.spin.rotation.x = -(G.roll || 0);
      return;
    }
    const s = Math.sin(G.ph), c = Math.cos(G.ph), sq = G.land > 0 ? 1 - G.land * 1.6 : air ? 1.06 : 1;
    const b = this.pbody;
    b.position.y = run ? Math.abs(s) * u * 0.15 : 0;
    b.rotation.z = -lean; b.rotation.y = lean * 0.8; b.rotation.x = run ? -0.12 : 0;
    b.scale.set(2 - sq, sq, 2 - sq);
    if (air) {
      for (const [i, l] of this.legs.entries()) l.rotation.x = i ? -0.9 : -0.5;
      for (const [i, a] of this.arms.entries()) { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * 2.5; }
    } else {
      const k = run ? 0.9 : 0.25;
      this.legs[0].rotation.x = s * k; this.legs[1].rotation.x = -s * k;
      this.arms[0].rotation.x = -c * k * 0.9; this.arms[1].rotation.x = c * k * 0.9;
      this.arms[0].rotation.z = -0.25; this.arms[1].rotation.z = 0.25;
    }
    this.head.rotation.z = Math.sin(time * 3) * 0.04;
  }

  // ---------- how items arrive (only looks: the rules still use lane and z) ----------
  /** Mission stones always end up resting on the ground, but each row arrives its own way:
   *  falling from the sky and bouncing, hopping along, rolling in from the side, or popping up out of the ground. */
  #tokMotion(o, st, v, time) {
    const style = o._arrive ||= ['drop', 'hop', 'roll', 'rise'][((o.row ?? Math.floor(Math.random() * 4)) % 4 + 4) % 4];
    const d = Math.max(0, v.FAR - o.z);   // distance travelled since it appeared
    let y = TOK_R, x = 0, rz = 0, sq = 1;
    if (style === 'drop') {
      const fall = 24 - d;
      if (fall > 0) y += fall * fall * 0.03;
      else { const b = -fall; const k = Math.max(0, 1 - b / 9); y += Math.abs(Math.sin(b * 0.9)) * 0.9 * k * k; if (b < 0.6) sq = 0.78 + b * 0.36; }
      rz = fall > 0 ? fall * 0.08 : 0;
    } else if (style === 'hop') {
      const k = Math.min(1, Math.max(0, (o.z - 4) / 10));          // the hops calm down before reaching the runner
      const ph = d * 1.15 + (o.lane || 0); y += Math.abs(Math.sin(ph)) * 0.85 * k;
      if (Math.abs(Math.sin(ph)) < 0.15 && k > 0) sq = 0.85;
    } else if (style === 'roll') {
      const k = Math.max(0, 1 - d / 24), side = (o.lane || 0) === 0 ? (o.row % 2 ? 1 : -1) : Math.sign(o.lane);
      x = side * 5 * k * k; rz = -x / TOK_R;                          // rolls in from outside the track and stops upright
    } else {
      const k = Math.min(1, Math.max(0, (d - 12) / 10));
      y = TOK_R * (2.2 * k - 1.2); if (k > 0.9 && k < 1) sq = 1.12;     // comes up out of the ground
      st.visible = k > 0;
    }
    st.position.set(x, y, 0); st.rotation.set(0, Math.sin(time * 1.5 + o.z) * 0.12, rz); st.scale.set(2 - sq, sq, 1);
  }

  /** Eggs sit on the ground: some just wobble, some hop in place, some rock back and forth. */
  #eggMotion(o, e, time) {
    const style = o._arrive ||= Math.floor(o.z * 7) % 3;
    const ph = time * 5 + o.z;
    e.position.y = EGG_H + (style === 1 ? Math.max(0, Math.sin(ph)) * 0.32 : 0);
    e.rotation.set(style === 2 ? Math.sin(time * 3 + o.z) * 0.45 : 0, o.z, Math.sin(ph * 0.8) * (style === 0 ? 0.22 : 0.08));
  }

  /** Shrinks and fades the contact spot while the item is up in the air. */
  #lift(g, h, x = 0) { const b = g.userData.blob, [w, d] = g.userData.blobW, k = 1 / (1 + Math.max(0, h) * 0.8); b.scale.set(w * k, d * k, 1); b.position.x = x; b.material.opacity = 0.75; b.visible = h < 6; }

  /** Soft dark spot on the ground under an item, so it reads as touching the floor. */
  #contact(g, w, d = w) {
    const m = new this.T.Mesh(this.geos.blob ||= new this.T.PlaneGeometry(1, 1), this.mat('blob', () => new this.T.MeshBasicMaterial({ map: this.blobTex, transparent: true, depthWrite: false, opacity: 0.75 })));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.scale.set(w, d, 1); m.renderOrder = 1; g.add(m); g.userData.blob = m; g.userData.blobW = [w, d]; return m;
  }

  // ---------- per frame ----------
  #sync(map, list, make, update) {
    const seen = new Set();
    for (const o of list) {
      let e = map.get(o);
      const key = make.key(o);
      if (e && e.key !== key) { this.scene.remove(e.g); e = null; }
      if (!e) { e = { key, g: make.build(o) }; this.scene.add(e.g); map.set(o, e); }
      update(o, e.g); seen.add(o);
    }
    for (const [o, e] of map) if (!seen.has(o)) { this.scene.remove(e.g); map.delete(o); }
  }

  /** view = { W, H, HY, FX, FY, LW, PZ, ZOFF, FAR, sx, sy } from the 2D game (sx, sy = shake in px). */
  render(G, time, v) {
    const T = this.T, D = v.PZ + v.ZOFF, h = v.FY / v.FX, cam = this.camera, n = 0.1, f = 400;
    // camera = the 2D projection: eye at height h, D behind the player, principal point (W/2, HY)
    cam.position.set(0, h, D); cam.rotation.set(0, 0, 0); cam.updateMatrixWorld();
    const ppx = v.W / 2 + (v.sx || 0), ppy = v.HY + (v.sy || 0);
    cam.projectionMatrix.makePerspective(-ppx / v.FX * n, (v.W - ppx) / v.FX * n, ppy / v.FX * n, (ppy - v.H) / v.FX * n, n, f);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

    // far backdrop placed from screen fractions, exactly like the 2D drawing
    const toX = (fx, dist) => (fx * v.W - v.W / 2) / v.FX * dist, toY = (fy, dist) => h + (v.HY - fy * v.H) / v.FX * dist;
    const half = v.W / 2 / v.FX;
    for (const r of this.ridges) { const d = r.userData.dist; r.position.set(0, h, -d + D); r.scale.set(half * d * 1.2, v.H / v.FX * d, 1); }
    const sd = 160; this.sunSprite.position.set(toX(0.7, sd), toY(0.42 * v.HY / v.H, sd), -sd + D); this.sunSprite.scale.setScalar(v.H * 0.42 / v.FX * sd);
    for (const vo of this.volcanoes) {
      const d = 130, w = vo.vw * v.W / v.FX * d, top = vo.vh * v.H / v.FX * d;
      vo.g.position.set(toX(vo.vx, d), h - 0.2, -d + D); vo.g.scale.set(w, top, w * 0.4);
      vo.puffs.forEach((p, i) => { const k = (time * 0.12 + i / vo.puffs.length) % 1; p.position.set((Math.sin(k * 5 + i) * 0.02 + k * 0.05) * v.H / v.FX * d / w, 1 + k * 0.16 * v.H / v.FX * d / top, 0); const s = (0.03 + k * 0.07) * v.H / v.FX * d; p.scale.set(s / w, s / top, 1); p.material.opacity = 0.55 * (1 - k); });
    }
    this.flyers.forEach((fl, i) => {
      const d = 90, px = ((time * (30 + i * 9) / v.W + i * 0.45) % 1.4) - 0.2, py = (v.HY * (0.18 + i * 0.12) + Math.sin(time + i) * 8) / v.H;
      fl.position.set(toX(px, d), toY(py, d), -d + D); const s = v.H * (0.036 - i * 0.006) / v.FX * d; fl.scale.setScalar(s);
      const flap = Math.sin(time * 6 + i) * 0.5; fl.userData[-1].rotation.z = flap; fl.userData[1].rotation.z = -flap;
      fl.userData[-1].position.y = fl.userData[1].position.y = 0;
    });

    // ground scrolls under the runner
    this.grassTex.offset.y = (G.dist / 4) % 1;
    this.pathTex.offset.y = (G.dist / (this.pathLen / 12)) % 1;
    const near = -v.PZ - 1.5, off = G.dist % 1.6, dm = this.dummy;
    let i = 0;
    for (let z = v.FAR - off; z > near && i < 79; z -= 1.6) for (const lx of [-v.LW / 2, v.LW / 2]) {
      dm.position.set(lx, 0.02, -z); dm.rotation.set(0, z * 1.7, 0); dm.scale.set(0.13, 0.06, 0.1); dm.updateMatrix(); this.stones.setMatrixAt(i++, dm.matrix);
    }
    this.stones.count = i; this.stones.instanceMatrix.needsUpdate = true;
    i = 0;
    for (const p of G.peb || []) { if (p.z > v.FAR) continue; dm.position.set(p.x, 0.012, -p.z); dm.rotation.set(0, p.x * 3, 0); dm.scale.set(p.r * 1.6, p.r * 0.5, p.r * 1.2); dm.updateMatrix(); this.pebbles.setMatrixAt(i++, dm.matrix); }
    this.pebbles.count = i; this.pebbles.instanceMatrix.needsUpdate = true;

    // scenery beside the track
    const tpl = this.templates;
    this.#sync(this.scenMap, (G.scen || []).filter(s => s.z <= v.FAR + 2), {
      key: s => s.kind + s.side,
      build: s => {
        const g = tpl[s.kind].clone();
        if (s.kind === 'palm') g.scale.x = s.side; else if (s.kind === 'brachio') g.scale.x = -s.side; else g.rotation.y = (s.ph || 0) * 0.5;
        g.userData.legs = g.children.filter(c => c.name === 'leg');
        return g;
      }
    }, (s, g) => {
      g.position.set(s.side * s.x, 0, -s.z); const k = s.s; g.scale.set(Math.sign(g.scale.x || 1) * k, k, k);
      if (s.kind === 'palm') { const cr = g.getObjectByName('crown'); if (cr) cr.rotation.z = Math.sin(time * 1.5 + s.ph) * 0.06; }
      if (s.kind === 'brachio') { (g.userData.legs || []).forEach((l, j) => { l.position.y = 0.65 + Math.max(0, Math.sin(time * 2 + s.ph) * (j % 2 ? 1 : -1)) * 0.1; }); }
    });

    // obstacles
    const obs = (G.obs || []).filter(o => this.handles(o) && !((o.t === 'coin' || o.t === 'tok') && o.done) && o.z <= v.FAR + 2);
    this.#sync(this.obsMap, obs, {
      key: o => o.t + (o.v || '') + (o.t === 'tok' ? String(o.val) : ''),
      build: o => {
        const g = o.t === 'coin' ? tpl.coin() : o.t === 'low' ? tpl.low() : o.t === 'high' ? tpl.high() : o.t === 'tok' ? this.#tok(o.val) : o.v === 'rock' ? tpl.rock2() : tpl.trike();
        const [w, d] = { coin: [0.5, 0.45], low: [1.7, 0.75], high: [1.1, 0.6], tok: [1.05, 0.55], box: [1.8, 1.6] }[o.t] || [1, 1];
        this.#contact(g, w, d); return g;
      }
    }, (o, g) => {
      g.position.set(o.lane * v.LW, 0, -o.z);
      if (o.t === 'coin') { this.#eggMotion(o, g.children[0], time); this.#lift(g, g.children[0].position.y - EGG_H); }
      else if (o.t === 'high') { const fl = g.getObjectByName('fly'); fl.position.y = 1.35 + Math.sin(time * 3 + o.z) * 0.05; const flap = Math.sin(time * 9 + o.z) * 0.6; g.userData[-1].rotation.z = flap; g.userData[1].rotation.z = -flap; }
      else if (o.t === 'tok') { const st = g.userData.float; this.#tokMotion(o, st, v, time); this.#lift(g, st.visible ? st.position.y - TOK_R : 9, st.position.x); }
      else if (o.v === 'trike') { (g.userData.legs || []).forEach((l, j) => { l.position.y = 0.3 + Math.max(0, Math.sin(time * 7 + j * 1.6)) * 0.05; }); g.rotation.y = Math.sin(time * 2 + o.z) * 0.06; }
    });

    this.#updatePlayer(G, time);
    this.renderer.render(this.scene, cam);
  }
}
