import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SkillItem } from '../data/portfolioData';
import { detectSoftwareWebGL, prefersReducedMotion } from '../utils/webgl';

interface SkillsOrbit3DProps {
  skills: SkillItem[];
  activeSkillId: string;
  onSelectSkill: (id: string) => void;
}

const _vecA = new THREE.Vector3();

function createSkillLabelTexture(name: string, accent: string, isActive: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);
  const r = 24;
  ctx.beginPath();
  ctx.moveTo(8 + r, 16);
  ctx.lineTo(504 - r, 16);
  ctx.quadraticCurveTo(504, 16, 504, 16 + r);
  ctx.lineTo(504, 112 - r);
  ctx.quadraticCurveTo(504, 112, 504 - r, 112);
  ctx.lineTo(8 + r, 112);
  ctx.quadraticCurveTo(8, 112, 8, 112 - r);
  ctx.lineTo(8, 16 + r);
  ctx.quadraticCurveTo(8, 16, 8 + r, 16);
  ctx.closePath();

  ctx.fillStyle = isActive ? 'rgba(14, 24, 52, 0.96)' : 'rgba(8, 13, 30, 0.88)';
  ctx.fill();
  ctx.lineWidth = isActive ? 4 : 2;
  ctx.strokeStyle = isActive ? accent : 'rgba(148, 163, 184, 0.35)';
  ctx.stroke();

  ctx.fillStyle = isActive ? '#F8FAFC' : '#CBD5E1';
  ctx.font = `${isActive ? '700' : '600'} 30px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 256, 65);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function SkillsOrbit3D({ skills, activeSkillId, onSelectSkill }: SkillsOrbit3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeIdRef = useRef(activeSkillId);
  const onSelectRef = useRef(onSelectSkill);
  const nodeVisualsRef = useRef<
    Array<{
      id: string;
      mesh: THREE.Mesh;
      sprite: THREE.Sprite;
      accent: string;
      name: string;
    }>
  >([]);

  useEffect(() => {
    activeIdRef.current = activeSkillId;
    // Update sprite textures cleanly when active skill changes without tearing down WebGL
    nodeVisualsRef.current.forEach((entry) => {
      const isActive = entry.id === activeSkillId;
      const oldMap = entry.sprite.material.map;
      const nextMap = createSkillLabelTexture(entry.name, entry.accent, isActive);
      entry.sprite.material.map = nextMap;
      entry.sprite.material.needsUpdate = true;
      if (oldMap) oldMap.dispose();
      entry.sprite.scale.set(isActive ? 1.55 : 1.25, isActive ? 0.39 : 0.31, 1);
      (entry.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = isActive ? 1.35 : 0.45;
    });
  }, [activeSkillId]);

  useEffect(() => {
    onSelectRef.current = onSelectSkill;
  }, [onSelectSkill]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reducedMotion = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || 400, container.clientHeight || 400);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || 400) / (container.clientHeight || 400),
      0.1,
      50,
    );
    camera.position.set(0, 0.25, 5.6);

    scene.add(new THREE.HemisphereLight(0x38bdf8, 0x0b1024, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 5, 4);
    scene.add(key);

    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // Central geodesic core
    const coreGeo = new THREE.IcosahedronGeometry(1.45, 1);
    const coreWireGeo = new THREE.EdgesGeometry(coreGeo);
    const coreMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
    });
    geometries.push(coreGeo, coreWireGeo);
    materials.push(coreMat);
    orbitGroup.add(new THREE.LineSegments(coreWireGeo, coreMat));

    // Inner violet shell
    const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      emissive: 0x6366f1,
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.25,
      wireframe: true,
    });
    geometries.push(innerGeo);
    materials.push(innerMat);
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    orbitGroup.add(innerMesh);

    // Skill nodes distributed on Fibonacci sphere
    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    geometries.push(nodeGeo);
    const clickTargets: THREE.Object3D[] = [];
    const visuals: typeof nodeVisualsRef.current = [];

    const count = skills.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const radius = 1.85;
    const linePoints: THREE.Vector3[] = [];

    skills.forEach((skill, i) => {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * rAtY * radius;
      const py = y * radius * 0.86;
      const z = Math.sin(theta) * rAtY * radius;

      const mat = new THREE.MeshStandardMaterial({
        color: skill.accentHex,
        emissive: skill.accentHex,
        emissiveIntensity: skill.id === activeIdRef.current ? 1.35 : 0.45,
        roughness: 0.2,
        metalness: 0.5,
      });
      materials.push(mat);

      const nodeMesh = new THREE.Mesh(nodeGeo, mat);
      nodeMesh.position.set(x, py, z);
      nodeMesh.userData.skillId = skill.id;
      orbitGroup.add(nodeMesh);
      clickTargets.push(nodeMesh);

      const tex = createSkillLabelTexture(
        skill.name,
        skill.accentHex,
        skill.id === activeIdRef.current,
      );
      const spriteMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      });
      materials.push(spriteMat);

      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(x * 1.18, py + 0.22, z * 1.18);
      const isAct = skill.id === activeIdRef.current;
      sprite.scale.set(isAct ? 1.55 : 1.25, isAct ? 0.39 : 0.31, 1);
      sprite.userData.skillId = skill.id;
      orbitGroup.add(sprite);
      clickTargets.push(sprite);

      linePoints.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, py, z));
      visuals.push({
        id: skill.id,
        mesh: nodeMesh,
        sprite,
        accent: skill.accentHex,
        name: skill.name,
      });
    });

    nodeVisualsRef.current = visuals;

    const spokesGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const spokesMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.26,
    });
    geometries.push(spokesGeo);
    materials.push(spokesMat);
    orbitGroup.add(new THREE.LineSegments(spokesGeo, spokesMat));

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragVelocity = 0;
    let pointerX = 0;

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.skillId;
        if (typeof hitId === 'string') {
          onSelectRef.current(hitId);
          dragVelocity = 0.6;
        }
      }
    };

    const handleMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    };

    renderer.domElement.addEventListener('click', handleClick);
    renderer.domElement.addEventListener('pointermove', handleMove, { passive: true });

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

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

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

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      if (isVisible) {
        const motion = reducedMotion ? 0 : 1;
        dragVelocity = THREE.MathUtils.damp(dragVelocity, 0, 3, delta);
        orbitGroup.rotation.y += delta * (0.24 + dragVelocity) * motion;
        orbitGroup.rotation.x = THREE.MathUtils.damp(
          orbitGroup.rotation.x,
          pointerX * 0.12,
          3,
          delta,
        );
        innerMesh.rotation.y -= delta * 0.45 * motion;
        innerMesh.rotation.z += delta * 0.3 * motion;

        _vecA.set(0, 0, 0);
        camera.lookAt(_vecA);
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    renderer.render(scene, camera);
    if (!reducedMotion) {
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('pointermove', handleMove);
      resizeObserver.disconnect();
      io.disconnect();
      nodeVisualsRef.current.forEach((v) => v.sprite.material.map?.dispose());
      nodeVisualsRef.current = [];
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [skills]);

  return (
    <div className="relative w-full h-[360px] sm:h-[420px] lg:h-[460px] rounded-2xl border border-slate-800/80 bg-[#060B1A] overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full cursor-pointer"
        aria-label="Interactive 3D skills constellation — click any node to inspect"
      />
      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-slate-400 whitespace-nowrap">
        Click any 3D skill node to inspect
      </p>
    </div>
  );
}
