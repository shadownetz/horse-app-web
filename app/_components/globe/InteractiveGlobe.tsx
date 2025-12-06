"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface Contact {
    id: string;
    name: string;
    phone: string;
    address: string;
}

interface Industry {
    id: string;
    label: string;
    color: number;
    contacts: Contact[];
}

interface GlobeSegment {
    id: string;
    label: string;
    latMin: number; // radians
    latMax: number; // radians
    lonMin: number; // radians
    lonMax: number; // radians
    industry: Industry;
}

// ========= MOCK DATA ========= //

const INDUSTRIES: Industry[] = [
    {
        id: "retail",
        label: "Retail & Shops",
        color: 0xf97316,
        contacts: [
            {
                id: "retail-1",
                name: "Ada Retail Hub",
                phone: "+234 801 000 0001",
                address: "12 Admiralty Way, Lekki Phase 1, Lagos",
            },
            {
                id: "retail-2",
                name: "MarketPro Stores",
                phone: "+234 801 000 0002",
                address: "4 Bode Thomas Street, Surulere, Lagos",
            },
            {
                id: "retail-3",
                name: "QuickBuy Mini Mart",
                phone: "+234 801 000 0003",
                address: "21 Independence Layout, Enugu",
            },
            {
                id: "retail-4",
                name: "Everyday Supermart",
                phone: "+234 801 000 0004",
                address: "17 Aminu Kano Crescent, Wuse II, Abuja",
            },
            {
                id: "retail-5",
                name: "City Corner Shop",
                phone: "+234 801 000 0005",
                address: "3 Ibrahim Taiwo Road, Ilorin",
            },
        ],
    },
    {
        id: "mechanic",
        label: "Auto & Mechanics",
        color: 0xef4444,
        contacts: [
            {
                id: "mech-1",
                name: "Torque Masters Garage",
                phone: "+234 802 000 1001",
                address: "Plot 8 Ring Road, Ibadan",
            },
            {
                id: "mech-2",
                name: "RoadFix Mechanics",
                phone: "+234 802 000 1002",
                address: "32 Stadium Road, Port Harcourt",
            },
            {
                id: "mech-3",
                name: "Elite Auto Care",
                phone: "+234 802 000 1003",
                address: "45 Garki Area 11, Abuja",
            },
            {
                id: "mech-4",
                name: "Highway Auto Clinic",
                phone: "+234 802 000 1004",
                address: "9 Murtala Mohammed Way, Kano",
            },
            {
                id: "mech-5",
                name: "City Tyre & Alignment",
                phone: "+234 802 000 1005",
                address: "2 Okpanam Road, Asaba",
            },
        ],
    },
    {
        id: "fashion",
        label: "Fashion & Tailors",
        color: 0xec4899,
        contacts: [
            {
                id: "fashion-1",
                name: "Threads by Tola",
                phone: "+234 803 000 2001",
                address: "16 Allen Avenue, Ikeja, Lagos",
            },
            {
                id: "fashion-2",
                name: "SewFine Couture",
                phone: "+234 803 000 2002",
                address: "11 Okota Road, Isolo, Lagos",
            },
            {
                id: "fashion-3",
                name: "Urban Stitch Studio",
                phone: "+234 803 000 2003",
                address: "5 Amadu Bello Way, Kaduna",
            },
            {
                id: "fashion-4",
                name: "Classic Tailors Hub",
                phone: "+234 803 000 2004",
                address: "8 Niger Street, Onitsha",
            },
        ],
    },
    {
        id: "food",
        label: "Food & Restaurants",
        color: 0x22c55e,
        contacts: [
            {
                id: "food-1",
                name: "Chow City Restaurant",
                phone: "+234 804 000 3001",
                address: "10 Adeola Odeku, Victoria Island, Lagos",
            },
            {
                id: "food-2",
                name: "Mama Put Deluxe",
                phone: "+234 804 000 3002",
                address: "22 Agbani Road, Enugu",
            },
            {
                id: "food-3",
                name: "Jollof & Co.",
                phone: "+234 804 000 3003",
                address: "7 Olusegun Obasanjo Way, Abuja",
            },
            {
                id: "food-4",
                name: "Tasty Pot Bukka",
                phone: "+234 804 000 3004",
                address: "14 Trans Amadi Industrial Layout, P.H.",
            },
        ],
    },
    {
        id: "pharmacy",
        label: "Pharmacy & Health",
        color: 0x38bdf8,
        contacts: [
            {
                id: "pharm-1",
                name: "LifeCare Pharmacy",
                phone: "+234 805 000 4001",
                address: "3 Sabo Road, Yaba, Lagos",
            },
            {
                id: "pharm-2",
                name: "CityMed Drugstore",
                phone: "+234 805 000 4002",
                address: "18 Iwo Road, Ibadan",
            },
            {
                id: "pharm-3",
                name: "Prime Health Chemist",
                phone: "+234 805 000 4003",
                address: "19 Nnebisi Road, Asaba",
            },
            {
                id: "pharm-4",
                name: "CommunityCare Pharmacy",
                phone: "+234 805 000 4004",
                address: "7 Ali Akilu Road, Kaduna",
            },
        ],
    },
    {
        id: "logistics",
        label: "Logistics & Delivery",
        color: 0x6366f1,
        contacts: [
            {
                id: "log-1",
                name: "SwiftDrop Logistics",
                phone: "+234 806 000 5001",
                address: "2 Herbert Macaulay Way, Yaba, Lagos",
            },
            {
                id: "log-2",
                name: "CityRider Dispatch",
                phone: "+234 806 000 5002",
                address: "5 Aba Road, Port Harcourt",
            },
            {
                id: "log-3",
                name: "Express Courier Hub",
                phone: "+234 806 000 5003",
                address: "6 IBB Way, Uyo",
            },
        ],
    },
    {
        id: "construction",
        label: "Construction & Builders",
        color: 0xfacc15,
        contacts: [
            {
                id: "con-1",
                name: "SolidBase Contractors",
                phone: "+234 807 000 6001",
                address: "9 Airport Road, Benin City",
            },
            {
                id: "con-2",
                name: "Skyline Builders",
                phone: "+234 807 000 6002",
                address: "17 Ogudu Road, Lagos",
            },
            {
                id: "con-3",
                name: "MegaBlock Construction",
                phone: "+234 807 000 6003",
                address: "25 Zaria Road, Kano",
            },
        ],
    },
    {
        id: "education",
        label: "Education & Training",
        color: 0x0ea5e9,
        contacts: [
            {
                id: "edu-1",
                name: "BrightPath Academy",
                phone: "+234 808 000 7001",
                address: "4 Aba Road, Aba",
            },
            {
                id: "edu-2",
                name: "SkillUp Training Center",
                phone: "+234 808 000 7002",
                address: "12 Ikwerre Road, P.H.",
            },
            {
                id: "edu-3",
                name: "FutureLearn Institute",
                phone: "+234 808 000 7003",
                address: "7 Tafawa Balewa Way, Jos",
            },
        ],
    },
    {
        id: "agriculture",
        label: "Agriculture & Farming",
        color: 0x16a34a,
        contacts: [
            {
                id: "agri-1",
                name: "GreenFields Agro",
                phone: "+234 809 000 8001",
                address: "Farmland Estate, Kaduna–Abuja Express",
            },
            {
                id: "agri-2",
                name: "Harvest & Co.",
                phone: "+234 809 000 8002",
                address: "10 Old Airport Road, Makurdi",
            },
            {
                id: "agri-3",
                name: "Sunrise Farms",
                phone: "+234 809 000 8003",
                address: "KM5 Lafia–Akwanga Road",
            },
        ],
    },
    {
        id: "tech",
        label: "Tech & Services",
        color: 0x22d3ee,
        contacts: [
            {
                id: "tech-1",
                name: "CodeBase Dev Studio",
                phone: "+234 810 000 9001",
                address: "Yaba Tech Corridor, Lagos",
            },
            {
                id: "tech-2",
                name: "CloudBridge IT Support",
                phone: "+234 810 000 9002",
                address: "3 Wuse Zone 4, Abuja",
            },
            {
                id: "tech-3",
                name: "NextWave Solutions",
                phone: "+234 810 000 9003",
                address: "Innovation Hub, Uyo",
            },
        ],
    },
];

