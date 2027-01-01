import * as THREE from 'three';

export type AkbarState = {
  t: number;
  camPos: [number, number, number];
  camLook: [number, number, number];
  bob: number;
  walkPhase: number;
  dawn: number;
  kid: {x: number; z: number; yaw: number; lookUp: number; laugh: number; point: number; shrug: number; mouth: number; hold: number; lean: number; visible: number};
  hassan: {sip: number; point: number; laugh: number; talk: number; lean: number; visible: number};
  hand: number;
  handRaise: number;
  pigeons: number;
  glowPulse: number;
};

const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const canvasTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};

const lam = (color: string, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  new THREE.MeshLambertMaterial({color, flatShading: true, ...extra});
const bas = (color: string, extra: Partial<THREE.MeshBasicMaterialParameters> = {}) =>
  new THREE.MeshBasicMaterial({color, ...extra});

const lerpColor = (a: THREE.Color, b: THREE.Color, u: number) => a.clone().lerp(b, Math.max(0, Math.min(1, u)));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type AkbarWorld = {update: (s: AkbarState) => void; dispose: () => void};

export const createAkbarWorld = (canvas: HTMLCanvasElement): AkbarWorld => {
  const rng = mulberry32(1400);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x5b4a7a, 24, 130);
  const camera = new THREE.PerspectiveCamera(58, 1080 / 1920, 0.05, 400);

  // ------------------------------------------------------------ lights
  const hemi = new THREE.HemisphereLight(0x8f86d8, 0x3a2a3e, 1.0);
  scene.add(hemi);
  const rim = new THREE.DirectionalLight(0xffb070, 1.6);
  rim.position.set(0, 14, -42);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xb7a6ff, 0.55);
  fill.position.set(-6, 8, 9);
  scene.add(fill);
  const shopLightA = new THREE.PointLight(0xffb055, 16, 10, 2);
  shopLightA.position.set(2.6, 2.5, -0.6);
  scene.add(shopLightA);
  const shopLightB = new THREE.PointLight(0xffb055, 12, 9, 2);
  shopLightB.position.set(3.2, 2.3, -3.4);
  scene.add(shopLightB);
  const mosqueLight = new THREE.PointLight(0xffbd70, 60, 30, 2);
  mosqueLight.position.set(0, 5, -26);
  scene.add(mosqueLight);
  const heroKey = new THREE.PointLight(0xffd9a0, 8, 7, 2);
  heroKey.position.set(0.6, 2.4, 1.2);
  scene.add(heroKey);

  // ------------------------------------------------------------ textures
  const glowTex = canvasTex(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,244,214,1)');
    g.addColorStop(0.25, 'rgba(255,200,110,0.7)');
    g.addColorStop(0.55, 'rgba(255,140,60,0.2)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

  const skyTex = (stops: [number, string][]) =>
    canvasTex(32, 256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      stops.forEach(([p, c]) => g.addColorStop(p, c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 32, 256);
    });

  const nightSky = new THREE.Mesh(
    new THREE.SphereGeometry(190, 20, 14),
    new THREE.MeshBasicMaterial({
      map: skyTex([
        [0, '#0b0a26'],
        [0.35, '#1a1846'],
        [0.6, '#33276b'],
        [0.78, '#5c3a76'],
        [0.9, '#8c4a6a'],
        [1, '#a55a5c'],
      ]),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      transparent: true,
      opacity: 1,
    }),
  );
  nightSky.position.set(0, 0, -20);
  scene.add(nightSky);

  const dawnSky = new THREE.Mesh(
    new THREE.SphereGeometry(188, 20, 14),
    new THREE.MeshBasicMaterial({
      map: skyTex([
        [0, '#2a2a78'],
        [0.3, '#5a4aa0'],
        [0.52, '#b05f88'],
        [0.68, '#f07d5c'],
        [0.8, '#ffa85c'],
        [0.9, '#ffd38c'],
        [1, '#ffe8b4'],
      ]),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      transparent: true,
      opacity: 0,
    }),
  );
  dawnSky.position.set(0, 0, -20);
  scene.add(dawnSky);

  // stars
  const STARS = 320;
  const starPos = new Float32Array(STARS * 3);
  for (let i = 0; i < STARS; i++) {
    const a = rng() * Math.PI * 2;
    const el = 0.08 + rng() * 1.25;
    const r = 170;
    starPos[i * 3] = Math.cos(a) * Math.cos(el) * r;
    starPos[i * 3 + 1] = Math.sin(el) * r + 4;
    starPos[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r - 20;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({color: 0xfff2d6, size: 0.85, sizeAttenuation: true, transparent: true, opacity: 0.95, depthWrite: false, fog: false});
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // crescent moon
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 6.2, Math.PI * 0.25, Math.PI * 1.75, false);
  const moonHole = new THREE.Path();
  moonHole.absarc(2.4, 0, 5.4, Math.PI * 1.72, Math.PI * 0.28, true);
  moonShape.holes.push(moonHole);
  const moonMat = bas('#fff3d0', {fog: false, transparent: true, opacity: 0.95});
  const moon = new THREE.Mesh(new THREE.ShapeGeometry(moonShape, 24), moonMat);
  moon.position.set(13, 30, -120);
  scene.add(moon);
  const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xfff0c8, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
  moonHalo.scale.set(46, 46, 1);
  moonHalo.position.set(13, 30, -121);
  scene.add(moonHalo);

  // clouds
  const cloudTex = canvasTex(256, 128, (ctx) => {
    const g = ctx.createRadialGradient(128, 70, 10, 128, 70, 120);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
  });
  const clouds: {sprite: THREE.Sprite; speed: number; baseX: number; y: number}[] = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: cloudTex, color: i % 2 ? 0xffb3a0 : 0xb48ad8, transparent: true, opacity: 0.5, depthWrite: false, fog: false}));
    sp.scale.set(48 + rng() * 30, 13 + rng() * 8, 1);
    const baseX = -70 + i * 26 + rng() * 10;
    sp.position.set(baseX, 22 + rng() * 16, -110 - rng() * 20);
    scene.add(sp);
    clouds.push({sprite: sp, speed: 0.25 + rng() * 0.35, baseX, y: sp.position.y});
  }

  // ------------------------------------------------------------ ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 130), lam('#6b5560'));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -30);
  scene.add(ground);

  // street flagstones (instanced so it stays one draw call)
  const stoneColors = ['#7c6470', '#88707a', '#6f5a68', '#937a80', '#75606e'];
  const stoneSpecs: {pos: [number, number, number]; scale: [number, number, number]; color: string; rot: [number, number, number]}[] = [];
  for (let z = 14; z > -32; z -= 0.95) {
    for (let x = -7; x <= 7; x += 0.95) {
      if (rng() < 0.1) continue;
      stoneSpecs.push({
        pos: [x + (rng() - 0.5) * 0.14, 0.015, z + (rng() - 0.5) * 0.14],
        scale: [0.8 + rng() * 0.1, 0.04, 0.8 + rng() * 0.1],
        color: stoneColors[Math.floor(rng() * stoneColors.length)],
        rot: [0, rng() * 0.16 - 0.08, 0],
      });
    }
  }
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const instanced = (specs: typeof stoneSpecs, material: THREE.Material, geometry: THREE.BufferGeometry = unitBox) => {
    const mesh = new THREE.InstancedMesh(geometry, material, specs.length);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    specs.forEach((s, i) => {
      dummy.position.set(...s.pos);
      dummy.scale.set(...s.scale);
      dummy.rotation.set(...s.rot);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      col.set(s.color);
      mesh.setColorAt(i, col);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false;
    return mesh;
  };
  const stones = instanced(stoneSpecs, lam('#ffffff'));
  scene.add(stones);

  // kerbs
  for (const side of [-1, 1]) {
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 52), lam('#5e4a5a'));
    kerb.position.set(side * 7.0, 0.08, -8);
    scene.add(kerb);
  }

  // ------------------------------------------------------------ buildings along the street
  const wallColors = ['#c98a62', '#b96a4e', '#d9a071', '#a85748', '#c47a5c', '#d88f62', '#8f5a5e', '#bf8f7a'];
  const bSpecs: typeof stoneSpecs = [];
  const trimSpecs: typeof stoneSpecs = [];
  const winLit: typeof stoneSpecs = [];
  const winDark: typeof stoneSpecs = [];
  const balconySpecs: typeof stoneSpecs = [];

  for (const side of [-1, 1]) {
    let z = 8;
    while (z > -27) {
      const depth = 3.4 + rng() * 1.2;
      const height = 6.5 + rng() * 5.5;
      const width = 4.2;
      const cz = z - depth / 2;
      const cx = side * (5.6 + width / 2);
      const color = wallColors[Math.floor(rng() * wallColors.length)];
      bSpecs.push({pos: [cx, height / 2, cz], scale: [width, height, depth], color, rot: [0, 0, 0]});
      trimSpecs.push({pos: [cx, height + 0.09, cz], scale: [width + 0.3, 0.22, depth + 0.3], color: '#6e4a54', rot: [0, 0, 0]});
      const floors = Math.max(2, Math.floor(height / 2.6));
      for (let f = 0; f < floors; f++) {
        const wy = 2.6 + f * 2.35;
        for (let k = -1; k <= 1; k += 2) {
          const wz = cz + k * (depth * 0.24);
          winDark.push({pos: [side * 5.54, wy, wz], scale: [0.1, 1.15, 0.82], color: '#2a1e2c', rot: [0, 0, 0]});
          if (rng() < 0.5) {
            winLit.push({pos: [side * 5.5, wy, wz], scale: [0.08, 0.94, 0.6], color: rng() < 0.5 ? '#ffc46a' : '#ff9f52', rot: [0, 0, 0]});
          }
        }
        if (f > 0 && rng() < 0.55) {
          balconySpecs.push({pos: [side * 5.02, wy - 0.75, cz + (rng() - 0.5) * 0.9], scale: [0.8, 0.1, 1.8], color: '#5c3a3c', rot: [0, 0, 0]});
          balconySpecs.push({pos: [side * 4.66, wy - 0.34, cz], scale: [0.08, 0.82, 1.8], color: '#4a2f34', rot: [0, 0, 0]});
        }
      }
      z -= depth + 0.18;
    }
  }
  scene.add(instanced(bSpecs, lam('#ffffff')));
  scene.add(instanced(trimSpecs, lam('#ffffff')));
  scene.add(instanced(winDark, lam('#ffffff')));
  scene.add(instanced(winLit, bas('#ffffff')));
  scene.add(instanced(balconySpecs, lam('#ffffff')));

  // ------------------------------------------------------------ grand mosque at the end of the street
  const mosque = new THREE.Group();
  mosque.position.set(0, 0, -30);
  const sand = lam('#d9a878');
  const sandDark = lam('#b67f5e');
  const sandLight = lam('#f0c898');

  // facade with three pointed arches (shape with holes, extruded)
  const archShape = (w: number, h: number, holeW: number, holeH: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h);
    s.lineTo(-w / 2, h);
    s.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-holeW / 2, 0.2);
    hole.lineTo(-holeW / 2, holeH * 0.62);
    hole.quadraticCurveTo(-holeW / 2, holeH * 0.95, 0, holeH);
    hole.quadraticCurveTo(holeW / 2, holeH * 0.95, holeW / 2, holeH * 0.62);
    hole.lineTo(holeW / 2, 0.2);
    hole.closePath();
    s.holes.push(hole);
    return s;
  };
  const facade = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(26, 12, 7.4, 9.4), {depth: 1.4, bevelEnabled: false}), sand);
  facade.position.set(0, 0, 0);
  mosque.add(facade);
  for (const sx of [-8.6, 8.6]) {
    const sideArch = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(6.2, 9, 3.6, 6.4), {depth: 1.1, bevelEnabled: false}), sandDark);
    sideArch.position.set(sx, 0, 0.5);
    mosque.add(sideArch);
  }
  // glowing interior behind the arches
  const innerGlow = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 11.6), bas('#ffb45e'));
  innerGlow.position.set(0, 5.2, -1.2);
  mosque.add(innerGlow);
  const innerGlow2 = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 8), bas('#ff9b4e'));
  innerGlow2.position.set(-8.6, 4, -0.9);
  mosque.add(innerGlow2);
  const innerGlow3 = innerGlow2.clone();
  innerGlow3.position.x = 8.6;
  mosque.add(innerGlow3);
  // dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.4, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), sandLight);
  dome.position.set(0, 13.6, -1.2);
  mosque.add(dome);
  const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 1.2, 16), sandDark);
  domeBase.position.set(0, 13.2, -1.2);
  mosque.add(domeBase);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.2, 8), lam('#f0c060'));
  finial.position.set(0, 20.4, -1.2);
  mosque.add(finial);
  const domeGlow = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffc27a, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false}));
  domeGlow.scale.set(24, 24, 1);
  domeGlow.position.set(0, 14.5, -2.4);
  mosque.add(domeGlow);

  // minarets
  const minarets: THREE.Group[] = [];
  for (const sx of [-10.4, 10.4]) {
    const m = new THREE.Group();
    m.position.set(sx, 0, -1.6);
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7, 2.6), sand);
    base.position.y = 3.5;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, 13, 8), sandLight);
    shaft.position.y = 13;
    const bal1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.5, 0.4, 10), sandDark);
    bal1.position.y = 19.4;
    const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 4.4, 8), sandLight);
    shaft2.position.y = 21.8;
    const bal2 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.2, 0.34, 10), sandDark);
    bal2.position.y = 24.0;
    const lampTop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.3, 8), bas('#ffc06a'));
    lampTop.position.y = 25.0;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.4, 8), lam('#e8b262'));
    cap.position.y = 26.8;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffb45c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false}));
    glow.scale.set(7, 7, 1);
    glow.position.y = 23;
    m.add(base, shaft, bal1, shaft2, bal2, lampTop, cap, glow);
    mosque.add(m);
    minarets.push(m);
  }
  scene.add(mosque);

  // distant city silhouette behind the mosque (low boxes with domes)
  const farSpecs: typeof stoneSpecs = [];
  for (let i = 0; i < 26; i++) {
    const x = -48 + i * 3.8 + rng() * 2;
    if (Math.abs(x) < 14) continue;
    const h = 4 + rng() * 7;
    farSpecs.push({pos: [x, h / 2, -44 - rng() * 6], scale: [3.4 + rng() * 2, h, 4], color: i % 3 === 0 ? '#4a3358' : '#3b2a4e', rot: [0, 0, 0]});
  }
  scene.add(instanced(farSpecs, lam('#ffffff')));

  // ------------------------------------------------------------ street furniture: lantern strings, bunting, lamps
  const swayers: {group: THREE.Group; phase: number; amp: number}[] = [];
  const glowSprites: {sprite: THREE.Sprite; base: number; phase: number}[] = [];
  const bulbSpecs: typeof stoneSpecs = [];
  const stringZs = [4.4, 0.2, -4.6, -10.4, -16.6, -22.4];
  const lineMat = new THREE.LineBasicMaterial({color: 0x1f1626});
  stringZs.forEach((z, idx) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10;
      pts.push(new THREE.Vector3(-7.2 + 14.4 * s, 5.6 - Math.sin(Math.PI * s) * 0.85, z));
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    for (let i = 1; i < 10; i++) {
      bulbSpecs.push({pos: [pts[i].x, pts[i].y - 0.12, z], scale: [0.13, 0.18, 0.13], color: idx % 2 === 0 ? '#ffd27a' : '#ffb254', rot: [0, 0, 0]});
    }
  });
  scene.add(instanced(bulbSpecs, bas('#ffffff'), new THREE.IcosahedronGeometry(0.5, 0)));

  // bunting
  const flagColors = ['#ff5a4e', '#ffc45c', '#57d0c4', '#fff0d2', '#c86ad8', '#ff9d4d'];
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.46, 0], 3));
  flagGeo.computeVertexNormals();
  const flagSpecs: typeof stoneSpecs = [];
  [4.6, -2.6, -8.2, -13.8, -19.6, -24.2].forEach((z, idx) => {
    for (let i = 0; i < 12; i++) {
      const s = (i + 0.5) / 12;
      flagSpecs.push({pos: [-6.8 + 13.6 * s, 6.9 - Math.sin(Math.PI * s) * 0.8, z], scale: [0.85, 0.85, 1], color: flagColors[(i + idx) % flagColors.length], rot: [0, 0, 0]});
    }
  });
  const flags = instanced(flagSpecs, new THREE.MeshBasicMaterial({color: '#ffffff', side: THREE.DoubleSide}), flagGeo);
  scene.add(flags);

  // street lamp (left)
  const lampPost = new THREE.Group();
  lampPost.position.set(-4.6, 0, -1.6);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.6, 6), lam('#2c2230'));
  post.position.y = 2.3;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.07, 0.07), lam('#2c2230'));
  arm.position.set(0.36, 4.55, 0);
  const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.34, 6), lam('#2c2230'));
  lampHead.position.set(0.74, 4.42, 0);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bas('#ffd489'));
  lampBulb.position.set(0.74, 4.2, 0);
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffc070, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false}));
  lampGlow.scale.set(3.4, 3.4, 1);
  lampGlow.position.set(0.74, 4.2, 0);
  lampPost.add(post, arm, lampHead, lampBulb, lampGlow);
  scene.add(lampPost);
  glowSprites.push({sprite: lampGlow, base: 3.4, phase: 0.3});

  // ------------------------------------------------------------ Uncle Hassan's shop (right, around z = -1.6)
  const shop = new THREE.Group();
  shop.position.set(3.4, 0, -1.7);
  const wood = lam('#5c3a2c');
  const woodLight = lam('#8a5a3a');
  const counter = new THREE.Mesh(unitBox, wood);
  counter.scale.set(1.1, 0.95, 3.2);
  counter.position.set(0.1, 0.47, 0);
  shop.add(counter);
  const counterTop = new THREE.Mesh(unitBox, woodLight);
  counterTop.scale.set(1.24, 0.06, 3.34);
  counterTop.position.set(0.1, 0.97, 0);
  shop.add(counterTop);
  // striped awning
  const stripeTex = canvasTex(128, 64, (ctx) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#f3e3c4' : '#c9402e';
      ctx.fillRect(i * 16, 0, 17, 64);
    }
  });
  const awningMat = new THREE.MeshLambertMaterial({map: stripeTex, flatShading: true});
  const awning = new THREE.Mesh(unitBox, awningMat);
  awning.scale.set(1.8, 0.05, 3.6);
  awning.position.set(-0.35, 2.9, 0);
  awning.rotation.z = 0.26;
  shop.add(awning);
  const valance = new THREE.Mesh(unitBox, awningMat);
  valance.scale.set(0.05, 0.26, 3.6);
  valance.position.set(-1.2, 2.52, 0);
  shop.add(valance);
  // hanging bulbs under the awning
  for (let i = 0; i < 4; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), bas('#ffd489'));
    bulb.position.set(-0.55, 2.32 - (i % 2) * 0.1, -1.25 + i * 0.85);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffb45c, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false}));
    halo.scale.set(1.1, 1.1, 1);
    halo.position.copy(bulb.position);
    shop.add(bulb, halo);
    glowSprites.push({sprite: halo, base: 1.1, phase: i * 1.3});
  }
  // tea kettle + glasses + bread
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.32, 8), lam('#c8913f'));
  kettle.position.set(0.1, 1.16, -1.15);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 6), lam('#c8913f'));
  spout.position.set(-0.12, 1.22, -1.15);
  spout.rotation.z = 0.9;
  shop.add(kettle, spout);
  const traySpecs: typeof stoneSpecs = [];
  for (let i = 0; i < 5; i++) {
    traySpecs.push({pos: [0.14, 1.06, 0.3 + i * 0.24], scale: [0.2, 0.14, 0.2], color: '#e8b25c', rot: [0, rng(), 0]});
  }
  for (let i = 0; i < 6; i++) {
    traySpecs.push({pos: [0.2, 1.08, -0.72 + i * 0.11], scale: [0.26, 0.09, 0.24], color: i % 2 ? '#e2a04a' : '#c9793a', rot: [0, 0, 0]});
  }
  shop.add(instanced(traySpecs, lam('#ffffff')));
  scene.add(shop);

  // steam rising from the tea (animated planes)
  const steamTex = canvasTex(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
  const steams: THREE.Sprite[] = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: steamTex, transparent: true, opacity: 0.4, depthWrite: false}));
    sp.position.set(3.42, 1.4, -2.85);
    sp.scale.set(0.6, 0.6, 1);
    scene.add(sp);
    steams.push(sp);
  }

  // ------------------------------------------------------------ characters
  const skin = lam('#c68a5e');
  const skinShade = lam('#a87048');
  const dark = bas('#1e1420');
  const white = lam('#f2ece0');

  // Yusuf (the kid)
  const kid = new THREE.Group();
  const kidBody = new THREE.Group();
  const kidThobe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.62, 10), lam('#e9e0cc'));
  kidThobe.position.y = 0.42;
  const kidStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.295, 0.09, 10), lam('#3a5f9a'));
  kidStripe.position.y = 0.2;
  const kidArmL = new THREE.Group();
  const kidArmR = new THREE.Group();
  for (const [grp, sx] of [[kidArmL, -1], [kidArmR, 1]] as [THREE.Group, number][]) {
    grp.position.set(sx * 0.25, 0.66, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.36, 6), lam('#e9e0cc'));
    sleeve.position.y = -0.17;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.05, 6), lam('#3a5f9a'));
    cuff.position.y = -0.36;
    const hand = new THREE.Mesh(new THREE.IcosahedronGeometry(0.062, 0), skin);
    hand.position.y = -0.42;
    grp.add(sleeve, cuff, hand);
    kidBody.add(grp);
  }
  const kidHead = new THREE.Group();
  kidHead.position.y = 0.84;
  const kidFace = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 1), skin);
  const kidCap = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.11, 10), white);
  kidCap.position.y = 0.145;
  const kidCapTop = new THREE.Mesh(new THREE.SphereGeometry(0.185, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), white);
  kidCapTop.position.y = 0.2;
  const kidCapBand = new THREE.Mesh(new THREE.CylinderGeometry(0.192, 0.196, 0.035, 10), lam('#c94a3c'));
  kidCapBand.position.y = 0.1;
  const kidEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), dark);
  kidEyeL.position.set(-0.07, 0.03, 0.168);
  const kidEyeR = kidEyeL.clone();
  kidEyeR.position.x = 0.07;
  const kidBrowL = new THREE.Mesh(unitBox, lam('#2a1a18'));
  kidBrowL.scale.set(0.085, 0.024, 0.03);
  kidBrowL.position.set(-0.072, 0.085, 0.175);
  const kidBrowR = kidBrowL.clone();
  kidBrowR.position.x = 0.072;
  const kidMouth = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), lam('#40181c'));
  kidMouth.position.set(0, -0.07, 0.165);
  kidMouth.scale.set(1.15, 0.35, 0.4);
  const kidNose = new THREE.Mesh(new THREE.IcosahedronGeometry(0.026, 0), skinShade);
  kidNose.position.set(0, -0.01, 0.19);
  kidHead.add(kidFace, kidCap, kidCapTop, kidCapBand, kidEyeL, kidEyeR, kidBrowL, kidBrowR, kidMouth, kidNose);
  kidBody.add(kidThobe, kidStripe, kidHead);
  kid.add(kidBody);
  kid.position.set(0.9, 0, -1.2);
  kid.rotation.y = -0.32;
  scene.add(kid);

  // Uncle Hassan (shopkeeper)
  const hassan = new THREE.Group();
  const hassanBody = new THREE.Group();
  const galabeya = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.46, 1.15, 10), lam('#f1ead9'));
  galabeya.position.y = 0.62;
  const galabeyaStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.315, 0.07, 10), lam('#b7954e'));
  galabeyaStripe.position.y = 1.06;
  const hassanHead = new THREE.Group();
  hassanHead.position.y = 1.42;
  const hassanFace = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 1), skin);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.3, 8), white);
  beard.position.set(0, -0.17, 0.12);
  beard.rotation.x = 0.25;
  const mustache = new THREE.Mesh(unitBox, white);
  mustache.scale.set(0.2, 0.045, 0.05);
  mustache.position.set(0, -0.045, 0.185);
  const turban = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.24, 0.17, 10), lam('#f6efe0'));
  turban.position.y = 0.17;
  const turbanTop = new THREE.Mesh(new THREE.SphereGeometry(0.215, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), lam('#f6efe0'));
  turbanTop.position.y = 0.25;
  const turbanBand = new THREE.Mesh(new THREE.CylinderGeometry(0.222, 0.232, 0.05, 10), lam('#b23b32'));
  turbanBand.position.y = 0.13;
  const glassL = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.012, 6, 12), lam('#2a1e2c'));
  glassL.position.set(-0.07, 0.05, 0.18);
  const glassR = glassL.clone();
  glassR.position.x = 0.07;
  const hEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), dark);
  hEyeL.position.set(-0.07, 0.05, 0.172);
  const hEyeR = hEyeL.clone();
  hEyeR.position.x = 0.07;
  hassanHead.add(hassanFace, beard, mustache, turban, turbanTop, turbanBand, glassL, glassR, hEyeL, hEyeR);

  const hArmL = new THREE.Group();
  const hArmR = new THREE.Group();
  for (const [grp, sx] of [[hArmL, -1], [hArmR, 1]] as [THREE.Group, number][]) {
    grp.position.set(sx * 0.36, 1.1, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.55, 6), lam('#f1ead9'));
    sleeve.position.y = -0.26;
    const hand = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), skin);
    hand.position.y = -0.58;
    grp.add(sleeve, hand);
    hassanBody.add(grp);
  }
  // tea glass in Hassan's right hand
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.13, 8), bas('#d98a3a', {transparent: true, opacity: 0.9}));
  glass.position.set(0, -0.68, 0.06);
  hArmR.add(glass);
  hassanBody.add(galabeya, galabeyaStripe, hassanHead);
  hassan.add(hassanBody);
  hassan.position.set(3.25, 0, -0.85);
  hassan.rotation.y = -0.42;
  scene.add(hassan);

  // ------------------------------------------------------------ first-person falafel wrap
  const handRig = new THREE.Group();
  const handGroup = new THREE.Group();
  handGroup.position.set(-0.17, -0.3, -0.78);
  handGroup.rotation.set(-0.12, 0.3, -0.12);
  const wrapPaper = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.4, 8), lam('#e8dcc2'));
  wrapPaper.position.y = 0.0;
  const wrapBand = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.096, 0.085, 8), lam('#c9402e'));
  wrapBand.position.y = -0.1;
  const pita = new THREE.Mesh(new THREE.SphereGeometry(0.125, 8, 6), lam('#e2b06a'));
  pita.position.y = 0.2;
  pita.scale.set(1.05, 0.8, 1.05);
  const fal1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.062, 0), lam('#b36a28'));
  fal1.position.set(0.03, 0.29, 0.03);
  const fal2 = fal1.clone();
  fal2.position.set(-0.04, 0.28, -0.02);
  const fal3 = fal1.clone();
  fal3.position.set(0.01, 0.27, 0.09);
  const lettuce = new THREE.Mesh(unitBox, lam('#4f8a3a'));
  lettuce.scale.set(0.16, 0.035, 0.15);
  lettuce.position.set(0.0, 0.33, 0.0);
  const thumbF = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), skin);
  thumbF.position.set(-0.11, 0.05, 0.05);
  handGroup.add(wrapPaper, wrapBand, pita, fal1, fal2, fal3, lettuce, thumbF);
  handRig.add(handGroup);
  scene.add(handRig);

  // ------------------------------------------------------------ pigeons, dust
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.6, 0.04, 0.2, 0.58, 0.02, -0.2], 3));
  wingGeo.computeVertexNormals();
  const birdMat = new THREE.MeshBasicMaterial({color: 0x241a30, side: THREE.DoubleSide});
  const birds: {group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; r: number; a0: number; speed: number; y: number; phase: number}[] = [];
  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group();
    const wingL = new THREE.Mesh(wingGeo, birdMat);
    const wingR = new THREE.Mesh(wingGeo, birdMat);
    wingR.scale.x = -1;
    g.add(wingL, wingR);
    g.scale.setScalar(1.3);
    scene.add(g);
    birds.push({group: g, wingL, wingR, r: 2 + rng() * 5, a0: rng() * Math.PI * 2, speed: 0.5 + rng() * 0.5, y: 12 + rng() * 7, phase: rng() * 6});
  }

  const DUST = 240;
  const dustBase = new Float32Array(DUST * 3);
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustBase[i * 3] = (rng() - 0.5) * 12;
    dustBase[i * 3 + 1] = 0.4 + rng() * 5.5;
    dustBase[i * 3 + 2] = 7 - rng() * 30;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustTex = canvasTex(32, 32, (ctx) => {
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,240,214,1)');
    g.addColorStop(0.4, 'rgba(255,214,150,0.5)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
  });
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({map: dustTex, color: 0xffd9a2, size: 0.11, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending}));
  dust.frustumCulled = false;
  scene.add(dust);

  // sun shafts from behind the mosque
  const shaftTex = canvasTex(32, 128, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,214,150,0)');
    g.addColorStop(0.4, 'rgba(255,200,120,0.3)');
    g.addColorStop(0.8, 'rgba(255,180,96,0.14)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 128);
  });
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 40),
      new THREE.MeshBasicMaterial({map: shaftTex, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}),
    );
    shaft.position.set(-8 + i * 4, 13, -22 - (i % 2) * 4);
    shaft.rotation.z = -0.28 + i * 0.05;
    scene.add(shaft);
    shafts.push(shaft);
  }

  // ------------------------------------------------------------ colors for cross-fade
  const fogNight = new THREE.Color(0x3b2f60);
  const fogDawn = new THREE.Color(0xe89a6a);
  const hemiSkyNight = new THREE.Color(0x8f86d8);
  const hemiSkyDawn = new THREE.Color(0xffc9a0);
  const rimNight = new THREE.Color(0x9d7ce0);
  const rimDawn = new THREE.Color(0xffa25a);
  const fillNight = new THREE.Color(0x9b8cf0);
  const fillDawn = new THREE.Color(0xffd2a8);

  const update = (s: AkbarState) => {
    const t = s.t;
    const dawn = clamp01(s.dawn);

    // camera
    camera.position.set(s.camPos[0], s.camPos[1] + Math.sin(s.walkPhase * 2) * 0.035 * s.bob, s.camPos[2]);
    camera.position.x += Math.sin(s.walkPhase) * 0.018 * s.bob;
    camera.lookAt(s.camLook[0], s.camLook[1], s.camLook[2]);
    camera.rotation.z += Math.sin(s.walkPhase) * 0.005 * s.bob;

    // sky cross-fade + environment
    (nightSky.material as THREE.MeshBasicMaterial).opacity = 1 - dawn * 0.92;
    (dawnSky.material as THREE.MeshBasicMaterial).opacity = dawn;
    starMat.opacity = 0.95 * (1 - dawn * 0.72);
    moonMat.opacity = 0.95 * (1 - dawn * 0.45);
    (moonHalo.material as THREE.SpriteMaterial).opacity = 0.5 * (1 - dawn * 0.6);
    scene.fog!.color.copy(lerpColor(fogNight, fogDawn, dawn));
    hemi.color.copy(lerpColor(hemiSkyNight, hemiSkyDawn, dawn));
    hemi.intensity = 0.95 + 0.3 * dawn;
    rim.color.copy(lerpColor(rimNight, rimDawn, dawn));
    rim.intensity = 1.1 + 1.4 * dawn;
    fill.color.copy(lerpColor(fillNight, fillDawn, dawn));
    fill.intensity = 0.6 - 0.25 * dawn;
    scene.fog = new THREE.Fog(scene.fog!.color.getHex(), 26 - 4 * dawn, 150);

    // moon + clouds drift
    moon.position.y = 30 + dawn * 6;
    clouds.forEach((c, i) => {
      c.sprite.position.x = ((c.baseX + t * c.speed + 90) % 180) - 90;
      c.sprite.position.y = c.y + Math.sin(t * 0.2 + i) * 0.6;
    });

    // lanterns, bulbs, flags
    swing(lampPost, 0, 0.02, t);
    glowSprites.forEach((g) => {
      const k = 1 + 0.1 * Math.sin(t * 3 + g.phase);
      g.sprite.scale.set(g.base * k, g.base * k, 1);
    });
    flags.rotation.z = Math.sin(t * 1.3) * 0.004;

    // steam
    steams.forEach((sp, i) => {
      const u = ((t * 0.35 + i * 0.25) % 1 + 1) % 1;
      sp.position.y = 1.25 + u * 1.1;
      sp.position.x = 3.42 + Math.sin(u * 6 + i) * 0.12;
      const sc = 0.35 + u * 0.7;
      sp.scale.set(sc, sc, 1);
      (sp.material as THREE.SpriteMaterial).opacity = 0.42 * (1 - u);
    });

    // ---------- Yusuf
    kid.visible = s.kid.visible > 0.01;
    kid.position.set(s.kid.x, 0, s.kid.z);
    kid.rotation.y = s.kid.yaw;
    const k = s.kid;
    kidBody.position.y = Math.abs(Math.sin(t * 13)) * 0.05 * k.laugh + Math.sin(t * 2.2) * 0.008;
    kidBody.rotation.x = 0.05 * Math.sin(t * 1.6) + 0.12 * k.lean - 0.08 * k.lookUp;
    kidBody.rotation.z = Math.sin(t * 12) * 0.05 * k.laugh + 0.05 * k.shrug;
    kidHead.rotation.x = -0.5 * k.lookUp + Math.sin(t * 11) * 0.07 * k.laugh - 0.05 * k.lean;
    kidHead.rotation.z = Math.sin(t * 11) * 0.1 * k.laugh + 0.1 * k.shrug;
    kidHead.rotation.y = Math.sin(t * 1.8) * 0.05;
    // mouth: wide open when laughing/talking
    const mouthOpen = Math.max(0.25, 0.35 + 1.6 * k.mouth + 1.1 * k.laugh);
    kidMouth.scale.set(1.05 + 0.3 * k.laugh, mouthOpen, 0.4);
    kidMouth.position.y = -0.07 - 0.025 * Math.min(1, mouthOpen - 0.3);
    // brows lift when emphasising
    kidBrowL.position.y = 0.085 + 0.035 * k.laugh + 0.03 * k.point;
    kidBrowR.position.y = kidBrowL.position.y;
    // eyes squint a touch when laughing
    const squint = 1 - 0.45 * k.laugh;
    kidEyeL.scale.y = squint;
    kidEyeR.scale.y = squint;
    // arms: right arm points up, left arm rests on belly when laughing, both out on shrug
    kidArmR.rotation.x = -2.55 * k.point - 1.1 * k.laugh - 0.5 * k.hold;
    kidArmR.rotation.z = 0.25 + 0.55 * k.shrug + 0.2 * k.laugh;
    kidArmL.rotation.x = -1.15 * k.laugh - 0.35 * k.hold;
    kidArmL.rotation.z = -0.2 - 0.75 * k.shrug - 0.3 * k.laugh;
    kidArmL.rotation.x += Math.sin(t * 2.3) * 0.04;
    kidArmR.rotation.x += Math.sin(t * 2.1 + 1) * 0.04;

    // ---------- Uncle Hassan
    hassan.visible = s.hassan.visible > 0.01;
    const h = s.hassan;
    hassanBody.position.y = Math.abs(Math.sin(t * 9)) * 0.03 * h.laugh + Math.sin(t * 1.9) * 0.006;
    hassanBody.rotation.x = 0.04 * Math.sin(t * 1.5) + 0.14 * h.lean;
    hassanBody.rotation.z = Math.sin(t * 8) * 0.03 * h.laugh;
    hassanHead.rotation.x = -0.1 * h.point + 0.28 * h.sip + Math.sin(t * 9) * 0.05 * h.laugh - 0.05 * h.lean;
    hassanHead.rotation.z = Math.sin(t * 1.4) * 0.03 + Math.sin(t * 8) * 0.06 * h.laugh;
    hArmR.rotation.x = -1.25 * h.sip - 1.9 * h.point - 0.6 * h.laugh;
    hArmR.rotation.z = 0.15 + 0.2 * h.sip;
    hArmL.rotation.x = -0.25 * h.laugh;
    hArmL.rotation.z = -0.15 - 0.5 * h.laugh;
    hArmL.rotation.x += Math.sin(t * 1.8 + 0.6) * 0.05;

    // ---------- falafel hand
    handRig.position.copy(camera.position);
    handRig.quaternion.copy(camera.quaternion);
    handGroup.visible = s.hand > 0.01;
    handGroup.scale.setScalar(Math.max(0.001, s.hand));
    handGroup.position.y = -0.3 + Math.sin(s.walkPhase * 2) * 0.02 * s.bob - 0.16 * easeIn01(s.handRaise) + 0.12 * s.handRaise;
    handGroup.rotation.z = -0.1 + 0.25 * s.handRaise;
    handGroup.rotation.x = -0.1 - 0.3 * s.handRaise;

    // ---------- birds
    birds.forEach((b, i) => {
      const ang = b.a0 + t * b.speed * 0.3;
      const lift = s.pigeons * (6 + (i % 4) * 2.4);
      const rad = b.r * (1 + s.pigeons * 1.6) + 2.5;
      b.group.position.set(Math.cos(ang) * rad * 0.8, b.y + Math.sin(t * 1.6 + b.phase) * 0.5 + lift, -30 + Math.sin(ang) * rad * 0.5);
      b.group.rotation.y = -ang + Math.PI / 2;
      const flap = Math.sin(t * 14 + b.phase) * 0.8 + 0.2;
      b.wingL.rotation.x = flap;
      b.wingR.rotation.x = -flap;
    });

    // ---------- dust
    for (let i = 0; i < DUST; i++) {
      dustPos[i * 3] = dustBase[i * 3] + Math.sin(t * 0.4 + i * 1.7) * 0.35;
      dustPos[i * 3 + 1] = dustBase[i * 3 + 1] + Math.sin(t * 0.55 + i * 0.9) * 0.25 + ((t * 0.05 + i * 0.013) % 0.6);
      dustPos[i * 3 + 2] = dustBase[i * 3 + 2];
    }
    (dustGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;

    // ---------- shafts
    shafts.forEach((sh, i) => {
      (sh.material as THREE.MeshBasicMaterial).opacity = (0.12 + 0.34 * dawn) * (0.75 + 0.25 * Math.sin(t * 0.6 + i * 1.4));
    });

    // subtle breathing glow on the shop key light (keeps light alive every frame)
    shopLightA.intensity = 15 + 2.5 * Math.sin(t * 2.4) + 3 * s.glowPulse;
    heroKey.intensity = 7 + 1.5 * Math.sin(t * 1.7 + 1) + 4 * s.glowPulse;
    mosqueLight.intensity = 50 + 14 * dawn;

    renderer.render(scene, camera);
  };

  function swing(obj: THREE.Object3D, rx: number, rz: number, t: number) {
    obj.rotation.x = rx + Math.sin(t * 0.7) * rz;
    obj.rotation.z = Math.sin(t * 0.9) * rz;
  }
  function easeIn01(u: number) {
    const c = clamp01(u);
    return c * c * (3 - 2 * c);
  }

  const dispose = () => renderer.dispose();
  return {update, dispose};
};
