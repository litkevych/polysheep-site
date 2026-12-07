performance.mark('ps:head-end');
// ---------- sheep v8: felt toy (reference photos): round puffs, cream face, bead eyes, pink ears, grey legs ----------
const ROLE_WOOL = [0xb8a6e3, 0xd9a441, 0x2f3d6b, 0x7d2a43, 0x9fb88a, 0xe9dcc2];
const felt = (c, sheen = 1) => new T.MeshPhysicalMaterial({ color: c, roughness: .92, sheen, sheenRoughness: .45, sheenColor: new T.Color(c).lerp(new T.Color(0xffffff), .55) });
const M = {
  face: felt(0xf3ebdf, .5),
  inner: felt(0xf0aab6, .4),
  leg: felt(0x6f6b75, .3),
  eye: new T.MeshPhysicalMaterial({ color: 0x0b0a0d, roughness: .08, clearcoat: 1, clearcoatRoughness: .02 }),
  shine: new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.6, 1.6) }),
  mouth: new T.MeshStandardMaterial({ color: 0x3a2a2a, roughness: .7 }),
  blush: new T.MeshBasicMaterial({ color: 0xf2a0aa, transparent: true, opacity: .25, depthWrite: false }),
  peach: felt(0xff9e7a, .4), hoof: new T.MeshStandardMaterial({ color: 0x2a2730, roughness: .5 }),
  glowV: new T.MeshBasicMaterial({ color: new T.Color(1.4, 1.0, 3.2) }), glowP: new T.MeshBasicMaterial({ color: new T.Color(3, 1.6, 1.1) }),
};
const mk = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _p = new T.Vector3();
function puffs(list, mat, name) {
  const gs = list.map(([r, x, y, z, sx = 1, sy = 1, sz = 1]) => { const g = new T.SphereGeometry(r, 16, 12); _q.setFromEuler(_e.set(rnd() * 3, rnd() * 3, rnd() * 3)); _s.set(sx, sy, sz); _p.set(x, y, z); g.applyMatrix4(_m4.compose(_p, _q, _s)); return g; });
  const g = mergeGeometries(gs); gs.forEach(x => x.dispose()); const m = mk(g, mat); m.name = name; return m;
}
function makeSheepCode(role = -1) {
  const root = new T.Group(), rig = new T.Group(), body = new T.Group();
  root.add(rig); rig.add(body); root.name = 'polysheep_sheep'; body.name = 'body';
  const wool = felt(role < 0 ? 0xf4f1ea : ROLE_WOOL[role] ?? 0xf4f1ea);
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  // body: core + puffs on an ellipsoid shell
  const bl = [[1, 0, 1.28, 0, 1.05, .9, .9]];
  const N = 74;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i + .5) / N * 1.85, r = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.39996;
    bl.push([.24 + rnd() * .12, Math.cos(th) * r * 1.04, 1.28 + y * .9, Math.sin(th) * r * .9]);
  }
  body.add(puffs(bl, wool, 'wool_body'));
  const tail = new T.Group(); tail.position.set(-1.12, 1.45, 0); tail.name = 'tail'; body.add(tail);
  tail.add(puffs([[.16, 0, 0, 0], [.11, -.1, .08, .06], [.1, -.08, -.04, -.07]], wool, 'wool_tail'));
  // legs: short grey felt posts
  const legs = [];
  [[.5, .4], [.5, -.4], [-.5, .4], [-.5, -.4]].forEach(([x, z], i) => {
    const l = new T.Group(); l.position.set(x, .62, z); l.name = 'leg_' + ['FL', 'FR', 'BL', 'BR'][i];
    l.add(mk(new T.CapsuleGeometry(.13, .4, 4, 12), M.leg, 0, -.38, 0));
    rig.add(l); legs.push(l);
  });
  // head: big cream face, wool cap
  const neck = new T.Group(); neck.position.set(1.0, 1.78, 0); neck.name = 'neck'; rig.add(neck);
  const head = new T.Group(); head.scale.setScalar(1.3); head.name = 'head'; neck.add(head);
  const C = V3(.22, -.04, 0);
  const face = mk(new T.SphereGeometry(.5, 36, 28), M.face, C.x, C.y, C.z); face.scale.set(.86, 1, .9); face.name = 'face'; head.add(face);
  const cap = [];
  for (let i = 0; i < 46; i++) {
    const y = 1 - (i + .5) / 46 * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.39996, d = V3(Math.cos(th) * r, y, Math.sin(th) * r);
    if (d.x > .35 && d.y < .38) continue;
    if (d.y < -.25) continue;
    cap.push([.13 + rnd() * .07, C.x + d.x * .47, C.y + d.y * .5 + .04, C.z + d.z * .46]);
  }
  cap.push([.2, C.x + .18, C.y + .42, 0], [.16, C.x + .3, C.y + .36, .15], [.16, C.x + .3, C.y + .36, -.15]);
  head.add(puffs(cap, wool, 'wool_cap'));
  // eyes: black beads with a highlight, can look around
  const eyes = [], looks = [];
  [1, -1].forEach(sg => {
    const e = new T.Group(); e.position.set(C.x + .4, C.y + .02, sg * .165); e.scale.setScalar(.8); e.name = sg > 0 ? 'eye_L' : 'eye_R'; head.add(e);
    const look = new T.Group(); e.add(look); looks.push(look);
    const b = mk(new T.SphereGeometry(.068, 18, 14), M.eye); b.scale.set(.7, 1.08, 1); look.add(b);
    const h = new T.Mesh(new T.SphereGeometry(.018, 8, 6), M.shine); h.position.set(.045, .03, sg * -.015); look.add(h);
    eyes.push(e);
    const bs = new T.Mesh(new T.CircleGeometry(.07, 16), M.blush); bs.position.set(C.x + .36, C.y - .14, sg * .27); bs.lookAt(bs.position.clone().add(V3(.7, 0, sg * .6))); head.add(bs);
  });
  // nose + Y mouth
  { const seg = (x1, y1, x2, y2, z1 = 0, z2 = 0) => { const a = V3(x1, y1, z1), b = V3(x2, y2, z2), len = a.distanceTo(b); const m = mk(new T.CapsuleGeometry(.011, len, 2, 6), M.mouth); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); head.add(m); };
    const fx = C.x + .43; seg(fx, C.y - .11, fx + .01, C.y - .19); seg(fx + .01, C.y - .19, fx - .005, C.y - .22, 0, .05); seg(fx + .01, C.y - .19, fx - .005, C.y - .22, 0, -.05); }
  // ears: flat, sideways, pink inside
  const ears = [1, -1].map(sg => {
    const e = new T.Group(); e.position.set(C.x - .02, C.y + .1, sg * .42); e.name = sg > 0 ? 'ear_L' : 'ear_R'; head.add(e);
    const o = mk(new T.SphereGeometry(.2, 20, 14), M.face, 0, 0, sg * .2); o.scale.set(.62, .3, 1.25); e.add(o);
    const n = mk(new T.SphereGeometry(.16, 18, 12), M.inner, .06, .0, sg * .22); n.scale.set(.42, .22, 1.05); e.add(n);
    e.rotation.set(sg * .5, -sg * .15, 0); return e;
  });
  // role accessories
  let gadget = null;
  const acc = new T.Group(); acc.scale.setScalar(.82); acc.position.set(-.02, .02, 0); head.add(acc);
  if (role === 0) { const b = mk(new T.CylinderGeometry(.42, .46, .12, 16), M.peach, .06, .62, 0); b.rotation.z = .35; acc.add(b); acc.add(mk(new T.CylinderGeometry(.03, .03, .1, 6), M.peach, .0, .72, 0)); }
  if (role === 1) { const hb = mk(new T.TorusGeometry(.66, .05, 8, 24, Math.PI), M.leg, .2, -.05, 0); hb.rotation.y = Math.PI / 2; acc.add(hb); [.66, -.66].forEach(z => { const c = mk(new T.CylinderGeometry(.17, .17, .12, 14), M.peach, .2, -.08, z); c.rotation.x = Math.PI / 2; acc.add(c); }); }
  if (role === 2) { gadget = mk(new T.OctahedronGeometry(.22, 0), M.glowV, .2, 1.2, 0); acc.add(gadget); }
  if (role === 3) { acc.add(mk(new T.SphereGeometry(.46, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), M.peach, .2, .42, 0)); acc.add(mk(new T.CylinderGeometry(.6, .6, .04, 18), M.peach, .32, .42, 0)); }
  if (role === 4) { gadget = new T.Group(); gadget.position.set(1.0, .4, .7); gadget.add(mk(new T.TorusGeometry(.2, .04, 8, 20), M.glowP)); gadget.add(mk(new T.CylinderGeometry(.03, .03, .3, 6), M.leg, 0, -.32, 0)); acc.add(gadget); }
  if (role === 5) { eyes.forEach(e => { const r = mk(new T.TorusGeometry(.13, .018, 6, 20), M.hoof, .02, 0, 0); r.rotation.y = Math.PI / 2; e.add(r); }); head.add(mk(new T.BoxGeometry(.02, .02, .14), M.hoof, C.x + .44, C.y + .03, 0)); }
  root.userData = { rig, body, neck, head, eyes, looks, ears, legs, tail, gadget, wool, blink: 1 + rnd() * 3, hop: -10, graze: 3 + rnd() * 6, phase: rnd() * 6 };
  return root;
}

