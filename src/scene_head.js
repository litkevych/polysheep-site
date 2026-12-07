performance.mark('ps:head-start');
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

window.__preload && window.__preload(55);
const T = THREE;
const canvas = document.getElementById('c');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = innerWidth < 700;
let lowEnd = ((navigator.hardwareConcurrency || 8) <= 4 && small) || (navigator.deviceMemory && navigator.deviceMemory <= 2);

const renderer = new T.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
let dpr = Math.min(devicePixelRatio, lowEnd ? 1 : small ? 1.5 : 1.25);
renderer.setPixelRatio(dpr);
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = .95;
renderer.shadowMap.enabled = !lowEnd;
renderer.shadowMap.type = T.PCFSoftShadowMap;

const scene = new T.Scene();
scene.background = new T.Color('#0a0916');
scene.fog = new T.FogExp2(0x0b0a1c, .034);
const pmrem = new T.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .1;
const camera = new T.PerspectiveCamera(36, 1, .1, 700);

let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- light ----------
scene.add(new T.HemisphereLight(0x7d6cff, 0x0a0916, .22));
const key = new T.DirectionalLight(0xffd6c2, 1.35);
key.position.set(-5, 9, 8); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 30 });
key.shadow.bias = -.0008; key.shadow.normalBias = .02;
scene.add(key);
const rim = new T.DirectionalLight(0x8a70ff, 2.6); rim.position.set(4, 5, -8); scene.add(rim);
const rim2 = new T.DirectionalLight(0xff9e7a, 1.2); rim2.position.set(-8, 3, -6); scene.add(rim2);
const cursorLight = new T.PointLight(0xb9a8ff, 0, 7, 2); scene.add(cursorLight);

// ---------- sky ----------
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(160,140,255,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
})();
const sprite = (color, s, o = 1) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, fog: false })); m.scale.set(s, s, 1); return m; };
const moon = new T.Mesh(new T.IcosahedronGeometry(11, 1), new T.MeshBasicMaterial({ color: new T.Color(2.1, 2, 2.6), fog: false }));
moon.position.set(-70, 58, -210); scene.add(moon);
const moonGlow = sprite(0x9b85ff, 130, .5); moonGlow.position.copy(moon.position); scene.add(moonGlow);
{
  const n = 1800, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = rnd() * Math.PI * 2, ph = rnd() * 1.25, r = 340; p[i * 3] = Math.cos(th) * Math.sin(ph) * r; p[i * 3 + 1] = Math.cos(ph) * r * .8 + 20; p[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * r - 80; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xe8e2ff, size: 1.3, sizeAttenuation: true, fog: false, transparent: true, opacity: .8 })));
}

