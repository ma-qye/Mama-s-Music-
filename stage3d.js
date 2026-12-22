"use strict";
/* The 3D keyboard and hands. Lengths are centimetres; x runs along the keys, y is up, z comes toward the player.
   Stage3D knows nothing about lessons: it is told which notes are due when, and draws that moment. */
window.Stage3D = class {
  constructor(canvas) {
    const T = THREE; this.canvas = canvas; this.LO = 36; this.HI = 96;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    this.ratio = Math.min(devicePixelRatio || 1, 2); this.slow = 0;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(30, 1, 5, 400);
    this.view = { x: 0, w: 40, in: 0 }; this.goal = { x: 0, w: 40, in: 1 };
    this.cc = new T.Color(); this.hands = {}; this.showHands = true; this.lights(); this.keyboard(); this.dark(true);
  }
  lights() {
    const T = THREE, s = this.scene;
    // soft studio panels, used only for reflections
    const e = new T.Scene(), panel = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    panel(0, 60, -30, 90, 30, 0xfff1e0, 5); panel(-70, 35, 20, 30, 60, 0xffc9a8, 2.2); panel(70, 35, 20, 30, 60, 0xbfd4ff, 1.8); panel(0, -50, 0, 200, 200, 0x2a0d17, .6);
    const p = new T.PMREMGenerator(this.r); s.environment = p.fromScene(e, .03).texture; p.dispose();
    this.hemi = new T.HemisphereLight(0xffeedd, 0x3a1420, .55); s.add(this.hemi);
    const d = this.sun = new T.DirectionalLight(0xfff0dd, 2.6); d.position.set(-26, 62, -16); d.castShadow = true; d.shadow.mapSize.set(1536, 1536); d.shadow.bias = -.0006; d.shadow.normalBias = .06; d.shadow.radius = 5;
    s.add(d, d.target); const rim = new T.DirectionalLight(0xffb59a, .8); rim.position.set(40, 25, 40); s.add(rim);
  }
  dark(on) { this.scene.background = new THREE.Color(on ? 0x0b0306 : 0xcbb5bb); this.scene.fog = new THREE.Fog(on ? 0x0b0306 : 0xcbb5bb, 120, 230); this.bench.material.color.set(on ? 0x14060b : 0xb79aa3); }
  static black(m) { return [1, 3, 6, 8, 10].includes(m % 12); }
  keyboard() {
    const T = THREE, W = 2.35, S = Stage3D, g = this.board = new T.Group(); this.K = {}; let n = 0; const whites = [];
    for (let m = this.LO; m <= this.HI; m++) if (!S.black(m)) whites.push(m); this.whites = whites; const x0 = -whites.length * W / 2 + W / 2;
    const slab = (w, l, h, rad) => { const s = new T.Shape(), a = w / 2; s.moveTo(-a, 0); s.lineTo(-a, -l + rad); s.quadraticCurveTo(-a, -l, -a + rad, -l); s.lineTo(a - rad, -l); s.quadraticCurveTo(a, -l, a, -l + rad); s.lineTo(a, 0); const q = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 4 }); q.rotateX(-Math.PI / 2); return q; };
    const wg = slab(W - .12, 14.6, 1.6, .22), bg = slab(1.12, 9.4, 1.15, .28);
    for (let m = this.LO; m <= this.HI; m++) {
      const b = S.black(m), x = b ? x0 + (whites.indexOf(m - 1) + .5) * W + ({ 1: -.14, 3: .14, 6: -.18, 8: 0, 10: .18 })[m % 12] : x0 + n++ * W;
      const mat = new T.MeshPhysicalMaterial(b ? { color: 0x070506, roughness: .42, clearcoat: .35, clearcoatRoughness: .35, envMapIntensity: .22 } : { color: 0xf3ead9, roughness: .3, clearcoat: .5, clearcoatRoughness: .22, envMapIntensity: .55 });
      const k = new T.Mesh(b ? bg : wg, mat), pv = new T.Group(); pv.position.set(x, 0, -14.8); k.position.set(0, b ? -.05 : -1.7, 0); k.castShadow = b; k.receiveShadow = true; pv.add(k); g.add(pv);
      this.K[m] = { x, b, pv, mat, base: mat.color.clone(), d: 0, glow: 0, col: null, top: b ? 1.15 : 0 };
    }
    const wide = whites.length * W, box = (w, h, d, x, y, z, c, ro, me = 0) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: ro, metalness: me, envMapIntensity: me ? 1 : .22 })); q.position.set(x, y, z); q.receiveShadow = true; q.castShadow = true; g.add(q); return q; };
    box(wide + 9, 2.6, 15, 0, -.2, -22.6, 0x170d11, .38); box(wide, .5, .5, 0, .35, -14.9, 0x8f1236, .95); box(4.2, 2.7, 17.2, -wide / 2 - 2.2, -1.1, -6.6, 0x4b4347, .5); box(4.2, 2.7, 17.2, wide / 2 + 2.2, -1.1, -6.6, 0x4b4347, .5); box(wide + 8.6, 1.6, 1.8, 0, -1.9, 1.2, 0x4b4347, .5); box(wide + 9, .1, .28, 0, 1.12, -16.2, 0xd6b25a, .3, .9);
    this.bench = new T.Mesh(new T.PlaneGeometry(420, 300), new T.MeshStandardMaterial({ color: 0x14060b, roughness: 1, envMapIntensity: .12 })); this.bench.rotation.x = -Math.PI / 2; this.bench.position.y = -9; this.bench.receiveShadow = true; g.add(this.bench); this.scene.add(g);
    this.tags = []; for (let i = 0; i < 12; i++) { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const q = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); q.rotation.x = -Math.PI / 2; q.visible = false; q.renderOrder = 2; g.add(q); this.tags.push({ c, tx, q, txt: '' }); }
  }
  async loadHands(base = 'assets/') {
    const T = THREE, [j, b] = await Promise.all([fetch(base + 'hand.json').then(r => r.json()), fetch(base + 'hand.bin').then(r => r.arrayBuffer())]);
    const n = j.v; let o = 0; const f = k => { const a = new Float32Array(b, o, n * k); o += n * k * 4; return a; };
    const pos = f(3), nor = f(3), wei = f(4), ski = new Uint8Array(b, o, n * 4); o += n * 4; const idx = new Uint16Array(b.slice(o, o + j.f * 6));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('skinWeight', new T.BufferAttribute(wei, 4)); g.setAttribute('skinIndex', new T.BufferAttribute(ski, 4)); g.setIndex(new T.BufferAttribute(idx, 1));
    this.mat = Hand3D.skin(j); this.hands = { R: new Hand3D(j, g, this.mat, 1), L: new Hand3D(j, g, this.mat, -1) };
    for (const h of Object.values(this.hands)) this.scene.add(h.root);
  }
  size(w, h) { this.w = w; this.h = h; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  frame(lo, hi) { // which keys to keep in view
    const a = this.K[Math.max(this.LO, lo)].x, b = this.K[Math.min(this.HI, hi)].x; this.goal.x = (a + b) / 2; this.goal.w = Math.max(b - a + 11, 27);
  }
  /* notes: [{m,f,h:'r'|'l',t,d}] seconds; now: seconds. lit: Map(midi -> {c:'r'|'l'|'x'|'n', txt}) ; down: Set(midi) really held by the player */
  draw(dt, now, notes, lit, down) {
    dt = Math.min(dt, .05); const v = this.view, g = this.goal, k = 1 - Math.exp(-dt * 3.2); for (const q in v) v[q] += (g[q] - v[q]) * k;
    if (this.showHands && this.hands.R) for (const s of ['R', 'L']) { const q = notes.filter(n => n.h == s.toLowerCase()); q.src = notes.src; this.hands[s].update(this, dt, now, q); }
    else for (const s in this.hands) this.hands[s].root.visible = false;
    for (const m in this.K) {
      const q = this.K[m]; let t = down.has(+m) ? 1 : 0; for (const n of notes) if (n.m == m) t = Math.max(t, Hand3D.press(n, now)); q.d += (t - q.d) * (1 - Math.exp(-dt * 45)); q.pv.rotation.x = q.d * (q.b ? .046 : .058);
      const L = lit.get(+m), to = L ? 1 : 0; if (L) q.col = L.c; q.glow += (to - q.glow) * (1 - Math.exp(-dt * 14)); const c = Stage3D.C[q.col || 'r']; q.mat.color.copy(q.base).lerp(this.cc.copy(c).multiplyScalar(q.b ? 1 : .16), q.glow * .94); q.mat.envMapIntensity = (q.b ? .22 : .55) * (1 - q.glow * .85); q.mat.clearcoat = (q.b ? .35 : .5) * (1 - q.glow * .7); q.mat.emissive.copy(c).multiplyScalar(q.glow * (q.b ? .5 : .2));
    }
    let i = 0; for (const [m, L] of lit) if (L.txt && i < this.tags.length && this.K[m]) { const t = this.tags[i++], q = this.K[m]; if (t.txt != L.txt) { t.txt = L.txt; const x = t.c.getContext('2d'); x.clearRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.fillStyle = '#2a0d17'; x.font = `800 ${L.txt.length > 1 ? 62 : 84}px Figtree,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L.txt, 64, 69); t.tx.needsUpdate = true; } t.q.visible = true; t.q.position.set(q.x, this.showHands ? 2.2 : q.top + .14 - q.d * (q.b ? .2 : .68), this.showHands ? (q.b ? -14.2 : -11.6) : q.b ? -7 : -3); } while (i < this.tags.length) this.tags[i++].q.visible = false;
    // camera: from above, leaning back just enough to see the depth of the fingers
    const asp = this.w / this.h, tall = asp < 1, fov = 30 * Math.PI / 180, need = v.w / (2 * Math.tan(fov / 2) * asp), depth = (tall ? 44 : 31) / (2 * Math.tan(fov / 2)), dist = Math.max(need, depth) * (1 + (1 - v.in) * .9), a = (tall ? 70 : 66) * Math.PI / 180, cz = tall ? 6 : 0;
    this.cam.position.set(v.x, Math.sin(a) * dist, cz + Math.cos(a) * dist); this.cam.lookAt(v.x, 0, cz); this.cam.far = dist + 150; this.cam.updateProjectionMatrix(); this.scene.fog.near = dist + 40; this.scene.fog.far = dist + 130;
    const sc = this.sun.shadow.camera, hw = Math.min(46, v.w / 2 + 14); this.sun.target.position.set(v.x, 0, 0); this.sun.position.set(v.x - 24, 62, -18); if (sc.right != hw) { sc.left = -hw; sc.right = hw; sc.top = 34; sc.bottom = -40; sc.far = 140; sc.updateProjectionMatrix(); }
    this.r.render(this.scene, this.cam);
    // if the phone struggles, draw fewer pixels rather than dropping the beat
    this.slow = this.slow * .95 + (dt > .03 ? .05 : 0); if (this.slow > .6 && this.ratio > .9) { this.ratio = Math.max(.9, this.ratio * .8); this.slow = 0; this.size(this.w, this.h); }
  }
  pick(px, py) { // which key is under a finger on the glass
    const T = THREE, v = new T.Vector3(px * 2 - 1, 1 - py * 2, .5).unproject(this.cam), o = this.cam.position, d = v.sub(o).normalize();
    for (const [y, b] of [[1.15, true], [0, false]]) { const t = (y - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t; if (z > .3 || z < -14.8 || (b && z > -5.2)) continue; for (const m in this.K) { const q = this.K[m]; if (q.b == b && Math.abs(x - q.x) < (b ? .62 : 1.18)) return +m; } } return null;
  }
};
Stage3D.C = { r: new THREE.Color(0x0aa594), l: new THREE.Color(0xf09a12), x: new THREE.Color(0xd8892f), n: new THREE.Color(0xc0557a) };

window.Hand3D = class {
  static press(n, now) { // 0 = up, 1 = key down
    const a = now - n.t, b = now - (n.t + n.d); if (a < -.05 || b > .1) return 0; return Math.min(1, Math.max(0, (a + .05) / .06)) * (b > 0 ? 1 - b / .1 : 1);
  }
  static skin(j) { // deep brown skin, drawn mathematically so it stays sharp up close: creases, pores, nails, paler palm
    const T = THREE, m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .5, sheen: .18, sheenRoughness: .45, sheenColor: new T.Color(0x9a6a55), specularIntensity: .5, envMapIntensity: .7 });
    const ix = n => j.names.indexOf(n), J = [], F = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'], up = [];
    F.forEach((f, i) => { const seq = i ? ['-phalanx-proximal', '-phalanx-intermediate', '-phalanx-distal', '-tip'] : ['-metacarpal', '-phalanx-proximal', '-phalanx-distal', '-tip']; const p = seq.map(s => new T.Vector3(...j.o[ix(f + s)])); J.push(...p); const d = p[3].clone().sub(p[2]).normalize(), x = new T.Vector3(...j.x[ix(f + '-phalanx-distal')]), u = new T.Vector3().crossVectors(d, x).normalize(); if (i ? u.y < 0 : u.y < 0) u.negate(); up.push(u); });
    m.onBeforeCompile = s => {
      s.uniforms.uJ = { value: J }; s.uniforms.uU = { value: up };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB; varying vec3 vBN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position; vBN=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vB; varying vec3 vBN; uniform vec3 uJ[20]; uniform vec3 uU[5]; float gNail; float gH;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec4 skinAt(vec3 p,vec3 n){ // rgb colour, a = height for bumps
  vec3 deep=vec3(.052,.024,.015),warm=vec3(.105,.051,.032),palm=vec3(.36,.195,.135);
  float back=smoothstep(-.35,.25,n.y); float blot=n3(p*.9)*.55+n3(p*2.7)*.3+n3(p*7.)*.15;
  vec3 c=mix(warm,deep,.35+.55*blot); c=mix(palm*(.8+.3*blot),c,back);
  float H=(n3(p*5.)*.45+n3(p*12.)*.35+n3(p*24.)*.2)*.022; float nail=0.;
  for(int f=0;f<5;f++){
    vec3 a=uJ[f*4],b=uJ[f*4+1],d=uJ[f*4+2],t=uJ[f*4+3]; vec3 u=uU[f];
    for(int k=0;k<2;k++){ vec3 o=k==0?b:d; vec3 q=p-o; vec3 dir=normalize(k==0?d-a:t-b); float al=dot(q,dir); float r=length(q-dir*al); if(r<1.5){ float dor=smoothstep(.0,.7,dot(n,u)); float wd=k==0?.62:.36; float g=exp(-al*al/(wd*wd)); float ln=pow(.5+.5*sin(al*(k==0?15.:22.)+n3(p*3.)*3.),3.); H-=g*dor*ln*.05; c=mix(c,deep*.62,g*dor*(.28+.35*ln)); float un=1.-dor; float cr=exp(-al*al/.006); H-=un*cr*.05; c=mix(c,deep,un*cr*.5);} }
    vec3 dir=normalize(t-d); float L=length(t-d); vec3 q=p-d; float al=dot(q,dir)/L; vec3 sd=normalize(cross(dir,u)); float s=dot(q,sd); float w=f==0?.62:(f==4?.40:.50);
    float dorsal=smoothstep(.15,.5,dot(n,u)); float edge=1.-smoothstep(.0,1.,(pow(abs(s)/w,3.)+pow(abs((al-(f==0?1.02:1.0))/(f==0?.62:.52)),3.)-.82)*6.);
    float inside=edge*dorsal*step(dot(q,u),1.6)*step(.2,al); nail=max(nail,inside); float cut=exp(-pow((pow(abs(s)/w,3.)+pow(abs((al-(f==0?1.02:1.0))/(f==0?.62:.52)),3.)-.98)*4.,2.))*dorsal*step(.2,al)*step(al,2.2); H-=cut*.035*(1.-inside); c=mix(c,deep*.6,cut*.5*(1.-inside));
    float tipw=smoothstep(1.36,1.46,al); vec3 nc=mix(vec3(.33,.17,.125),vec3(.52,.36,.28),tipw); nc=mix(vec3(.42,.26,.21),nc,smoothstep(.50,.62,al)); c=mix(c,nc,inside*.92);
  }
  // tendons and veins on the back of the hand, soft hair-fine texture on the arm
  float tend=0.; for(int f=1;f<5;f++){ vec3 a=uJ[f*4]; vec3 w0=vec3(.2*float(f-2),0.,0.); vec3 ab=a-w0; float h=clamp(dot(p-w0,ab)/dot(ab,ab),0.,1.); float r=length((p-w0-ab*h).xz); tend+=exp(-r*r/.035)*smoothstep(.1,.45,h)*(1.-smoothstep(.8,1.,h)); } H+=tend*.07*back; c*=1.+tend*.10*back;
  c=mix(c,c*vec3(.86,.84,.84),smoothstep(3.,14.,p.z)*.35); gNail=nail; return vec4(c,H); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 bn=normalize(vBN); vec4 sk=skinAt(vB,bn); float nailHere=gNail; diffuseColor.rgb=sk.rgb;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.2,nailHere);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 { vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); float hx=dFdx(sk.a),hy=dFdy(sk.a); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float dt=dot(dpx,r1); vec3 gr=sign(dt)*(hx*r1+hy*r2); vec3 bumped=normalize(abs(dt)*normal-gr*1.0); normal=normalize(mix(bumped,normal,nailHere*.8)); }`);
    }; return m;
  }
  constructor(j, geo, mat, side) {
    const T = THREE; this.side = side; this.j = j; this.root = new T.Group(); this.root.scale.x = side; this.V = T.Vector3;
    const bones = j.names.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; return b; }), inv = j.o.map(o => new T.Matrix4().makeTranslation(-o[0], -o[1], -o[2]));
    this.mesh = new T.SkinnedMesh(geo, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.pose = new T.Group(); this.pose.add(this.mesh, ...bones); this.root.add(this.pose); this.mesh.bind(new T.Skeleton(bones, inv), new T.Matrix4()); this.bones = bones;
    const ix = n => j.names.indexOf(n), v = a => new T.Vector3(...a), UP = new T.Vector3(0, 1, 0);
    this.F = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'].map((n, i) => {
      const s = i ? ['-metacarpal', '-phalanx-proximal', '-phalanx-intermediate', '-phalanx-distal', '-tip'] : ['-metacarpal', '-phalanx-proximal', '-phalanx-distal', '-tip'], id = s.map(x => ix(n + x)), p = id.map(k => v(j.o[k])), off = i ? 1 : 0;
      const seg = p.slice(off), d = seg[3].clone().sub(seg[0]).normalize(), flex = v(j.x[id[off + 1]]).negate(); // bends the tip toward the palm
      // the pad that touches the key sits just under the tip
      const td = seg[3].clone().sub(seg[2]).normalize(), dn = new T.Vector3().crossVectors(flex, td).normalize(); seg[3].addScaledVector(td, i ? .55 : .75).addScaledVector(dn, .35);
      return { id: id.slice(off), seg, lift: i ? flex : new T.Vector3().crossVectors(UP, d).normalize(), flex, q: i ? [0, .35, .7] : [0, 0, .25], rest: i ? [0, .38, .62] : [-.1, .1, .3], lo: i ? [-.42, -.75, .06] : [-1.15, -.75, -.25], hi: i ? [.42, 1.35, 1.75] : [.85, .95, 1.0], tip: new T.Vector3(), y: 1.4 };
    });
    this.meta = [1, 2, 3, 4].map(i => ix(['', 'index', 'middle', 'ring', 'pinky'][i] + '-finger-metacarpal')); this.tips = ['thumb-tip', 'index-finger-tip', 'middle-finger-tip', 'ring-finger-tip', 'pinky-finger-tip'].map(ix); this.wrist = ix('wrist'); this.arm = ix('forearm');
    this.x = side * 14; this.z = 16; this.y = 5; this.yaw = 0; this.vx = 0; this.on = 0; this.k = 0; this.seed = side * 3;
    this.Q = [0, 1, 2, 3].map(() => new T.Quaternion()); this.tmp = [0, 1, 2, 3, 4, 5].map(() => new T.Vector3());
  }
  fk(f, q, out) { // joint angles -> positions (hand space), rotations left in this.Q
    const [a, b, c] = this.Q, U = Hand3D.UP, t = this.tmp; a.setFromAxisAngle(U, q[0]); b.setFromAxisAngle(f.lift, q[1]); a.multiply(b);
    b.setFromAxisAngle(f.flex, q[2]); b.premultiply(a); c.setFromAxisAngle(f.flex, q[2] * .62); c.premultiply(b);
    out[0].copy(f.seg[0]); out[1].copy(f.seg[1]).sub(f.seg[0]).applyQuaternion(a).add(out[0]); out[2].copy(f.seg[2]).sub(f.seg[1]).applyQuaternion(b).add(out[1]); out[3].copy(f.seg[3]).sub(f.seg[2]).applyQuaternion(c).add(out[2]); return out;
  }
  solve(f, goal) { // three joints chase the target point, with a gentle pull back to a natural curve
    const o = this.tmp, q = f.q, E = .004, J = [[], [], []];
    for (let it = 0; it < 4; it++) {
      this.fk(f, q, o); const e = [goal.x - o[3].x, goal.y - o[3].y, goal.z - o[3].z], bx = o[3].x, by = o[3].y, bz = o[3].z; if (it > 1 && e[0] * e[0] + e[1] * e[1] + e[2] * e[2] < .0004) break;
      for (let k = 0; k < 3; k++) { q[k] += E; this.fk(f, q, o); q[k] -= E; J[0][k] = (o[3].x - bx) / E; J[1][k] = (o[3].y - by) / E; J[2][k] = (o[3].z - bz) / E; }
      const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], g = [0, 0, 0]; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { g[r] += J[k][r] * e[k]; for (let c = 0; c < 3; c++) A[r][c] += J[k][r] * J[k][c]; }
      for (let r = 0; r < 3; r++) { A[r][r] += .4; g[r] += .3 * (f.rest[r] - q[r]); }
      const D = A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
      for (let k = 0; k < 3; k++) { const M = A.map((r, i) => r.map((v, c) => c == k ? g[i] : v)); const s = (M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])) / D; q[k] = Math.min(f.hi[k], Math.max(f.lo[k], q[k] + Math.max(-.5, Math.min(.5, s)))); }
    }
  }
  static offs(f) { return (f - 3) * 2.35; }
  plan(S, notes) { // where the hand wants to be for each onset; neighbours are blended so it glides instead of jumping
    if (notes.src && this.pl === notes.src && this.pn === notes.length) return this.path; this.pl = notes.src; this.pn = notes.length; const by = new Map(); for (const n of notes) { const k = Math.round(n.t * 200) / 200; (by.get(k) || by.set(k, []).get(k)).push(n); }
    const P = [...by].sort((a, b) => a[0] - b[0]).map(([t, ns]) => { let x = 0, bk = 0; for (const n of ns) { x += S.K[n.m].x * this.side - Hand3D.offs(n.f); if (S.K[n.m].b) bk = Math.max(bk, n.f == 1 || n.f == 5 ? 1 : .55); } return { t, x: x / ns.length, bk }; });
    this.path = P.map((p, i) => { const a = P[i - 1] || p, b = P[i + 1] || p, near = q => Math.abs(q.t - p.t) < 1.2 ? 1 : 0, wa = .3 * near(a), wb = .3 * near(b); return { t: p.t, x: (p.x + a.x * wa + b.x * wb) / (1 + wa + wb), bk: (p.bk + a.bk * wa + b.bk * wb) / (1 + wa + wb) }; }); return this.path;
  }
  update(S, dt, now, notes) {
    const T = THREE, busy = notes.length > 0; this.on += ((busy ? 1 : 0) - this.on) * (1 - Math.exp(-dt * 3)); this.root.visible = this.on > .02 || busy; if (!this.root.visible) return; const sd = this.side;
    const P = busy ? this.plan(S, notes) : []; let gx = this.x * 1, bk = this.bk || 0, i = P.findIndex(p => p.t > now);
    if (P.length) { if (i < 0) { gx = P.at(-1).x; bk = P.at(-1).bk; } else if (!i) { gx = P[0].x; bk = P[0].bk; } else { const a = P[i - 1], b = P[i], span = b.t - a.t, go = Math.min(span, Math.max(.16, Math.min(span * .62, .45))), u = Math.min(1, Math.max(0, (now - (b.t - go)) / (go * .92))), s = u * u * u * (u * (u * 6 - 15) + 10); gx = a.x + (b.x - a.x) * s; bk = a.bk + (b.bk - a.bk) * s; } }
    // springy follow: the arm has weight
    const kx = 1 - Math.exp(-dt * 22), px = this.x; this.x += (gx - this.x) * kx; this.vx += ((this.x - px) / Math.max(dt, .001) - this.vx) * (1 - Math.exp(-dt * 8)); this.bk = (this.bk || 0) + (bk - (this.bk || 0)) * kx;
    this.k += dt; const br = Math.sin(this.k * 1.1 + this.seed) * .06, lag = Math.max(-.14, Math.min(.14, -this.vx * .006)), hit = notes.reduce((a, n) => Math.max(a, Hand3D.press(n, now)), 0), arc = Math.min(1, Math.abs(this.vx) / 45);
    const wz = 10.5 - this.bk * 3.3 + (1 - this.on) * 34 + br, wy = 5.0 + arc * .7 - hit * .22 + br + this.bk * .5 + (1 - this.on) * 4, lean = Math.max(-.2, Math.min(.2, (this.x - 12) * .008));
    const yaw = lean * -1 + lag + .03; this.pose.position.set(this.x - .5 + Math.sin(yaw) * 9, wy, wz); this.pose.rotation.set(.1, yaw, -.03 + lag * .5, 'YXZ'); this.pose.updateMatrix(); this.pose.updateMatrixWorld?.(true);
    const inv = (this.inv ??= new T.Matrix4()).copy(this.pose.matrix).invert(), G = (this.G ??= new T.Vector3());
    const soon = [null, null, null, null, null]; for (const n of notes) { const f = n.f - 1, end = n.t + n.d + .1; if (now < end && (!soon[f] || n.t < soon[f].t)) soon[f] = n; }
    this.F.forEach((f, i) => {
      const n = soon[i], fz = [-2.1, -4.3, -4.9, -4.5, -3.3][i]; let tx = this.x + Hand3D.offs(i + 1), ty = 1.25 + Math.sin(this.k * 1.7 + i * 1.3) * .07 + (i == 0 ? -.45 : 0), tz = fz - this.bk * 2.6, w = 0;
      if (n) { const K = S.K[n.m], u = n.t - now, reach = K.x * sd; w = u <= 0 ? 1 : Math.max(0, 1 - u / .6); w = w * w * (3 - 2 * w); if (Math.abs(reach - this.x) > 13) w *= .3; const p = Hand3D.press(n, now), hover = u > 0 ? 1.0 * Math.min(1, u / .16) + (u < .3 && u > .08 ? .35 : 0) : .0; tx += (reach - tx) * w; tz += ((K.b ? -7.3 - (i == 0 ? -1.2 : 0) : fz - this.bk * 1.9) - tz) * w; ty += (K.top + .02 + hover * (1 - p) - p * (K.b ? .42 : .72) - ty) * w; }
      if (i == 0 && Math.abs(tx - this.x - Hand3D.offs(1)) > 2) ty = Math.min(ty, .9); // the thumb slips under, low and close to the keys
      f.gx = f.gx == null ? tx : f.gx + (tx - f.gx) * (1 - Math.exp(-dt * 30)); f.gz = f.gz == null ? tz : f.gz + (tz - f.gz) * (1 - Math.exp(-dt * 24)); f.y += (ty - f.y) * (1 - Math.exp(-dt * 48));
      G.set(f.gx, f.y, f.gz).applyMatrix4(inv); this.solve(f, G); const o = this.fk(f, f.q, this.tmp), Q = this.Q;
      f.id.forEach((b, k) => { const B = this.bones[b], r = Q[Math.min(k, 2)]; B.matrix.compose(o[Math.min(k, 3)], r, Hand3D.ONE); if (k == 3) { const s = this.j.o[b]; G.set(s[0], s[1], s[2]).sub(f.seg[2]).applyQuaternion(Q[2]).add(o[2]); B.matrix.setPosition(G); } B.matrixWorldNeedsUpdate = true; });
    });
    for (const b of [...this.meta, this.wrist]) { const o = this.j.o[b]; this.bones[b].matrix.makeTranslation(o[0], o[1], o[2]); this.bones[b].matrixWorldNeedsUpdate = true; }
    // forearm swings from the wrist toward the elbow, which stays near the body
    const o = this.j.o[this.arm], ex = 15 + this.x * .42, dx = (ex - this.x) / 30, q = (this.aq ??= new T.Quaternion()), e = (this.ae ??= new T.Vector3()); const ay = Math.max(-.45, Math.min(.45, dx)) - yaw, ax = .1; q.setFromAxisAngle(Hand3D.UP, ay); this.Q[3].setFromAxisAngle(e.set(1, 0, 0), ax); q.multiply(this.Q[3]); this.bones[this.arm].matrix.compose(e.set(o[0], o[1], o[2]), q, Hand3D.ONE); this.bones[this.arm].matrixWorldNeedsUpdate = true;
  }
};
Hand3D.UP = new THREE.Vector3(0, 1, 0); Hand3D.ONE = new THREE.Vector3(1, 1, 1);
