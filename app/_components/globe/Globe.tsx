import { InteractiveGlobe } from "./InteractiveGlobe";

export default function Globe() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* HUD background video */}
      <video
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="/assets/globe-hud.mp4" type="video/mp4" />
        {/* Fallback text */}
        Your browser does not support the video tag.
      </video>

      {/* Dark gradient overlay to help contrast */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/80 via-black/60 to-black/90" />

      {/* Foreground content */}
      <div className="relative z-10">
        <InteractiveGlobe />
      </div>
    </main>
  );
}
