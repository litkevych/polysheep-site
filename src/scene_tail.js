
// ---------- actors ----------
const hero = makeSheep(); hero.position.set(0, .25, 0); scene.add(hero);
key.target.position.set(0, 1, 0); scene.add(key.target);
const halo = new T.Group(); halo.position.set(0, 1.75, -1.4); scene.add(halo);
const ringA = new T.Mesh(new T.TorusGeometry(2.35, .022, 8, 180), new T.MeshBasicMaterial({ color: new T.Color(1.1, .85, 3), transparent: true }));
const ringB = new T.Mesh(new T.TorusGeometry(2.75, .008, 6, 180), new T.MeshBasicMaterial({ color: new T.Color(1.8, 1, .8), transparent: true, opacity: .5 }));
halo.add(ringA, ringB);
const haloGlow = sprite(0x5b3ff0, 11, .4); haloGlow.position.set(0, 1.8, -2.4); scene.add(haloGlow);

const flock = [], props = [];
const flockCam = new T.Vector3(-1.2, 5.4, -22.2);
// the flock lives in two places: designer, frontend and 3D up the valley (the "flock" chapter),
// backend, SEO writer and QA beside the price list — each group faces its own camera
const priceCam = new T.Vector3(6, 10, -74);
[[FLOCK.clone().add(new T.Vector3(.2, 0, -.3)), flockCam, [0, 1, 2], 0x5b3ff0], [PRICE, priceCam, [3, 4, 5], 0x7b61ff]].forEach(([C, cam, ids, glow]) => {
  const u = new T.Vector3(cam.x - C.x, 0, cam.z - C.z).normalize(), v = new T.Vector3(-u.z, 0, u.x);
  ids.forEach((i, col) => {
    const s = makeSheep(i); s.scale.setScalar(.62);
    s.position.copy(C).addScaledVector(v, (col - 1) * 2.45).addScaledVector(u, col === 1 ? -.6 : .3);
    const d = new T.Vector3().subVectors(cam, s.position);
    s.rotation.y = Math.atan2(-d.z, d.x) + .35;
    scene.add(s); flock[i] = s;
    const pr = makeProp(i); pr.g.position.set(.9, 0, 1.75); pr.g.scale.setScalar(1.05); s.userData.workYaw = -.75; s.add(pr.g); s.updateMatrixWorld(true); pr.g.lookAt(cam.x, pr.g.getWorldPosition(new T.Vector3()).y, cam.z); props[i] = pr;
  });
  const fg = sprite(glow, 16, .25); fg.position.set(C.x, 2, C.z - 2); scene.add(fg);
});
// dust + fireflies
let dust;
{
  const n = small ? 500 : 1100, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (rnd() - .5) * 34; p[i * 3 + 1] = rnd() * 9; p[i * 3 + 2] = 6 - rnd() * 70; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  dust = new T.Points(g, new T.PointsMaterial({ color: new T.Color(1.3, 1.15, 2.2), size: .06, sizeAttenuation: true, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false }));
  scene.add(dust);
}
// snowfall around the camera
const snowN = small ? 700 : 1600, snowP = new Float32Array(snowN * 3), snowV = new Float32Array(snowN);
for (let i = 0; i < snowN; i++) { snowP[i * 3] = (rnd() - .5) * 44; snowP[i * 3 + 1] = rnd() * 18; snowP[i * 3 + 2] = (rnd() - .5) * 44; snowV[i] = .5 + rnd() * .9; }
const snowG = new T.BufferGeometry(); snowG.setAttribute('position', new T.BufferAttribute(snowP, 3));
const snowPts = new T.Points(snowG, new T.PointsMaterial({ map: glowTex, color: new T.Color(1.15, 1.12, 1.35), size: .17, sizeAttenuation: true, transparent: true, opacity: .9, depthWrite: false })); snowPts.frustumCulled = false; 
const flies = [];
for (let i = 0; i < 40; i++) {
  const near = i < 22, cx = near ? 0 : FLOCK.x, cz = near ? -3 : FLOCK.z;
  const f = sprite(i % 3 ? 0xffb08f : 0xb3a3ff, .28 + rnd() * .28, .9);
  f.userData = { cx: cx + (rnd() - .5) * 14, cz: cz - rnd() * 6, y: .6 + rnd() * 3.4, ph: rnd() * 6, sp: .2 + rnd() * .5, r: .6 + rnd() * 1.4 };
  scene.add(f); flies.push(f);
}
const shards = [];
const sg = new T.TetrahedronGeometry(.2);
const mShP = new T.MeshStandardMaterial({ color: 0xff9e7a, flatShading: true, emissive: 0xff6a3a, emissiveIntensity: .5 });
const mShV = new T.MeshStandardMaterial({ color: 0x9b85ff, flatShading: true, emissive: 0x5b3ff0, emissiveIntensity: .9 });
for (let i = 0; i < 0; i++) {
  const o = new T.Mesh(sg, rnd() < .5 ? mShP : mShV), z = 4 - rnd() * 110, x = (rnd() - .5) * 30;
  o.position.set(x, Math.max(height(x, z), 0) + 2.5 + rnd() * 7, z); o.scale.setScalar(.5 + rnd() * 1.4);
  o.userData = { sp: (rnd() - .5) * 1.2, ph: rnd() * 6, y: o.position.y }; scene.add(o); shards.push(o);
}
const burst = [];
for (let i = 0; i < 22; i++) { const o = new T.Mesh(sg, i % 2 ? mShP : mShV); o.visible = false; o.userData = { v: new T.Vector3(), life: 0 }; scene.add(o); burst.push(o); }

