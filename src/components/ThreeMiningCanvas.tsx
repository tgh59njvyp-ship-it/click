import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RockTier } from '../data/gameData';

interface ThreeMiningCanvasProps {
  currentTier: RockTier;
  rockHp: number;
  onMine: (e: { clientX: number; clientY: number }) => void;
  isShaking: boolean;
}

export function ThreeMiningCanvas({ currentTier, rockHp, onMine, isShaking }: ThreeMiningCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const rockMeshRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const hitAnimRef = useRef(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Width & Height
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x090d16, 0.035);

    // Camera
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    camera.position.set(0, 0, 5.8);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x38bdf8, 3, 10);
    pointLight.position.set(0, 2, 3);
    scene.add(pointLight);

    // Create 3D Rock (Dodecahedron / Octahedron with crystal facets)
    const geometry = new THREE.DodecahedronGeometry(1.8, 1);
    
    // Determine color from tier
    let rockColor = 0x64748b;
    if (currentTier.depth.includes('150m')) rockColor = 0xb45309;
    else if (currentTier.depth.includes('800m')) rockColor = 0x0ea5e9;
    else if (currentTier.depth.includes('3,500m')) rockColor = 0xea580c;
    else if (currentTier.depth.includes('12,000m')) rockColor = 0x7c3aed;
    else if (currentTier.depth.includes('50,000m')) rockColor = 0xec4899;

    const material = new THREE.MeshStandardMaterial({
      color: rockColor,
      roughness: 0.35,
      metalness: 0.65,
      flatShading: true
    });

    const rockMesh = new THREE.Mesh(geometry, material);
    rockMesh.castShadow = true;
    rockMesh.receiveShadow = true;
    scene.add(rockMesh);
    rockMeshRef.current = rockMesh;

    // Ambient floating cave particles
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 15;
      positions[i + 1] = (Math.random() - 0.5) * 15;
      positions[i + 2] = (Math.random() - 0.5) * 15;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.06,
      transparent: true,
      opacity: 0.6
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);
    particlesRef.current = particleSystem;

    // Resize handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (rockMeshRef.current) {
        rockMeshRef.current.rotation.x += 0.003;
        rockMeshRef.current.rotation.y += 0.005;

        // Hit squash & stretch animation decay
        if (hitAnimRef.current > 0) {
          hitAnimRef.current -= 0.1;
          const s = 1 + hitAnimRef.current * 0.15;
          rockMeshRef.current.scale.set(s, s, s);
        } else {
          rockMeshRef.current.scale.set(1, 1, 1);
        }
      }

      if (particlesRef.current) {
        particlesRef.current.rotation.y += 0.0005;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [currentTier]);

  // Handle click / tap on 3D viewport
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    hitAnimRef.current = 1.0;
    onMine({ clientX: e.clientX, clientY: e.clientY });
  };

  return (
    <div
      ref={mountRef}
      onClick={handleClick}
      className="w-full h-80 md:h-[420px] rounded-3xl overflow-hidden cursor-pointer relative shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-4 border-amber-500/30 bg-gradient-to-b from-[#0f172a] to-[#020617] group"
    >
      <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-6 z-10">
        <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 text-center shadow-lg">
          <span className="text-xs text-amber-400 font-mono font-bold block">{currentTier.depth}</span>
          <h3 className="text-lg font-black text-white">{currentTier.jpName} (3D視点)</h3>
        </div>

        <div className="bg-black/60 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/10 text-center shadow-lg group-hover:scale-105 transition">
          <span className="text-xs text-slate-300 font-medium block">🎯 3D岩石をクリックして採掘！</span>
          <span className="text-[11px] text-amber-300 font-mono font-bold">
            HP: {Math.max(0, Math.ceil(rockHp)).toLocaleString()} / {currentTier.maxHp.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