// ========= AUTO-COORDINATE CALC ========= //

interface IndustrySegment extends GlobeSegment { }

const buildSegments = (industries: Industry[]): IndustrySegment[] => {
    const segments: IndustrySegment[] = [];
    const ringCount = 2; // two latitude rings
    const perRing = Math.ceil(industries.length / ringCount);
    const latCenters = [Math.PI / 6, -Math.PI / 6];
    const latSpan = Math.PI / 4; // make bands a bit thicker (≈45°)

    industries.forEach((industry, idx) => {
        const ringIndex = Math.floor(idx / perRing);
        const indexInRing = idx % perRing;
        const startIndexForRing = ringIndex * perRing;
        const remaining = industries.length - startIndexForRing;
        const countInRing = Math.min(perRing, remaining);

        const lonStep = (2 * Math.PI) / countInRing;
        const lonCenter = -Math.PI + indexInRing * lonStep;
        const lonSpan = lonStep * 0.85; // wider bands for easier clicking

        const latCenter = latCenters[ringIndex] ?? 0;

        segments.push({
            id: industry.id,
            label: industry.label,
            latMin: latCenter - latSpan / 2,
            latMax: latCenter + latSpan / 2,
            lonMin: lonCenter - lonSpan / 2,
            lonMax: lonCenter + lonSpan / 2,
            industry,
        });
    });

    return segments;
};

