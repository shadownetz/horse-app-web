import Image from "next/image";

import logo from "./_assets/images/logo.png";

export default function Loading() {
  const shimmerBars = Array.from({ length: 4 });

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black text-white">
      {/* Soft grid glow */}
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.08)_0,_transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,_rgba(255,255,255,0.05)_1px,_transparent_1px),linear-gradient(0deg,_rgba(255,255,255,0.05)_1px,_transparent_1px)] bg-[size:120px_120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-6">
        {/* Logo pulse */}
        <div className="relative h-20 w-20 sm:h-24 sm:w-24">
          <div className="absolute inset-0 rounded-full border border-white/15 animate-[ping_2.2s_linear_infinite]" />
          <div className="absolute inset-3 rounded-full border border-white/25 animate-[spin_6s_linear_infinite]" />
          <div className="relative h-full w-full overflow-hidden rounded-full bg-white/5 backdrop-blur">
            <Image
              src={logo}
              alt="Horse App logo"
              fill
              priority
              className="object-contain p-4 drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]"
            />
          </div>
        </div>

        {/* Status text */}
        <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-white/70">
          <span className="h-1 w-1 rounded-full bg-white/80 animate-[pulse_1.2s_ease-in-out_infinite]" />
          <span className="text-white">Loading experience</span>
          <span className="h-1 w-1 rounded-full bg-white/60 animate-[pulse_1.2s_ease-in-out_infinite] [animation-delay:160ms]" />
        </div>

        {/* Progress bars */}
        <div className="flex flex-col items-center gap-2">
          {shimmerBars.map((_, index) => (
            <div
              key={index}
              className="relative h-1.5 w-52 overflow-hidden rounded-full bg-white/10"
            >
              <div
                className="absolute inset-0 w-full origin-left animate-[shimmer_1.6s_ease-in-out_infinite] bg-gradient-to-r from-white/15 via-white/60 to-white/15"
                style={{ animationDelay: `${index * 120}ms` }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