function addAccessory(role, head, eyes, C, scale) {
  let gadget = null;
  const acc = new T.Group(); acc.scale.setScalar(scale); acc.position.set(-.02, .02, 0); head.add(acc);
  if (role === 0) { const b = mk(new T.CylinderGeometry(.42, .46, .12, 16), M.peach, .06, .66, 0); b.rotation.z = .35; acc.add(b); acc.add(mk(new T.CylinderGeometry(.03, .03, .1, 6), M.peach, .0, .76, 0)); }
  if (role === 1) { const hb = mk(new T.TorusGeometry(.68, .05, 8, 24, Math.PI), M.leg, .2, -.05, 0); hb.rotation.y = Math.PI / 2; acc.add(hb); [.68, -.68].forEach(z => { const c = mk(new T.CylinderGeometry(.17, .17, .12, 14), M.peach, .2, -.08, z); c.rotation.x = Math.PI / 2; acc.add(c); }); }
  if (role === 2) { gadget = mk(new T.OctahedronGeometry(.22, 0), M.glowV, .2, 1.2, 0); acc.add(gadget); }
  if (role === 3) { acc.add(mk(new T.SphereGeometry(.47, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), M.peach, .2, .44, 0)); acc.add(mk(new T.CylinderGeometry(.62, .62, .04, 18), M.peach, .32, .44, 0)); }
  if (role === 4) { gadget = new T.Group(); gadget.position.set(1.0, .4, .7); gadget.add(mk(new T.TorusGeometry(.2, .04, 8, 20), M.glowP)); gadget.add(mk(new T.CylinderGeometry(.03, .03, .3, 6), M.leg, 0, -.32, 0)); acc.add(gadget); }
  if (role === 5) { eyes.forEach(e => { const r = mk(new T.TorusGeometry(.095, .014, 6, 20), M.hoof, .015, 0, 0); r.rotation.y = Math.PI / 2; e.add(r); }); head.add(mk(new T.BoxGeometry(.02, .02, .12), M.hoof, C.x + .44, C.y + .03, 0)); }
  return gadget;
}
function makeSheep(role = -1) {
  if (!SHEEP) return makeSheepCode(role);
  const root = SHEEP.clone(true), get = n => root.getObjectByName(n);
  const wool = get('wool_body').material.clone();
  wool.color.set(role < 0 ? 0xe9e4da : ROLE_WOOL[role]); wool.envMapIntensity = .7; wool.sheenColor = wool.color.clone().lerp(new T.Color(0xffffff), .5); wool.sheen = 1; wool.sheenRoughness = .45;
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.name === 'wool') o.material = wool; if (o.material.name === 'eyes') { o.material.color.set(0x030204); o.material.envMapIntensity = .25; o.material.roughness = .18; o.material.clearcoat = .5; } } });
  const head = get('head'), eyes = [get('eye_L'), get('eye_R')], looks = [get('look_L'), get('look_R')];
  const gadget = addAccessory(role, head, eyes, new T.Vector3(.22, -.04, 0), .74);
  root.userData = { rig: get('rig'), body: get('body'), neck: get('neck'), head, eyes, looks, ears: [get('ear_L'), get('ear_R')], legs: ['leg_FL', 'leg_FR', 'leg_BL', 'leg_BR'].map(get), tail: get('tail'), gadget, wool, eyeS: 1, blink: 1 + rnd() * 3, hop: -10, graze: 3 + rnd() * 6, phase: rnd() * 6 };
  return root;
}

