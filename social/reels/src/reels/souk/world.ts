import * as THREE from 'three';

export type SoukState = {
  t: number;
  camPos: [number, number, number];
  camLook: [number, number, number];
  bob: number;
  walkPhase: number;
  lampGlow: number;
  seller: {point: number; shrug: number; laugh: number; lean: number};
  board: string;
  boardFlip: number;
  catX: number;
  catWalk: number;
  catVisible: number;
  hand: number;
  birds: number;
  sparksT: number;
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

const lam = (color: string) => new THREE.MeshLambertMaterial({color, flatShading: true});
const bas = (color: string, extra: Partial<THREE.MeshBasicMaterialParameters> = {}) =>
  new THREE.MeshBasicMaterial({color, ...extra});

type InstanceSpec = {pos: [number, number, number]; scale: [number, number, number]; color?: string; rot?: [number, number, number]};

const buildInstanced = (geometry: THREE.BufferGeometry, material: THREE.Material, specs: InstanceSpec[]) => {
  const mesh = new THREE.InstancedMesh(geometry, material, specs.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  specs.forEach((s, i) => {
    dummy.position.set(...s.pos);
    dummy.scale.set(...s.scale);
    if (s.rot) dummy.rotation.set(...s.rot);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (s.color) {
      color.set(s.color);
      mesh.setColorAt(i, color);
    }
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
};

export type SoukWorld = {
  update: (state: SoukState) => void;
  dispose: () => void;
};

export const createSoukWorld = (canvas: HTMLCanvasElement): SoukWorld => {
  const rng = mulberry32(20261230);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf2a05f, 18, 112);
  const camera = new THREE.PerspectiveCamera(63, 1080 / 1920, 0.05, 320);

  // ---------------------------------------------------------------- lights
  scene.add(new THREE.HemisphereLight(0xffc68c, 0x6e3a2c, 1.15));
  const sunLight = new THREE.DirectionalLight(0xffb070, 2.1);
  sunLight.position.set(4, 10, -34);
  scene.add(sunLight);
  const fillLight = new THREE.DirectionalLight(0xffd9b4, 0.6);
  fillLight.position.set(-5, 7, 16);
  scene.add(fillLight);
  const heroLight = new THREE.PointLight(0xffa64a, 14, 12, 2);
  heroLight.position.set(1.5, 1.75, -1.45);
  scene.add(heroLight);
  const alleyLightA = new THREE.PointLight(0xff9b40, 22, 13, 2);
  alleyLightA.position.set(-1.5, 2.9, -8);
  scene.add(alleyLightA);
  const alleyLightB = new THREE.PointLight(0xff9b40, 22, 14, 2);
  alleyLightB.position.set(1.6, 2.8, -22);
  scene.add(alleyLightB);

  // ---------------------------------------------------------------- textures
  const glowTex = canvasTex(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,240,205,1)');
    g.addColorStop(0.22, 'rgba(255,196,100,0.7)');
    g.addColorStop(0.55, 'rgba(255,140,50,0.2)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

  const skyTex = canvasTex(32, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#1f1840');
    g.addColorStop(0.3, '#4b2a58');
    g.addColorStop(0.52, '#a04a56');
    g.addColorStop(0.68, '#e47a4c');
    g.addColorStop(0.8, '#ffab5c');
    g.addColorStop(0.9, '#ffd58f');
    g.addColorStop(1, '#ffe6b8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 256);
  });

  const stripe = (a: string, b: string, n = 10) => {
    const tex = canvasTex(128, 64, (ctx) => {
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = i % 2 === 0 ? a : b;
        ctx.fillRect((i * 128) / n, 0, 128 / n + 1, 64);
      }
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = '#1a0d08';
      for (let y = 0; y < 64; y += 4) ctx.fillRect(0, y, 128, 1);
    });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  };

  const rug = (colors: string[]) =>
    canvasTex(96, 144, (ctx) => {
      ctx.fillStyle = colors[0];
      ctx.fillRect(0, 0, 96, 144);
      ctx.fillStyle = colors[1];
      ctx.fillRect(8, 8, 80, 128);
      ctx.fillStyle = colors[0];
      ctx.fillRect(18, 18, 60, 108);
      ctx.fillStyle = colors[2];
      ctx.beginPath();
      ctx.moveTo(48, 38);
      ctx.lineTo(76, 72);
      ctx.lineTo(48, 106);
      ctx.lineTo(20, 72);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors[1];
      ctx.beginPath();
      ctx.arc(48, 72, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors[3];
      ctx.fillRect(0, 66, 8, 12);
      ctx.fillRect(88, 66, 8, 12);
    });

  const gridTex = (line: string, fill: string) =>
    canvasTex(64, 64, (ctx) => {
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, 64, 64);
      ctx.strokeStyle = line;
      ctx.lineWidth = 2;
      for (let i = 8; i < 64; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 64);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(64, i);
        ctx.stroke();
      }
    });

  // ---------------------------------------------------------------- sky
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(160, 20, 14),
    new THREE.MeshBasicMaterial({map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false}),
  );
  sky.position.set(0, 0, -20);
  scene.add(sky);

  const sun = new THREE.Mesh(new THREE.CircleGeometry(11, 28), bas('#fff0cf', {fog: false}));
  sun.position.set(1.5, 11.5, -118);
  scene.add(sun);
  const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffb266, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
  sunHalo.scale.set(78, 78, 1);
  sunHalo.position.set(1.5, 11.5, -117);
  scene.add(sunHalo);

  // ---------------------------------------------------------------- ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(34, 190), lam('#b9805a'));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -46);
  scene.add(ground);

  const tileSpecs: InstanceSpec[] = [];
  const tileColors = ['#c18a5f', '#b47a52', '#cf9a6b', '#a86e4b', '#c59168', '#b98459'];
  for (let z = 15; z > -66; z -= 0.82) {
    for (let x = -2.6; x <= 2.6; x += 0.82) {
      if (rng() < 0.16) continue;
      tileSpecs.push({
        pos: [x + (rng() - 0.5) * 0.12, 0.01, z + (rng() - 0.5) * 0.12],
        scale: [0.68 + rng() * 0.1, 0.035, 0.68 + rng() * 0.1],
        color: tileColors[Math.floor(rng() * tileColors.length)],
        rot: [0, rng() * 0.2 - 0.1, 0],
      });
    }
  }
  scene.add(buildInstanced(new THREE.BoxGeometry(1, 1, 1), lam('#ffffff'), tileSpecs));

  // raised kerbs along both sides
  for (const side of [-1, 1]) {
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 150), lam('#a97550'));
    kerb.position.set(side * 3.05, 0.08, -42);
    scene.add(kerb);
  }

  // ---------------------------------------------------------------- buildings
  const wallColors = ['#e6b584', '#d18a5a', '#efd0a0', '#b9643c', '#cfa070', '#a8563a', '#e2a878', '#bf7a52'];
  const bSpecs: InstanceSpec[] = [];
  const bTrim: InstanceSpec[] = [];
  const bDoor: InstanceSpec[] = [];
  const bWinFrame: InstanceSpec[] = [];
  const bWinLit: InstanceSpec[] = [];
  const bBalcony: InstanceSpec[] = [];

  for (const side of [-1, 1]) {
    let z = 16;
    while (z > -66) {
      const depth = 3.4 + rng() * 1.6;
      const height = 5.2 + rng() * 3.8;
      const width = 4.6;
      const cz = z - depth / 2;
      const cx = side * (3.75 + width / 2);
      const wallColor = wallColors[Math.floor(rng() * wallColors.length)];
      bSpecs.push({pos: [cx, height / 2, cz], scale: [width, height, depth], color: wallColor});
      bTrim.push({pos: [cx, height + 0.1, cz], scale: [width + 0.34, 0.24, depth + 0.34], color: '#8f5638'});
      // door on the alley face
      if (rng() > 0.3) {
        const dz = cz + (rng() - 0.5) * 1.1;
        bDoor.push({pos: [side * 3.68, 1.05, dz], scale: [0.14, 2.1, 1.0], color: '#5b3320'});
        bDoor.push({pos: [side * 3.72, 2.2, dz], scale: [0.2, 0.16, 1.24], color: '#8a5230'});
      }
      // windows
      const windowCount = height > 7 ? 2 : 1;
      for (let k = 0; k < windowCount; k++) {
        const wy = 3.3 + k * 1.9 + rng() * 0.3;
        const wz = cz + (k === 0 ? -1 : 1) * (0.7 + rng() * 0.3);
        bWinFrame.push({pos: [side * 3.7, wy, wz], scale: [0.12, 1.15, 0.86], color: '#43251c'});
        if (rng() < 0.72) {
          bWinLit.push({pos: [side * 3.64, wy, wz], scale: [0.08, 0.92, 0.62], color: rng() < 0.5 ? '#ffcf78' : '#ffb25a'});
        }
      }
      if (rng() < 0.4) {
        bBalcony.push({pos: [cx - side * (width / 2 + 0.34), 3.5 + rng() * 1.2, cz], scale: [0.72, 0.1, 1.7], color: '#7a4630'});
        bBalcony.push({pos: [cx - side * (width / 2 + 0.66), 3.92, cz], scale: [0.07, 0.78, 1.7], color: '#5e3424'});
      }
      z -= depth + 0.22;
    }
  }
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bSpecs));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bTrim));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bDoor));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bWinFrame));
  scene.add(buildInstanced(unitBox, bas('#ffffff'), bWinLit));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bBalcony));

  // far backdrop wall closing the alley
  const farWall = new THREE.Mesh(new THREE.BoxGeometry(40, 12, 2), lam('#9c6148'));
  farWall.position.set(0, 6, -70);
  scene.add(farWall);

  // ---------------------------------------------------------------- minaret + palms
  const minaret = new THREE.Group();
  const minColor = '#8b5560';
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(1.7, 13, 1.7), lam(minColor));
  mBase.position.y = 6.5;
  const mBalcony = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.1, 0.36, 8), lam('#a06a66'));
  mBalcony.position.y = 13.2;
  const mShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 4.4, 8), lam(minColor));
  mShaft.position.y = 15.4;
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), lam('#b97b6a'));
  mDome.position.y = 17.6;
  const mSpire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.8, 6), lam('#d9a05e'));
  mSpire.position.y = 19.2;
  minaret.add(mBase, mBalcony, mShaft, mDome, mSpire);
  minaret.position.set(-12, 0, -86);
  scene.add(minaret);

  const makePalm = (x: number, z: number, h: number) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, h, 5), lam('#5b3a29'));
    trunk.position.y = h / 2;
    trunk.rotation.z = (rng() - 0.5) * 0.16;
    g.add(trunk);
    for (let i = 0; i < 8; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.9, 4), lam(i % 2 === 0 ? '#3e5a37' : '#4d6d3c'));
      leaf.scale.y = 0.34;
      leaf.position.set(Math.cos((i / 8) * Math.PI * 2) * 1.05, h + 0.2, Math.sin((i / 8) * Math.PI * 2) * 1.05);
      leaf.rotation.set(0, -(i / 8) * Math.PI * 2, 1.25);
      leaf.rotation.order = 'YXZ';
      g.add(leaf);
    }
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), lam('#5a7a40'));
    crown.position.y = h + 0.1;
    g.add(crown);
    g.position.set(x, 0, z);
    return g;
  };
  scene.add(makePalm(-8.5, -58, 6.2), makePalm(-6.5, -68, 7.4), makePalm(8.2, -60, 6.6), makePalm(7.0, -72, 7.8), makePalm(-3.5, -80, 8.4));

  // ---------------------------------------------------------------- lanterns
  const swayers: {group: THREE.Group; phase: number; amp: number; base: number}[] = [];
  const glows: {sprite: THREE.Sprite; base: number; phase: number}[] = [];

  const makeFanous = (scale: number) => {
    const g = new THREE.Group();
    const brass = lam('#b98332');
    const glass = bas('#ffb347', {transparent: true, opacity: 0.84});
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.155, 0.42, 6), glass);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), bas('#ffe4a4'));
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.22, 6), brass);
    top.position.y = 0.32;
    const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 6), brass);
    bottom.position.y = -0.32;
    bottom.rotation.x = Math.PI;
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), brass);
    finial.position.y = -0.46;
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.185, 0.42, 6, 1, true), bas('#7a4a1e', {wireframe: true}));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 5, 8), brass);
    ring.position.y = 0.5;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffb45c, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false}));
    glow.scale.set(1.0, 1.0, 1);
    g.add(body, core, top, bottom, finial, frame, ring, glow);
    g.scale.setScalar(scale);
    return {group: g, core, glow};
  };

  // string lights + big lanterns slung across the alley
  const stringZs = [6.4, -3.2, -10.4, -16.8, -24.5, -33, -42, -50];
  const bulbSpecs: InstanceSpec[] = [];
  const lineMat = new THREE.LineBasicMaterial({color: 0x3a2118});
  stringZs.forEach((z, idx) => {
    const pts: THREE.Vector3[] = [];
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const x = -3.5 + 7 * s;
      const y = 4.15 - Math.sin(Math.PI * s) * (0.55 + (idx % 3) * 0.08);
      pts.push(new THREE.Vector3(x, y, z));
    }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    scene.add(line);
    for (let i = 1; i < n; i++) {
      const p = pts[i];
      bulbSpecs.push({pos: [p.x, p.y - 0.09, p.z], scale: [0.11, 0.14, 0.11], color: idx % 2 === 0 ? '#ffd37a' : '#ffb04e'});
    }
    if (idx % 2 === 0 && idx < 7) {
      const side = idx % 4 === 0 ? 1 : -1;
      const sway = new THREE.Group();
      sway.position.set(side * 1.75, 3.72, z);
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 4), lineMat);
      chain.position.y = -0.25;
      const fanous = makeFanous(1.05);
      fanous.group.position.y = -0.78;
      sway.add(chain, fanous.group);
      scene.add(sway);
      swayers.push({group: sway, phase: idx * 1.3 + (side > 0 ? 0.9 : 0), amp: 0.075, base: 0});
      glows.push({sprite: fanous.glow, base: 1.0 * 1.05, phase: idx});
    }
  });
  scene.add(buildInstanced(new THREE.IcosahedronGeometry(0.5, 0), bas('#ffffff'), bulbSpecs));

  // bunting flags
  const flagColors = ['#d3452e', '#f0a63a', '#1f7a82', '#f6e3c4', '#8c3a64'];
  const flagZs = [8.6, 1.2, -6.6, -13.5, -20.5, -29, -38];
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.19, 0, 0, 0.19, 0, 0, 0, -0.42, 0], 3));
  flagGeo.computeVertexNormals();
  const flagSpecs: InstanceSpec[] = [];
  flagZs.forEach((z, idx) => {
    for (let i = 0; i < 9; i++) {
      const s = (i + 0.5) / 9;
      const x = -3.3 + 6.6 * s;
      const y = 4.55 - Math.sin(Math.PI * s) * 0.62;
      flagSpecs.push({pos: [x, y, z], scale: [1.1, 1.1, 1], color: flagColors[(i + idx) % flagColors.length]});
    }
  });
  const flags = buildInstanced(flagGeo, new THREE.MeshBasicMaterial({color: '#ffffff', side: THREE.DoubleSide}), flagSpecs);
  scene.add(flags);

  // ---------------------------------------------------------------- stalls
  const wood = lam('#6b3e26');
  const woodLight = lam('#8e5630');
  const brassMat = lam('#c89544');
  const counterGeo = new THREE.BoxGeometry(1, 1, 1);
  const coneGeo = new THREE.ConeGeometry(0.5, 1, 6);
  const potGeo = new THREE.CylinderGeometry(0.5, 0.42, 1, 8);
  const stripeRed = stripe('#c9402e', '#f4e3c4');
  const stripeTeal = stripe('#1f6f78', '#f1dfbd');
  const stripeGold = stripe('#e0a13a', '#7d2c2a');
  const awningMats = [stripeRed, stripeTeal, stripeGold].map(
    (map) => new THREE.MeshLambertMaterial({map, flatShading: true}),
  );
  const rugTexes = [
    rug(['#8e2a26', '#f0c06a', '#1f6f78', '#f4e6cc']),
    rug(['#1e4f66', '#f2b35a', '#a8322c', '#f6e8cf']),
    rug(['#6f2348', '#efc278', '#2c7a6d', '#f6e8cf']),
  ];

  const addStall = (side: number, z: number, variant: number) => {
    const g = new THREE.Group();
    g.position.set(side * 2.62, 0, z);
    // counter
    const counter = new THREE.Mesh(counterGeo, wood);
    counter.scale.set(1.05, 0.92, 2.1);
    counter.position.set(0, 0.46, 0);
    g.add(counter);
    const top = new THREE.Mesh(counterGeo, woodLight);
    top.scale.set(1.16, 0.06, 2.22);
    top.position.set(0, 0.95, 0);
    g.add(top);
    // poles
    for (const pz of [-0.95, 0.95]) {
      const pole = new THREE.Mesh(counterGeo, wood);
      pole.scale.set(0.07, 2.6, 0.07);
      pole.position.set(side * -0.62, 1.3, pz);
      g.add(pole);
    }
    // awning
    const awning = new THREE.Mesh(counterGeo, awningMats[(variant + (side > 0 ? 1 : 0)) % awningMats.length]);
    awning.scale.set(1.7, 0.045, 2.5);
    awning.position.set(side * -0.36, 2.48, 0);
    awning.rotation.z = side * 0.3;
    g.add(awning);
    const valance = new THREE.Mesh(counterGeo, awningMats[(variant + (side > 0 ? 1 : 0)) % awningMats.length]);
    valance.scale.set(0.05, 0.22, 2.5);
    valance.position.set(side * -1.14, 2.14, 0);
    g.add(valance);

    const put = (mesh: THREE.Mesh, x: number, y: number, zz: number, sx: number, sy: number, sz: number) => {
      mesh.position.set(x, y, zz);
      mesh.scale.set(sx, sy, sz);
      g.add(mesh);
      return mesh;
    };

    if (variant % 5 === 0) {
      // spices
      const spiceColors = ['#d9862b', '#b33a26', '#b58a2f', '#7a452a'];
      for (let i = 0; i < 4; i++) {
        const cone = new THREE.Mesh(coneGeo, lam(spiceColors[i]));
        put(cone, (rng() - 0.5) * 0.3, 1.18, -0.72 + i * 0.42, 0.46, 0.36, 0.46);
      }
      const tray = new THREE.Mesh(potGeo, brassMat);
      put(tray, 0.1, 0.99, 0.86, 0.62, 0.04, 0.62);
    } else if (variant % 5 === 1) {
      // hanging mini lanterns
      for (let i = 0; i < 3; i++) {
        const f = makeFanous(0.62);
        f.group.position.set(side * -0.35, 1.62 - i * 0.1, -0.6 + i * 0.6);
        g.add(f.group);
        glows.push({sprite: f.glow, base: 1.0 * 0.62, phase: z + i});
      }
      const pot = new THREE.Mesh(potGeo, lam('#b06a3c'));
      put(pot, 0.05, 1.2, 0.55, 0.34, 0.44, 0.34);
    } else if (variant % 5 === 2) {
      // textiles: folded cloth stacks + wall rug
      const clothColors = ['#1f6f78', '#8c3a64', '#e0a13a', '#f0e0c0', '#b33a26'];
      for (let i = 0; i < 4; i++) {
        const cloth = new THREE.Mesh(counterGeo, lam(clothColors[i]));
        put(cloth, (rng() - 0.5) * 0.15, 1.02 + i * 0.09, -0.55 + (rng() - 0.5) * 0.1, 0.74, 0.08, 0.86);
      }
      const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.85), new THREE.MeshLambertMaterial({map: rugTexes[(variant + (side > 0 ? 1 : 0)) % 3]}));
      carpet.position.set(side * -1.62, 1.95, 0.55);
      carpet.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(carpet);
    } else if (variant % 5 === 3) {
      // brass pots
      const potColors = ['#c89544', '#a86a3c', '#d9a94e', '#8e5630'];
      for (let i = 0; i < 3; i++) {
        const pot = new THREE.Mesh(potGeo, lam(potColors[i]));
        put(pot, (rng() - 0.5) * 0.2, 1.12, -0.6 + i * 0.6, 0.42 - i * 0.05, 0.3 + i * 0.06, 0.42 - i * 0.05);
      }
    } else {
      // fruit crate
      const crate = new THREE.Mesh(counterGeo, woodLight);
      put(crate, 0, 1.03, 0, 0.7, 0.14, 1.2);
      const fruitColors = ['#e8842c', '#b02a2a', '#e8a33d', '#c33f27'];
      for (let i = 0; i < 8; i++) {
        const fruit = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), lam(fruitColors[i % 4]));
        put(fruit, (rng() - 0.5) * 0.5, 1.16, -0.45 + (i % 4) * 0.3 + (rng() - 0.5) * 0.08, 1, 1, 1);
      }
    }
    scene.add(g);
  };

  const stallSpots: [number, number, number][] = [
    [-1, 9.4, 0], [1, 7.4, 3], [-1, 4.6, 2],
    // hero stall on the right at z = -1.6 built separately below
    [1, -8.2, 0], [-1, -7.2, 4], [1, -14.4, 2], [-1, -13.2, 1],
    [1, -21.2, 4], [-1, -20.4, 0], [1, -28.5, 1], [-1, -27.6, 2],
    [1, -36, 0], [-1, -35, 4],
  ];
  stallSpots.forEach(([side, z, variant]) => addStall(side, z, variant));

  // ---------------------------------------------------------------- hero stall + lamp (right, z = -1.6)
  const hero = new THREE.Group();
  hero.position.set(1.85, 0, -1.55);
  const heroCounter = new THREE.Mesh(counterGeo, wood);
  heroCounter.scale.set(1.05, 0.95, 2.4);
  heroCounter.position.set(0, 0.475, 0);
  hero.add(heroCounter);
  const heroTop = new THREE.Mesh(counterGeo, woodLight);
  heroTop.scale.set(1.18, 0.07, 2.55);
  heroTop.position.set(0, 0.98, 0);
  hero.add(heroTop);
  const heroCloth = new THREE.Mesh(counterGeo, lam('#9c2f2a'));
  heroCloth.scale.set(1.2, 0.03, 1.35);
  heroCloth.position.set(0, 1.02, 0.4);
  hero.add(heroCloth);
  const heroAwning = new THREE.Mesh(counterGeo, awningMats[0]);
  heroAwning.scale.set(1.9, 0.05, 2.95);
  heroAwning.position.set(-0.1, 2.78, 0);
  heroAwning.rotation.z = 0.3;
  hero.add(heroAwning);
  const heroValance = new THREE.Mesh(counterGeo, awningMats[0]);
  heroValance.scale.set(0.05, 0.26, 2.95);
  heroValance.position.set(-1.02, 2.4, 0);
  hero.add(heroValance);
  // brass tray + cushion under the lamp
  const heroTray = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.05, 10), brassMat);
  heroTray.position.set(-0.35, 1.03, 0);
  hero.add(heroTray);
  const heroCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.12, 8), lam('#7c2a3a'));
  heroCushion.position.set(-0.35, 1.1, 0);
  hero.add(heroCushion);
  // extra wares
  const potA = new THREE.Mesh(potGeo, lam('#b06a3c'));
  potA.position.set(0.22, 1.2, 0.75);
  potA.scale.set(0.34, 0.42, 0.34);
  hero.add(potA);
  const potB = new THREE.Mesh(potGeo, brassMat);
  potB.position.set(0.28, 1.16, 0.45);
  potB.scale.set(0.28, 0.3, 0.28);
  hero.add(potB);
  for (let i = 0; i < 3; i++) {
    const f = makeFanous(0.68);
    f.group.position.set(0.15, 2.2, -0.95 + i * 0.4);
    hero.add(f.group);
    glows.push({sprite: f.glow, base: 1.0 * 0.68, phase: 3 + i * 1.7});
  }
  // hero lamp
  const heroLamp = makeFanous(1.22);
  heroLamp.group.position.set(-0.35, 1.62, 0);
  hero.add(heroLamp.group);
  scene.add(hero);
  const heroHalo = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffb04e, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false}));
  heroHalo.scale.set(2.1, 2.1, 1);
  heroHalo.position.set(1.5, 1.62, -1.4);
  scene.add(heroHalo);

  // ---------------------------------------------------------------- vendor
  const vendor = new THREE.Group();
  vendor.position.set(2.95, 0, -2.25);
  vendor.rotation.y = -0.72;
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.48, 1.18, 8), lam('#ecdcc0'));
  robe.position.y = 0.6;
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.12, 8), lam('#9c2f2a'));
  sash.position.y = 0.92;
  const vendorBody = new THREE.Group();
  vendorBody.add(robe, sash);
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), lam('#b97a50'));
  head.position.y = 1.45;
  const turban = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.17, 8), lam('#f4ead6'));
  turban.position.y = 1.64;
  const turbanTop = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), lam('#f4ead6'));
  turbanTop.position.y = 1.71;
  const turbanBand = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.24, 0.05, 8), lam('#c9402e'));
  turbanBand.position.y = 1.585;
  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.04, 0.05), lam('#3b2418'));
  mustache.position.set(0, 1.4, 0.185);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), bas('#2a1712'));
  eyeL.position.set(-0.075, 1.49, 0.175);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.075;
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.022, 0.03), lam('#3b2418'));
  browL.position.set(-0.078, 1.545, 0.18);
  const browR = browL.clone();
  browR.position.x = 0.078;
  const headGroup = new THREE.Group();
  headGroup.add(head, turban, turbanTop, turbanBand, mustache, eyeL, eyeR, browL, browR);
  headGroup.position.y = 0;
  vendorBody.add(headGroup);

  const makeArm = (sideX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(sideX * 0.36, 1.12, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.62, 0.14), lam('#ecdcc0'));
    sleeve.position.y = -0.29;
    const hand = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 0), lam('#b97a50'));
    hand.position.y = -0.64;
    pivot.add(sleeve, hand);
    return pivot;
  };
  const armR = makeArm(-1);
  const armL = makeArm(1);
  vendorBody.add(armR, armL);
  vendor.add(vendorBody);

  // price board hanging by the vendor
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 256;
  boardCanvas.height = 192;
  const bctx = boardCanvas.getContext('2d')!;
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  let lastBoard = 'none';
  const drawBoard = (text: string) => {
    if (text === lastBoard) return;
    lastBoard = text;
    bctx.fillStyle = '#25130d';
    bctx.fillRect(0, 0, 256, 192);
    bctx.strokeStyle = '#d99a3a';
    bctx.lineWidth = 12;
    bctx.strokeRect(8, 8, 240, 176);
    bctx.fillStyle = '#ffe2a8';
    bctx.font = 'bold 108px "Space Grotesk", "Arial Black", sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText(text || '?', 128, 106);
    boardTex.needsUpdate = true;
  };
  drawBoard('?');
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.48), new THREE.MeshBasicMaterial({map: boardTex}));
  const boardGroup = new THREE.Group();
  boardGroup.position.set(2.55, 2.25, -2.5);
  boardGroup.rotation.y = 0.42;
  const boardStick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.035), wood);
  boardStick.position.set(0, -0.5, -0.01);
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.03), woodLight);
  boardBack.position.set(0, 0, -0.02);
  boardGroup.add(boardStick, boardBack, board);
  scene.add(boardGroup);
  scene.add(vendor);

  // ---------------------------------------------------------------- cat
  const cat = new THREE.Group();
  const catBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.22), lam('#3a2a26'));
  catBody.position.y = 0.25;
  const catHead = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.2), lam('#3a2a26'));
  catHead.position.set(0.3, 0.36, 0);
  const catEarL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 4), lam('#3a2a26'));
  catEarL.position.set(0.26, 0.49, 0.07);
  const catEarR = catEarL.clone();
  catEarR.position.z = -0.07;
  const catTail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), lam('#3a2a26'));
  catTail.position.set(-0.29, 0.4, 0);
  catTail.rotation.z = -0.35;
  const catEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 5, 4), bas('#ffd26e'));
  catEyeL.position.set(0.41, 0.38, 0.075);
  const catEyeR = catEyeL.clone();
  catEyeR.position.z = -0.075;
  const catLegs: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-0.18, 0.08], [-0.18, -0.08], [0.18, 0.08], [0.18, -0.08]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), lam('#3a2a26'));
    leg.position.set(lx, 0.1, lz);
    catLegs.push(leg);
    cat.add(leg);
  }
  cat.add(catBody, catHead, catEarL, catEarR, catTail, catEyeL, catEyeR);
  const catRig = new THREE.Group();
  catRig.add(cat);
  catRig.position.set(-2.4, 0, -3.5);
  catRig.scale.setScalar(1.25);
  scene.add(catRig);

  // ---------------------------------------------------------------- dust motes
  const DUST = 220;
  const dustBase = new Float32Array(DUST * 3);
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustBase[i * 3] = (rng() - 0.5) * 6.4;
    dustBase[i * 3 + 1] = 0.4 + rng() * 4.2;
    dustBase[i * 3 + 2] = 9 - rng() * 34;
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
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({map: dustTex, color: 0xffd9a2, size: 0.085, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true}),
  );
  dust.frustumCulled = false;
  scene.add(dust);

  // ---------------------------------------------------------------- birds
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.52, 0.05, 0.18, 0.5, 0.02, -0.18], 3));
  wingGeo.computeVertexNormals();
  const birdMat = new THREE.MeshBasicMaterial({color: 0x2c1c30, side: THREE.DoubleSide});
  const birds: {group: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; r: number; a0: number; speed: number; y: number; phase: number}[] = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    const wingL = new THREE.Mesh(wingGeo, birdMat);
    const wingR = new THREE.Mesh(wingGeo, birdMat);
    wingR.scale.x = -1;
    g.add(wingL, wingR);
    g.scale.setScalar(1.15);
    scene.add(g);
    birds.push({group: g, wingL, wingR, r: 1.5 + rng() * 5, a0: rng() * Math.PI * 2, speed: 0.5 + rng() * 0.5, y: 8.5 + rng() * 4.5, phase: rng() * 6});
  }

  // ---------------------------------------------------------------- sun shafts
  const shaftTex = canvasTex(32, 128, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,214,150,0)');
    g.addColorStop(0.35, 'rgba(255,200,120,0.32)');
    g.addColorStop(0.75, 'rgba(255,180,96,0.18)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 128);
  });
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 26),
      new THREE.MeshBasicMaterial({map: shaftTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}),
    );
    shaft.position.set(-1.6 + i * 1.15, 5.2, -10 - i * 7.5);
    shaft.rotation.z = 0.42;
    scene.add(shaft);
    shafts.push(shaft);
  }

  // ---------------------------------------------------------------- sparks (price drop confetti)
  const SPARKS = 70;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel: number[] = [];
  for (let i = 0; i < SPARKS; i++) {
    const a = rng() * Math.PI * 2;
    const el = rng() * 1.2 + 0.2;
    const sp = 1.4 + rng() * 2.6;
    sparkVel.push(Math.cos(a) * Math.cos(el) * sp, Math.sin(el) * sp + 1.2, Math.sin(a) * Math.cos(el) * sp);
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkPoints = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({map: dustTex, color: 0xffd373, size: 0.22, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending}),
  );
  sparkPoints.frustumCulled = false;
  scene.add(sparkPoints);

  // ---------------------------------------------------------------- first-person hand + held lamp
  const handRig = new THREE.Group();
  const handGroup = new THREE.Group();
  handGroup.position.set(0.34, -0.34, -1.25);
  handGroup.rotation.set(-0.18, -0.3, 0.12);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.52, 6), lam('#e7d6b8'));
  sleeve.rotation.x = 0.95;
  sleeve.position.set(0.02, -0.2, 0.16);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.16), lam('#b97a50'));
  palm.position.set(0, 0, 0);
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.07), lam('#b97a50'));
  thumb.position.set(-0.08, 0.05, 0.02);
  const heldLamp = makeFanous(0.32);
  heldLamp.group.position.set(0.0, 0.22, 0.0);
  const heldGlow = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color: 0xffb45c, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false}));
  heldGlow.scale.set(0.8, 0.8, 1);
  heldGlow.position.set(0, 0.22, -0.05);
  handGroup.add(sleeve, palm, thumb, heldLamp.group, heldGlow);
  handRig.add(handGroup);
  const heldLight = new THREE.PointLight(0xffa64a, 0, 7, 2);
  heldLight.position.set(0.1, -0.1, -0.7);
  handRig.add(heldLight);
  scene.add(handRig);

  // ---------------------------------------------------------------- update loop
  let heroSpin = 0;
  let lastT = 0;
  let catLastX = -2.4;
  let catFace = 1;

  const update = (s: SoukState) => {
    const t = s.t;
    const dt = Math.max(0, Math.min(0.1, t - lastT));
    lastT = t;

    // camera
    camera.position.set(s.camPos[0], s.camPos[1] + Math.sin(s.walkPhase * 2) * 0.038 * s.bob, s.camPos[2]);
    camera.position.x += Math.sin(s.walkPhase) * 0.02 * s.bob;
    camera.lookAt(s.camLook[0], s.camLook[1], s.camLook[2]);
    camera.rotation.z += Math.sin(s.walkPhase) * 0.006 * s.bob;

    // sky + sun glow
    sky.rotation.y = t * 0.004;
    const sp = 1 + 0.04 * Math.sin(t * 1.6);
    sunHalo.scale.set(78 * sp, 78 * sp, 1);

    // swaying lanterns + glow pulse
    swayers.forEach((sw) => {
      sw.group.rotation.z = Math.sin(t * 0.95 + sw.phase) * sw.amp;
      sw.group.rotation.x = Math.cos(t * 0.7 + sw.phase) * sw.amp * 0.5;
    });
    glows.forEach((gl) => {
      const k = 1 + 0.1 * Math.sin(t * 3.2 + gl.phase);
      gl.sprite.scale.set(gl.base * k, gl.base * k, 1);
    });
    flags.rotation.y = Math.sin(t * 1.1) * 0.004;

    // hero lamp
    heroSpin += dt * 1.15;
    const lampBob = Math.sin(t * 1.9) * 0.045;
    heroLamp.group.position.y = 1.62 + lampBob;
    heroLamp.group.rotation.y = heroSpin;
    const coreK = 1 + 0.14 * Math.sin(t * 5.5) + (s.lampGlow - 1) * 0.4;
    heroLamp.core.scale.setScalar(Math.max(0.5, coreK));
    (heroLamp.group.children[0] as THREE.Mesh).scale.setScalar(1); // keep body steady
    const haloK = 0.9 + 0.28 * s.lampGlow + 0.06 * Math.sin(t * 4.2);
    heroHalo.scale.set(2.1 * haloK, 2.1 * haloK, 1);
    heroHalo.position.y = 1.62 + lampBob;
    heroLight.intensity = 10 + 8 * s.lampGlow;

    // vendor
    vendorBody.rotation.x = 0.04 * Math.sin(t * 1.7) + s.seller.lean * 0.16;
    vendorBody.position.y = Math.abs(Math.sin(t * 12)) * 0.035 * s.seller.laugh;
    headGroup.rotation.z = Math.sin(t * 1.3) * 0.04 + 0.12 * s.seller.shrug + Math.sin(t * 11) * 0.08 * s.seller.laugh;
    headGroup.rotation.x = -0.06 * s.seller.lean + 0.16 * s.seller.shrug;
    headGroup.position.y = Math.sin(t * 2.1) * 0.012;
    browL.position.y = 1.545 + 0.035 * s.seller.shrug + 0.02 * s.seller.laugh;
    browR.position.y = browL.position.y;
    // arms: right arm raises to point (forward), both arms shrug / celebrate
    armR.rotation.x = -2.15 * s.seller.point - 0.35 * s.seller.shrug - 2.5 * s.seller.laugh;
    armR.rotation.z = 0.1 + 0.95 * s.seller.shrug + 0.35 * s.seller.laugh;
    armL.rotation.x = -0.3 * s.seller.shrug - 2.5 * s.seller.laugh;
    armL.rotation.z = -0.1 - 0.95 * s.seller.shrug - 0.35 * s.seller.laugh;
    // idle hand sway
    armL.rotation.x += Math.sin(t * 1.9) * 0.05;
    // board
    drawBoard(s.board);
    const flip = Math.max(0.08, Math.abs(Math.cos(s.boardFlip * Math.PI)));
    board.scale.set(flip, 1, 1);
    board.position.y = 1.72 + Math.sin(t * 2.2) * 0.02;

    // cat
    catRig.visible = s.catVisible > 0.01;
    if (catRig.visible) {
      catRig.position.x = s.catX;
      catRig.scale.setScalar(1.25 * s.catVisible);
      const dx = s.catX - catLastX;
      if (Math.abs(dx) > 0.0005) catFace = dx > 0 ? 1 : -1;
      catLastX = s.catX;
      cat.rotation.y = catFace > 0 ? 0 : Math.PI;
      const legSwing = Math.sin(t * 11) * 0.5 * s.catWalk;
      catLegs[0].rotation.z = legSwing;
      catLegs[1].rotation.z = legSwing;
      catLegs[2].rotation.z = -legSwing;
      catLegs[3].rotation.z = -legSwing;
      catBody.position.y = 0.25 + Math.abs(Math.sin(t * 11)) * 0.02 * s.catWalk;
      catTail.rotation.z = -0.35 + Math.sin(t * 2.4) * 0.25;
      catHead.rotation.y = (1 - s.catWalk) * 0.45 * catFace;
    }

    // dust
    for (let i = 0; i < DUST; i++) {
      const bx = dustBase[i * 3];
      const by = dustBase[i * 3 + 1];
      const bz = dustBase[i * 3 + 2];
      dustPos[i * 3] = bx + Math.sin(t * 0.45 + i * 1.7) * 0.28;
      dustPos[i * 3 + 1] = by + Math.sin(t * 0.6 + i * 0.9) * 0.22 + ((t * 0.04 + i * 0.013) % 0.5);
      dustPos[i * 3 + 2] = bz + Math.cos(t * 0.3 + i) * 0.3;
    }
    (dustGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;

    // birds: circling flock, burst upward when s.birds > 0
    birds.forEach((b, i) => {
      const ang = b.a0 + t * b.speed * 0.35;
      const lift = s.birds * (5 + (i % 4) * 2.2);
      const rad = b.r * (1 + s.birds * 1.8);
      const bx = Math.cos(ang) * rad;
      const bz = -15 + Math.sin(ang) * rad * 0.8;
      const by = b.y + Math.sin(t * 1.7 + b.phase) * 0.5 + lift;
      b.group.position.set(bx, by, bz);
      b.group.rotation.y = -ang + Math.PI / 2;
      const flap = Math.sin(t * 15 + b.phase) * 0.75 + 0.2;
      b.wingL.rotation.x = flap;
      b.wingR.rotation.x = -flap;
    });

    // sun shafts breathe
    shafts.forEach((sh, i) => {
      const m = sh.material as THREE.MeshBasicMaterial;
      m.opacity = 0.34 + 0.22 * Math.sin(t * 0.7 + i * 1.4);
      sh.rotation.z = 0.42 + Math.sin(t * 0.4 + i) * 0.02;
    });

    // sparks burst (s.sparksT seconds since burst; < 0 hidden)
    const sparkMat = sparkPoints.material as THREE.PointsMaterial;
    if (s.sparksT >= 0 && s.sparksT < 1.6) {
      const tt = s.sparksT;
      for (let i = 0; i < SPARKS; i++) {
        sparkPos[i * 3] = 2.25 + sparkVel[i * 3] * tt;
        sparkPos[i * 3 + 1] = 1.7 + sparkVel[i * 3 + 1] * tt - 3.2 * tt * tt;
        sparkPos[i * 3 + 2] = -1.5 + sparkVel[i * 3 + 2] * tt;
      }
      sparkMat.opacity = Math.max(0, 0.95 * (1 - tt / 1.6));
      (sparkGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    } else {
      sparkMat.opacity = 0;
    }

    // hand + held lamp
    handRig.position.copy(camera.position);
    handRig.quaternion.copy(camera.quaternion);
    handGroup.visible = s.hand > 0.01;
    handGroup.scale.setScalar(Math.max(0.001, s.hand));
    handGroup.position.y = -0.34 + Math.sin(s.walkPhase * 2) * 0.02 * s.bob + (1 - s.hand) * -0.3;
    heldLamp.group.rotation.y = t * 1.3;
    heldLamp.core.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
    heldLight.intensity = 8 * s.hand;
    const hg = heldGlow.scale;
    hg.set(0.8 + 0.08 * Math.sin(t * 5), 0.8 + 0.08 * Math.sin(t * 5), 1);

    renderer.render(scene, camera);
  };

  const dispose = () => {
    renderer.dispose();
  };

  return {update, dispose};
};
