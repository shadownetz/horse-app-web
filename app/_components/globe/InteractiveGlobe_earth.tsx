"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import earthImg from "@/app/_assets/textures/2k_earth_daymap.jpg";

interface GlobeSegment {
  id: string;
  label: string;
  latMin: number; // radians
  latMax: number; // radians
  lonMin: number; // radians
  lonMax: number; // radians
}

const segments: GlobeSegment[] = [
  {
    id: "retailers",
    label: "Retailers",
    latMin: -Math.PI / 6,
    latMax: Math.PI / 6,
    lonMin: -Math.PI / 2,
    lonMax: 0,
  },
  {
    id: "marketers",
    label: "Marketers",
    latMin: -Math.PI / 6,
    latMax: Math.PI / 6,
    lonMin: 0,
    lonMax: Math.PI / 2,
  },
  {
    id: "mechanics",
    label: "Mechanics",
    latMin: 0,
    latMax: Math.PI / 2,
    lonMin: -Math.PI,
    lonMax: -Math.PI / 2,
  },
  {
    id: "carpenters",
    label: "Carpenters",
    latMin: -Math.PI / 2,
    latMax: 0,
    lonMin: Math.PI / 2,
    lonMax: Math.PI,
  },
];

const segmentUsers: Record<string, string[]> = {
  retailers: ["Ada Retail Hub", "MarketPro Stores", "QuickBuy Mini Mart"],
  marketers: ["GrowthWave Agency", "BrandLift Media", "ClickFlow Digital"],
  mechanics: ["Elite Auto Garage", "RoadFix Mechanics", "Torque Masters"],
  carpenters: ["FineCraft Woodworks", "Urban Joinery", "Timber & Co."],
};

const segmentColors: Record<string, number> = {
  retailers: 0xffc107, // amber
  marketers: 0x22c55e, // green
  mechanics: 0xef4444, // red
  carpenters: 0x3b82f6, // blue
};

function segmentContains(seg: GlobeSegment, lat: number, lon: number): boolean {
  const inLat = lat >= seg.latMin && lat <= seg.latMax;

  let inLon: boolean;
  if (seg.lonMin <= seg.lonMax) {
    inLon = lon >= seg.lonMin && lon <= seg.lonMax;
  } else {
    // wrap-around (e.g. from 150° to -150°)
    inLon = lon >= seg.lonMin || lon <= seg.lonMax;
  }

  return inLat && inLon;
}