// ---------- the felt sheep model (Blender, meshopt) ----------
const SHEEP = await (async () => { try { const bin = Uint8Array.from(atob('SHEEP_GLB_B64'), c => c.charCodeAt(0)).buffer; const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); const g = await l.parseAsync(bin, ''); return g.scene; } catch (e) { console.warn('sheep glb', e); return null; } })();
// ---------- terrain with a lake at the hero ----------
const HERO = new T.Vector3(0, 0, 0), FLOCK = new T.Vector3(-11, 0, -34), PRICE = new T.Vector3(-5.9, 0, -86.6), LAKE = 10;
const height = (x, z) => {
  let h = Math.sin(x * .16) * 1.7 + Math.cos(z * .11 + x * .05) * 2.1 + Math.sin((x + z) * .31) * .6 + Math.max(0, Math.abs(x) - 9) * .42;
  const dl = Math.hypot(x, z * 1.15);
  h = h * ss(4, 9.5, Math.hypot(x - FLOCK.x, z - FLOCK.z)) * ss(3.5, 8.5, Math.hypot(x - PRICE.x, z - PRICE.z));
  const shore = ss(LAKE - 1, LAKE + 5, dl);
  return -.6 * (1 - shore) + (h + .4) * shore - .02;
};
{
  const geo = new T.PlaneGeometry(220, 280, 88, 112); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -80);
  const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + (rnd() - .5) * 1.3, z = pa.getZ(i) + (rnd() - .5) * 1.3; pa.setXYZ(i, x, height(x, z) + (rnd() - .5) * .3 * ss(LAKE, LAKE + 4, Math.hypot(x, z)), z); }
  const tg = geo.toNonIndexed(); tg.computeVertexNormals();
  const tp = tg.attributes.position, cols = new Float32Array(tp.count * 3);
  const lo = new T.Color('#0a0815'), hi = new T.Color('#2a244e'), snow = new T.Color('#a7a1d0'), snow2 = new T.Color('#867fb6'), c = new T.Color(), tn = tg.attributes.normal;
  for (let i = 0; i < tp.count; i += 3) {
    const y = (tp.getY(i) + tp.getY(i + 1) + tp.getY(i + 2)) / 3, x = (tp.getX(i) + tp.getX(i + 1) + tp.getX(i + 2)) / 3, z = (tp.getZ(i) + tp.getZ(i + 1) + tp.getZ(i + 2)) / 3;
    c.copy(lo).lerp(hi, Math.min(1, Math.max(0, (y + 1) / 6)) * .85 + rnd() * .15);
    const flat = tn.getY(i), shore = Math.hypot(x, z * 1.15) > LAKE + 1.5 && Math.hypot(x - FLOCK.x, z - FLOCK.z) > 10;
    const sn = shore ? Math.min(1, Math.max(0, (y - .8) * .5 + (flat - .93) * 5 + Math.sin(x * .7 + z * .4) * .35 + (rnd() - .5) * .5)) : 0;
    for (let k = 0; k < 3; k++) c.toArray(cols, (i + k) * 3);
  }
  tg.setAttribute('color', new T.BufferAttribute(cols, 3));
  const ground = new T.Mesh(tg, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 }));
  ground.receiveShadow = true; scene.add(ground);
}
// mirror lake
let mirror;
if (!lowEnd) {
  mirror = new Reflector(new T.CircleGeometry(LAKE + 3, 64), { clipBias: .003, textureWidth: Math.round(innerWidth * dpr * .38), textureHeight: Math.round(innerHeight * dpr * .38), color: 0x6f6a94 });
} else {
  mirror = new T.Mesh(new T.CircleGeometry(LAKE + 3, 48), new T.MeshStandardMaterial({ color: 0x12102a, metalness: .9, roughness: .25 }));
}
mirror.rotation.x = -Math.PI / 2; mirror.position.y = -.08; mirror.scale.set(1, .87, 1); scene.add(mirror);
const tint = new T.Mesh(new T.CircleGeometry(LAKE + 3, 64), new T.MeshBasicMaterial({ color: 0x0a0916, transparent: true, opacity: .28, depthWrite: false }));
tint.rotation.x = -Math.PI / 2; tint.position.y = -.07; tint.scale.copy(mirror.scale); scene.add(tint);
// ripples
const ripples = [0, 1, 2].map(i => { const r = new T.Mesh(new T.RingGeometry(1, 1.03, 72), new T.MeshBasicMaterial({ color: new T.Color(.9, .75, 2.2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = -.05; r.userData.o = i / 3; scene.add(r); return r; });
// island
{
  const mRock = new T.MeshStandardMaterial({ color: 0x2a2546, flatShading: true, roughness: .9 });
  const isl = new T.Mesh(new T.CylinderGeometry(1.9, 2.3, .7, 7), mRock); isl.position.y = -.1; isl.receiveShadow = true; isl.castShadow = true; scene.add(isl);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd(), r = 2.1 + rnd() * .6; const s = new T.Mesh(new T.DodecahedronGeometry(.2 + rnd() * .35, 0), mRock); s.position.set(Math.cos(a) * r, -.05, Math.sin(a) * r); s.rotation.set(rnd() * 3, rnd() * 3, 0); s.castShadow = true; scene.add(s); }
}
// side mountains framing the lake
{
  const mM = new T.MeshStandardMaterial({ color: 0x17132e, flatShading: true, roughness: .95 });
  const mS = new T.MeshStandardMaterial({ color: 0x3a3170, flatShading: true, roughness: .8, emissive: 0x1d1650, emissiveIntensity: .3 });
  [[-19, -9, 9, 13], [-27, -22, 13, 19], [-16, -26, 7, 10], [20, -8, 9, 12], [28, -20, 14, 20], [17, -28, 7, 11]].forEach(([x, z, r, h]) => {
    const g = new T.Group(); g.position.set(x, height(x, z) - .5, z);
    const m = new T.Mesh(jitG(new T.ConeGeometry(r, h, 7, 3), .6), mM); m.position.y = h / 2; m.castShadow = false; g.add(m);
    const cap = new T.Mesh(jitG(new T.ConeGeometry(r * .46, h * .44, 7, 2), .25), mS); cap.position.y = h * .785; g.add(cap);
    g.rotation.y = rnd() * 3; scene.add(g);
  });
}
function jitG(g, a) { const p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; if (!m.has(k)) m.set(k, [(rnd() - .5) * a, (rnd() - .5) * a * .5, (rnd() - .5) * a]); const d = m.get(k); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]); } g.computeVertexNormals(); return g; }
// trees and flowers away from the lake
const camPath = [[-4, -46], [3, -58], [6, -74], [-3, -32], [-1, -22], [-1, -30]];
const okSpot = (x, z) => camPath.every(([cx, cz]) => Math.hypot(x - cx, z - cz) > 8) && Math.hypot(x, z) > LAKE + 3 && Math.hypot(x - FLOCK.x, z - FLOCK.z) > 7 && Math.hypot(x - PRICE.x, z - PRICE.z) > 7 && !(x > -20 && x < 6 && z > -32 && z < 16 && Math.abs(x + 3) < 8);
{
  const spots = [];
  for (let i = 0; i < 900 && spots.length < 130; i++) { const x = (rnd() - .5) * 78, z = 14 - rnd() * 134; if (okSpot(x, z)) spots.push([x, z, .7 + rnd() * 1.2]); }
  const tierG = jitG(new T.ConeGeometry(1, 1, 8, 2), .06), snowG = jitG(new T.ConeGeometry(1, 1, 8, 1), .05), trunkG = new T.CylinderGeometry(.08, .12, .7, 6);
  const tiers = [[.95, .82, 1.15], [1.55, .66, 1.0], [2.1, .5, .85], [2.6, .32, .7]];
  const imT = new T.InstancedMesh(tierG, new T.MeshStandardMaterial({ flatShading: true, roughness: .9 }), spots.length * 4);
  const imS = new T.InstancedMesh(snowG, new T.MeshStandardMaterial({ color: 0xe8e4ff, flatShading: true, roughness: .7, emissive: 0x241e5a, emissiveIntensity: .3 }), spots.length * 4);
  const imR = new T.InstancedMesh(trunkG, new T.MeshStandardMaterial({ color: 0x1a1428, flatShading: true }), spots.length);
  const ot = new T.Object3D(), tc = [new T.Color('#1b2347'), new T.Color('#222c58'), new T.Color('#191d3c')];
  spots.forEach(([x, z, sc], i) => {
    const gy = height(x, z) - .05, ry = rnd() * 6;
    ot.position.set(x, gy + .35 * sc, z); ot.rotation.set(0, ry, 0); ot.scale.setScalar(sc); ot.updateMatrix(); imR.setMatrixAt(i, ot.matrix);
    tiers.forEach(([yy, r, h], k) => {
      ot.position.set(x, gy + yy * sc, z); ot.rotation.set(0, ry + k * .7, 0); ot.scale.set(r * sc, h * sc, r * sc); ot.updateMatrix(); imT.setMatrixAt(i * 4 + k, ot.matrix); imT.setColorAt(i * 4 + k, tc[(i + k) % 3]);
      const top = k === 3; ot.position.set(x, gy + (yy + h * (top ? .28 : .16)) * sc, z); ot.scale.set(r * sc * (top ? .62 : .78), h * sc * (top ? .5 : .32), r * sc * (top ? .62 : .78)); ot.updateMatrix(); imS.setMatrixAt(i * 4 + k, ot.matrix);
    });
  });
  [imT, imR].forEach(m => { m.castShadow = true; m.receiveShadow = true; scene.add(m); });
  const n = 160, im = new T.InstancedMesh(new T.OctahedronGeometry(.045, 0), new T.MeshBasicMaterial({ color: 0xffffff }), n);
  const o = new T.Object3D(), cols = [new T.Color(1.8, .9, .6), new T.Color(.9, .75, 2.1), new T.Color(1.1, 1.05, 1)];
  for (let i = 0; i < n; i++) {
    const near = i < 70, a = rnd() * 6.28, r = near ? 2.5 + rnd() * 5 : 0;
    const x = near ? FLOCK.x + Math.cos(a) * r : (rnd() - .5) * 40, z = near ? FLOCK.z + Math.sin(a) * r : -14 - rnd() * 60;
    o.position.set(x, height(x, z) + .07, z); o.scale.setScalar(.6 + rnd()); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, cols[i % 3]);
  }
  scene.add(im);
}