const SEGMENTS: IndustrySegment[] = buildSegments(INDUSTRIES);

// ========= REUSABLE MODAL ========= //

interface ModalProps {
    isOpen: boolean;
    title?: string;
    onClose: () => void;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, title, onClose, children }) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            aria-modal="true"
            role="dialog"
        >
            <div className="relative max-h-[80vh] w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/90 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
                    <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400">
                            📇
                        </span>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold text-white">
                                {title ?? "Details"}
                            </span>
                            <span className="text-xs text-slate-400">
                                Contacts in this industry
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-700/70 bg-slate-900/80 text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="max-h-[60vh] overflow-y-auto px-5 py-4 scrollbar-thin scrollbar-track-slate-950 scrollbar-thumb-slate-700/70">
                    {children}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-2 border-t border-slate-800 px-5 py-3">
                    <button
                        onClick={onClose}
                        className="inline-flex items-center rounded-full bg-slate-800 px-4 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-slate-700"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

// ========= MAIN GLOBE COMPONENT ========= //

export const InteractiveGlobe: React.FC = () => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(
        null
    );
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (!mountRef.current) return;

        const container = mountRef.current;
        const width = container.clientWidth || 600;
        const height = container.clientHeight || 400;

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true, // allow transparency
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio || 1);
        renderer.setClearColor(0x000000, 0); // alpha = 0 → fully transparent
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.set(0, 0, 4);
        camera.lookAt(0, 0, 0);

        const ambientLight = new THREE.AmbientLight(0x404040, 1.2);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.4);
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

        // Important so yaw is applied before pitch
        globeMesh.rotation.order = "YXZ";

        globeMesh.rotation.z = 0.4;
        scene.add(globeMesh);

        // === RESPONSIVE SCALE + CAMERA ===
        const applyResponsiveLayout = () => {
            const isMobile = typeof window !== "undefined" && window.innerWidth < 640; // ~ Tailwind sm
            // Key part you can tweak if you want it even smaller on phones
            const globeScale = isMobile ? 0.7 : 1;       // smaller globe on mobile
            const distance = isMobile ? 4.2 : 4;         // camera a bit further away
            // End of key part

            globeMesh.scale.set(globeScale, globeScale, globeScale);
            camera.position.set(0, 0, distance);
            camera.lookAt(0, 0, 0);

            const newWidth = container.clientWidth || 600;
            const newHeight = container.clientHeight || 400;
            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
        };

        // run once on mount
        applyResponsiveLayout();

        // Wire up resize listener
        const handleResize = () => {
            applyResponsiveLayout();
        };
        window.addEventListener("resize", handleResize);

        // Wireframe grid
        const gridGeometry = new THREE.SphereGeometry(1.001, 32, 24);
        const gridMaterial = new THREE.MeshBasicMaterial({
            color: 0x020617,
            wireframe: true,
            opacity: 0.35,
            transparent: true,
        });
        const gridMesh = new THREE.Mesh(gridGeometry, gridMaterial);
        globeMesh.add(gridMesh);

        // label sprites + lines
        const labelSpritesById: Record<string, THREE.Sprite> = {};
        const linesById: Record<string, THREE.Line> = {};

        const createLabelSprite = (text: string, baseColor: number): THREE.Sprite => {
            const canvas = document.createElement("canvas");
            canvas.width = 256;
            canvas.height = 64;
            const ctx = canvas.getContext("2d")!;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const radius = 16;
            const w = canvas.width - 32;
            const h = canvas.height - 24;
            const x = 16;
            const y = 12;

            ctx.save();

            // rounded rect
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + w - radius, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
            ctx.lineTo(x + w, y + h - radius);
            ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
            ctx.lineTo(x + radius, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();

            ctx.fillStyle = "rgba(15,23,42,0.9)";
            ctx.fill();

            ctx.strokeStyle = "rgba(34,211,238,0.85)";
            ctx.lineWidth = 2;
            ctx.stroke();

            // left accent
            ctx.beginPath();
            ctx.moveTo(x + 10, y + 10);
            ctx.lineTo(x + 10, y + h - 10);
            ctx.strokeStyle = "rgba(34,211,238,0.9)";
            ctx.lineWidth = 3;
            ctx.stroke();

            // text (industry name)
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 14px system-ui, -apple-system, sans-serif";
            ctx.textBaseline = "middle";
            const textX = x + 22;
            const textY = y + h / 2;
            ctx.fillText(text, textX, textY);

            ctx.restore();

            const texture = new THREE.CanvasTexture(canvas);
            texture.anisotropy = 4;
            texture.needsUpdate = true;

            const material = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthWrite: false,
            });

            const sprite = new THREE.Sprite(material);
            sprite.scale.set(0.9, 0.25, 1);
            return sprite;
        };

        SEGMENTS.forEach((seg) => {
            const baseColor = seg.industry.color;

            const latMid = (seg.latMin + seg.latMax) / 2;
            const lonMid = (seg.lonMin + seg.lonMax) / 2;

            const rAnchor = 1.02;
            const anchorPos = new THREE.Vector3(
                rAnchor * Math.cos(latMid) * Math.cos(lonMid),
                rAnchor * Math.sin(latMid),
                rAnchor * Math.cos(latMid) * Math.sin(lonMid)
            );

            const rLabel = 1.25;
            const labelPos = new THREE.Vector3(
                rLabel * Math.cos(latMid) * Math.cos(lonMid),
                rLabel * Math.sin(latMid),
                rLabel * Math.cos(latMid) * Math.sin(lonMid)
            );

            // Sprite label
            const sprite = createLabelSprite(seg.label, baseColor);
            sprite.position.copy(labelPos);
            // attach segment id for picking
            (sprite as any).userData.segmentId = seg.id;
            globeMesh.add(sprite);
            labelSpritesById[seg.id] = sprite;

            // 3D line from surface → label
            const linePoints = [anchorPos, labelPos];
            const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints);
            const lineMaterial = new THREE.LineBasicMaterial({
                color: baseColor,
                transparent: true,
                opacity: 0.7,
                linewidth: 3,
            });
            const line = new THREE.Line(lineGeometry, lineMaterial);
            globeMesh.add(line);
            linesById[seg.id] = line;
        });

        const updateHighlight = (selectedId: string | null) => {
            Object.entries(labelSpritesById).forEach(([id, sprite]) => {
                const baseColor =
                    INDUSTRIES.find((ind) => ind.id === id)?.color ?? 0xffffff;
                const line = linesById[id];
                const lineMat = line.material as THREE.LineBasicMaterial;

                if (selectedId && id === selectedId) {
                    sprite.scale.set(1.2, 0.33, 1);
                    lineMat.opacity = 1.0;
                } else {
                    sprite.scale.set(0.9, 0.25, 1);
                    lineMat.opacity = 0.7;
                }

                lineMat.color.setHex(baseColor);
            });
        };

        // Raycasting + interaction
        const raycaster = new THREE.Raycaster();
        const mouseNDC = new THREE.Vector2();

        let animationFrameId: number;
        let lastTime = performance.now() / 1000;
        const autoSpinSpeed = 1.2;

        let isAutoSpinning = true;
        let isUserInteracting = false;
        let lastInteractionTime = Date.now();

        let pointerDown = false;
        let pointerDownX = 0;
        let pointerDownY = 0;

        let rotationOnPointerDownYaw = 0;   // globeMesh.rotation.y
        let rotationOnPointerDownPitch = 0; // globeMesh.rotation.x

        const clickThresholdPx = 5;
        let pointerDownScreenX = 0;
        let pointerDownScreenY = 0;

        // limit vertical tilt so we don't flip the globe
        const maxPitch = Math.PI / 2.2; // tweak if you want more/less tilt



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

        const openIndustryModal = (seg: IndustrySegment) => {
            updateHighlight(seg.id);
            setSelectedIndustry(seg.industry);
            setIsModalOpen(true);
        };

        const handleClick = (event: PointerEvent) => {
            const rect = renderer.domElement.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            mouseNDC.x = (x / rect.width) * 2 - 1;
            mouseNDC.y = -(y / rect.height) * 2 + 1;

            raycaster.setFromCamera(mouseNDC, camera);

            // 1) Raycast against labels + globe
            const pickTargets: THREE.Object3D[] = [
                globeMesh,
                ...Object.values(labelSpritesById),
            ];
            const intersects = raycaster.intersectObjects(pickTargets, true);
            if (intersects.length === 0) return;

            const hit = intersects[0];

            // If we hit a sprite/label, go straight to that segment
            const segIdFromLabel =
                (hit.object.userData && hit.object.userData.segmentId) ||
                (hit.object.parent && hit.object.parent.userData.segmentId);

            if (segIdFromLabel && typeof segIdFromLabel === "string") {
                const seg = SEGMENTS.find((s) => s.id === segIdFromLabel);
                if (seg) {
                    openIndustryModal(seg);
                }
                return;
            }

            // 2) Otherwise, treat it as a click on the globe: use lat/lon bands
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

            let found: IndustrySegment | null = null;
            for (const seg of SEGMENTS) {
                const inLat = lat >= seg.latMin && lat <= seg.latMax;
                let inLon: boolean;
                if (seg.lonMin <= seg.lonMax) {
                    inLon = lon >= seg.lonMin && lon <= seg.lonMax;
                } else {
                    inLon = lon >= seg.lonMin || lon <= seg.lonMax;
                }
                if (inLat && inLon) {
                    found = seg;
                    break;
                }
            }

            if (found) {
                openIndustryModal(found);
            }
        };

        const onPointerDown = (event: PointerEvent) => {
            pauseAutoSpin();
            pointerDown = true;

            const rect = renderer.domElement.getBoundingClientRect();
            const localX = event.clientX - rect.left;
            const localY = event.clientY - rect.top;

            pointerDownX = localX;
            pointerDownY = localY;

            rotationOnPointerDownYaw = globeMesh.rotation.y;
            rotationOnPointerDownPitch = globeMesh.rotation.x;

            pointerDownScreenX = event.clientX;
            pointerDownScreenY = event.clientY;
        };



        const onPointerMove = (event: PointerEvent) => {
            if (!pointerDown) return;

            const rect = renderer.domElement.getBoundingClientRect();
            const localX = event.clientX - rect.left;
            const localY = event.clientY - rect.top;

            const dx = localX - pointerDownX; // horizontal drag
            const dy = localY - pointerDownY; // vertical drag

            // Horizontal drag → yaw (spin left/right)
            const yawDelta = (dx / rect.width) * Math.PI * 2;
            globeMesh.rotation.y = rotationOnPointerDownYaw + yawDelta;

            // Vertical drag → pitch (tilt up/down)
            // drag up → dy < 0 → pitchDelta > 0 (tilt globe "down" a bit)
            const pitchDelta = (dy / rect.height) * Math.PI;
            let nextPitch = rotationOnPointerDownPitch + pitchDelta;

            // clamp so we don't flip
            if (nextPitch > maxPitch) nextPitch = maxPitch;
            if (nextPitch < -maxPitch) nextPitch = -maxPitch;

            globeMesh.rotation.x = nextPitch;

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

        return () => {
            cancelAnimationFrame(animationFrameId);
            renderer.domElement.removeEventListener("pointerdown", onPointerDown);
            renderer.domElement.removeEventListener("pointermove", onPointerMove);
            renderer.domElement.removeEventListener("pointerup", onPointerUp);
            renderer.domElement.removeEventListener("pointerleave", onPointerUp);
            window.removeEventListener("resize", handleResize);

            globeGeometry.dispose();
            globeMaterial.dispose();
            gridGeometry.dispose();
            gridMaterial.dispose();

            Object.values(labelSpritesById).forEach((sprite) => {
                sprite.material.map?.dispose();
                sprite.material.dispose();
            });
            Object.values(linesById).forEach((line) => {
                line.geometry.dispose();
                (line.material as THREE.Material).dispose();
            });

            renderer.dispose();
            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);


    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    return (
        <>
            <div className="flex h-screen flex-col bg-transparent text-white">
                <div
                    ref={mountRef}
                    className="relative flex-1 min-h-80 md:min-h-[400px]"
                />

                {/* Bottom info bar */}
                <div className="flex flex-col gap-2 border-t border-slate-800 bg-slate-900 px-4 py-3">
                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-xs">
                                🌍
                            </span>
                            {selectedIndustry ? (
                                <span className="font-semibold">
                                    Selected: {selectedIndustry.label}
                                </span>
                            ) : (
                                <span>
                                    Drag to rotate the globe. Tap a floating label to view
                                    contacts.
                                </span>
                            )}
                        </div>

                        {selectedIndustry && (
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="hidden rounded-full bg-cyan-500 px-3 py-1 text-xs font-medium text-slate-950 transition hover:bg-cyan-400 md:inline-flex"
                            >
                                View Contacts
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Contacts modal */}
            <Modal
                isOpen={isModalOpen && !!selectedIndustry}
                onClose={handleCloseModal}
                title={selectedIndustry?.label}
            >
                {selectedIndustry && selectedIndustry.contacts.length > 0 ? (
                    <div className="space-y-3">
                        {selectedIndustry.contacts.map((contact) => (
                            <div
                                key={contact.id}
                                className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm shadow-sm shadow-cyan-500/10"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-white">
                                            {contact.name}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            {contact.address}
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
                                        Contact
                                    </span>
                                </div>
                                <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                                    <span className="text-slate-500">Phone:</span>
                                    <span className="font-mono">{contact.phone}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-slate-300">
                        No contacts found for this industry yet.
                    </p>
                )}
            </Modal>
        </>
    );
};