// ---------- yarn of light: glowing streams (Hubtown-style) ----------
const streams = [];
function makeStream(pts, col, lines = 22, spread = .28, nP = 260, speed = .045, tube = false) {
  const curve = new T.CatmullRomCurve3(pts.map(([x, y, z, lift = .45]) => new T.Vector3(x, y === null ? Math.max(height(x, z), -.1) + lift : y, z)), false, 'catmullrom', .4);
  const S = 360, P = curve.getSpacedPoints(S), side = [], up = new T.Vector3(0, 1, 0);
  for (let i = 0; i <= S; i++) { const tg = curve.getTangentAt(i / S); side.push(new T.Vector3().crossVectors(tg, up).normalize()); }
  const grp = new T.Group(); scene.add(grp);
  if (tube) { grp.add(new T.Mesh(new T.TubeGeometry(curve, 700, .03, 6, false), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(4.2) }))); grp.add(new T.Mesh(new T.TubeGeometry(curve, 700, .09, 8, false), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(1.4), transparent: true, opacity: .25, blending: T.AdditiveBlending, depthWrite: false }))); }
  for (let k = 0; k < lines; k++) {
    const a = (rnd() - .5) * 2, b = rnd() * 6, w = (rnd() - .5) * .5, arr = new Float32Array((S + 1) * 3);
    for (let i = 0; i <= S; i++) { const f = i / S, o = spread * (a + Math.sin(f * 9 + b) * .35) * (.35 + Math.sin(f * Math.PI) * .65); arr[i * 3] = P[i].x + side[i].x * o; arr[i * 3 + 1] = P[i].y + w * spread * .5 + Math.sin(f * 7 + b) * .04; arr[i * 3 + 2] = P[i].z + side[i].z * o; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(arr, 3));
    const core = Math.abs(a) < .35, c = new T.Color(col).multiplyScalar(core ? 3.4 : 1.3 + rnd() * .9);
    grp.add(new T.Line(g, new T.LineBasicMaterial({ color: c, transparent: true, opacity: core ? 1 : .45 + rnd() * .35, blending: T.AdditiveBlending, depthWrite: false })));
  }
  const pp = new Float32Array(nP * 3), pu = new Float32Array(nP), po = new Float32Array(nP * 2);
  for (let i = 0; i < nP; i++) { pu[i] = rnd(); po[i * 2] = (rnd() - .5) * spread * 2.2; po[i * 2 + 1] = (rnd() - .5) * spread * .6; }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const pts3 = new T.Points(pg, new T.PointsMaterial({ map: glowTex, color: new T.Color(col).multiplyScalar(3), size: .14, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts3.frustumCulled = false; grp.add(pts3);
  streams.push({ P, side, S, pp, pu, po, pg, nP, speed });
}
function flowStreams(dt) {
  streams.forEach(s => { for (let i = 0; i < s.nP; i++) { let u = s.pu[i] + s.speed * dt * (.6 + (i % 7) * .08); if (u > 1) u -= 1; s.pu[i] = u; const f = u * s.S, i0 = f | 0, i1 = Math.min(s.S, i0 + 1), k = f - i0, A = s.P[i0], Bp = s.P[i1], sd = s.side[i0], o = s.po[i * 2];
    s.pp[i * 3] = A.x + (Bp.x - A.x) * k + sd.x * o; s.pp[i * 3 + 1] = A.y + (Bp.y - A.y) * k + s.po[i * 2 + 1]; s.pp[i * 3 + 2] = A.z + (Bp.z - A.z) * k + sd.z * o; } s.pg.attributes.position.needsUpdate = true; });
}
makeStream([[.2, 1.6, -.6], [0, 1.2, -3.5], [-1.5, null, -9, .6], [-4, null, -15], [-7, null, -22], [-9.5, null, -28], [-11, null, -32.5]], 0x8a63ff, 24, .3, 260, .045, true);
makeStream([[.6, 1.5, .4], [3, 1.1, -2], [7, null, -6], [9, null, -16], [8, null, -30], [5, null, -44], [3, null, -56], [2, null, -64]], 0x4fd1ff, 20, .26, 240, .045, true);
makeStream([[-11, null, -35], [-9, null, -42], [-5, null, -50], [-1, null, -58], [1.5, null, -64]], 0xff9e7a, 16, .22, 180);
makeStream([[-34, null, -60], [-20, null, -70], [-8, null, -78], [6, null, -84], [22, null, -96], [34, null, -104]], 0x5b3ff0, 20, .5, 220, .03);
makeStream([[30, null, -40], [18, null, -52], [10, null, -66], [2, null, -74], [-10, null, -90], [-24, null, -112]], 0x7b61ff, 18, .4, 200, .03);
// ---------- glowing project cubes + a distant city of cubes ----------
const cubes = [];
{
  const mk3 = (x, z, s, y0 = 0) => { const g = new T.Group(); const gy = Math.max(height(x, z), 0); g.position.set(x, gy + s / 2 + y0, z);
    const box = new T.Mesh(new T.BoxGeometry(s, s, s), new T.MeshStandardMaterial({ color: 0x3a2ab0, emissive: 0x5b3ff0, emissiveIntensity: 1.1, transparent: true, opacity: .55, roughness: .3, depthWrite: false })); g.add(box);
    g.add(new T.LineSegments(new T.EdgesGeometry(box.geometry), new T.LineBasicMaterial({ color: new T.Color(1.6, 1.3, 3), transparent: true, opacity: .8 })));
    for (let i = 0; i < 6; i++) { const q = s * (.15 + rnd() * .25); const c = new T.Mesh(new T.BoxGeometry(q, q, q * .2), new T.MeshBasicMaterial({ color: new T.Color(1.2, 1, 2.6), transparent: true, opacity: .55 })); c.position.set((rnd() - .5) * s * .6, (rnd() - .5) * s * .6, s * .5 + .01); g.add(c); }
    g.rotation.y = rnd() * 1.2; g.userData = { y: g.position.y, ph: rnd() * 6 }; scene.add(g); cubes.push(g); };
  mk3(1, -66, 2.6); mk3(6.5, -70, 2.1); mk3(-4, -71, 1.6); mk3(10, -62, 1.3); mk3(-1.5, -60, 1.0);
  const n = small ? 160 : 360, im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 }), n);
  const o = new T.Object3D(), cs = [new T.Color(.9, .7, 2.4), new T.Color(.5, .45, 1.6), new T.Color(1.6, 1.1, 2.6), new T.Color(2.2, 1.2, .8)];
  for (let i = 0; i < n; i++) { const x = (rnd() - .5) * 110, z = -104 - rnd() * 40; const s = Math.hypot(x - FLOCK.x, z - FLOCK.z) < 8 || camPath.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 12) ? 0 : .12 + rnd() * rnd() * .55; o.position.set(x, Math.max(height(x, z), 0) + s / 2 + .05, z); o.rotation.y = rnd() * 3; o.scale.set(s, s * (1 + rnd()), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, cs[i % 4]); }
  scene.add(im);
}