export const InteractiveGlobe: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<GlobeSegment | null>(
    null
  );

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 400;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.setClearColor(0x000000, 1);
    container.appendChild(renderer.domElement);

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 4);
    camera.lookAt(0, 0, 0);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404040, 1.2);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.6);
    directionalLight.position.set(5, 5, 5);
    scene.add(ambientLight);
    scene.add(directionalLight);

    // === Globe with Earth texture ===
    const globeGeometry = new THREE.SphereGeometry(1, 64, 48);
    const globeMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      specular: 0x222222,
      shininess: 15,
    });

    const globeMesh = new THREE.Mesh(globeGeometry, globeMaterial);
    globeMesh.rotation.z = 0.4; // tilt
    scene.add(globeMesh);

    // Load Earth texture
    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load(earthImg.src);
    globeMaterial.map = earthTexture;
    globeMaterial.needsUpdate = true;

    // Subtle wireframe grid for extra depth
    const gridGeometry = new THREE.SphereGeometry(1.001, 32, 24);
    const gridMaterial = new THREE.MeshBasicMaterial({
      color: 0x020617, // slate-ish
      wireframe: true,
      opacity: 0.35,
      transparent: true,
    });
    const gridMesh = new THREE.Mesh(gridGeometry, gridMaterial);
    globeMesh.add(gridMesh);

    // === Atmosphere glow ===
    const atmosphereGeometry = new THREE.SphereGeometry(1.08, 64, 48);
    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, // cyan-400ish
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });
    const atmosphereMesh = new THREE.Mesh(
      atmosphereGeometry,
      atmosphereMaterial
    );
    globeMesh.add(atmosphereMesh);

    // === 3D DOT MARKERS ===
    const markerGeometry = new THREE.SphereGeometry(0.06, 16, 16);
    const markersById: Record<string, THREE.Mesh> = {};

    segments.forEach((seg) => {
      const color = segmentColors[seg.id] ?? 0xffffff;
      const markerMaterial = new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 1.4,
        metalness: 0.4,
        roughness: 0.2,
      });

      const latMid = (seg.latMin + seg.latMax) / 2;
      const lonMid = (seg.lonMin + seg.lonMax) / 2;

      const r = 1.03; // just above surface
      const x = r * Math.cos(latMid) * Math.cos(lonMid);
      const y = r * Math.sin(latMid);
      const z = r * Math.cos(latMid) * Math.sin(lonMid);

      const marker = new THREE.Mesh(markerGeometry, markerMaterial);
      marker.position.set(x, y, z);

      globeMesh.add(marker);
      markersById[seg.id] = marker;
    });

    const updateMarkerHighlight = (seg: GlobeSegment | null) => {
      Object.entries(markersById).forEach(([id, mesh]) => {
        const baseColor = segmentColors[id] ?? 0xffffff;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (seg && seg.id === id) {
          mesh.scale.set(1.6, 1.6, 1.6);
          mat.emissiveIntensity = 2.4;
        } else {
          mesh.scale.set(1, 1, 1);
          mat.emissiveIntensity = 1.4;
        }
        mat.color.setHex(baseColor);
        mat.emissive.setHex(baseColor);
      });
    };

    // Raycaster for picking
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();

    // Animation / interaction state
    let animationFrameId: number;
    let lastTime = performance.now() / 1000;
    const autoSpinSpeed = 1.0; // radians / second

    let isAutoSpinning = true;
    let isUserInteracting = false;
    let lastInteractionTime = Date.now();

    let pointerDown = false;
    let pointerDownX = 0;
    let rotationOnPointerDownY = 0;
    const clickThresholdPx = 5;
    let pointerDownScreenX = 0;
    let pointerDownScreenY = 0;

    const resumeDelayMs = 2000;

    const pauseAutoSpin = () => {
      isAutoSpinning = false;
      isUserInteracting = true;
      lastInteractionTime = Date.now();
    };

    const endInteraction = () => {
      isUserInteracting = false;
      lastInteractionTime = Date.now();
    };

    const animate = () => {
      const now = performance.now() / 1000;
      const dt = now - lastTime;
      lastTime = now;

      if (isAutoSpinning) {
        globeMesh.rotation.y += autoSpinSpeed * dt;
      }

      if (
        !isUserInteracting &&
        !isAutoSpinning &&
        Date.now() - lastInteractionTime > resumeDelayMs
      ) {
        isAutoSpinning = true;
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleClick = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      mouseNDC.x = (x / rect.width) * 2 - 1;
      mouseNDC.y = -(y / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouseNDC, camera);

      const intersects = raycaster.intersectObject(globeMesh, false);
      if (intersects.length === 0) return;

      const hit = intersects[0];
      const worldPoint = hit.point.clone();
      const localPoint = globeMesh.worldToLocal(worldPoint);

      const nx = localPoint.x;
      const ny = localPoint.y;
      const nz = localPoint.z;
      const r = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (r === 0) return;

      const xNorm = nx / r;
      const yNorm = ny / r;
      const zNorm = nz / r;

      const lat = Math.asin(yNorm);
      const lon = Math.atan2(zNorm, xNorm);

      let found: GlobeSegment | null = null;
      for (const seg of segments) {
        if (segmentContains(seg, lat, lon)) {
          found = seg;
          break;
        }
      }

      setSelectedSegment(found);
      updateMarkerHighlight(found);
    };

    const onPointerDown = (event: PointerEvent) => {
      pauseAutoSpin();
      pointerDown = true;

      const rect = renderer.domElement.getBoundingClientRect();
      const localX = event.clientX - rect.left;

      pointerDownX = localX;
      rotationOnPointerDownY = globeMesh.rotation.y;

      pointerDownScreenX = event.clientX;
      pointerDownScreenY = event.clientY;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!pointerDown) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const localX = event.clientX - rect.left;

      const dx = localX - pointerDownX;
      const rotationDeltaY = (dx / rect.width) * Math.PI * 2;
      globeMesh.rotation.y = rotationOnPointerDownY + rotationDeltaY;

      lastInteractionTime = Date.now();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      endInteraction();

      const dx = event.clientX - pointerDownScreenX;
      const dy = event.clientY - pointerDownScreenY;
      const distSq = dx * dx + dy * dy;

      if (distSq <= clickThresholdPx * clickThresholdPx) {
        handleClick(event);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerUp);

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerUp);

      globeGeometry.dispose();
      globeMaterial.dispose();
      gridGeometry.dispose();
      gridMaterial.dispose();
      atmosphereGeometry.dispose();
      atmosphereMaterial.dispose();
      markerGeometry.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const users =
    selectedSegment && segmentUsers[selectedSegment.id]
      ? segmentUsers[selectedSegment.id]
      : [];

  return (
    <div className="flex h-screen flex-col bg-black text-white">
      {/* Globe viewport */}
      <div
        ref={mountRef}
        className="relative flex-1 min-h-[320px] md:min-h-[400px]"
      />

      {/* Info bar */}
      <div className="flex flex-col gap-2 border-t border-slate-800 bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-2 text-sm">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs"
            aria-hidden
          >
            🌍
          </span>
          {selectedSegment ? (
            <span className="font-semibold">
              Selected: {selectedSegment.label}
            </span>
          ) : (
            <span>
              Drag to rotate the globe. Tap near a glowing dot to select an
              industry.
            </span>
          )}
        </div>

        {selectedSegment && (
          <div className="mt-1 space-y-1 text-sm">
            {users.length === 0 ? (
              <p>No users in this category yet.</p>
            ) : (
              <>
                <p className="text-xs text-slate-300">Sample users:</p>
                <ul className="list-disc pl-5">
                  {users.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
