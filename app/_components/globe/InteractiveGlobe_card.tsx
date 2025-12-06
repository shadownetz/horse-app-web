"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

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

function segmentContains(seg: GlobeSegment, lat: number, lon: number): boolean {
  const inLat = lat >= seg.latMin && lat <= seg.latMax;

  let inLon: boolean;
  if (seg.lonMin <= seg.lonMax) {
    inLon = lon >= seg.lonMin && lon <= seg.lonMax;
  } else {
    // wrap-around case
    inLon = lon >= seg.lonMin || lon <= seg.lonMax;
  }

  return inLat && inLon;
}

export const InteractiveGlobe: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // One ref for each label and connecting line
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const lineRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [selectedSegment, setSelectedSegment] = useState<GlobeSegment | null>(
    null
  );

  useEffect(() => {
    if (!containerRef.current || !canvasMountRef.current) return;

    const container = containerRef.current;
    const canvasMount = canvasMountRef.current;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 400;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.setClearColor(0x000000, 1);
    canvasMount.appendChild(renderer.domElement);

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 4);
    camera.lookAt(0, 0, 0);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404040, 1.2);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(5, 5, 5);
    scene.add(ambientLight);
    scene.add(directionalLight);

    // Globe
    const globeGeometry = new THREE.SphereGeometry(1, 64, 48);
    const globeMaterial = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.6,
      metalness: 0.2,
    });
    const globeMesh = new THREE.Mesh(globeGeometry, globeMaterial);

    // Slight tilt for nicer spin
    globeMesh.rotation.z = 0.4;
    scene.add(globeMesh);

    // Raycaster for picking
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();

    // Animation / interaction state
    let animationFrameId: number;
    let lastTime = performance.now() / 1000;
    const autoSpinSpeed = 1.2;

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

    const updateLabelsAndLines = () => {
      const radiusLabel = 1.05; // labels sit a bit above surface
      const radiusLine = 1.0;   // line anchors on surface

      // globe world center
      const globeCenter = new THREE.Vector3();
      globeMesh.getWorldPosition(globeCenter);

      segments.forEach((seg) => {
        const labelEl = labelRefs.current[seg.id];
        const lineEl = lineRefs.current[seg.id];
        if (!labelEl || !lineEl) return;

        // Midpoint of band
        const latMid = (seg.latMin + seg.latMax) / 2;
        const lonMid = (seg.lonMin + seg.lonMax) / 2;

        // Local positions
        const labelLocal = new THREE.Vector3(
          radiusLabel * Math.cos(latMid) * Math.cos(lonMid),
          radiusLabel * Math.sin(latMid),
          radiusLabel * Math.cos(latMid) * Math.sin(lonMid)
        );

        const anchorLocal = new THREE.Vector3(
          radiusLine * Math.cos(latMid) * Math.cos(lonMid),
          radiusLine * Math.sin(latMid),
          radiusLine * Math.cos(latMid) * Math.sin(lonMid)
        );

        // World space
        const labelWorld = labelLocal.clone().applyMatrix4(globeMesh.matrixWorld);
        const anchorWorld = anchorLocal.clone().applyMatrix4(globeMesh.matrixWorld);

        // Front / back test:
        // If vector from globe center to point is facing away from camera, hide.
        const toPoint = labelWorld.clone().sub(globeCenter);
        const toCamera = camera.position.clone().sub(globeCenter);
        const dot = toPoint.dot(toCamera);

        if (dot <= 0) {
          // behind globe
          labelEl.style.opacity = "0";
          labelEl.style.transform = "translate3d(-9999px,-9999px,0)";
          lineEl.style.opacity = "0";
          lineEl.style.transform = "translate3d(-9999px,-9999px,0)";
          return;
        }

        // Project to screen coordinates
        const labelProjected = labelWorld.clone().project(camera);
        const anchorProjected = anchorWorld.clone().project(camera);

        const labelX = (labelProjected.x * 0.5 + 0.5) * width;
        const labelY = (-labelProjected.y * 0.5 + 0.5) * height;

        const anchorX = (anchorProjected.x * 0.5 + 0.5) * width;
        const anchorY = (-anchorProjected.y * 0.5 + 0.5) * height;

        // Position label (centered)
        labelEl.style.opacity = "1";
        labelEl.style.transform = `translate3d(${labelX}px, ${labelY}px, 0) translate(-50%, -50%)`;

        // Position line from anchor -> label center
        const dx = labelX - anchorX;
        const dy = labelY - anchorY;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx); // radians

        lineEl.style.opacity = "1";
        lineEl.style.width = `${length}px`;
        lineEl.style.transform = `translate3d(${anchorX}px, ${anchorY}px, 0) rotate(${angle}rad)`;
      });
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
      updateLabelsAndLines();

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
      renderer.dispose();

      if (canvasMount.contains(renderer.domElement)) {
        canvasMount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const users =
    selectedSegment && segmentUsers[selectedSegment.id]
      ? segmentUsers[selectedSegment.id]
      : [];

  return (
    <div className="flex h-screen flex-col bg-black text-white">
      {/* Globe + overlay */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-[320px] md:min-h-[400px]"
      >
        {/* three.js canvas */}
        <div ref={canvasMountRef} className="absolute inset-0" />

        {/* HTML overlay for labels + lines */}
        <div className="pointer-events-none absolute inset-0">
          {segments.map((seg) => (
            <React.Fragment key={seg.id}>
              {/* Connecting line */}
              <div
                ref={(el) => {
                  lineRefs.current[seg.id] = el;
                }}
                className="absolute h-px bg-cyan-400/60"
                style={{
                  opacity: 0,
                  width: 0,
                  transform: "translate3d(-9999px,-9999px,0)",
                  transformOrigin: "0 0",
                  transition: "opacity 0.15s ease-out",
                }}
              />
              {/* Label */}
              <div
                ref={(el) => {
                  labelRefs.current[seg.id] = el;
                }}
                className={[
                  "absolute text-[11px] md:text-xs",
                  "px-2 py-1 rounded-md",
                  "bg-slate-900/70 backdrop-blur-sm",
                  "border border-cyan-400/40",
                  "shadow-[0_0_12px_rgba(34,211,238,0.4)]",
                  "flex items-center gap-1",
                  "pointer-events-none",
                  selectedSegment?.id === seg.id
                    ? "border-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.8)]"
                    : "",
                ].join(" ")}
                style={{
                  opacity: 0,
                  transform: "translate3d(-9999px,-9999px,0)",
                  transition: "opacity 0.2s ease-out",
                }}
              >
                <span className="h-[14px] w-[2px] bg-cyan-400/70" />
                <div className="flex flex-col">
                  <span className="uppercase tracking-wide text-[0.6rem] text-cyan-300">
                    Industry
                  </span>
                  <span className="font-semibold">{seg.label}</span>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Bottom info bar */}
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
              Drag to rotate the globe. Tap anywhere on it to select an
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
