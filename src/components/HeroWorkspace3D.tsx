import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL, prefersReducedMotion } from '../utils/webgl';

type CameraPreset = 'orbit' | 'workspace' | 'top';

// Pre-allocated math helpers outside render loop (zero GC)
const _targetVec = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

function createCodeScreenTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Deep editor canvas
  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 640);
  bgGrad.addColorStop(0, '#070B18');
  bgGrad.addColorStop(1, '#0C142B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 640);

  // Top editor chrome bar
  ctx.fillStyle = '#0D152C';
  ctx.fillRect(0, 0, 1024, 46);
  ctx.fillStyle = 'rgba(148,163,184,0.18)';
  ctx.fillRect(0, 46, 1024, 1);

  // Subtle window controls
  ['#38BDF8', '#6366F1', '#8B5CF6'].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(28 + i * 22, 23, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('portfolio.scene.ts  —  Amit Verma', 112, 29);

  // Left sidebar explorer
  ctx.fillStyle = '#090F20';
  ctx.fillRect(0, 47, 210, 593);
  ctx.fillStyle = 'rgba(148,163,184,0.12)';
  ctx.fillRect(210, 47, 1, 593);

  const files = ['src/', '  components/', '    Workspace3D.tsx', '    SkillsOrbit.tsx', '    ProjectCard.tsx', '  data/', '    portfolio.ts', 'server.ts'];
  ctx.font = '400 14px "JetBrains Mono", monospace';
  files.forEach((f, idx) => {
    ctx.fillStyle = idx === 2 ? '#38BDF8' : '#64748B';
    ctx.fillText(f, 18, 86 + idx * 30);
  });

  // Code lines
  const codeLines: Array<{ num: string; tokens: Array<{ text: string; color: string }> }> = [
    { num: '01', tokens: [{ text: 'import ', color: '#A78BFA' }, { text: '{ createExperience } ', color: '#E2E8F0' }, { text: 'from ', color: '#A78BFA' }, { text: "'./engine'", color: '#38BDF8' }] },
    { num: '02', tokens: [{ text: 'import ', color: '#A78BFA' }, { text: 'type { Developer } ', color: '#E2E8F0' }, { text: 'from ', color: '#A78BFA' }, { text: "'./types'", color: '#38BDF8' }] },
    { num: '03', tokens: [] },
    { num: '04', tokens: [{ text: 'export const ', color: '#A78BFA' }, { text: 'amitVerma', color: '#38BDF8' }, { text: ': Developer = {', color: '#CBD5E1' }] },
    { num: '05', tokens: [{ text: '  role: ', color: '#94A3B8' }, { text: "'Web & Software Developer'", color: '#7DD3FC' }, { text: ',', color: '#CBD5E1' }] },
    { num: '06', tokens: [{ text: '  stack: ', color: '#94A3B8' }, { text: "['React', 'Python', 'Java', 'MySQL']", color: '#C4B5FD' }, { text: ',', color: '#CBD5E1' }] },
    { num: '07', tokens: [{ text: '  craft: ', color: '#94A3B8' }, { text: "'Interactive 3D & Scalable Systems'", color: '#7DD3FC' }, { text: ',', color: '#CBD5E1' }] },
    { num: '08', tokens: [{ text: '};', color: '#CBD5E1' }] },
    { num: '09', tokens: [] },
    { num: '10', tokens: [{ text: 'export function ', color: '#A78BFA' }, { text: 'buildProduct', color: '#38BDF8' }, { text: '(vision: string) {', color: '#E2E8F0' }] },
    { num: '11', tokens: [{ text: '  const ', color: '#A78BFA' }, { text: 'architecture ', color: '#E2E8F0' }, { text: '= designCleanSystem(vision);', color: '#94A3B8' }] },
    { num: '12', tokens: [{ text: '  return ', color: '#A78BFA' }, { text: 'createExperience', color: '#38BDF8' }, { text: '(architecture);', color: '#E2E8F0' }] },
    { num: '13', tokens: [{ text: '}', color: '#E2E8F0' }] },
  ];

  ctx.font = '400 17px "JetBrains Mono", monospace';
  codeLines.forEach((line, idx) => {
    const y = 96 + idx * 32;
    ctx.fillStyle = '#475569';
    ctx.fillText(line.num, 234, y);
    let x = 276;
    line.tokens.forEach((t) => {
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, x, y);
      x += ctx.measureText(t.text).width;
    });
  });

  // Bottom mini telemetry sparkline panel inside editor
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(236, 514, 756, 98);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = 256 + i * 30;
    const py = 574 - Math.sin(i * 0.5) * 18 - Math.cos(i * 0.28) * 12;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#38BDF8';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('BUILD VERIFIED  ·  60 FPS RENDER TARGET  ·  CLEAN ARCHITECTURE', 256, 540);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

function createSymbolBadgeTexture(symbol: string, accent: string, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 256);

  // Rounded dark glass card
  const r = 36;
  ctx.beginPath();
  ctx.moveTo(20 + r, 20);
  ctx.lineTo(236 - r, 20);
  ctx.quadraticCurveTo(236, 20, 236, 20 + r);
  ctx.lineTo(236, 236 - r);
  ctx.quadraticCurveTo(236, 236, 236 - r, 236);
  ctx.lineTo(20 + r, 236);
  ctx.quadraticCurveTo(20, 236, 20, 236 - r);
  ctx.lineTo(20, 20 + r);
  ctx.quadraticCurveTo(20, 20, 20 + r, 20);
  ctx.closePath();

  const grad = ctx.createLinearGradient(20, 20, 236, 236);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.92)');
  grad.addColorStop(1, 'rgba(8, 12, 28, 0.96)');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 4;
  ctx.strokeStyle = accent;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 68px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 128, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  grad.addColorStop(0.45, 'rgba(99, 102, 241, 0.12)');
  grad.addColorStop(1, 'rgba(4, 7, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroWorkspace3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<CameraPreset>('orbit');
  const [preset, setPreset] = useState<CameraPreset>('orbit');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = prefersReducedMotion();
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040712, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.2, 1.35, 6.2);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x090d1a, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(4.5, 6.5, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimViolet = new THREE.PointLight(0x8b5cf6, 12, 14, 1.6);
    rimViolet.position.set(-3.4, 2.2, -2.5);
    scene.add(rimViolet);

    const fillBlue = new THREE.PointLight(0x38bdf8, 9, 12, 1.6);
    fillBlue.position.set(3.2, 1.2, 2.4);
    scene.add(fillBlue);

    // Disposable tracking lists
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Root Workstation Group
    const workstation = new THREE.Group();
    workstation.position.set(0, -0.25, 0);
    scene.add(workstation);

    // 1. Machined Anodized Aluminum Base Chassis
    const baseShape = new THREE.Shape();
    const bw = 2.6;
    const bd = 1.75;
    const br = 0.12;
    baseShape.moveTo(-bw / 2 + br, -bd / 2);
    baseShape.lineTo(bw / 2 - br, -bd / 2);
    baseShape.quadraticCurveTo(bw / 2, -bd / 2, bw / 2, -bd / 2 + br);
    baseShape.lineTo(bw / 2, bd / 2 - br);
    baseShape.quadraticCurveTo(bw / 2, bd / 2, bw / 2 - br, bd / 2);
    baseShape.lineTo(-bw / 2 + br, bd / 2);
    baseShape.quadraticCurveTo(-bw / 2, bd / 2, -bw / 2, bd / 2 - br);
    baseShape.lineTo(-bw / 2, -bd / 2 + br);
    baseShape.quadraticCurveTo(-bw / 2, -bd / 2, -bw / 2 + br, -bd / 2);

    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    baseGeo.rotateX(Math.PI / 2);
    baseGeo.center();
    geometries.push(baseGeo);

    const chassisMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    });
    materials.push(chassisMat);

    const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    workstation.add(baseMesh);

    // 2. Recessed Keyboard Well
    const wellGeo = new THREE.BoxGeometry(2.24, 0.02, 0.82);
    const wellMat = new THREE.MeshStandardMaterial({
      color: 0x090d1a,
      metalness: 0.2,
      roughness: 0.82,
    });
    geometries.push(wellGeo);
    materials.push(wellMat);
    const wellMesh = new THREE.Mesh(wellGeo, wellMat);
    wellMesh.position.set(0, 0.052, -0.22);
    workstation.add(wellMesh);

    // 3. Instanced Keycaps (60 keys)
    const keyGeo = new THREE.BoxGeometry(0.125, 0.024, 0.125);
    const keyMat = new THREE.MeshStandardMaterial({
      color: 0x162038,
      metalness: 0.3,
      roughness: 0.65,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.14,
    });
    geometries.push(keyGeo);
    materials.push(keyMat);
    const keyCount = 60;
    const keysInstanced = new THREE.InstancedMesh(keyGeo, keyMat, keyCount);
    let keyIdx = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 12; col++) {
        _dummyObj.position.set(
          -0.98 + col * 0.178,
          0.068,
          -0.52 + row * 0.15,
        );
        _dummyObj.rotation.set(0, 0, 0);
        _dummyObj.scale.set(1, 1, 1);
        _dummyObj.updateMatrix();
        keysInstanced.setMatrixAt(keyIdx++, _dummyObj.matrix);
      }
    }
    keysInstanced.instanceMatrix.needsUpdate = true;
    keysInstanced.computeBoundingSphere();
    workstation.add(keysInstanced);

    // 4. Glass Haptic Trackpad
    const trackpadGeo = new THREE.BoxGeometry(0.92, 0.012, 0.54);
    const trackpadMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.15,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    geometries.push(trackpadGeo);
    materials.push(trackpadMat);
    const trackpadMesh = new THREE.Mesh(trackpadGeo, trackpadMat);
    trackpadMesh.position.set(0, 0.056, 0.52);
    workstation.add(trackpadMesh);

    // 5. Brushed Titanium Hinge
    const hingeGeo = new THREE.CylinderGeometry(0.038, 0.038, 2.15, 24);
    hingeGeo.rotateZ(Math.PI / 2);
    const hingeMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.92,
      roughness: 0.18,
    });
    geometries.push(hingeGeo);
    materials.push(hingeMat);
    const hingeMesh = new THREE.Mesh(hingeGeo, hingeMat);
    hingeMesh.position.set(0, 0.075, -0.84);
    workstation.add(hingeMesh);

    // 6. Display Lid Assembly (pivoted at hinge)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.075, -0.84);
    lidPivot.rotation.x = -0.28; // Ergonomic open angle
    workstation.add(lidPivot);

    const lidShape = new THREE.Shape();
    const lw = 2.6;
    const lh = 1.66;
    lidShape.moveTo(-lw / 2 + br, 0);
    lidShape.lineTo(lw / 2 - br, 0);
    lidShape.quadraticCurveTo(lw / 2, 0, lw / 2, br);
    lidShape.lineTo(lw / 2, lh - br);
    lidShape.quadraticCurveTo(lw / 2, lh, lw / 2 - br, lh);
    lidShape.lineTo(-lw / 2 + br, lh);
    lidShape.quadraticCurveTo(-lw / 2, lh, -lw / 2, lh - br);
    lidShape.lineTo(-lw / 2, br);
    lidShape.quadraticCurveTo(-lw / 2, 0, -lw / 2 + br, 0);

    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geometries.push(lidGeo);
    const lidMesh = new THREE.Mesh(lidGeo, chassisMat);
    lidMesh.position.set(0, 0, -0.025);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);

    // Glowing Procedural Code Screen
    const screenTex = createCodeScreenTexture(maxAniso);
    textures.push(screenTex);
    const screenGeo = new THREE.PlaneGeometry(2.42, 1.48);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.78,
      roughness: 0.2,
      metalness: 0.05,
    });
    geometries.push(screenGeo);
    materials.push(screenMat);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, lh / 2, 0.029);
    lidPivot.add(screenMesh);

    // 7 & 8. Holographic Orbital Rings around Workstation
    const ring1Geo = new THREE.TorusGeometry(2.15, 0.014, 16, 120);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
    });
    geometries.push(ring1Geo);
    materials.push(ring1Mat);
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.position.set(0, 0.72, 0);
    ring1.rotation.set(Math.PI / 2.4, 0.2, 0);
    workstation.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.48, 0.01, 16, 120);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.34,
    });
    geometries.push(ring2Geo);
    materials.push(ring2Mat);
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.position.set(0, 0.78, 0);
    ring2.rotation.set(-Math.PI / 2.8, -0.3, 0.2);
    workstation.add(ring2);

    // 9. Floating Geometric Polyhedra (modular architecture nodes)
    const polyGroup = new THREE.Group();
    workstation.add(polyGroup);

    const icoGeo = new THREE.IcosahedronGeometry(0.22, 0);
    const octGeo = new THREE.OctahedronGeometry(0.18, 0);
    const icoEdgeGeo = new THREE.EdgesGeometry(icoGeo);
    const octEdgeGeo = new THREE.EdgesGeometry(octGeo);
    geometries.push(icoGeo, octGeo, icoEdgeGeo, octEdgeGeo);

    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.75,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const edgeBlueMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 });
    const edgeVioletMat = new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.75 });
    materials.push(nodeMat, edgeBlueMat, edgeVioletMat);

    const polySpecs = [
      { geo: icoGeo, edge: icoEdgeGeo, edgeMat: edgeBlueMat, pos: [-2.15, 1.45, 0.45] },
      { geo: octGeo, edge: octEdgeGeo, edgeMat: edgeVioletMat, pos: [2.25, 1.32, 0.25] },
      { geo: octGeo, edge: octEdgeGeo, edgeMat: edgeBlueMat, pos: [1.85, 0.15, 1.15] },
    ];

    const floatingNodes: THREE.Group[] = [];
    polySpecs.forEach((spec) => {
      const node = new THREE.Group();
      node.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      node.add(new THREE.Mesh(spec.geo, nodeMat));
      node.add(new THREE.LineSegments(spec.edge, spec.edgeMat));
      polyGroup.add(node);
      floatingNodes.push(node);
    });

    // 10. Floating Code Symbol Badges
    const symbolSpecs = [
      { label: '</>', accent: '#38BDF8', pos: [-1.92, 0.55, 0.95] },
      { label: '{ }', accent: '#8B5CF6', pos: [1.98, 1.85, -0.35] },
      { label: 'TS', accent: '#60A5FA', pos: [-1.55, 2.05, -0.45] },
      { label: 'SQL', accent: '#A78BFA', pos: [2.05, 0.65, -0.75] },
    ];
    const badgeGeo = new THREE.PlaneGeometry(0.46, 0.46);
    geometries.push(badgeGeo);
    const symbolMeshes: THREE.Mesh[] = [];

    symbolSpecs.forEach((s) => {
      const tex = createSymbolBadgeTexture(s.label, s.accent, maxAniso);
      textures.push(tex);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(badgeGeo, mat);
      mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
      workstation.add(mesh);
      symbolMeshes.push(mesh);
    });

    // 11. Interactive Particle Starfield
    const particleCount = 420;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x38bdf8),
      new THREE.Color(0x6366f1),
      new THREE.Color(0x8b5cf6),
      new THREE.Color(0xcbd5e1),
    ];

    for (let i = 0; i < particleCount; i++) {
      const radius = 3.2 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = (Math.random() - 0.35) * 5.2;
      pPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 1.5;

      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      sizeAttenuation: true,
    });
    geometries.push(pGeo);
    materials.push(pMat);
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // 12. Grounding Contact Shadow Plane & Architectural Floor Ring
    const shadowTex = createContactShadowTexture();
    textures.push(shadowTex);
    const shadowGeo = new THREE.PlaneGeometry(5.6, 4.2);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    geometries.push(shadowGeo);
    materials.push(shadowMat);
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.set(0, -0.45, 0);
    workstation.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer tracking
    const pointer = { x: 0, y: 0, burst: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerDown = () => {
      pointer.burst = 1.0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown, { passive: true });

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Pause offscreen rendering via IntersectionObserver
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      isVisible = false;
    };
    const onContextRestored = () => {
      isVisible = true;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(delta: number, elapsed: number) {
      const motionScale = reducedMotion ? 0 : 1;

      // Smooth damped pointer burst impulse
      pointer.burst = THREE.MathUtils.damp(pointer.burst, 0, 4, delta);

      // Camera presets smoothly interpolated via damp
      const activePreset = presetRef.current;
      let camTargetX = 0.2 + pointer.x * 0.55;
      let camTargetY = 1.35 + pointer.y * 0.35;
      let camTargetZ = 6.2;

      if (activePreset === 'workspace') {
        camTargetX = pointer.x * 0.28;
        camTargetY = 1.05 + pointer.y * 0.22;
        camTargetZ = 4.55;
      } else if (activePreset === 'top') {
        camTargetX = pointer.x * 0.4;
        camTargetY = 4.2;
        camTargetZ = 3.8;
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTargetX, 4.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTargetY, 4.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTargetZ, 4.5, delta);
      _targetVec.set(0, 0.55, 0);
      camera.lookAt(_targetVec);

      // Workstation gentle levitation & mouse follow
      workstation.position.y = -0.25 + Math.sin(elapsed * 1.15) * 0.08 * motionScale;
      const targetRotY = pointer.x * 0.22 + Math.sin(elapsed * 0.4) * 0.08 * motionScale + pointer.burst * 0.45;
      workstation.rotation.y = THREE.MathUtils.damp(workstation.rotation.y, targetRotY, 4, delta);

      // Rings rotation
      ring1.rotation.z += delta * (0.28 + pointer.burst * 1.4) * motionScale;
      ring2.rotation.z -= delta * (0.22 + pointer.burst * 1.1) * motionScale;

      // Floating polyhedra
      floatingNodes.forEach((node, idx) => {
        node.rotation.x += delta * (0.45 + idx * 0.15) * motionScale;
        node.rotation.y += delta * (0.55 + idx * 0.12) * motionScale;
        node.position.y += Math.sin(elapsed * 1.4 + idx * 1.8) * 0.0018 * motionScale;
      });

      // Symbol badges face camera softly
      symbolMeshes.forEach((mesh, idx) => {
        mesh.position.y += Math.sin(elapsed * 1.3 + idx * 1.4) * 0.0014 * motionScale;
        mesh.lookAt(camera.position);
      });

      // Subtle particle drift
      particles.rotation.y = elapsed * 0.03 * motionScale + pointer.x * 0.06;
      particles.rotation.x = pointer.y * 0.04;
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (isVisible) {
        updateScene(delta, elapsed);
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initial render
    updateScene(0.016, 0);
    renderer.render(scene, camera);
    if (!reducedMotion) {
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      resizeObserver.disconnect();
      io.disconnect();

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[380px] lg:min-h-[540px] select-none">
      {webglUnavailable ? (
        <div className="w-full h-full flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-[#080d1f] p-8 text-center">
          <div className="w-16 h-16 rounded-2xl border border-sky-400/30 bg-sky-500/10 flex items-center justify-center mb-4 font-mono-tabular text-sky-300 text-lg">
            &lt;/&gt;
          </div>
          <p className="font-display text-lg font-semibold text-slate-100">
            Interactive 3D Workstation
          </p>
          <p className="text-sm text-slate-400 mt-2 max-w-xs">
            Full-stack React, TypeScript, Python, Java &amp; MySQL development environment.
          </p>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D floating developer workstation"
        />
      )}

      {/* Compact Viewport Camera Controls — solid dark surface (no backdrop-blur over WebGL) */}
      {!webglUnavailable && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 rounded-xl border border-slate-700/60 bg-[#090F24]/95 p-1 shadow-lg">
          {(
            [
              { id: 'orbit', label: 'Orbit' },
              { id: 'workspace', label: 'Close-Up' },
              { id: 'top', label: 'Architecture' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreset(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                preset === item.id
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