// ---------- work props: each flock sheep does its job ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, c); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return { c, x, t }; }
const PM = {
  wood: new T.MeshStandardMaterial({ color: 0x6b4a3a, flatShading: true, roughness: .8 }),
  dark: new T.MeshStandardMaterial({ color: 0x1d1a33, flatShading: true, roughness: .5, metalness: .3 }),
  metal: new T.MeshStandardMaterial({ color: 0x8c88a8, flatShading: true, roughness: .35, metalness: .7 }),
  paper: new T.MeshStandardMaterial({ color: 0xf5f2eb, roughness: .9 }),
};
function makeProp(role) {
  const g = new T.Group(); let update = () => {};
  if (role === 0) { // designer: easel, the painting fills in
    [-.42, .42].forEach(x => { const l = mk(new T.BoxGeometry(.06, 2.1, .06), PM.wood, x, 1.05, 0); l.rotation.z = -x * .18; g.add(l); });
    const back = mk(new T.BoxGeometry(.06, 1.9, .06), PM.wood, 0, .95, -.35); back.rotation.x = -.25; g.add(back);
    g.add(mk(new T.BoxGeometry(1.1, .06, .14), PM.wood, 0, .78, .03));
    const cv = canvasTex(256, 200, x => { x.fillStyle = '#F5F2EB'; x.fillRect(0, 0, 256, 200); });
    const board = mk(new T.BoxGeometry(1.24, .98, .04), PM.paper, 0, 1.32, .05); g.add(board);
    const face = new T.Mesh(new T.PlaneGeometry(1.2, .94), new T.MeshStandardMaterial({ map: cv.t, roughness: .85 })); face.position.set(0, 1.32, .075); g.add(face);
    const pal = ['#7B61FF', '#5B3FF0', '#FF9E7A', '#D4FF3A', '#9B85FF', '#0D0D17'];
    let n = 0, at = 0;
    update = t => { if (t - at < .35) return; at = t; if (n > 34) { cv.x.fillStyle = '#F5F2EB'; cv.x.fillRect(0, 0, 256, 200); n = 0; }
      const cx = 30 + rnd() * 196, cy = 25 + rnd() * 150, r = 18 + rnd() * 34; cv.x.fillStyle = pal[(rnd() * pal.length) | 0]; cv.x.globalAlpha = .9;
      cv.x.beginPath(); cv.x.moveTo(cx, cy - r); cv.x.lineTo(cx + r, cy + r * .7); cv.x.lineTo(cx - r * .9, cy + r * .5); cv.x.closePath(); cv.x.fill(); cv.x.globalAlpha = 1; cv.t.needsUpdate = true; n++; };
  }
  if (role === 1) { // frontend: laptop with scrolling code
    g.add(mk(new T.BoxGeometry(1.1, .06, .74), PM.metal, 0, .62, 0));
    const stand = mk(new T.CylinderGeometry(.08, .22, .6, 8), PM.dark, 0, .3, 0); g.add(stand);
    const cv = canvasTex(256, 512, x => { x.fillStyle = '#100E22'; x.fillRect(0, 0, 256, 512); const cs = ['#9B85FF', '#FF9E7A', '#D4FF3A', '#F5F2EB', '#7B61FF'];
      for (let i = 0; i < 40; i++) { let xx = 14 + ((i * 7) % 4) * 16; const k = 1 + (i % 4); for (let j = 0; j < k; j++) { const w = 18 + ((i * 13 + j * 29) % 60); x.fillStyle = cs[(i + j) % 5]; x.globalAlpha = .9; x.fillRect(xx, 10 + i * 12.5, w, 6); xx += w + 8; } } });
    cv.t.wrapS = cv.t.wrapT = T.RepeatWrapping; cv.t.repeat.set(1, .45);
    const scr = new T.Group(); scr.position.set(0, .65, -.36); scr.rotation.x = -.28; g.add(scr);
    scr.add(mk(new T.BoxGeometry(1.1, .74, .05), PM.metal, 0, .37, 0));
    const sm = new T.Mesh(new T.PlaneGeometry(1.0, .64), new T.MeshBasicMaterial({ map: cv.t, color: new T.Color(1.25, 1.25, 1.25) })); sm.position.set(0, .37, .03); scr.add(sm);
    update = t => { cv.t.offset.y = (t * .05) % 1; };
  }
  if (role === 2) { // 3D: a crystal being sculpted, orbit rings
    const glow = new T.MeshStandardMaterial({ color: 0x9b85ff, flatShading: true, emissive: 0x5b3ff0, emissiveIntensity: .9, roughness: .3 });
    const ped = mk(new T.CylinderGeometry(.35, .45, .5, 7), PM.dark, 0, .25, 0); g.add(ped);
    const cr = mk(new T.IcosahedronGeometry(.42, 0), glow, 0, 1.3, 0); g.add(cr);
    const wire = new T.Mesh(new T.IcosahedronGeometry(.62, 1), new T.MeshBasicMaterial({ color: new T.Color(1.4, 1.1, 2.6), wireframe: true, transparent: true, opacity: .55 })); wire.position.y = 1.3; g.add(wire);
    const r1 = new T.Mesh(new T.TorusGeometry(.85, .015, 6, 64), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.4, 1) })); r1.position.y = 1.3; g.add(r1);
    const r2 = r1.clone(); r2.material = new T.MeshBasicMaterial({ color: new T.Color(1.2, 1, 2.6) }); g.add(r2);
    update = t => { cr.rotation.set(t * .6, t * .9, 0); wire.rotation.set(-t * .3, t * .4, 0); r1.rotation.set(1.2 + Math.sin(t) * .2, t * .8, 0); r2.rotation.set(.3, -t * .6, .9); cr.position.y = wire.position.y = 1.3 + Math.sin(t * 1.5) * .06; };
  }
  if (role === 3) { // backend: server rack with blinking lights + crates
    g.add(mk(new T.BoxGeometry(.9, 1.9, .7), PM.dark, 0, .95, 0));
    const leds = [];
    for (let r = 0; r < 6; r++) { g.add(mk(new T.BoxGeometry(.8, .02, .02), PM.metal, 0, .28 + r * .28, .36));
      for (let c = 0; c < 4; c++) { const m = new T.MeshBasicMaterial({ color: new T.Color(.4, 1.6, .6) }); const l = new T.Mesh(new T.BoxGeometry(.05, .05, .02), m); l.position.set(-.3 + c * .12, .4 + r * .28, .36); g.add(l); leds.push(l); } }
    const crate = mk(new T.BoxGeometry(.5, .5, .5), PM.wood, .8, .25, .2); crate.rotation.y = .4; g.add(crate);
    const on = [new T.Color(.4, 1.8, .6), new T.Color(2.4, 1.4, .5), new T.Color(1.1, .9, 2.6)], off = new T.Color(.08, .1, .12);
    let at = 0; update = t => { if (t - at < .12) return; at = t; leds.forEach(l => { if (rnd() < .25) l.material.color.copy(rnd() < .35 ? off : on[(rnd() * 3) | 0]); }); };
  }
  if (role === 4) { // SEO: a growing chart and a magnifier sweeping over it
    const base = mk(new T.BoxGeometry(1.5, .06, .5), PM.dark, 0, .03, 0); g.add(base);
    const cols = [0x5b3ff0, 0x7b61ff, 0x9b85ff, 0xff9e7a, 0xd4ff3a];
    const bars = cols.map((c, i) => { const b = mk(new T.BoxGeometry(.2, 1, .2), new T.MeshStandardMaterial({ color: c, flatShading: true, emissive: c, emissiveIntensity: .25 }), -.56 + i * .28, .5, 0); g.add(b); return b; });
    const mag = new T.Group(); g.add(mag);
    mag.add(new T.Mesh(new T.TorusGeometry(.22, .04, 8, 24), new T.MeshBasicMaterial({ color: new T.Color(3, 1.6, 1.1) })));
    const lens = new T.Mesh(new T.CircleGeometry(.2, 24), new T.MeshBasicMaterial({ color: 0xc9beff, transparent: true, opacity: .25 })); mag.add(lens);
    const hd = mk(new T.CylinderGeometry(.035, .035, .34, 6), PM.wood, .2, -.2, 0); hd.rotation.z = .8; mag.add(hd);
    update = t => { const p = (t * .25) % 1; bars.forEach((b, i) => { const hgt = (.3 + i * .32) * Math.min(1, Math.max(.15, p * 1.6 - i * .12)); b.scale.y = hgt; b.position.y = hgt / 2 + .06; });
      mag.position.set(-.6 + ((Math.sin(t * .9) + 1) / 2) * 1.2, 1.75 + Math.sin(t * 1.8) * .08, .3); };
  }
  if (role === 5) { // QA: clipboard, check marks appear one by one
    const cv = canvasTex(200, 260, () => {});
    const draw = k => { const x = cv.x; x.fillStyle = '#F5F2EB'; x.fillRect(0, 0, 200, 260); for (let i = 0; i < 5; i++) { const y = 40 + i * 44; x.strokeStyle = '#55536A'; x.lineWidth = 3; x.strokeRect(18, y - 14, 26, 26); x.fillStyle = '#A9A6B8'; x.fillRect(58, y - 4, 110 - (i % 2) * 30, 8);
      if (i < k) { x.strokeStyle = '#3DBE6B'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(20, y); x.lineTo(30, y + 10); x.lineTo(50, y - 18); x.stroke(); } } cv.t.needsUpdate = true; };
    draw(0);
    const stand = mk(new T.CylinderGeometry(.05, .05, 1.1, 6), PM.metal, 0, .55, 0); g.add(stand);
    g.add(mk(new T.BoxGeometry(.86, 1.08, .05), PM.wood, 0, 1.45, 0));
    g.add(mk(new T.BoxGeometry(.3, .1, .07), PM.metal, 0, 1.98, .02));
    const sheet = new T.Mesh(new T.PlaneGeometry(.76, .98), new T.MeshStandardMaterial({ map: cv.t, roughness: .9 })); sheet.position.set(0, 1.43, .03); g.add(sheet);
    let k = -1; update = t => { const nk = Math.floor((t * .8) % 7); if (nk !== k) { k = nk; draw(Math.min(5, k)); } };
  }
  return { g, update };
}

performance.mark('ps:sheep-end');