// ---------- interaction pools ----------
const heroSphere = new T.Sphere(new T.Vector3(.4, 1.75, 0), 1.55);
const sparks = [];
for (let i = 0; i < 14; i++) { const sp = sprite(i % 2 ? 0xffb3a1 : 0xc9beff, .22 + rnd() * .18, 0); sp.userData = { life: 0, v: new T.Vector3() }; sp.visible = false; scene.add(sp); sparks.push(sp); }
let sparkAt = 0;
const wakes = [];
for (let i = 0; i < 10; i++) { const r = new T.Mesh(new T.RingGeometry(1, 1.05, 56), new T.MeshBasicMaterial({ color: new T.Color(1.1, .95, 2.4), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = .02; r.userData.life = 0; scene.add(r); wakes.push(r); }
let wakeAt = 0; const lastWake = new T.Vector3(99, 0, 99), waterPlane = new T.Plane(new T.Vector3(0, 1, 0), 0), wHit = new T.Vector3();
const stars = [];
for (let i = 0; i < 2; i++) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color: new T.Color(2.2, 2, 2.8), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; l.userData = { life: 0, p: new T.Vector3(), v: new T.Vector3() }; scene.add(l); stars.push(l); }
let nextStar = 4;
const tagEls = [...document.querySelectorAll('.tags span')];
let hoverFlock = null; const _tv = new T.Vector3(), _fs = new T.Sphere();

// ---------- intro: the sheep assembles from flying shards ----------
const parts = [];
hero.traverse(o => { if (o.isMesh) parts.push({ o, p: o.position.clone(), s: o.scale.clone(), r: o.rotation.clone(), d: new T.Vector3((rnd() - .5) * 9, rnd() * 6 + 1, (rnd() - .5) * 9), delay: rnd() * .7 }); });
let introAt = reduce ? -100 : Infinity;
parts.forEach(q => { if (!reduce) q.o.scale.setScalar(0); });
halo.scale.setScalar(reduce ? 1 : .001);
window.__intro = () => { introAt = clock; lidOpenAt = clock + .3; };
const easeOut = x => 1 - Math.pow(1 - x, 3);
function intro(t) {
  const k = t - introAt;
  if (k < 0 || k > 3) { if (k > 3 && !intro.done) { intro.done = true; parts.forEach(q => { q.o.position.copy(q.p); q.o.scale.copy(q.s); q.o.rotation.copy(q.r); }); halo.scale.setScalar(1); } return; }
  parts.forEach(q => {
    const x = Math.min(1, Math.max(0, (k - q.delay) / 1.5)), e = easeOut(x);
    q.o.position.set(q.p.x + q.d.x * (1 - e), q.p.y + q.d.y * (1 - e), q.p.z + q.d.z * (1 - e));
    q.o.scale.set(q.s.x * e, q.s.y * e, q.s.z * e);
    q.o.rotation.set(q.r.x + (1 - e) * 6, q.r.y + (1 - e) * 4, q.r.z);
  });
  halo.scale.setScalar(Math.max(.001, easeOut(Math.min(1, Math.max(0, (k - .9) / 1.4)))));
}

// ---------- post ----------
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera); composer.addPass(renderPass);
const bloom = new UnrealBloomPass(new T.Vector2(256, 256), .5, .55, .95);
bloom.enabled = !lowEnd; composer.addPass(bloom);
composer.addPass(new OutputPass());

scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.dithering = true; m.needsUpdate = true; }); });
// ---------- the desk: a cozy evening desk with a laptop whose screen shows the world ----------
const deskScene = new T.Scene(); deskScene.background = new T.Color(0x0a0915); deskScene.fog = new T.Fog(0x0a0915, 9, 22);
const deskCam = new T.PerspectiveCamera(34, innerWidth / innerHeight, .05, 60);
const worldRT = new T.WebGLRenderTarget(innerWidth < 700 ? 900 : 1100, innerWidth < 700 ? 562 : 688, { samples: 0, type: T.HalfFloatType });
const DM = {
  wood: new T.MeshStandardMaterial({ color: 0x3a281f, roughness: .62, metalness: .05 }),
  wall: new T.MeshStandardMaterial({ color: 0x17132b, roughness: .95 }),
  alu: new T.MeshStandardMaterial({ color: 0xa9a7b5, roughness: .32, metalness: .85 }),
  dark: new T.MeshStandardMaterial({ color: 0x15141a, roughness: .5, metalness: .2 }),
  key: new T.MeshStandardMaterial({ color: 0x1d1c22, roughness: .7 }),
  pot: new T.MeshStandardMaterial({ color: 0xd9d2c4, roughness: .8 }),
  leaf: new T.MeshStandardMaterial({ color: 0x2f5a3f, roughness: .7, flatShading: true }),
  mug: new T.MeshStandardMaterial({ color: 0x7b61ff, roughness: .45 }),
  shade: new T.MeshStandardMaterial({ color: 0xf2e6d4, roughness: .8, emissive: 0xffb27a, emissiveIntensity: .35, side: T.DoubleSide }),
};
const dmk = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; deskScene.add(o); return o; };
// room
dmk(new T.BoxGeometry(14, .3, 7), DM.wood, 0, -.15, 0);
const wall = dmk(new T.PlaneGeometry(30, 14), DM.wall, 0, 5, -3.6); wall.castShadow = false;
{ // window with the night sky and the moon
  const c = document.createElement('canvas'); c.width = 512; c.height = 360; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#120f2e'); g.addColorStop(1, '#2a2160'); x.fillStyle = g; x.fillRect(0, 0, 512, 360);
  for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(232,226,255,${.3 + rnd() * .7})`; x.fillRect(rnd() * 512, rnd() * 300, 1.5, 1.5); }
  const mg = x.createRadialGradient(370, 110, 0, 370, 110, 90); mg.addColorStop(0, 'rgba(245,242,235,1)'); mg.addColorStop(.42, 'rgba(245,242,235,1)'); mg.addColorStop(.46, 'rgba(180,165,255,.35)'); mg.addColorStop(1, 'rgba(120,100,255,0)'); x.fillStyle = mg; x.fillRect(250, 0, 260, 240);
  x.fillStyle = '#0d0b1d'; x.beginPath(); x.moveTo(0, 360); x.lineTo(0, 290); x.lineTo(90, 250); x.lineTo(180, 285); x.lineTo(300, 240); x.lineTo(420, 280); x.lineTo(512, 255); x.lineTo(512, 360); x.fill();
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  const win = new T.Mesh(new T.PlaneGeometry(3.6, 2.5), new T.MeshBasicMaterial({ map: tx, color: new T.Color(1.3, 1.3, 1.4) })); win.position.set(-3.4, 2.9, -3.55); deskScene.add(win);
  [[0, 1.3, 3.8, .08], [0, -1.3, 3.8, .08], [-1.85, 0, .08, 2.7], [1.85, 0, .08, 2.7], [0, 0, .05, 2.6], [0, 0, 3.7, .05]].forEach(([dx, dy, w, h]) => { const f = new T.Mesh(new T.BoxGeometry(w, h, .1), DM.dark); f.position.set(-3.4 + dx, 2.9 + dy, -3.5); deskScene.add(f); });
}
// lamp: warm light
const lamp = new T.Group(); lamp.position.set(-2.6, 0, -1.4); deskScene.add(lamp);
{ const base = new T.Mesh(new T.CylinderGeometry(.32, .38, .08, 24), DM.dark); base.position.y = .04; lamp.add(base);
  const arm = new T.Mesh(new T.CylinderGeometry(.03, .03, 2.1, 8), DM.dark); arm.position.set(.25, 1.05, 0); arm.rotation.z = -.22; lamp.add(arm);
  const sh = new T.Mesh(new T.ConeGeometry(.42, .5, 28, 1, true), DM.shade); sh.position.set(.55, 2.05, .1); sh.rotation.z = -.5; lamp.add(sh);
  const bulb = new T.Mesh(new T.SphereGeometry(.09, 12, 10), new T.MeshBasicMaterial({ color: new T.Color(3, 2.2, 1.4) })); bulb.position.set(.62, 1.92, .1); lamp.add(bulb); }
const lampLight = new T.PointLight(0xffb27a, 26, 12, 1.6); lampLight.position.set(-1.95, 1.85, -1.3); lampLight.castShadow = true; lampLight.shadow.mapSize.set(1024, 1024); lampLight.shadow.bias = -.002; lampLight.shadow.autoUpdate = false; lampLight.shadow.needsUpdate = true; deskScene.add(lampLight);
deskScene.add(new T.HemisphereLight(0x6a5cc0, 0x120c08, .35));
const moonLight = new T.DirectionalLight(0x9d8cff, .55); moonLight.position.set(-4, 4, 2); deskScene.add(moonLight);
// plant, mug, notebook
{ const pot = dmk(new T.CylinderGeometry(.32, .26, .55, 24), DM.pot, 2.95, .27, -1.1);
  for (let i = 0; i < 9; i++) { const lf = new T.Mesh(new T.SphereGeometry(.28, 8, 6), DM.leaf); lf.scale.set(.35, 1.2, .14); const a = i / 9 * Math.PI * 2; lf.position.set(2.95 + Math.cos(a) * .18, .95 + rnd() * .3, -1.1 + Math.sin(a) * .18); lf.rotation.set(Math.sin(a) * .6, a, Math.cos(a) * .6); lf.castShadow = true; deskScene.add(lf); }

}
// notebook: coral cover + a cream page where a to-do list writes itself
const NB_TXT = {
  en: ['Today', 'Brief with the client', 'Design in brand colors', '3D scene with a sheep', 'SEO + AI search', 'Launch the site'],
  uk: ['Сьогодні', 'Бриф із клієнтом', 'Дизайн у кольорах бренду', '3D-сцена з овечкою', 'SEO + ШІ-пошук', 'Запустити сайт'],
  ru: ['Сегодня', 'Бриф с клиентом', 'Дизайн в цветах бренда', '3D-сцена с овечкой', 'SEO + ИИ-поиск', 'Запустить сайт'] };
const curLang = () => { const l = (document.documentElement.lang || 'en').slice(0, 2); return NB_TXT[l] ? l : 'en'; };
const nbCv = document.createElement('canvas'); nbCv.width = 600; nbCv.height = 800; const nbX = nbCv.getContext('2d');
const nbTex = new T.CanvasTexture(nbCv); nbTex.colorSpace = T.SRGBColorSpace; nbTex.anisotropy = 8;
const notebook = new T.Group(); notebook.position.set(-1.45, .02, 2.45); notebook.rotation.order = 'YXZ'; notebook.rotation.set(.2, .22, 0); deskScene.add(notebook);
{ const cover = new T.Mesh(new T.BoxGeometry(1.36, .06, 1.78), new T.MeshStandardMaterial({ color: 0xff9e7a, roughness: .8 })); cover.position.y = .03; cover.castShadow = cover.receiveShadow = true; notebook.add(cover);
  const pages = new T.Mesh(new T.BoxGeometry(1.28, .03, 1.7), new T.MeshStandardMaterial({ color: 0xf1ead9, roughness: .9 })); pages.position.y = .075; pages.receiveShadow = true; notebook.add(pages);
  const page = new T.Mesh(new T.PlaneGeometry(1.26, 1.68), new T.MeshStandardMaterial({ map: nbTex, roughness: .9, emissive: 0xffffff, emissiveMap: nbTex, emissiveIntensity: .16 }));
  page.rotation.x = -Math.PI / 2; page.position.y = .092; page.receiveShadow = true; notebook.add(page);
  const pen = new T.Mesh(new T.CylinderGeometry(.025, .025, 1.0, 12), new T.MeshStandardMaterial({ color: 0x7b61ff, roughness: .35, metalness: .3 }));
  pen.rotation.z = Math.PI / 2; pen.rotation.y = -.5; pen.position.set(.9, .03, .2); pen.castShadow = true; notebook.add(pen); }
let nbT0 = -1, nbSig = '', nbLang = ''; nbX.fillStyle = '#f3ecdb'; nbX.fillRect(0, 0, 600, 800);
function drawNotebook(t) {
  const L = curLang(); if (L !== nbLang) { nbLang = L; nbT0 = t; }
  const items = NB_TXT[L], el = t - nbT0, CH = .065, PAUSE = .35, TICK = .3;
  // timeline per item: write chars -> pause -> tick
  let acc = .6, state = [];
  for (let i = 1; i < items.length; i++) { const w = items[i].length * CH; const s0 = acc; acc += w + PAUSE + TICK + .25;
    state.push({ chars: Math.max(0, Math.min(items[i].length, Math.floor((el - s0) / CH))), tick: Math.max(0, Math.min(1, (el - s0 - w - PAUSE) / TICK)) }); }
  if (el > acc + 3) { nbT0 = t; return; }
  const sig = L + state.map(s => s.chars + ':' + Math.round(s.tick * 8)).join('|'); if (sig === nbSig) return; nbSig = sig;
  const x = nbX; x.fillStyle = '#f3ecdb'; x.fillRect(0, 0, 600, 800);
  x.strokeStyle = 'rgba(91,63,240,.16)'; x.lineWidth = 2; for (let y = 150; y < 800; y += 104) { x.beginPath(); x.moveTo(30, y + 58); x.lineTo(570, y + 58); x.stroke(); }
  x.strokeStyle = 'rgba(255,120,100,.45)'; x.beginPath(); x.moveTo(92, 0); x.lineTo(92, 800); x.stroke();
  x.fillStyle = '#2b2350'; x.font = '600 66px Caveat, "Segoe Print", cursive'; x.fillText(items[0], 112, 104);
  state.forEach((s, i) => { const y = 150 + i * 104 + 44;
    x.lineWidth = 4; x.strokeStyle = '#3d3470'; x.strokeRect(112, y - 34, 38, 38);
    if (s.tick > 0) { x.strokeStyle = '#5b3ff0'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath();
      const a = Math.min(1, s.tick * 2), b = Math.max(0, s.tick * 2 - 1);
      x.moveTo(116, y - 16); x.lineTo(116 + 14 * a, y - 16 + 16 * a); if (b > 0) x.lineTo(130 + 34 * b, y - 2 - 44 * b); x.stroke(); }
    x.fillStyle = s.tick >= 1 ? 'rgba(43,35,80,.55)' : '#2b2350'; x.font = '500 52px Caveat, "Segoe Print", cursive';
    const txt = items[i + 1].slice(0, s.chars); x.fillText(txt, 172, y);
    if (s.tick >= 1) { const w = x.measureText(txt).width; x.strokeStyle = 'rgba(91,63,240,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(170, y - 16); x.lineTo(176 + w, y - 18); x.stroke(); } });
  nbTex.needsUpdate = true;
}

// cocoa: cream ceramic mug, cocoa surface, marshmallows and warm rising steam
const cocoa = new T.Group(); cocoa.position.set(-.45, 0, 2.05); cocoa.scale.setScalar(1.15); deskScene.add(cocoa);
const steamP = [];
{ const cer = new T.MeshStandardMaterial({ color: 0xf6ece0, roughness: .35, emissive: 0xffd9b8, emissiveIntensity: .12 });
  const pts = []; for (let i = 0; i <= 10; i++) { const y = i / 10 * .5; pts.push(new T.Vector2(.2 + Math.sin(i / 10 * Math.PI) * .025 + i * .004, y)); }
  const body = new T.Mesh(new T.LatheGeometry(pts, 40), cer); body.castShadow = body.receiveShadow = true; cer.side = T.DoubleSide; cocoa.add(body);
  const bot = new T.Mesh(new T.CircleGeometry(.2, 32), cer); bot.rotation.x = -Math.PI / 2; bot.position.y = .005; cocoa.add(bot);
  const band = new T.Mesh(new T.CylinderGeometry(.228, .226, .07, 40, 1, true), new T.MeshStandardMaterial({ color: 0x7b61ff, roughness: .4 })); band.position.y = .2; cocoa.add(band);
  const hd = new T.Mesh(new T.TorusGeometry(.12, .032, 10, 24, Math.PI * 1.25), cer); hd.position.set(.25, .26, 0); hd.rotation.z = -Math.PI * .62; hd.castShadow = true; cocoa.add(hd);
  const drink = new T.Mesh(new T.CircleGeometry(.225, 32), new T.MeshStandardMaterial({ color: 0x5b3020, roughness: .25 })); drink.rotation.x = -Math.PI / 2; drink.position.y = .46; cocoa.add(drink);
  const mm = [0xfff8f0, 0xffd6df, 0xfff8f0, 0xffe3ea, 0xfff8f0, 0xffd6df, 0xfff8f0];
  mm.forEach((c, i) => { const g = new T.Mesh(new T.CylinderGeometry(.055, .055, .07, 14), new T.MeshStandardMaterial({ color: c, roughness: .7, emissive: c, emissiveIntensity: .05 }));
    const a = i * 2.4 + .3, r = i ? .1 + (i % 2) * .04 : 0; g.position.set(Math.cos(a) * r, .48 + (i % 3) * .015, Math.sin(a) * r); g.rotation.set(rnd() * 1.4, rnd() * 3, rnd() * 1.4); cocoa.add(g); });
  const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sx = sc.getContext('2d'); const gr = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,225,.55)'); gr.addColorStop(.5, 'rgba(255,230,210,.18)'); gr.addColorStop(1, 'rgba(255,230,210,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 64, 64);
  const stTex = new T.CanvasTexture(sc);
  for (let i = 0; i < 14; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: stTex, transparent: true, depthWrite: false, opacity: 0 })); sp.userData = { off: i / 14, sw: rnd() * 6.28 }; cocoa.add(sp); steamP.push(sp); } }
function updateCocoa(t, p = 0) { const sm = (innerWidth < 700 ? .3 : 1) * (1 - ss(.05, .3, p)); steamP.forEach(sp => { const u = (t * .22 + sp.userData.off) % 1, w = sp.userData.sw;
  sp.position.set(Math.sin(t * .9 + w + u * 5) * .08 * (.3 + u), .5 + u * 1.15, Math.cos(t * .7 + w) * .05 * u); const s = .16 + u * .5; sp.scale.set(s, s * 1.3, 1);
  sp.material.opacity = Math.sin(u * Math.PI) * .55 * sm; }); }
// laptop
const laptop = new T.Group(); laptop.position.set(.2, 0, 0); deskScene.add(laptop);
const W = 3.0, D = 2.05, H = .1;
{ const base = new T.Mesh(new T.BoxGeometry(W, H, D), DM.alu); base.position.y = H / 2; base.castShadow = base.receiveShadow = true; laptop.add(base);
  const kb = new T.Mesh(new T.BoxGeometry(W * .86, .01, D * .42), DM.dark); kb.position.set(0, H + .005, -D * .16); laptop.add(kb);
  const keys = new T.InstancedMesh(new T.BoxGeometry(.15, .025, .14), DM.key, 14 * 5), o = new T.Object3D(); let n = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) { o.position.set(-W * .4 + c * (W * .8 / 13), H + .015, -D * .33 + r * .17); o.updateMatrix(); keys.setMatrixAt(n++, o.matrix); } laptop.add(keys);
  const tp = new T.Mesh(new T.BoxGeometry(1.0, .006, .62), new T.MeshStandardMaterial({ color: 0x8f8d9b, roughness: .4, metalness: .7 })); tp.position.set(0, H + .003, D * .26); laptop.add(tp); }
const lid = new T.Group(); lid.position.set(0, H, -D / 2); laptop.add(lid);
const SW = 2.86, SH = SW / 1.6;
{ const back = new T.Mesh(new T.BoxGeometry(W, SH + .16, .06), DM.alu); back.position.set(0, (SH + .16) / 2, -.03); back.castShadow = true; lid.add(back);
  const bez = new T.Mesh(new T.PlaneGeometry(W - .02, SH + .14), new T.MeshStandardMaterial({ color: 0x050407, roughness: .2 })); bez.position.set(0, (SH + .16) / 2, .001); lid.add(bez); }
const screen = new T.Mesh(new T.PlaneGeometry(SW, SH), new T.MeshBasicMaterial({ map: worldRT.texture })); screen.position.set(0, (SH + .16) / 2 + .01, .004); lid.add(screen);
// screen overlay: browser bar + the sheep's speech bubble typing on top of the live world
const SC_TXT = {
  en: ['Hi! I’m the Polysheep sheep', 'I build sites while you rest', 'Scroll down — I’ll show you inside'],
  uk: ['Привіт! Я овечка Polysheep', 'Будую сайти, поки ви відпочиваєте', 'Гортайте — покажу, що всередині'],
  ru: ['Привет! Я овечка Polysheep', 'Строю сайты, пока вы отдыхаете', 'Листайте — покажу, что внутри'] };
const scCv = document.createElement('canvas'); scCv.width = 1280; scCv.height = 800; const scX = scCv.getContext('2d');
const scTex = new T.CanvasTexture(scCv); scTex.colorSpace = T.SRGBColorSpace; scTex.anisotropy = 8;
const scOver = new T.Mesh(new T.PlaneGeometry(SW, SH), new T.MeshBasicMaterial({ map: scTex, transparent: true, depthWrite: false, toneMapped: false }));
scOver.position.set(0, (SH + .16) / 2 + .01, .008); lid.add(scOver);
let scSig = '';
const rr = (x, X, Y, W, H, R) => { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); };
function drawScreen(t) {
  t = Math.max(0, t);
  const L = curLang(), ph = SC_TXT[L], cyc = 4.2, i = Math.floor(t / cyc) % ph.length, el = t % cyc;
  const full = ph[i], n = Math.min(full.length, Math.floor(el / .045)), caret = Math.floor(t * 2.2) % 2;
  const sig = L + i + ':' + n + ':' + caret; if (sig === scSig) return; scSig = sig;
  const x = scX; x.clearRect(0, 0, 1280, 800);
  // browser bar
  x.fillStyle = 'rgba(12,10,26,.78)'; x.fillRect(0, 0, 1280, 64);
  ['#ff6b5e', '#ffbe3d', '#2bd26b'].forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.arc(36 + k * 30, 32, 9, 0, 7); x.fill(); });
  x.fillStyle = 'rgba(255,255,255,.1)'; rr(x, 420, 14, 440, 36, 18); x.fill();
  x.fillStyle = '#cfc8ef'; x.font = '500 22px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.fillText('polysheep.studio', 640, 40); x.textAlign = 'left';
  // speech bubble, left of the sheep
  x.font = '600 32px Manrope, sans-serif'; const MW = 360;
  const words = full.split(' '), lines = ['']; words.forEach(w => { const tt = (lines[lines.length - 1] + ' ' + w).trim(); if (x.measureText(tt).width > MW && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tt; });
  const tw = Math.max(...lines.map(l => x.measureText(l).width), 160);
  const bx = 70, by = 170, bw = tw + 68, bh = 40 + lines.length * 44;
  x.fillStyle = 'rgba(245,242,235,.94)'; rr(x, bx, by, bw, bh, 30); x.fill();
  x.beginPath(); x.moveTo(bx + bw - 64, by + bh - 2); x.lineTo(bx + bw + 6, by + bh + 34); x.lineTo(bx + bw - 22, by + bh - 2); x.closePath(); x.fill();
  x.fillStyle = '#7b61ff'; x.font = '600 18px "JetBrains Mono", monospace'; x.fillText('POLYSHEEP', bx + 36, by - 14);
  x.fillStyle = '#17132e'; x.font = '600 32px Manrope, sans-serif'; let left = n, cx = bx + 34, cy = by + 56;
  for (let li = 0; li < lines.length; li++) { const part = lines[li].slice(0, Math.max(0, left)); const yy = by + 56 + li * 44;
    if (part || li === 0) { x.fillText(part, bx + 34, yy); cx = bx + 34 + x.measureText(part).width; cy = yy; } left -= lines[li].length + 1; if (left <= 0) break; }
  if (caret || n < full.length) { x.fillStyle = '#5b3ff0'; x.fillRect(cx + 4, cy - 28, 3, 34); }
  scTex.needsUpdate = true;
}
const screenGlow = new T.PointLight(0x8a6bff, 3.5, 6, 1.6); screenGlow.position.set(0, 1, 1.2); laptop.add(screenGlow);
let lidOpenAt = Infinity; const LID_OPEN = -.26, LID_SHUT = Math.PI / 2 - .02;
lid.rotation.x = reduce ? LID_OPEN : LID_SHUT;
// camera path: start (laptop on the right, text on the left) -> straight into the screen
const _sc = new T.Vector3(), _sn = new T.Vector3(), _dcp = new T.Vector3(), _dcl = new T.Vector3(), dStartP = new T.Vector3(), dStartL = new T.Vector3();
const deskCamP = new T.Vector3(), deskCamL = new T.Vector3(), par = { x: 0, y: 0 }; let deskP = 0, deskFrames = 0, rtTick = 0, rtBig = false;
function deskLayout() { const nw = innerWidth < 700; deskCam.aspect = innerWidth / innerHeight; deskCam.fov = nw ? 52 : 34; deskCam.updateProjectionMatrix();
  if (nw) { dStartP.set(.2, 4.6, 9.6); dStartL.set(.2, -.9, .6); } else { dStartP.set(1.2, 2.5, 6.6); dStartL.set(-1.7, 1.05, -.4); } }
deskLayout(); addEventListener('resize', deskLayout); deskCamP.copy(dStartP); deskCamL.copy(dStartL);
const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const diveEl = document.querySelector('.dive'), deskCopy = document.querySelector('#desk .copy');
function updateDesk(t, dt, p) {
  if (deskCopy) { const o = 1 - ss(.06, .32, p); deskCopy.style.opacity = o.toFixed(3); deskCopy.style.visibility = o < .01 ? 'hidden' : 'visible'; }
  const k = lidOpenAt === Infinity ? 0 : Math.min(1, (t - lidOpenAt) / 1.6);
  lid.rotation.x = reduce ? LID_OPEN : LID_SHUT + (LID_OPEN - LID_SHUT) * (1 - Math.pow(1 - k, 3));
  if (k < 1 || deskFrames++ < 3) lampLight.shadow.needsUpdate = true;
  laptop.updateMatrixWorld(true);
  screen.getWorldPosition(_sc); _sn.set(0, 0, 1).transformDirection(screen.matrixWorld);
  // final pose: the screen exactly covers the viewport, so the last desk frame == the first world frame
  const tf = Math.tan(T.MathUtils.degToRad(deskCam.fov / 2));
  const fitD = Math.min(SH / (2 * tf), SW / (2 * tf * deskCam.aspect)) * .985;
  const e = easeIO(Math.min(1, p));
  _dcp.copy(_sc).addScaledVector(_sn, fitD); _dcl.copy(_sc);
  deskCamP.copy(dStartP).lerp(_dcp, e); deskCamL.copy(dStartL).lerp(_dcl, e);
  // gentle mouse parallax, smoothed separately so it never fights the scroll
  par.x += ((mouse.x * .25) - par.x) * Math.min(1, dt * 4); par.y += ((-mouse.y * .12) - par.y) * Math.min(1, dt * 4);
  deskCam.position.copy(deskCamP); deskCam.position.x += par.x * (1 - e); deskCam.position.y += par.y * (1 - e); deskCam.lookAt(deskCamL);
  lampLight.intensity = 24 + Math.sin(t * 3.1) * .6;
  updateCocoa(t, p);
  if (lidOpenAt !== Infinity) { drawScreen(t - lidOpenAt); drawNotebook(t); }
  scOver.material.opacity = (k * (1 - ss(.45, .72, p)));
  if (diveEl) diveEl.style.opacity = (ss(.7, .92, p) * .55).toFixed(3);
}

// ---------- camera: one key per section ----------
const V = (x, y, z) => new T.Vector3(x, y, z);
let keys, narrow;
function layout() {
  const w = innerWidth, h = innerHeight; narrow = w < 700;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
  camera.aspect = w / h; camera.fov = narrow ? 48 : 31; camera.updateProjectionMatrix();
  hero.rotation.y = -Math.PI / 2 + .5;
  keys = narrow ? [
    { p: V(0, 3.2, 15.5), l: V(0, .2, 0) },
    { p: V(0, 3.2, 15.5), l: V(0, .2, 0) },
    { p: V(-4.4, 5.2, -21), l: V(-11, -.8, -34) },
    { p: V(1, 9, -42), l: V(3, 3, -70) },
    { p: V(2, 5, -58), l: V(-70, 70, -210) },
    { p: V(4, 10, -74), l: V(-3, -2, -100) },
    { p: V(-1, 6.5, -30), l: V(7, 0, -62) },
    { p: V(0, 5, 17), l: V(0, -1, 0) }
  ] : [
    { p: V(0, 2.3, 13.5), l: V(0, .2, 0) },
    { p: V(0, 2.3, 13.5), l: V(0, .2, 0) },
    { p: flockCam.clone(), l: V(-14.2, 1.1, -31.4) },
    { p: V(-4, 8.5, -46), l: V(4, 4.5, -66) },
    { p: V(3, 5, -58), l: V(-95, 46, -200) },
    { p: V(6, 10, -74), l: V(-8, -1, -98) },
    { p: V(-3, 6.5, -32), l: V(10, 6, -62) },
    { p: V(0, 9.5, 27), l: V(0, -1.2, 0) }
  ];
}
layout();
{ // the guide line: it runs through every chapter, just below the centre of each view
  const ks = [[0, 2.3, 13.5, 0, .2, 0], [-1.2, 5.4, -22.2, -14.2, 1.1, -31.4], [-4, 8.5, -46, 4, 4.5, -66], [3, 5, -58, -95, 46, -200], [6, 10, -74, -8, -1, -98]];
  const jp = [[0, .25, 9]];
  ks.forEach(([px, py, pz, lx, ly, lz], i) => { if (!i) return; const d = new T.Vector3(lx - px, ly - py, lz - pz).normalize(), q = new T.Vector3(px, py, pz).addScaledVector(d, 9); jp.push([q.x, Math.max(height(q.x, q.z), 0) + .5, q.z]); });
  jp.splice(1, 0, [0, 1.1, -2.5], [-3, null, -10]);
  makeStream(jp.map(([x, y, z]) => [x, y, z]), 0xa47bff, 30, .4, 420, .03, true);
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });

const secs = [...document.querySelectorAll('main section')];
let tops = [];
const measure = () => { tops = secs.map(s => s.offsetTop); };
measure(); addEventListener('resize', measure); addEventListener('load', measure);
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
let moved = false;
addEventListener('pointermove', e => { moved = true; mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
let clock = 0, heroWeight = 1, happy = 0, clicks = [];
function hop() {
  const u = hero.userData; if (clock - u.hop < .85 || clock - introAt < 2.5) return; u.hop = clock;
  burst.forEach(o => { o.visible = true; o.position.set(.3, 2, 0); o.userData.v.set((rnd() - .5) * 7, 3 + rnd() * 4, (rnd() - .5) * 7); o.userData.life = 1.2 + rnd() * .6; o.scale.setScalar(.6 + rnd() * .8); });
}
addEventListener('pointerdown', e => {
  if (e.target.closest('a,button,.lang,summary')) return;
  if (scrollY > innerHeight * .9 && scrollY < innerHeight * 1.5) { hop(); clicks = clicks.filter(c => clock - c < 2.2); clicks.push(clock); if (clicks.length >= 5) { clicks = []; flock.forEach((s, i) => s.userData.hop = clock + i * .09); } }
  if (hoverFlock) hoverFlock.userData.hop = clock;
});

const camPos = keys[0].p.clone(), camLook = keys[0].l.clone(), tPos = V(0, 0, 0), tLook = V(0, 0, 0);
function target() {
  const y = scrollY + innerHeight * .15;
  let i = 0; while (i < tops.length - 1 && tops[i + 1] <= y) i++;
  const j = Math.min(i + 1, keys.length - 1), span = (tops[j] - tops[i]) || 1;
  const f = i === j ? 0 : ss(.05, .95, (y - tops[i]) / span);
  tPos.copy(keys[i].p).lerp(keys[j].p, f); tLook.copy(keys[i].l).lerp(keys[j].l, f);
  heroWeight = i === 0 ? 1 : i === 1 ? 1 - f : 0;
  if (i === keys.length - 2) heroWeight = f * .6;
}

function animSheep(s, t, dt, isHero) {
  const u = s.userData;
  const br = Math.sin(t * 1.7 + u.phase);
  u.body.scale.set(1 + br * .012, 1 + br * .02, 1 + br * .012);
  u.tail.rotation.y = Math.sin(t * 6 + u.phase) * .5;
  let k = 1; if (t > u.blink) { const b = t - u.blink; k = b < .16 ? 1 - Math.sin(b / .16 * Math.PI) * .92 : 1; if (b > .16) u.blink = t + 2 + rnd() * 3.5; }
  const hk = isHero ? 1 - happy * .62 : 1; u.eyes.forEach(e => e.scale.y = (u.eyeS || .8));
  u.ears.forEach((e, i) => { const flick = Math.max(0, Math.sin(t * .9 + u.phase * 2 + i)) ** 12; e.rotation.x = (i ? -.5 : .5) + (i ? -1 : 1) * flick * .45 + Math.sin(t * 1.4 + i) * .05; });
  if (u.gadget) u.gadget.rotation.y += dt * 1.5;
  const hp = (t - u.hop) / .85;
  let y = 0, sy = 1;
  if (hp >= 0 && hp < 1) {
    if (hp < .2) sy = 1 - Math.sin(hp / .2 * Math.PI) * .16;
    else { const q = (hp - .2) / .8; y = Math.sin(q * Math.PI) * (isHero ? .95 : .5); sy = 1 + Math.sin(q * Math.PI) * .07; }
    u.legs.forEach((l, i) => l.rotation.z = hp > .2 && hp < .9 ? (i < 2 ? -.5 : .5) * Math.sin((hp - .2) / .7 * Math.PI) : 0);
  }
  u.rig.position.y = y; u.rig.scale.set(1 + (1 - sy) * .5, sy, 1 + (1 - sy) * .5);
  if (isHero) {
    u.neck.rotation.y = -.5 + mouse.x * .65 * heroWeight;
    u.neck.rotation.z = -mouse.y * .35 * heroWeight + Math.sin(t * 1.2) * .03;
    if (t - u.hop > 8 && t - introAt > 4) u.hop = t;
  } else {
    u.neck.rotation.z = -.22 - Math.max(0, Math.sin(t * 2.4 + u.phase)) * .14;
    u.neck.rotation.y = (u.workYaw || 0) + Math.sin(t * .8 + u.phase) * .12;
    if (t - u.hop > 9 + u.phase) u.hop = t + rnd() * 3;
  }
}

// adaptive quality + pause when hidden
let frames = 0, acc = 0, adapted = false, last = 0, running = true, lastRaw = 0;
// adaptive resolution: measure real frame time every second and trade pixels for smoothness
// adaptive resolution, ratchet-only: if frames are slow for 2 s in a row, step the resolution down once,
// then wait. Never steps back up — every change reallocates all buffers, so flip-flopping causes hitches.
let qT = 0, qN = 0, qSlow = 0, qCool = 0; const DPR_MIN = .75;
let adaptAfter = Infinity;
function adaptQuality(d) {
  if (!(d > 0) || d > .25 || !focused || performance.now() < adaptAfter) return; qT += d; qN++; if (qT < 1) return;
  const avg = qT / qN; qT = 0; qN = 0;
  if (qCool > 0) { qCool--; return; }
  qSlow = avg > 1 / 45 ? qSlow + 1 : 0;
  if (qSlow >= 2 && dpr > DPR_MIN + .01) { dpr = Math.max(DPR_MIN, dpr * .8); renderer.setPixelRatio(dpr); composer.setPixelRatio(dpr); qSlow = 0; qCool = 3; }
}
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = performance.now() / 1000; requestAnimationFrame(draw); } });
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), -2.6), hit = new T.Vector3(), m2 = new T.Vector2();
let lastDraw = 0, focused = document.hasFocus();
addEventListener('focus', () => { focused = true; }); addEventListener('blur', () => { focused = false; });
addEventListener('pointermove', () => { focused = true; }, { passive: true });
function draw(now) {
  if (!running) return;
  // 60 fps is plenty for this scene; on 120 Hz screens rendering every frame doubles the GPU load
  // 60 fps while the window is in use; 12 fps when it is in the background (another app or window is focused),
  // so an open-but-unattended tab doesn't steal the GPU from everything else on the computer
  const fpsCap = focused ? 64 : 12;
  if (!reduce && now - lastDraw < 1000 / fpsCap) { requestAnimationFrame(draw); return; }
  lastDraw = now;
  const t = now / 1000, dt = Math.min(.05, t - last || .016); last = t; clock = t;
  adaptQuality(now / 1000 - (lastRaw || now / 1000)); lastRaw = now / 1000;
  target();
  const k = reduce ? 1 : 1 - Math.pow(.0015, dt);
  camPos.lerp(tPos, k); camLook.lerp(tLook, k);
  const mk2 = reduce ? 1 : .07;
  mouse.x += (mouse.tx - mouse.x) * mk2; mouse.y += (mouse.ty - mouse.y) * mk2;
  camera.position.set(camPos.x + mouse.x * .3, camPos.y - mouse.y * .15, camPos.z);
  camera.lookAt(camLook);
  // cursor light reveals the facets (Hubtown move)
  m2.set(mouse.x, -mouse.y); ray.setFromCamera(m2, camera);
  if (ray.ray.intersectPlane(plane, hit)) cursorLight.position.set(T.MathUtils.clamp(hit.x, -4, 4), T.MathUtils.clamp(hit.y, .8, 4), 2.6);
  cursorLight.intensity += ((narrow || !moved ? 0 : 1.1) * heroWeight - cursorLight.intensity) * .08;
  // eyes follow the cursor
  { const tgt = moved && !narrow ? cursorLight.position : camera.position; const u = hero.userData;
    u.eyes.forEach((e, i) => { const v = e.worldToLocal(_tv.copy(tgt)).normalize(); u.looks[i].position.set(0, T.MathUtils.clamp(v.y, -1, 1) * .05, T.MathUtils.clamp(v.z, -1, 1) * .06); }); }
  // petting: hover the sheep and it squints happily, blushes, sparkles rise
  const overHero = moved && !narrow && heroWeight > .5 && scrollY > innerHeight * .95 && ray.ray.intersectsSphere(heroSphere);
  document.documentElement.classList.toggle('pet', overHero);
  happy += ((overHero ? 1 : 0) - happy) * Math.min(1, dt * 5);
  M.blush.opacity = .25 + happy * .35;
  if (happy > .6 && t - sparkAt > .22) { sparkAt = t; const sp = sparks.find(x => !x.visible); if (sp) { hero.userData.head.getWorldPosition(sp.position); sp.position.x += (rnd() - .5) * 1.2; sp.position.y += .7; sp.position.z += .6; sp.userData.v.set((rnd() - .5) * .4, .9 + rnd() * .5, (rnd() - .5) * .3); sp.userData.life = 1.4; sp.visible = true; } }
  sparks.forEach(sp => { const d = sp.userData; if (!sp.visible) return; d.life -= dt; sp.position.addScaledVector(d.v, dt); sp.material.opacity = Math.max(0, Math.min(1, d.life)) * .9; if (d.life <= 0) sp.visible = false; });
  // wakes: rings on the lake follow the cursor
  if (moved && !narrow && heroWeight > .3 && ray.ray.intersectPlane(waterPlane, wHit) && Math.hypot(wHit.x, wHit.z) < LAKE && t - wakeAt > .12 && wHit.distanceTo(lastWake) > .7) {
    wakeAt = t; lastWake.copy(wHit); const r = wakes.find(x => x.userData.life <= 0); if (r) { r.position.set(wHit.x, .02, wHit.z); r.userData.life = 1; }
  }
  wakes.forEach(r => { const d = r.userData; if (d.life <= 0) { r.material.opacity = 0; return; } d.life -= dt * .7; const q = 1 - d.life; r.scale.setScalar(.15 + q * 1.8); r.material.opacity = d.life * .55; });
  // shooting stars
  if (t > nextStar && !reduce) { const l = stars.find(x => x.userData.life <= 0); if (l) { const d = l.userData; d.p.set(camPos.x + 10 + rnd() * 50, 26 + rnd() * 18, camPos.z - 70 - rnd() * 40); d.v.set(-30 - rnd() * 20, -9 - rnd() * 6, 0); d.life = 1; } nextStar = t + 5 + rnd() * 7; }
  stars.forEach(l => { const d = l.userData; if (d.life <= 0) { l.material.opacity = 0; return; } d.life -= dt * 1.1; d.p.addScaledVector(d.v, dt); const a = l.geometry.attributes.position; a.setXYZ(0, d.p.x, d.p.y, d.p.z); a.setXYZ(1, d.p.x - d.v.x * .16, d.p.y - d.v.y * .16, d.p.z); a.needsUpdate = true; l.material.opacity = Math.sin(Math.max(0, d.life) * Math.PI) * .9; });
  // flock: a sheep under the cursor hops
  hoverFlock = null;
  if (moved && heroWeight < .2) { _tv.set(mouse.tx, -mouse.ty, .5); ray.setFromCamera(_tv, camera); flock.forEach(s => { _fs.center.copy(s.position); _fs.center.y += .95; _fs.radius = .95; if (ray.ray.intersectsSphere(_fs)) { hoverFlock = s; if (clock - s.userData.hop > 1.4) s.userData.hop = clock; } }); }
  // snow drifts down around the camera
  if (false) { snowPts.position.set(camPos.x, camPos.y - 9, camPos.z - 14); for (let i = 0; i < snowN; i++) { let y = snowP[i * 3 + 1] - snowV[i] * dt; if (y < 0) y += 18; snowP[i * 3 + 1] = y; snowP[i * 3] += Math.sin(t * .6 + i) * .004; } snowG.attributes.position.needsUpdate = true; }
  // the flock at work + role tags
  const nearS = flock.map(s => camera.position.distanceTo(s.position) < 26), atFlock = nearS.some(Boolean);
  props.forEach((p, i) => { if (nearS[i]) p.update(t); });
  if (tagEls.length) flock.forEach((s, i) => { const el = tagEls[i]; if (!el) return; _tv.copy(s.position); _tv.y += 1.95; _tv.project(camera);
    const vis = nearS[i] && _tv.z < 1 && Math.abs(_tv.x) < 1.05 && Math.abs(_tv.y) < 1.05;
    el.style.opacity = vis ? 1 : 0; if (vis) el.style.transform = 'translate(' + ((_tv.x + 1) / 2 * innerWidth) + 'px,' + ((1 - _tv.y) / 2 * innerHeight) + 'px) translate(-50%,-100%)'; });
  flowStreams(reduce ? 0 : dt);
  cubes.forEach(g => { g.position.y = g.userData.y + Math.sin(t * .6 + g.userData.ph) * .12; g.rotation.y += dt * .05; });
  intro(t);
  animSheep(hero, t, dt, true);
  flock.forEach(s => animSheep(s, t, dt, false));
  ringA.material.opacity = .75 + Math.sin(t * 1.3) * .2; halo.rotation.z = t * .05;
  ripples.forEach(r => { const q = ((t * .25 + r.userData.o) % 1); r.scale.setScalar(2.3 + q * 8); r.material.opacity = (1 - q) * .35 * (t - introAt > 1.5 ? 1 : 0); });
  dust.rotation.y = t * .01; dust.position.y = Math.sin(t * .3) * .2;
  shards.forEach(o => { const d = o.userData; o.rotation.x += d.sp * dt; o.rotation.y += d.sp * dt * 1.3; o.position.y = d.y + Math.sin(t * .7 + d.ph) * .35; });
  flies.forEach(f => { const d = f.userData; f.position.set(d.cx + Math.cos(t * d.sp + d.ph) * d.r, d.y + Math.sin(t * d.sp * 1.7 + d.ph) * .4, d.cz + Math.sin(t * d.sp + d.ph) * d.r); f.material.opacity = .4 + Math.max(0, Math.sin(t * 2.2 + d.ph)) * .55; });
  burst.forEach(o => { const d = o.userData; if (!o.visible) return; d.life -= dt; d.v.y -= 9 * dt; o.position.addScaledVector(d.v, dt); o.rotation.x += dt * 6; o.rotation.z += dt * 5; if (d.life <= 0 || o.position.y < -.1) o.visible = false; });
  // one smoothed progress value drives the desk camera, the flash AND the switch, so they can never disagree
  const dpRaw = scrollY / innerHeight;
  deskP = reduce || Math.abs(dpRaw - deskP) > .6 ? dpRaw : deskP + (dpRaw - deskP) * (1 - Math.pow(.002, dt));
  const dp = deskP, inDesk = dp < .93;
  if (inDesk) { updateDesk(t, dt, dp); const ca = camera.aspect, cf = camera.fov;
    // the laptop shows the world through a 16:10 window; near the end its projection morphs into the real camera's
    const tFinal = Math.tan(T.MathUtils.degToRad(cf / 2)) * Math.max(1, ca / 1.6), tNear = Math.tan(T.MathUtils.degToRad(17));
    const m = ss(.4, .9, dp); camera.aspect = 1.6; camera.fov = 2 * T.MathUtils.radToDeg(Math.atan(tNear + (tFinal - tNear) * m)); camera.updateProjectionMatrix(); const wantBig = false; if (wantBig !== rtBig) { rtBig = wantBig; worldRT.setSize(rtBig ? 1280 : 900, rtBig ? 800 : 562); }
    if (dp > .3 || (rtTick++ & 1) === 0) { const mv = mirror.visible; mirror.visible = dp > .78; renderer.setRenderTarget(worldRT); renderer.render(scene, camera); renderer.setRenderTarget(null); mirror.visible = mv; } camera.aspect = ca; camera.fov = cf; camera.updateProjectionMatrix(); renderPass.scene = deskScene; renderPass.camera = deskCam; }
  else { renderPass.scene = scene; renderPass.camera = camera; if (diveEl) diveEl.style.opacity = ((1 - ss(.93, 1.1, dp)) * .55).toFixed(3); }
  composer.render();
  if (!reduce) requestAnimationFrame(draw);
}
window.__preload && window.__preload(90);
// warm-up: compile every shader while the preloader is still on screen (in parallel where the GPU allows),
// render each pipeline once, and only then start the loop — so nothing hitches when it first appears
async function warmUp() {
  performance.mark('ps:warm-start');
  const hidden = [];
  [scene, deskScene].forEach(sc => sc.traverse(o => { if (o.visible === false) { hidden.push(o); o.visible = true; } }));
  try {
    if (renderer.compileAsync) { await renderer.compileAsync(deskScene, deskCam); window.__preload && window.__preload(94); await renderer.compileAsync(scene, camera); }
    else { renderer.compile(deskScene, deskCam); renderer.compile(scene, camera); }
  } catch (e) { console.warn('warm', e); }
  hidden.forEach(o => { o.visible = false; });
  performance.mark('ps:compiled');
  // one pass through each real pipeline: world -> laptop texture, desk -> composer (bloom/output), world -> composer
  try {
    lampLight.shadow.needsUpdate = true;
    renderer.setRenderTarget(worldRT); renderer.render(scene, camera); renderer.setRenderTarget(null);
    renderPass.scene = scene; renderPass.camera = camera; composer.render();
    renderPass.scene = deskScene; renderPass.camera = deskCam; composer.render();
  } catch (e) { console.warn('warm render', e); }
  window.__preload && window.__preload(98);
  await new Promise(r => setTimeout(r, 60));
  performance.mark('ps:warm-end');
}
Promise.race([warmUp(), new Promise(r => setTimeout(r, 4500))]).then(() => requestAnimationFrame(n => { adaptAfter = performance.now() + 5000; draw(n); window.__polyOk = true; window.__preload && window.__preload(100); }));
if (reduce) addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
window.__ps = { renderer, bloom, composer, worldRT, mirror, lampLight, scene, deskScene, steam: steamP, get dpr() { return dpr; } };
// ?fps — a small on-screen meter: frames per second, slowest frame and render scale
if (/[?&]fps\b/.test(location.search)) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99;font:600 12px/1.4 ui-monospace,monospace;color:#d9ff5a;background:rgba(0,0,0,.72);padding:6px 10px;border-radius:8px;pointer-events:none;white-space:pre';
  document.body.appendChild(el);
  let n = 0, worst = 0, prev = performance.now(), t0 = prev;
  (function tick(t) { const d = t - prev; prev = t; n++; worst = Math.max(worst, d);
    if (t - t0 >= 1000) { el.textContent = 'fps ' + Math.round(n * 1000 / (t - t0)) + '  worst ' + Math.round(worst) + 'ms  scale ' + dpr.toFixed(2) + '  scroll ' + (scrollY / innerHeight).toFixed(1); n = 0; worst = 0; t0 = t; }
    requestAnimationFrame(tick); })(prev);
}
