import * as THREE from 'three';

export type AdalState = {
  t: number;
  dawn: number;
  camPos: [number, number, number];
  camLook: [number, number, number];
  bob: number;
  walkPhase: number;
  clockMinute: number;
  clockSecond: number;
  agentOn: number;
  planeT: number;
  plane2T: number;
  docOn: number;
  lit: number;
  followerOn: number;
  travelerZ: number;
  travelerWalk: number;
  fileMode: number;
  fileOn: number;
  passportOpen: number;
  dataOn: number;
  dataFlow: number;
  report: number;
  doorGlow: number;
  sunRise: number;
};

export type AdalWorld = {
  update: (state: AdalState) => void;
  dispose: () => void;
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

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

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

const lam = (color: string | number, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  new THREE.MeshLambertMaterial({color, flatShading: true, ...extra});
const bas = (color: string | number | undefined, extra: Partial<THREE.MeshBasicMaterialParameters> = {}) =>
  new THREE.MeshBasicMaterial({color: color ?? 0xffffff, ...extra});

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

const box = (w: number, h: number, d: number, material: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
const put = (mesh: THREE.Object3D, x: number, y: number, z: number, parent: THREE.Object3D) => {
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
};

// ------------------------------------------------------------------ flag textures
const flagTex = (kind: 'india' | 'bangladesh' | 'nepal' | 'pakistan' | 'egypt' | 'kazakhstan') =>
  canvasTex(192, 128, (ctx) => {
    const W = 192;
    const H = 128;
    if (kind === 'india') {
      ctx.fillStyle = '#ff9933';
      ctx.fillRect(0, 0, W, H / 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, H / 3, W, H / 3);
      ctx.fillStyle = '#138808';
      ctx.fillRect(0, (2 * H) / 3, W, H / 3);
      ctx.strokeStyle = '#000080';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 17, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(W / 2, H / 2);
        ctx.lineTo(W / 2 + Math.cos(a) * 15, H / 2 + Math.sin(a) * 15);
        ctx.stroke();
      }
    } else if (kind === 'bangladesh') {
      ctx.fillStyle = '#006a4e';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f42a41';
      ctx.beginPath();
      ctx.arc(W * 0.44, H / 2, 34, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'nepal') {
      ctx.fillStyle = '#ff1f1f';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#003893';
      ctx.beginPath();
      ctx.moveTo(10, 8);
      ctx.lineTo(160, 52);
      ctx.lineTo(10, 60);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, 68);
      ctx.lineTo(160, 104);
      ctx.lineTo(10, 120);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(52, 34, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(56, 92, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'pakistan') {
      ctx.fillStyle = '#01411c';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W * 0.25, H);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(W * 0.62, H / 2, 32, 0.2, Math.PI * 2 - 0.2);
      ctx.fill();
      ctx.fillStyle = '#01411c';
      ctx.beginPath();
      ctx.arc(W * 0.66, H / 2 - 4, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(W * 0.74, H / 2 - 14, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 3, H);
    } else if (kind === 'egypt') {
      ctx.fillStyle = '#ce1126';
      ctx.fillRect(0, 0, W, H / 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, H / 3, W, H / 3);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, (2 * H) / 3, W, H / 3);
      ctx.fillStyle = '#d4a017';
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#00afca';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 4;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(W / 2 + Math.cos(a) * 29, H / 2 + Math.sin(a) * 29);
        ctx.lineTo(W / 2 + Math.cos(a) * 40, H / 2 + Math.sin(a) * 40);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(10, 10, 12, 108);
    }
    ctx.strokeStyle = 'rgba(20,12,8,0.6)';
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, W, H);
  });

const productTex = (name: string, accent: string) =>
  canvasTex(360, 200, (ctx) => {
    const W = 360;
    const H = 200;
    ctx.fillStyle = '#1b110c';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, 16);
    ctx.fillRect(0, H - 16, W, 16);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(46, H / 2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3dc';
    ctx.font = '800 46px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const size = name.length > 12 ? 38 : 46;
    ctx.font = `800 ${size}px "Space Grotesk", sans-serif`;
    ctx.fillText(name, 78, H / 2 + 2);
    ctx.strokeStyle = 'rgba(255,195,92,0.5)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);
  });

const labelTex = (text: string, sub: string, opts: {bg: string; fg: string; accent: string; w?: number; h?: number; size?: number; subSize?: number}) =>
  canvasTex(opts.w ?? 512, opts.h ?? 160, (ctx, W, H) => {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = opts.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.fillStyle = opts.accent;
    ctx.fillRect(0, 0, W, 10);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.fg;
    const hasSub = sub.length > 0;
    ctx.font = `800 ${opts.size ?? 76}px "Space Grotesk", sans-serif`;
    ctx.fillText(text, W / 2, hasSub ? H * 0.42 : H / 2 + 4);
    if (hasSub) {
      ctx.fillStyle = opts.accent;
      ctx.font = `700 ${opts.subSize ?? 26}px "Space Grotesk", sans-serif`;
      ctx.fillText(sub, W / 2, H * 0.76);
    }
  });

export const createAdalWorld = (canvas: HTMLCanvasElement): AdalWorld => {
  const rng = mulberry32(20261231);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1a1436, 26, 150);
  const camera = new THREE.PerspectiveCamera(64, 1080 / 1920, 0.05, 460);

  // ---------------------------------------------------------------- lights
  const hemi = new THREE.HemisphereLight(0x7c74c4, 0x59331e, 1.2);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0x8090e0, 0.7);
  sunLight.position.set(5, 12, -30);
  scene.add(sunLight);
  const fillLight = new THREE.DirectionalLight(0xffd9b4, 0.55);
  fillLight.position.set(-5, 7, 16);
  scene.add(fillLight);
  const hemiNight = new THREE.Color(0x7c74c4);
  const hemiDawn = new THREE.Color(0xffb98a);
  const sunNight = new THREE.Color(0x8090e0);
  const sunDawn = new THREE.Color(0xffb26a);
  const fogNight = new THREE.Color(0x1a1436);
  const fogDawn = new THREE.Color(0xf0a46a);

  const lampLight = new THREE.PointLight(0xffa64a, 12, 10, 2);
  lampLight.position.set(-1.55, 1.35, 4.9);
  scene.add(lampLight);
  const agentLightA = new THREE.PointLight(0xffa050, 16, 14, 2);
  agentLightA.position.set(-0.6, 3.2, -4.2);
  scene.add(agentLightA);
  const agentLightB = new THREE.PointLight(0xffa050, 16, 14, 2);
  agentLightB.position.set(0.6, 3.2, -11.4);
  scene.add(agentLightB);
  const passportLight = new THREE.PointLight(0xffc070, 10, 16, 2);
  passportLight.position.set(1.4, 2.6, -58.6);
  scene.add(passportLight);
  const bankLight = new THREE.PointLight(0xffb05a, 12, 20, 2);
  bankLight.position.set(7.6, 2.6, -64.8);
  scene.add(bankLight);

  // ---------------------------------------------------------------- shared textures
  const glowTex = canvasTex(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,240,205,1)');
    g.addColorStop(0.22, 'rgba(255,196,100,0.7)');
    g.addColorStop(0.55, 'rgba(255,140,50,0.2)');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
  const makeGlow = (color: number, scale: number, opacity: number) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false}),
    );
    sp.scale.set(scale, scale, 1);
    return sp;
  };

  // ---------------------------------------------------------------- sky
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {uDawn: {value: 0}},
    vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uDawn; varying vec3 vPos;
      void main(){
        float h = clamp((normalize(vPos).y + 0.04) / 0.72, 0.0, 1.0);
        vec3 nTop = vec3(0.035, 0.025, 0.11);
        vec3 nMid = vec3(0.15, 0.07, 0.21);
        vec3 nLow = vec3(0.36, 0.14, 0.24);
        vec3 nHor = vec3(0.52, 0.24, 0.26);
        vec3 dTop = vec3(0.10, 0.14, 0.38);
        vec3 dMid = vec3(0.40, 0.24, 0.46);
        vec3 dLow = vec3(0.86, 0.40, 0.34);
        vec3 dHor = vec3(1.0, 0.74, 0.44);
        vec3 n = mix(nHor, nLow, smoothstep(0.0, 0.16, h));
        n = mix(n, nMid, smoothstep(0.16, 0.48, h));
        n = mix(n, nTop, smoothstep(0.48, 1.0, h));
        vec3 d = mix(dHor, dLow, smoothstep(0.0, 0.16, h));
        d = mix(d, dMid, smoothstep(0.16, 0.48, h));
        d = mix(d, dTop, smoothstep(0.48, 1.0, h));
        gl_FragColor = vec4(mix(n, d, uDawn), 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(250, 24, 16), skyMat);
  sky.renderOrder = -2;
  sky.frustumCulled = false;
  scene.add(sky);

  const starPos: number[] = [];
  for (let i = 0; i < 460; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(rng() * 0.95);
    const r = 230;
    starPos.push(Math.sin(phi) * Math.cos(theta) * r, Math.cos(phi) * r + 4, Math.sin(phi) * Math.sin(theta) * r);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({color: 0xfff2d0, size: 1.6, sizeAttenuation: true, transparent: true, opacity: 0.9, fog: false, depthWrite: false});
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  stars.renderOrder = -1;
  scene.add(stars);

  const moonMat = bas('#fff0cf', {transparent: true, opacity: 0.9, fog: false});
  const moon = new THREE.Mesh(new THREE.CircleGeometry(7, 24), moonMat);
  moon.position.set(-44, 46, -190);
  moon.lookAt(0, 1.6, 0);
  scene.add(moon);
  const moonCut = new THREE.Mesh(new THREE.CircleGeometry(6.4, 24), bas('#171033', {fog: false, transparent: true, opacity: 0.98}));
  moonCut.position.set(-41.5, 48, -190);
  moonCut.lookAt(0, 1.6, 0);
  scene.add(moonCut);

  const sun = new THREE.Mesh(new THREE.CircleGeometry(11, 30), bas('#fff0cf', {fog: false, transparent: true, opacity: 0.95}));
  sun.position.set(0, -12, -168);
  scene.add(sun);
  const sunHalo = makeGlow(0xffb266, 96, 0.9);
  sunHalo.position.set(0, -12, -167);
  scene.add(sunHalo);

  // ---------------------------------------------------------------- ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 360), lam('#a8764f'));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -60);
  scene.add(ground);

  const tileSpecs: InstanceSpec[] = [];
  const tileColors = ['#c18a5f', '#b47a52', '#cf9a6b', '#a86e4b', '#c59168', '#b98459'];
  for (let z = 13; z > -56; z -= 0.84) {
    for (let x = -4.2; x <= 4.2; x += 0.84) {
      if (rng() < 0.14) continue;
      tileSpecs.push({
        pos: [x + (rng() - 0.5) * 0.12, 0.01, z + (rng() - 0.5) * 0.12],
        scale: [0.7 + rng() * 0.1, 0.035, 0.7 + rng() * 0.1],
        color: tileColors[Math.floor(rng() * tileColors.length)],
        rot: [0, rng() * 0.2 - 0.1, 0],
      });
    }
  }
  for (let z = -56; z > -92; z -= 0.9) {
    for (let x = -11; x <= 11; x += 0.9) {
      if (rng() < 0.2) continue;
      tileSpecs.push({
        pos: [x + (rng() - 0.5) * 0.12, 0.01, z + (rng() - 0.5) * 0.12],
        scale: [0.76 + rng() * 0.1, 0.035, 0.76 + rng() * 0.1],
        color: tileColors[Math.floor(rng() * tileColors.length)],
        rot: [0, rng() * 0.2 - 0.1, 0],
      });
    }
  }
  scene.add(buildInstanced(new THREE.BoxGeometry(1, 1, 1), lam('#ffffff'), tileSpecs));

  // ================================================================ 1. THE 4 A.M. ROOM (z 2.0 to 13.6)
  const room = new THREE.Group();
  scene.add(room);
  const wallMat = lam('#e4c7a2');
  const trimMat = lam('#4a2e1f');
  const woodMat = lam('#7c4a2c');
  const woodLight = lam('#9a6238');

  const woodTex = canvasTex(256, 256, (ctx) => {
    ctx.fillStyle = '#7a4a2c';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#84512f' : '#704225';
      ctx.fillRect(0, i * 32, 256, 30);
      ctx.fillStyle = 'rgba(30,14,8,0.35)';
      ctx.fillRect(0, i * 32 + 30, 256, 2);
      ctx.fillStyle = 'rgba(30,14,8,0.22)';
      ctx.fillRect(((i * 71) % 256), i * 32, 2, 30);
    }
  });
  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(3, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 11.8), lam('#ffffff', {map: woodTex}));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.03, 7.8);
  room.add(floor);

  put(box(0.3, 4.7, 11.9, wallMat), -4.55, 2.35, 7.85, room);
  put(box(0.3, 4.7, 11.9, wallMat), 4.55, 2.35, 7.85, room);
  put(box(9.5, 0.25, 11.9, trimMat), 0, 4.66, 7.85, room);
  put(box(9.5, 4.7, 0.3, wallMat), 0, 2.35, 13.75, room);
  // front wall with a doorway x in [-1.0, 1.2]
  put(box(3.6, 4.7, 0.3, wallMat), -2.8, 2.35, 2.15, room);
  put(box(3.4, 4.7, 0.3, wallMat), 2.9, 2.35, 2.15, room);
  put(box(2.2, 2.1, 0.3, wallMat), 0.1, 3.65, 2.15, room);
  put(box(0.14, 2.65, 0.38, trimMat), -1.02, 1.32, 2.13, room);
  put(box(0.14, 2.65, 0.38, trimMat), 1.22, 1.32, 2.13, room);
  put(box(2.4, 0.16, 0.4, trimMat), 0.1, 2.62, 2.13, room);
  // skirting
  put(box(0.12, 0.3, 11.8, trimMat), -4.44, 0.16, 7.85, room);
  put(box(0.12, 0.3, 11.8, trimMat), 4.44, 0.16, 7.85, room);

  // window with a night sky
  const windowTex = canvasTex(256, 200, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0c0b2b');
    g.addColorStop(0.65, '#2a1c4e');
    g.addColorStop(1, '#5a2a4e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const r2 = mulberry32(77);
    ctx.fillStyle = '#fff2cc';
    for (let i = 0; i < 46; i++) {
      const x = r2() * W;
      const y = r2() * H * 0.8;
      const s = 1 + r2() * 2;
      ctx.globalAlpha = 0.4 + r2() * 0.6;
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(W * 0.72, H * 0.3, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#171033';
    ctx.beginPath();
    ctx.arc(W * 0.72 - 7, H * 0.3 - 4, 15, 0, Math.PI * 2);
    ctx.fill();
    // distant low-poly skyline
    ctx.fillStyle = '#120d2b';
    const r3 = mulberry32(9);
    let x = 0;
    while (x < W) {
      const w = 10 + r3() * 18;
      const h = 18 + r3() * 46;
      ctx.fillRect(x, H - h, w, h);
      x += w + 3;
    }
  });
  const windowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), bas('#ffffff', {map: windowTex}));
  windowPlane.position.set(2.85, 2.55, 2.32);
  room.add(windowPlane);
  put(box(2.1, 0.1, 0.12, trimMat), 2.85, 3.34, 2.3, room);
  put(box(2.1, 0.1, 0.12, trimMat), 2.85, 1.76, 2.3, room);
  put(box(0.1, 1.7, 0.12, trimMat), 1.8, 2.55, 2.3, room);
  put(box(0.1, 1.7, 0.12, trimMat), 3.9, 2.55, 2.3, room);
  put(box(0.06, 1.5, 0.1, trimMat), 2.85, 2.55, 2.3, room);

  // wall clock (the hero of the 4 a.m. bit)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(-2.85, 3.12, 2.36);
  room.add(clockGroup);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.12, 28), lam('#3b2416')), 0, 0, 0, clockGroup).rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.64, 32), lam('#fff3dc'));
  face.position.z = 0.07;
  clockGroup.add(face);
  const tickSpecs: InstanceSpec[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    tickSpecs.push({
      pos: [Math.sin(a) * 0.53, Math.cos(a) * 0.53, 0.085],
      scale: [big ? 0.055 : 0.03, big ? 0.15 : 0.09, 0.02],
      rot: [0, 0, -a],
      color: big ? '#2a1710' : '#7a5644',
    });
  }
  const ticks = buildInstanced(new THREE.BoxGeometry(1, 1, 1), bas('#ffffff'), tickSpecs);
  clockGroup.add(ticks);
  const hourHand = new THREE.Group();
  const hourMesh = box(0.07, 0.34, 0.02, bas('#2a1710'));
  hourMesh.position.y = 0.15;
  hourHand.add(hourMesh);
  hourHand.position.z = 0.095;
  clockGroup.add(hourHand);
  const minuteHand = new THREE.Group();
  const minuteMesh = box(0.05, 0.5, 0.02, bas('#2a1710'));
  minuteMesh.position.y = 0.22;
  minuteHand.add(minuteMesh);
  minuteHand.position.z = 0.11;
  clockGroup.add(minuteHand);
  const secondHand = new THREE.Group();
  const secondMesh = box(0.022, 0.56, 0.02, bas('#e8543f'));
  secondMesh.position.y = 0.24;
  secondHand.add(secondMesh);
  secondHand.position.z = 0.125;
  clockGroup.add(secondHand);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 10), bas('#e8543f')), 0, 0, 0.13, clockGroup).rotation.x = Math.PI / 2;

  // bed
  put(box(2.0, 0.34, 3.3, woodMat), -3.35, 0.17, 9.7, room);
  put(box(1.86, 0.22, 3.1, lam('#dccab1')), -3.35, 0.45, 9.7, room);
  put(box(1.9, 0.12, 2.0, lam('#bf4f3c')), -3.35, 0.56, 10.25, room);
  put(box(1.05, 0.16, 0.5, lam('#f4ead8')), -3.35, 0.62, 8.45, room);
  put(box(2.0, 1.15, 0.16, woodMat), -3.35, 0.57, 8.0, room);
  // rug beside the bed
  put(box(1.2, 0.02, 2.4, lam('#b05a42')), -3.2, 0.05, 5.8, room);

  // desk + laptop + mug + lamp + papers + chair
  put(box(3.0, 0.1, 1.2, woodLight), -0.3, 0.8, 5.2, room);
  put(box(0.14, 0.8, 1.1, woodMat), -1.72, 0.4, 5.2, room);
  put(box(0.14, 0.8, 1.1, woodMat), 1.12, 0.4, 5.2, room);
  put(box(1.1, 0.36, 0.9, lam('#8a5733')), -0.3, 0.55, 5.35, room);
  put(box(0.4, 0.04, 0.06, bas('#ffc35c')), -0.3, 0.55, 4.89, room);

  // chair (behind the desk from the camera side)
  put(box(0.64, 0.09, 0.62, woodMat), 0.35, 0.5, 6.45, room);
  put(box(0.64, 0.72, 0.09, woodMat), 0.35, 0.9, 6.78, room);
  for (const [cx, cz] of [[0.09, 6.2], [0.61, 6.2], [0.09, 6.7], [0.61, 6.7]]) {
    put(box(0.06, 0.5, 0.06, woodMat), cx, 0.25, cz, room);
  }

  // laptop
  const laptopScreenTex = canvasTex(512, 320, (ctx, W, H) => {
    ctx.fillStyle = '#0e1a2e';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#16263f';
    ctx.fillRect(0, 0, W, 42);
    ctx.fillStyle = '#e8543f';
    ctx.beginPath();
    ctx.arc(24, 21, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc35c';
    ctx.beginPath();
    ctx.arc(48, 21, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc35c';
    ctx.font = '700 30px "Space Grotesk", sans-serif';
    ctx.fillText('QSTP ACCELERATE 2027', 26, 86);
    ctx.fillStyle = 'rgba(255,243,220,0.16)';
    ctx.fillRect(26, 104, 460, 2);
    ctx.fillStyle = '#fff3dc';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Personal pitch video', 26, 146);
    ctx.fillStyle = 'rgba(255,243,220,0.7)';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Max length: 2:00   ·   Applicant: Dinassyl Smadil', 26, 178);
    ctx.fillStyle = 'rgba(255,195,92,0.16)';
    ctx.fillRect(26, 200, 460, 46);
    ctx.strokeStyle = 'rgba(255,195,92,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 200, 460, 46);
    ctx.fillStyle = '#fff3dc';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Status: filming at 4:00 a.m.', 40, 231);
    ctx.fillStyle = '#e8543f';
    ctx.fillRect(356, 214, 10, 24);
    ctx.fillStyle = '#ffc35c';
    ctx.fillRect(26, 268, 330, 10);
    ctx.fillStyle = 'rgba(255,243,220,0.25)';
    ctx.fillRect(356, 268, 130, 10);
  });
  put(box(0.78, 0.035, 0.5, lam('#c9ccd4')), -0.78, 0.87, 4.98, room);
  const laptopScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.46), bas('#ffffff', {map: laptopScreenTex}));
  laptopScreen.position.set(-0.78, 1.1, 4.79);
  laptopScreen.rotation.x = -0.22;
  room.add(laptopScreen);
  const laptopBack = box(0.8, 0.5, 0.03, lam('#2f3440'));
  laptopBack.position.set(-0.78, 1.1, 4.77);
  laptopBack.rotation.x = -0.22;
  room.add(laptopBack);
  const laptopGlow = makeGlow(0x7fb4ff, 1.7, 0.32);
  laptopGlow.position.set(-0.78, 1.14, 4.72);
  room.add(laptopGlow);

  // mug + steam
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.2, 10), lam('#e8543f'));
  mug.position.set(0.42, 0.95, 5.12);
  room.add(mug);
  const steam: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.036, 0), bas('#fff3dc', {transparent: true, opacity: 0.32}));
    room.add(s);
    steam.push(s);
  }

  // lamp
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 10), lam('#3b2416')), -1.68, 0.88, 5.1, room);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), lam('#3b2416')), -1.68, 1.15, 5.1, room);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.32, 8, 1, true), lam('#ffb347', {side: THREE.DoubleSide}));
  shade.position.set(-1.68, 1.44, 5.1);
  shade.rotation.z = 0.35;
  room.add(shade);
  const lampGlow = makeGlow(0xffb45c, 1.5, 0.6);
  lampGlow.position.set(-1.6, 1.35, 5.06);
  room.add(lampGlow);

  // papers
  for (let i = 0; i < 4; i++) {
    const p = box(0.34, 0.01, 0.44, lam(i % 2 === 0 ? '#f6ead6' : '#efe0c4'));
    p.position.set(0.15 + (rng() - 0.5) * 0.1, 0.86 + i * 0.012, 5.42 + (rng() - 0.5) * 0.1);
    p.rotation.y = (rng() - 0.5) * 0.5;
    room.add(p);
  }

  // poster on the left wall
  const posterTex = labelTex('QSTP 2027', 'ACCELERATE', {bg: '#2a1710', fg: '#fff3dc', accent: '#ffc35c', w: 384, h: 512, size: 82, subSize: 42});
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), bas('#ffffff', {map: posterTex}));
  poster.position.set(-4.38, 2.5, 6.4);
  poster.rotation.y = Math.PI / 2;
  room.add(poster);

  // ================================================================ 2. LANE FACADES (z 1.8 to -54)
  const wallColors = ['#b06a4a', '#c9885c', '#8f5560', '#d6a06c', '#a5604a', '#7a5160', '#c07350', '#94604e'];
  const bSpecs: InstanceSpec[] = [];
  const bTrim: InstanceSpec[] = [];
  const bDoor: InstanceSpec[] = [];
  const bWinFrame: InstanceSpec[] = [];
  const bWinLit: InstanceSpec[] = [];
  const bAwnings: InstanceSpec[] = [];
  const awningColors = ['#c9402e', '#1f6f78', '#e0a13a', '#7d2c4a', '#2f7a5e'];

  for (const side of [-1, 1]) {
    let z = 1.8;
    while (z > -54) {
      const depth = 3.2 + rng() * 1.8;
      const height = 5.2 + rng() * 4.2;
      const width = 4.6;
      const cz = z - depth / 2;
      const cx = side * (4.75 + width / 2);
      const openCampus = cz < -16.6 && cz > -24.6;
      const openT3 = side === -1 && cz <= -24.6 && cz > -36.0;
      if (!openCampus && !openT3) {
        bSpecs.push({pos: [cx, height / 2, cz], scale: [width, height, depth], color: wallColors[Math.floor(rng() * wallColors.length)]});
        bTrim.push({pos: [cx, height + 0.1, cz], scale: [width + 0.3, 0.24, depth + 0.3], color: '#5f3a2a'});
        if (rng() > 0.32) {
          const dz = cz + (rng() - 0.5) * 1.2;
          bDoor.push({pos: [side * 4.68, 1.06, dz], scale: [0.14, 2.12, 1.0], color: '#4c2c1c'});
          bDoor.push({pos: [side * 4.72, 2.22, dz], scale: [0.2, 0.16, 1.24], color: '#7a4a2c'});
          if (rng() < 0.55) {
            bAwnings.push({pos: [side * 4.2, 2.55, dz], scale: [1.1, 0.06, 1.5], color: awningColors[Math.floor(rng() * awningColors.length)], rot: [0, 0, side * 0.28]});
          }
        }
        const windowCount = height > 7.2 ? 2 : 1;
        for (let k = 0; k < windowCount; k++) {
          const wy = 3.4 + k * 1.9 + rng() * 0.3;
          const wz = cz + (k === 0 ? -1 : 1) * (0.7 + rng() * 0.3);
          bWinFrame.push({pos: [side * 4.7, wy, wz], scale: [0.12, 1.12, 0.86], color: '#2c1a14'});
          if (rng() < 0.68) {
            bWinLit.push({pos: [side * 4.64, wy, wz], scale: [0.08, 0.9, 0.6], color: rng() < 0.5 ? '#ffcf78' : '#ffb25a'});
          }
        }
      }
      z -= depth + 0.24;
    }
  }
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bSpecs));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bTrim));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bDoor));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bWinFrame));
  scene.add(buildInstanced(unitBox, bas('#ffffff'), bWinLit));
  scene.add(buildInstanced(unitBox, lam('#ffffff'), bAwnings));

  // string lights + street lamps along the lane
  const bulbSpecs: InstanceSpec[] = [];
  const lineMat = new THREE.LineBasicMaterial({color: 0x35211a});
  const lampGlows: {sprite: THREE.Sprite; phase: number}[] = [];
  for (let z = -1.5; z > -52; z -= 5.2) {
    const pts: THREE.Vector3[] = [];
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const x = -4.5 + 9 * s;
      const y = 4.6 - Math.sin(Math.PI * s) * 0.62;
      pts.push(new THREE.Vector3(x, y, z));
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    for (let i = 1; i < n; i++) {
      const p = pts[i];
      bulbSpecs.push({pos: [p.x, p.y - 0.1, p.z], scale: [0.1, 0.13, 0.1], color: (Math.floor(i / 2) % 2 === 0) ? '#ffd37a' : '#ffb04e'});
    }
  }
  scene.add(buildInstanced(new THREE.IcosahedronGeometry(0.5, 0), bas('#ffffff'), bulbSpecs));

  for (let z = -3; z > -50; z -= 9) {
    for (const side of [-1, 1]) {
      put(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.4, 6), lam('#3a2a28')), side * 4.05, 1.7, z, scene);
      put(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.1, 0.22, 8), lam('#3a2a28')), side * 4.05, 3.46, z, scene);
      const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), bas('#ffd07a'));
      bulb.position.set(side * 4.05, 3.28, z);
      scene.add(bulb);
      const g = makeGlow(0xffb45c, 1.5, 0.55);
      g.position.set(side * 4.05, 3.28, z);
      scene.add(g);
      lampGlows.push({sprite: g, phase: z + side});
    }
  }

  // ================================================================ 3. AGENT WORKSHOP (z -2 to -15)
  const makeRobot = (color: string) => {
    const g = new THREE.Group();
    const bodyMat = lam(color);
    const base = box(0.52, 0.22, 0.42, lam('#2c2434'));
    base.position.y = 0.11;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.36, 0.62, 8), bodyMat);
    body.position.y = 0.6;
    const head = new THREE.Group();
    const headBox = box(0.46, 0.34, 0.4, lam('#f2e3c8'));
    headBox.position.y = 0;
    head.add(headBox);
    const visor = box(0.4, 0.15, 0.05, bas('#1b1424'));
    visor.position.set(0, 0.02, 0.19);
    head.add(visor);
    const eyeL = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), bas('#ffd36a'));
    eyeL.position.set(-0.1, 0.02, 0.225);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    head.add(eyeL, eyeR);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5), lam('#2c2434'));
    antenna.position.y = 0.28;
    const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), bas('#ff7a5c'));
    bulb.position.y = 0.41;
    head.add(antenna, bulb);
    head.position.y = 1.16;
    const armL = new THREE.Group();
    armL.position.set(-0.32, 0.88, 0);
    const armMeshL = box(0.1, 0.44, 0.1, bodyMat);
    armMeshL.position.y = -0.22;
    armL.add(armMeshL);
    const armR = new THREE.Group();
    armR.position.set(0.32, 0.88, 0);
    const armMeshR = box(0.1, 0.44, 0.1, bodyMat);
    armMeshR.position.y = -0.22;
    armR.add(armMeshR);
    g.add(base, body, head, armL, armR);
    return {group: g, armL, armR, head, bulb};
  };

  const codeTex = (lines: string[], accent: string) =>
    canvasTex(256, 160, (ctx, W, H) => {
      ctx.fillStyle = '#141a2c';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.strokeRect(2.5, 2.5, W - 5, H - 5);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, W, 8);
      ctx.font = '700 22px "Space Grotesk", monospace';
      lines.forEach((ln, i) => {
        ctx.fillStyle = i === 0 ? accent : i === 1 ? '#fff3dc' : '#c2b7d6';
        ctx.fillText(ln, 16, 46 + i * 34);
      });
    });

  // robot 1: the coder
  const r1 = makeRobot('#1f7a82');
  r1.group.position.set(-2.45, 0, -4.1);
  r1.group.rotation.y = 0.32;
  scene.add(r1.group);
  put(box(1.1, 0.08, 0.62, woodLight), -2.3, 0.78, -3.3, scene);
  put(box(0.08, 0.78, 0.56, woodMat), -2.82, 0.39, -3.3, scene);
  put(box(0.08, 0.78, 0.56, woodMat), -1.78, 0.39, -3.3, scene);
  put(box(0.5, 0.03, 0.34, lam('#c9ccd4')), -2.3, 0.83, -3.32, scene);
  const codeCards: {mesh: THREE.Mesh; base: [number, number, number]; phase: number}[] = [];
  const codeDefs: [string[], string, number, number, number][] = [
    [['const reel =', '  render(scene);', '  // ship it'], '#ffc35c', -3.1, 1.95, -4.35],
    [['agent.write({', '  scene: "adal"', '});'], '#7fd8e0', -2.0, 2.35, -4.55],
    [['voice.mix()', 'music.duck(0.15)', '// 4 a.m. ok'], '#ff8a70', -2.5, 2.75, -4.25],
  ];
  codeDefs.forEach(([lines, accent, x, y, z], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.45), bas('#ffffff', {map: codeTex(lines, accent), side: THREE.DoubleSide}));
    m.position.set(x, y, z);
    scene.add(m);
    codeCards.push({mesh: m, base: [x, y, z], phase: i * 2.1});
  });

  // robot 2: the builder with a rotating mini set
  const r2 = makeRobot('#e0a13a');
  r2.group.position.set(3.05, 0, -7.9);
  r2.group.rotation.y = -0.45;
  scene.add(r2.group);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.85, 10), woodMat), 1.75, 0.42, -8.9, scene);
  const miniPlate = new THREE.Group();
  miniPlate.position.set(1.75, 0.88, -8.9);
  scene.add(miniPlate);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 12), lam('#c59168')), 0, 0, 0, miniPlate);
  const miniColors = ['#b06a4a', '#c9885c', '#8f5560'];
  [[-0.35, 0.26, 0.1, 0.34], [0.22, 0.42, -0.15, 0.42], [0.42, 0.2, 0.32, 0.26]].forEach(([mx, mh, mz, mw], i) => {
    put(box(mw, mh, mw, lam(miniColors[i])), mx, 0.04 + mh / 2, mz, miniPlate);
    put(box(mw * 0.4, 0.14, mw * 0.4, bas('#ffcf78')), mx, 0.1 + mh * 0.6, mz + mw * 0.51, miniPlate);
  });
  put(new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), bas('#ffd36a')), 0, 0.66, -0.4, miniPlate);
  const miniTree1 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 5), lam('#4d7a44'));
  miniTree1.position.set(-0.5, 0.22, -0.42);
  const miniTree2 = miniTree1.clone();
  miniTree2.position.set(0.55, 0.22, -0.34);
  miniPlate.add(miniTree1, miniTree2);
  const buildCube = box(0.16, 0.16, 0.16, lam('#e8543f'));
  buildCube.position.set(2.75, 1.9, -8.3);
  scene.add(buildCube);
  const buildGlow = makeGlow(0xffc35c, 1.5, 0.5);
  buildGlow.position.set(1.75, 1.2, -8.9);
  scene.add(buildGlow);

  // robot 3: the mixer
  const r3 = makeRobot('#8c4a7c');
  r3.group.position.set(-2.5, 0, -12.3);
  r3.group.rotation.y = 0.28;
  scene.add(r3.group);
  put(box(1.7, 0.42, 0.62, lam('#2c2434')), -2.5, 0.78, -11.7, scene);
  put(box(1.76, 0.06, 0.68, lam('#473a58')), -2.5, 1.01, -11.7, scene);
  const sliders: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const s = box(0.06, 0.1, 0.06, bas(i < 3 ? '#ffc35c' : '#e8543f'));
    s.position.set(-3.05 + i * 0.27, 1.08, -11.52);
    scene.add(s);
    sliders.push(s);
  }
  const cones: THREE.Mesh[] = [];
  for (const sx of [-3.55, -1.45]) {
    put(box(0.46, 0.66, 0.4, lam('#3a2f4a')), sx, 1.3, -12.1, scene);
    const cone = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), bas('#ffb45c'));
    cone.position.set(sx, 1.32, -11.88);
    scene.add(cone);
    cones.push(cone);
  }
  const mixGlow = makeGlow(0xff9a5c, 1.6, 0.45);
  mixGlow.position.set(-2.5, 1.5, -11.6);
  scene.add(mixGlow);

  // ================================================================ 4. CAMPUS (z -18 to -24)
  const stone = lam('#e2c194');
  const stoneDark = lam('#c79e6c');
  const guqTex = labelTex('GU-Q', 'GEORGETOWN UNIVERSITY IN QATAR', {bg: '#2a1710', fg: '#fff3dc', accent: '#ffc35c', w: 640, h: 190, size: 78, subSize: 22});
  for (const side of [-1, 1]) {
    put(box(0.72, 3.9, 0.72, stone), side * 2.5, 1.95, -21, scene);
    put(box(0.98, 0.34, 0.98, stoneDark), side * 2.5, 0.17, -21, scene);
    put(box(0.92, 0.22, 0.92, stoneDark), side * 2.5, 3.82, -21, scene);
    const lant = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), bas('#ffd07a'));
    lant.position.set(side * 2.5, 2.55, -20.55);
    scene.add(lant);
    const lg = makeGlow(0xffb45c, 1.2, 0.55);
    lg.position.set(side * 2.5, 2.55, -20.5);
    scene.add(lg);
  }
  put(box(6.0, 0.85, 0.82, stone), 0, 4.5, -21, scene);
  put(box(6.4, 0.18, 1.0, stoneDark), 0, 4.99, -21, scene);
  const guq = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.74), bas('#ffffff', {map: guqTex}));
  guq.position.set(0, 4.52, -20.56);
  scene.add(guq);
  // hall on the right
  put(box(4.2, 5.4, 6.0, stone), 7.3, 2.7, -21.5, scene);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 4), lam('#b5563a'));
  roof.position.set(7.3, 6.3, -21.5);
  roof.rotation.y = Math.PI / 4;
  scene.add(roof);
  put(box(1.5, 9.0, 1.5, stone), 5.3, 4.5, -24.3, scene);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.6, 4), lam('#b5563a'));
  spire.position.set(5.3, 9.8, -24.3);
  spire.rotation.y = Math.PI / 4;
  scene.add(spire);
  put(box(1.0, 1.3, 0.12, bas('#fff3dc')), 5.3, 7.4, -23.49, scene);
  // library on the left
  put(box(4.3, 4.8, 6.0, lam('#d4ae80')), -7.4, 2.4, -21.4, scene);
  put(box(4.6, 0.5, 6.3, stoneDark), -7.4, 5.05, -21.4, scene);
  for (let i = 0; i < 4; i++) {
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.7, 8), lam('#eed7b0')), -5.15, 1.85, -19.2 - i * 1.4, scene);
  }
  put(box(1.1, 2.2, 0.12, lam('#4c2c1c')), -5.2, 1.1, -21.4, scene);

  // palms
  const makePalm = (x: number, z: number, h: number) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.24, h, 5), lam('#5b3a29'));
    trunk.position.y = h / 2;
    trunk.rotation.z = (rng() - 0.5) * 0.14;
    g.add(trunk);
    for (let i = 0; i < 8; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.7, 4), lam(i % 2 === 0 ? '#3e5a37' : '#4d6d3c'));
      leaf.scale.y = 0.34;
      leaf.position.set(Math.cos((i / 8) * Math.PI * 2) * 0.95, h + 0.15, Math.sin((i / 8) * Math.PI * 2) * 0.95);
      leaf.rotation.set(0, -(i / 8) * Math.PI * 2, 1.25);
      leaf.rotation.order = 'YXZ';
      g.add(leaf);
    }
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), lam('#5a7a40'));
    crown.position.y = h + 0.08;
    g.add(crown);
    g.position.set(x, 0, z);
    scene.add(g);
  };
  makePalm(3.9, -18.6, 4.6);
  makePalm(-4.0, -22.8, 5.0);
  makePalm(3.7, -23.8, 4.2);

  // ================================================================ 5. TERMINAL 3 (z -25 to -31)
  const winGridTex = (bg: string, glass: string, lit: string, litChance: number, seed: number, cols = 5, rows = 9) =>
    canvasTex(256, 448, (ctx, W, H) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      const r = mulberry32(seed);
      const cw = W / cols;
      const ch = H / rows;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          ctx.fillStyle = r() < litChance ? lit : glass;
          ctx.fillRect(i * cw + cw * 0.16, j * ch + ch * 0.16, cw * 0.68, ch * 0.62);
        }
      }
    });

  const t3Glass = winGridTex('#0e3440', '#1d5a66', '#ffd07a', 0.55, 31, 5, 8);
  const t3Mat = bas('#ffffff', {map: t3Glass});
  const t3Tower = box(4.4, 12.0, 4.4, t3Mat);
  t3Tower.position.set(-7.2, 6.0, -28.0);
  scene.add(t3Tower);
  put(box(3.4, 0.5, 3.4, lam('#123b46')), -7.2, 12.25, -28.0, scene);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.6, 6), lam('#123b46')), -7.2, 13.8, -28.0, scene);
  const t3Beacon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), bas('#ff6a4a'));
  t3Beacon.position.set(-7.2, 15.2, -28.0);
  scene.add(t3Beacon);
  const t3SignTex = labelTex('T3', 'TERMINAL 3', {bg: '#0e3440', fg: '#ff8a70', accent: '#ffc35c', w: 400, h: 260, size: 132, subSize: 34});
  const t3Sign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.95), bas('#ffffff', {map: t3SignTex}));
  t3Sign.position.set(-7.2, 8.2, -25.74);
  scene.add(t3Sign);
  const t3Halo = makeGlow(0x66d8e8, 12, 0.22);
  t3Halo.position.set(-7.2, 7.2, -27.5);
  scene.add(t3Halo);

  const makePlane = (color: string) => {
    const g = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 1.5, 6), lam(color));
    fuselage.rotation.z = Math.PI / 2;
    g.add(fuselage);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 6), lam(color));
    nose.rotation.z = -Math.PI / 2;
    nose.position.x = 0.95;
    g.add(nose);
    const wing = box(0.42, 0.05, 2.0, lam(color));
    g.add(wing);
    const tail = box(0.26, 0.04, 0.8, lam(color));
    tail.position.x = -0.72;
    g.add(tail);
    const fin = box(0.26, 0.42, 0.05, lam('#e8543f'));
    fin.position.set(-0.72, 0.2, 0);
    g.add(fin);
    return g;
  };
  const planeA = makePlane('#f2ead8');
  const planeB = makePlane('#f2ead8');
  planeA.visible = false;
  planeB.visible = false;
  scene.add(planeA, planeB);

  // ================================================================ 6. EMBASSY (z -32 to -38)
  const kzFlagTex = flagTex('kazakhstan');
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.7, 10), stone), 2.6, 1.35, -35.3, scene);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.7, 10), stone), 4.1, 1.35, -35.3, scene);
  put(box(2.3, 0.34, 0.6, stone), 3.35, 2.85, -35.3, scene);
  const pedi = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.55, 4), stoneDark);
  pedi.position.set(3.35, 3.3, -35.3);
  pedi.rotation.y = Math.PI / 4;
  scene.add(pedi);
  put(box(1.1, 2.15, 0.12, lam('#3a2a28')), 3.35, 1.1, -35.36, scene);
  // gate sign
  const embTex = labelTex('KAZAKHSTAN', 'CONSULAR SECTION', {bg: '#0e4a52', fg: '#fff3dc', accent: '#ffd36a', w: 512, h: 150, size: 62, subSize: 26});
  const embSign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.66), bas('#ffffff', {map: embTex}));
  embSign.position.set(3.35, 2.86, -34.98);
  scene.add(embSign);
  // flagpole
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 4.6, 6), lam('#d8d2c2')), 1.45, 2.3, -34.4, scene);
  const kzFlag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), bas('#ffffff', {map: kzFlagTex, side: THREE.DoubleSide}));
  kzFlag.position.set(2.2, 4.1, -34.4);
  scene.add(kzFlag);
  // document scanner beam + docs
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.3, 6), lam('#2c2434')), 2.0, 1.15, -35.2, scene);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.3, 6), lam('#2c2434')), 2.0, 1.15, -34.2, scene);
  const beamMat = bas('#7fe3ff', {transparent: true, opacity: 0.42, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false});
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), beamMat);
  beam.position.set(2.0, 1.2, -34.7);
  beam.rotation.y = Math.PI / 2;
  scene.add(beam);
  const docTex = canvasTex(128, 168, (ctx, W, H) => {
    ctx.fillStyle = '#f6ead6';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8d7a66';
    for (let i = 0; i < 7; i++) ctx.fillRect(14, 22 + i * 17, 70 + ((i * 31) % 28), 5);
    ctx.strokeStyle = '#e8543f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(96, 132, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8543f';
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText('OK', 84, 139);
  });
  const docMats: THREE.MeshBasicMaterial[] = [];
  const docs: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const m = bas('#ffffff', {map: docTex, transparent: true, opacity: 0, side: THREE.DoubleSide});
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), m);
    scene.add(d);
    docMats.push(m);
    docs.push(d);
  }

  // ================================================================ 7. PRODUCTS (z -39 to -48)
  const productDefs: [string, string][] = [
    ['Tuyan Invest', '#ffc35c'],
    ['Yarkab', '#7fd8e0'],
    ['Spark Cards', '#ff8a70'],
    ['Desipli', '#b28cf0'],
    ['Honoris', '#78d894'],
    ['IEO Saudi', '#f0a63a'],
  ];
  const tiles: {mat: THREE.MeshBasicMaterial; glow: THREE.Sprite; mesh: THREE.Mesh; baseY: number}[] = [];
  put(box(4.1, 2.2, 0.14, lam('#2a1710')), 2.95, 1.92, -43.4, scene);
  put(box(4.3, 0.16, 0.3, lam('#d6a66c')), 2.95, 3.08, -43.4, scene);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.95, 6), lam('#3a2118')), 1.15, 0.47, -43.4, scene);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.95, 6), lam('#3a2118')), 4.75, 0.47, -43.4, scene);
  productDefs.forEach(([name, accent], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const tx = 1.72 + col * 1.23;
    const ty = row === 0 ? 2.5 : 1.34;
    const mat = bas('#ffffff', {map: productTex(name, accent)});
    mat.color.setRGB(0.3, 0.32, 0.42);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.66), mat);
    mesh.position.set(tx, ty, -43.3);
    scene.add(mesh);
    const glow = makeGlow(parseInt(accent.slice(1), 16), 1.7, 0);
    glow.position.set(tx, ty, -43.15);
    scene.add(glow);
    tiles.push({mat, glow, mesh, baseY: ty});
  });

  // follower pillar on the left
  const followerTex = labelTex('24,000', 'FOLLOWERS', {bg: '#2a1710', fg: '#ffc35c', accent: '#e8543f', w: 420, h: 320, size: 108, subSize: 40});
  put(box(1.1, 3.0, 0.7, lam('#3a2118')), -2.95, 1.5, -44.5, scene);
  const followerMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.94), bas('#ffffff', {map: followerTex}));
  followerMesh.position.set(-2.95, 2.05, -44.13);
  scene.add(followerMesh);
  const followerGlow = makeGlow(0xffc35c, 3.0, 0);
  followerGlow.position.set(-2.95, 2.05, -44.4);
  scene.add(followerGlow);

  // ================================================================ 8. BORDER ARCH + TRAVELLER (z -52)
  const borderTex = labelTex('HOME  \u2192  QATAR', 'YOUR CREDIT HISTORY', {bg: '#2a1710', fg: '#fff3dc', accent: '#ffc35c', w: 768, h: 170, size: 72, subSize: 30});
  for (const side of [-1, 1]) {
    put(box(0.82, 4.7, 0.82, stone), side * 3.15, 2.35, -52, scene);
    put(box(1.06, 0.36, 1.06, stoneDark), side * 3.15, 0.18, -52, scene);
  }
  put(box(7.6, 0.95, 0.92, stone), 0, 5.12, -52, scene);
  put(box(8.0, 0.2, 1.1, stoneDark), 0, 5.7, -52, scene);
  const borderSign = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 0.82), bas('#ffffff', {map: borderTex}));
  borderSign.position.set(0, 5.12, -51.53);
  scene.add(borderSign);
  const flagNames: ('india' | 'bangladesh' | 'nepal' | 'pakistan' | 'egypt')[] = ['india', 'bangladesh', 'nepal', 'pakistan', 'egypt'];
  flagNames.forEach((f, i) => {
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5), lam('#d8d2c2')), -2.6 + i * 1.3, 6.25, -51.7, scene);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), bas('#ffffff', {map: flagTex(f), side: THREE.DoubleSide}));
    fl.position.set(-2.3 + i * 1.3, 6.32, -51.7);
    scene.add(fl);
  });
  const borderLineMat = bas('#ffc35c', {transparent: true, opacity: 0.85});
  const borderLine = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.03, 0.22), borderLineMat);
  borderLine.position.set(0, 0.05, -52);
  scene.add(borderLine);

  // ---- traveller
  const traveller = new THREE.Group();
  traveller.position.set(-1.35, 0, -46);
  scene.add(traveller);
  const legL = new THREE.Group();
  legL.position.set(-0.12, 0.66, 0);
  const legLMesh = box(0.15, 0.64, 0.18, lam('#2c3348'));
  legLMesh.position.y = -0.32;
  legL.add(legLMesh);
  const legR = new THREE.Group();
  legR.position.set(0.12, 0.66, 0);
  const legRMesh = box(0.15, 0.64, 0.18, lam('#2c3348'));
  legRMesh.position.y = -0.32;
  legR.add(legRMesh);
  const torso = box(0.46, 0.62, 0.28, lam('#1f7a82'));
  torso.position.y = 0.98;
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), lam('#e0a878'));
  head.position.y = 1.45;
  const hair = box(0.32, 0.12, 0.32, lam('#2a1710'));
  hair.position.y = 1.58;
  const armL = box(0.11, 0.5, 0.13, lam('#1f7a82'));
  armL.position.set(-0.3, 0.98, 0);
  const armR = box(0.11, 0.5, 0.13, lam('#1f7a82'));
  armR.position.set(0.3, 0.98, 0);
  const suitcase = box(0.34, 0.44, 0.2, lam('#e8543f'));
  suitcase.position.set(0.44, 0.34, 0.02);
  const handle = box(0.04, 0.24, 0.04, lam('#2a1710'));
  handle.position.set(0.44, 0.62, 0.02);
  traveller.add(legL, legR, torso, head, hair, armL, armR, suitcase, handle);

  const fileFullTex = canvasTex(320, 220, (ctx, W, H) => {
    ctx.fillStyle = '#fff3dc';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1f7a5a';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.fillStyle = '#1f7a5a';
    ctx.font = '800 42px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10 YEARS', W / 2, 76);
    ctx.fillText('ON TIME', W / 2, 124);
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#4a6a5a';
    ctx.fillText('10 loans repaid, 0 missed', W / 2, 166);
    ctx.beginPath();
    ctx.arc(W / 2, 192, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#1f7a5a';
    ctx.fill();
    ctx.strokeStyle = '#fff3dc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 6, 192);
    ctx.lineTo(W / 2 - 1, 198);
    ctx.lineTo(W / 2 + 7, 187);
    ctx.stroke();
  });
  const fileThinTex = canvasTex(320, 220, (ctx, W, H) => {
    ctx.fillStyle = '#e8dfd2';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#6a5a50';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.fillStyle = '#59463c';
    ctx.font = '800 54px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THIN FILE', W / 2, 98);
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('no local record', W / 2, 150);
    ctx.strokeStyle = '#a3564a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 26, 178);
    ctx.lineTo(W / 2 + 26, 178);
    ctx.stroke();
  });
  const fileGroup = new THREE.Group();
  fileGroup.position.set(-0.62, 1.9, 0.12);
  traveller.add(fileGroup);
  const fileFull = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.54), bas('#ffffff', {map: fileFullTex, side: THREE.DoubleSide}));
  const fileThin = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.54), bas('#ffffff', {map: fileThinTex, side: THREE.DoubleSide}));
  fileGroup.add(fileFull, fileThin);

  // ================================================================ 9. ADAL PASSPORT + BANK + SKYLINE (z -56 to -110)
  const coverTex = canvasTex(420, 520, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0f4a55');
    g.addColorStop(1, '#0a2f3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e8b45c';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.strokeStyle = 'rgba(232,180,92,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, W - 68, H - 68);
    // globe
    ctx.strokeStyle = '#e8b45c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(W / 2, 190, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(W / 2, 190, 34, 78, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 78, 190);
    ctx.lineTo(W / 2 + 78, 190);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 66, 148);
    ctx.lineTo(W / 2 + 66, 148);
    ctx.moveTo(W / 2 - 66, 232);
    ctx.lineTo(W / 2 + 66, 232);
    ctx.stroke();
    ctx.fillStyle = '#e8b45c';
    ctx.beginPath();
    ctx.arc(W / 2 + 26, 168, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3dc';
    ctx.textAlign = 'center';
    ctx.font = '800 92px "Space Grotesk", sans-serif';
    ctx.fillText('ADAL', W / 2, 356);
    ctx.fillStyle = '#e8b45c';
    ctx.font = '700 24px "Space Grotesk", sans-serif';
    ctx.fillText('G L O B A L', W / 2, 404);
    ctx.fillStyle = '#fff3dc';
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.fillText('CREDIT PASSPORT', W / 2, 440);
    ctx.strokeStyle = 'rgba(255,243,220,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 468);
    ctx.lineTo(310, 468);
    ctx.stroke();
  });
  const passport = new THREE.Group();
  passport.position.set(1.95, 0, -61);
  scene.add(passport);
  const coverMat = lam('#0f4a55');
  const pageTex = canvasTex(256, 420, (ctx, W, H) => {
    ctx.fillStyle = '#fff3dc';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(120,90,60,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(26, 40 + i * 28);
      ctx.lineTo(W - 26 - ((i * 37) % 50), 40 + i * 28);
      ctx.stroke();
    }
    ctx.strokeStyle = '#0f4a55';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.fillStyle = '#0f4a55';
    ctx.font = '800 24px "Space Grotesk", sans-serif';
    ctx.fillText('CREDIT FILE', 28, 70);
  });
  const halfL = new THREE.Group();
  halfL.position.set(0, 1.72, 0);
  const coverL = box(1.42, 3.44, 0.12, coverMat);
  coverL.position.x = -0.71;
  halfL.add(coverL);
  const coverPlaneL = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 3.44), bas('#ffffff', {map: coverTex}));
  coverPlaneL.position.set(-0.71, 0, 0.07);
  halfL.add(coverPlaneL);
  const pageL = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 3.3), bas('#ffffff', {map: pageTex}));
  pageL.position.set(-0.71, 0, -0.07);
  pageL.rotation.y = Math.PI;
  halfL.add(pageL);
  passport.add(halfL);
  const halfR = new THREE.Group();
  halfR.position.set(0, 1.72, 0);
  const coverR = box(1.42, 3.44, 0.12, coverMat);
  coverR.position.x = 0.71;
  halfR.add(coverR);
  const pageR = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 3.3), bas('#ffffff', {map: pageTex}));
  pageR.position.set(0.71, 0, 0.07);
  halfR.add(pageR);
  passport.add(halfR);
  // spine + inner glow
  put(box(0.12, 3.5, 0.16, lam('#0a2f3a')), 0, 1.72, 0, passport);
  const innerGlowMat = bas('#ffd07a', {transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
  const innerGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.1), innerGlowMat);
  innerGlow.position.set(0, 1.75, 0.16);
  passport.add(innerGlow);
  const passportGlow = makeGlow(0xffc070, 5.0, 0.2);
  passportGlow.position.set(0, 2.4, 0.5);
  passport.add(passportGlow);

  // data cards arcing from the passport into the Qatari lender
  const DATA_N = 18;
  const dataCards = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.24, 0.05), bas('#ffffff'), DATA_N);
  dataCards.frustumCulled = false;
  dataCards.visible = false;
  const cardColors = ['#ffd07a', '#fff3dc', '#ff9b5c', '#7fd8e0', '#ffe9b0'];
  {
    const c = new THREE.Color();
    for (let i = 0; i < DATA_N; i++) {
      c.set(cardColors[i % cardColors.length]);
      dataCards.setColorAt(i, c);
    }
    if (dataCards.instanceColor) dataCards.instanceColor.needsUpdate = true;
  }
  scene.add(dataCards);
  const dataDummy = new THREE.Object3D();

  // bank tower
  const bankGlass = winGridTex('#0e2340', '#1c3f66', '#ffd07a', 0.72, 53, 5, 11);
  const bankTower = box(4.8, 15.0, 4.8, lam('#ffffff', {map: bankGlass}));
  bankTower.position.set(8.6, 7.5, -68.5);
  scene.add(bankTower);
  put(box(5.2, 0.5, 5.2, lam('#d6a660')), 8.6, 15.25, -68.5, scene);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.6, 6), lam('#d6a660')), 8.6, 16.8, -68.5, scene);
  const bankSignTex = labelTex('QATARI LENDER', 'DESIGN PARTNER WANTED', {bg: '#2a1710', fg: '#fff3dc', accent: '#ffc35c', w: 640, h: 180, size: 64, subSize: 30});
  const bankSign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.1), bas('#ffffff', {map: bankSignTex}));
  bankSign.position.set(8.6, 12.4, -66.06);
  scene.add(bankSign);
  const lobbyMat = bas('#ffb45c');
  lobbyMat.color.setRGB(0.35, 0.25, 0.16);
  const lobby = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), lobbyMat);
  lobby.position.set(8.6, 1.7, -66.08);
  scene.add(lobby);
  const lobbyGlow = makeGlow(0xffb45c, 5.5, 0.3);
  lobbyGlow.position.set(8.6, 1.7, -65.6);
  scene.add(lobbyGlow);
  const reportCard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.1),
    bas('#ffffff', {
      map: labelTex('REPORT READY', 'source attributed', {bg: '#fff3dc', fg: '#2a1710', accent: '#1f7a5a', w: 480, h: 300, size: 54, subSize: 30}),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    }),
  );
  reportCard.position.set(7.4, 4.6, -65.6);
  scene.add(reportCard);
  // portico columns + roof
  for (const cx of [6.7, 7.9, 9.3, 10.5]) {
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 3.7, 10), lam('#eed7b0')), cx, 1.85, -65.5, scene);
  }
  put(box(4.8, 0.42, 1.7, lam('#d6a660')), 8.6, 3.85, -65.55, scene);

  // far Doha skyline + dome
  const skylineSpecs: InstanceSpec[] = [];
  const skylineLit: InstanceSpec[] = [];
  const skylineCols = ['#3a2c5e', '#2f274f', '#47305f', '#32294f'];
  for (let i = 0; i < 26; i++) {
    const x = -36 + i * 2.9 + (rng() - 0.5) * 1.6;
    const h = 6 + rng() * 26 + (i > 8 && i < 16 ? 7 : 0);
    const w = 2.0 + rng() * 2.2;
    const z = -100 - rng() * 14;
    skylineSpecs.push({pos: [x, h / 2, z], scale: [w, h, 3], color: skylineCols[i % skylineCols.length]});
    for (let k = 1; k < 6; k++) {
      if (rng() < 0.7) skylineLit.push({pos: [x + (rng() - 0.5) * w * 0.6, (h / 6) * k + 0.8, z + 1.55], scale: [w * 0.5, 0.26, 0.06], color: rng() < 0.5 ? '#ffd07a' : '#ffb45c'});
    }
  }
  scene.add(buildInstanced(unitBox, lam('#ffffff'), skylineSpecs));
  scene.add(buildInstanced(unitBox, bas('#ffffff'), skylineLit));
  // tornado tower + dome + crescent
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.7, 24, 8), lam('#3d2f5f')), -8, 12, -97, scene);
  put(new THREE.Mesh(new THREE.SphereGeometry(1.9, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam('#4a3568')), 6.5, 7.5, -96, scene);
  put(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 7.6, 10), lam('#3a2c5e')), 6.5, 3.8, -96, scene);
  // a low-poly dhow on the bay edge
  put(box(4.2, 0.5, 1.2, lam('#2c2148')), 16, 0.4, -88, scene);
  const sail = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.4, 3), lam('#4a3568'));
  sail.position.set(16.4, 2.4, -88);
  scene.add(sail);

  // plaza side walls / hedges
  for (const side of [-1, 1]) {
    put(box(0.7, 0.7, 6.5, lam('#3e5a3c')), side * 6.2, 0.35, -57.5, scene);
    put(box(0.7, 0.7, 10.5, lam('#3e5a3c')), side * 11.5, 0.35, -78, scene);
  }

  // dust motes
  const MOTE_N = 110;
  const motePos = new Float32Array(MOTE_N * 3);
  const moteBase: [number, number, number][] = [];
  for (let i = 0; i < MOTE_N; i++) {
    const x = (rng() - 0.5) * 8;
    const y = 0.4 + rng() * 4.2;
    const z = 8 - rng() * 86;
    moteBase.push([x, y, z]);
    motePos[i * 3] = x;
    motePos[i * 3 + 1] = y;
    motePos[i * 3 + 2] = z;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({color: 0xffd9a0, size: 0.09, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending});
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  scene.add(motes);

  // ================================================================ update
  const target = new THREE.Vector3();
  const fogCol = new THREE.Color();

  const update = (s: AdalState) => {
    const t = s.t;
    camera.position.set(s.camPos[0], s.camPos[1], s.camPos[2]);
    if (s.bob > 0.001) camera.position.y += Math.sin(s.walkPhase) * 0.035 * s.bob;
    target.set(s.camLook[0], s.camLook[1], s.camLook[2]);
    camera.lookAt(target);
    if (s.bob > 0.001) camera.rotation.z += Math.sin(s.walkPhase * 0.5) * 0.005 * s.bob;

    sky.position.set(s.camPos[0], 0, s.camPos[2]);
    stars.position.set(s.camPos[0], 0, s.camPos[2]);
    (skyMat.uniforms.uDawn as {value: number}).value = s.dawn;
    starMat.opacity = 0.9 * (1 - s.dawn);
    moonMat.opacity = 0.9 * (1 - s.dawn * 0.95);
    (moonCut.material as THREE.MeshBasicMaterial).opacity = 0.98 * (1 - s.dawn);
    moon.visible = s.dawn < 0.99;
    moonCut.visible = moon.visible;

    fogCol.copy(fogNight).lerp(fogDawn, s.dawn);
    scene.fog!.color.copy(fogCol);
    hemi.color.copy(hemiNight).lerp(hemiDawn, s.dawn);
    hemi.intensity = lerp(1.2, 1.5, s.dawn);
    sunLight.color.copy(sunNight).lerp(sunDawn, s.dawn);
    sunLight.intensity = lerp(0.7, 2.2, s.dawn);
    (scene.fog as THREE.Fog).near = lerp(26, 34, s.dawn);
    (scene.fog as THREE.Fog).far = lerp(120, 240, s.dawn);
    renderer.toneMappingExposure = lerp(1.12, 1.05, s.dawn);

    const sunY = lerp(-12, 20, s.sunRise);
    sun.position.y = sunY;
    sunHalo.position.y = sunY;
    (sun.material as THREE.MeshBasicMaterial).opacity = clamp01(s.sunRise * 1.4 + 0.1);
    (sunHalo.material as THREE.SpriteMaterial).opacity = 0.9 * clamp01(s.sunRise * 1.6 + 0.05);

    // clock
    const minute = s.clockMinute;
    const hourAngle = -(((3 + minute / 60) % 12) / 12) * Math.PI * 2;
    const minuteAngle = -((minute % 60) / 60) * Math.PI * 2;
    const secondAngle = -((Math.floor(s.clockSecond) % 60) / 60) * Math.PI * 2;
    hourHand.rotation.z = hourAngle;
    minuteHand.rotation.z = minuteAngle;
    secondHand.rotation.z = secondAngle;

    // steam from the mug
    steam.forEach((m, i) => {
      const u = (t * 0.32 + i * 0.33) % 1;
      m.position.set(0.42 + Math.sin(t * 1.7 + i * 2) * 0.05, 1.08 + u * 0.55, 5.12);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.34 * Math.sin(Math.PI * u);
      m.scale.setScalar(0.7 + u * 0.9);
    });

    // robots
    const a = s.agentOn;
    r1.armL.rotation.x = -0.9 + Math.sin(t * 15) * 0.3 * a;
    r1.armR.rotation.x = -0.9 + Math.sin(t * 15 + 1.7) * 0.3 * a;
    r1.head.rotation.x = Math.sin(t * 2.3) * 0.07;
    r2.armR.rotation.x = -1.1 + Math.sin(t * 2.6) * 0.35;
    r2.head.rotation.y = Math.sin(t * 1.4) * 0.2;
    r3.armL.rotation.x = -0.8 + Math.sin(t * 6) * 0.22;
    r3.armR.rotation.x = -0.8 + Math.sin(t * 6 + 1.2) * 0.22;
    r3.head.rotation.x = Math.sin(t * 3.4) * 0.12;
    r1.bulb.scale.setScalar(1 + 0.3 * Math.sin(t * 7));
    r2.bulb.scale.setScalar(1 + 0.3 * Math.sin(t * 7 + 2));
    r3.bulb.scale.setScalar(1 + 0.3 * Math.sin(t * 7 + 4));
    codeCards.forEach((c, i) => {
      c.mesh.position.set(c.base[0] + Math.sin(t * 1.3 + c.phase) * 0.06, c.base[1] + Math.sin(t * 1.8 + c.phase) * 0.08, c.base[2]);
      c.mesh.rotation.y = Math.sin(t * 0.9 + c.phase) * 0.16 + 0.12;
      c.mesh.rotation.z = Math.sin(t * 0.7 + i) * 0.03;
    });
    miniPlate.rotation.y = t * 0.55;
    const buildU = (t * 0.42) % 1;
    buildCube.position.set(2.05 - buildU * 0.25, 1.95 - buildU * 0.62, -8.2);
    buildCube.rotation.y = buildU * 3;
    sliders.forEach((sl, i) => {
      sl.position.y = 1.1 + Math.sin(t * 3.6 + i * 1.1) * 0.055;
    });
    cones.forEach((c, i) => {
      c.scale.setScalar(1 + 0.16 * Math.sin(t * 8 + i * 1.5));
    });
    const pulse = 0.42 + 0.08 * Math.sin(t * 6);
    (mixGlow.material as THREE.SpriteMaterial).opacity = pulse;
    (buildGlow.material as THREE.SpriteMaterial).opacity = 0.42 + 0.1 * Math.sin(t * 5);

    // planes
    const placePlane = (p: THREE.Group, u: number, yBase: number) => {
      if (u <= 0 || u >= 1) {
        p.visible = false;
        return;
      }
      p.visible = true;
      p.position.set(lerp(-22, 22, u), yBase + Math.sin(u * Math.PI) * 1.6, lerp(-23, -36, u));
      p.rotation.set(0.1, 0.0, 0.12 - Math.sin(u * Math.PI) * 0.08);
      p.scale.setScalar(1.15);
    };
    placePlane(planeA, s.planeT, 7.6);
    placePlane(planeB, s.plane2T, 9.2);

    // embassy
    kzFlag.rotation.y = 0.2 + Math.sin(t * 2.4) * 0.22;
    kzFlag.position.y = 4.1 + Math.sin(t * 1.8) * 0.03;
    beamMat.opacity = (0.32 + 0.14 * Math.sin(t * 5)) * s.docOn;
    docMats.forEach((m) => {
      m.opacity = s.docOn;
    });
    docs.forEach((d, i) => {
      d.visible = s.docOn > 0.01;
      const u = (t * 0.3 + i / docs.length) % 1;
      const baseY = 1.25 + ((i * 37) % 10) / 10 * 1.0;
      d.position.set(lerp(3.75, 0.35, u), baseY + Math.sin(t * 2 + i * 1.3) * 0.07, lerp(-34.1, -35.6, u));
      d.rotation.set(0.12 * Math.sin(t * 2.4 + i), u * 2.6 + i, 0.1 * Math.sin(t * 1.8 + i));
    });

    // products
    tiles.forEach((tile, i) => {
      const k = clamp01(s.lit - i);
      tile.mat.color.setRGB(lerp(0.3, 1, k), lerp(0.32, 1, k), lerp(0.4, 1, k));
      const gm = tile.glow.material as THREE.SpriteMaterial;
      gm.opacity = 0.5 * k;
      tile.glow.scale.setScalar(1.4 + 0.8 * k + 0.06 * Math.sin(t * 3 + i));
      tile.mesh.position.y = tile.baseY + Math.sin(t * 1.4 + i * 0.9) * 0.05 + 0.1 * k;
    });
    (followerGlow.material as THREE.SpriteMaterial).opacity = 0.5 * s.followerOn + 0.05 * Math.sin(t * 4);
    followerGlow.scale.setScalar(2.4 + 1.0 * s.followerOn + 0.2 * Math.sin(t * 5));

    // border line + traveller
    borderLineMat.opacity = 0.6 + 0.3 * Math.sin(t * 4);
    traveller.position.set(-1.35, 0, s.travelerZ);
    const swing = Math.sin(t * 7.6) * 0.55 * s.travelerWalk;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    armL.rotation.x = -swing * 0.5;
    traveller.position.y = Math.abs(Math.sin(t * 7.6)) * 0.045 * s.travelerWalk;
    fileGroup.visible = s.fileOn > 0.01;
    if (fileGroup.visible) {
      const flip = Math.max(0.04, Math.abs(Math.cos(s.fileMode * Math.PI)));
      fileFull.visible = s.fileMode < 0.5;
      fileThin.visible = s.fileMode >= 0.5;
      fileFull.scale.x = flip;
      fileThin.scale.x = flip;
      fileGroup.position.y = 1.92 + Math.sin(t * 2.2) * 0.06;
      fileGroup.rotation.y = 0.12 * Math.sin(t * 1.6);
    }

    // passport
    const open = s.passportOpen;
    halfL.rotation.y = open * 1.12;
    halfR.rotation.y = -open * 1.12;
    innerGlowMat.opacity = 0.6 * open * (0.85 + 0.15 * Math.sin(t * 4));
    (passportGlow.material as THREE.SpriteMaterial).opacity = 0.22 + 0.45 * open;
    passportGlow.scale.setScalar(4.5 + 1.5 * open + 0.2 * Math.sin(t * 3));
    passportLight.intensity = 6 + 10 * open;

    // data cards arc
    dataCards.visible = s.dataOn > 0.01;
    if (dataCards.visible) {
      const p0 = [1.95, 2.6, -60.7];
      const p1 = [3.6, 7.6, -60.4];
      const p2 = [8.0, 3.6, -66.2];
      for (let i = 0; i < DATA_N; i++) {
        const u = (s.dataFlow * 0.34 + i / DATA_N) % 1;
        const a1 = (1 - u) * (1 - u);
        const b1 = 2 * (1 - u) * u;
        const c1 = u * u;
        const x = a1 * p0[0] + b1 * p1[0] + c1 * p2[0];
        const y = a1 * p0[1] + b1 * p1[1] + c1 * p2[1];
        const z = a1 * p0[2] + b1 * p1[2] + c1 * p2[2];
        const sc = (0.35 + 0.85 * Math.sin(Math.PI * u)) * s.dataOn;
        dataDummy.position.set(x, y, z);
        dataDummy.scale.setScalar(sc);
        dataDummy.rotation.set(u * 5 + i, u * 4 + i * 0.4, u * 3);
        dataDummy.updateMatrix();
        dataCards.setMatrixAt(i, dataDummy.matrix);
      }
      dataCards.instanceMatrix.needsUpdate = true;
    }

    // bank glow + report card
    const rep = clamp01(s.report);
    const door = clamp01(s.doorGlow);
    const glowLevel = 0.3 + 0.7 * Math.max(rep, door) + 0.05 * Math.sin(t * 3);
    lobbyMat.color.setRGB(glowLevel, glowLevel * 0.72, glowLevel * 0.42);
    const lg = lobbyGlow.material as THREE.SpriteMaterial;
    lg.opacity = 0.28 + 0.4 * Math.max(rep, door);
    lobbyGlow.scale.setScalar(5.0 + 2.0 * rep + 0.2 * Math.sin(t * 4));
    bankLight.intensity = 8 + 8 * rep + 4 * door;
    const rcm = reportCard.material as THREE.MeshBasicMaterial;
    rcm.opacity = rep;
    reportCard.visible = rep > 0.01;
    reportCard.position.y = 4.5 + Math.sin(t * 1.6) * 0.08;
    reportCard.rotation.y = -0.25;

    // lamps flicker slightly
    lampGlows.forEach((l) => {
      (l.sprite.material as THREE.SpriteMaterial).opacity = 0.5 + 0.06 * Math.sin(t * 2 + l.phase);
    });

    // motes drift
    const attr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < MOTE_N; i++) {
      const [bx, by, bz] = moteBase[i];
      attr.setXYZ(i, bx + Math.sin(t * 0.3 + i) * 0.25, by + Math.sin(t * 0.45 + i * 0.7) * 0.18, bz + Math.cos(t * 0.25 + i * 1.3) * 0.25);
    }
    attr.needsUpdate = true;

    renderer.render(scene, camera);
  };

  const dispose = () => {
    renderer.dispose();
  };

  return {update, dispose};
};
