import type { CSSProperties } from 'react';

interface LoadingScreenProps {
  visible: boolean;
  progress: number;
  ready: boolean;
  onEnter: () => void;
}

const HORIZON_BG_URL = `${import.meta.env.BASE_URL}assets/aistudio/image_86f726e6.png`;

// Deterministic upward-rushing vertical speed streaks (stars, wind lines & plasma trails)
function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

const SPEED_STREAKS = Array.from({ length: 58 }, (_, i) => {
  const r1 = seeded(i * 3.1 + 0.7);
  const r2 = seeded(i * 7.3 + 2.1);
  const r3 = seeded(i * 11.9 + 4.3);
  const isPlasma = i % 7 === 0;
  const isWarm = i % 11 === 0;
  const palette = isWarm
    ? 'linear-gradient(180deg, #fff6e0 0%, rgba(255,155,70,0.85) 38%, rgba(255,0,85,0) 100%)'
    : isPlasma
      ? 'linear-gradient(180deg, #ff5ca8 0%, rgba(122,0,184,0.85) 45%, rgba(0,82,255,0) 100%)'
      : i % 3 === 0
        ? 'linear-gradient(180deg, #b8dcff 0%, rgba(0,82,255,0.8) 40%, rgba(0,82,255,0) 100%)'
        : 'linear-gradient(180deg, #ffffff 0%, rgba(196,178,255,0.55) 45%, rgba(255,255,255,0) 100%)';

  return {
    left: `${(r1 * 100).toFixed(2)}%`,
    height: isPlasma ? 140 + r2 * 160 : 52 + r2 * 125,
    width: isPlasma ? 2.5 + r3 * 2.2 : 1 + r3 * 1.4,
    dur: isPlasma ? 0.52 + r2 * 0.42 : 0.4 + r1 * 0.55,
    delay: -(r3 * 1.8),
    opacity: isPlasma ? 0.85 : 0.35 + r2 * 0.55,
    background: palette,
  };
});

export function LoadingScreen({ visible, progress, ready, onEnter }: LoadingScreenProps) {
  const pct = Math.min(100, Math.max(0, progress));
  const settled = pct >= 99 || ready;

  // Smooth aerodynamic deceleration intensity (1 at start -> 0 when settled)
  const fallIntensity = settled ? 0 : Math.max(0.18, 1 - pct / 115);

  return (
    <div
      data-testid="loading-screen"
      aria-hidden={!visible}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-6 transition-opacity duration-500 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        backgroundColor: '#02020b',
        backgroundImage: `linear-gradient(180deg, rgba(2,2,14,0.68) 0%, rgba(16,4,36,0.48) 52%, rgba(24,4,28,0.52) 82%, rgba(2,2,10,0.72) 100%), url("${HORIZON_BG_URL}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Ambient upward-rushing electric blue / royal purple / magenta atmospheric glow */}
      <div
        aria-hidden="true"
        className="loader-nebula pointer-events-none absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(0,82,255,0.46) 0%, rgba(75,0,130,0.22) 52%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="loader-nebula-slow pointer-events-none absolute -bottom-28 -right-20 h-[480px] w-[480px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,0,85,0.42) 0%, rgba(122,0,184,0.2) 52%, transparent 72%)',
        }}
      />

      {/* High-speed vertical wind/star/debris streaks rushing UPWARD past the stationary card */}
      <div
        aria-hidden="true"
        data-testid="loader-fall-streaks"
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700"
        style={{ opacity: settled ? 0.16 : 0.95 }}
      >
        {SPEED_STREAKS.map((st, idx) => (
          <span
            key={idx}
            className="reentry-streak absolute top-0 block rounded-full"
            style={
              {
                left: st.left,
                width: `${st.width}px`,
                height: `${st.height}px`,
                background: st.background,
                animationDuration: `${settled ? st.dur * 3.4 : st.dur}s`,
                animationDelay: `${st.delay}s`,
                '--s-opacity': st.opacity,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Stationary centered wrapper holding card + atmospheric re-entry heat slipstream */}
      <div className="relative z-10 flex w-full max-w-[560px] items-center justify-center">
        {/* Upward-sweeping plasma slipstream wrapping left & right sides of the stationary box */}
        <div
          aria-hidden="true"
          className="reentry-plasma-plume pointer-events-none absolute -inset-x-6 -bottom-10 top-6 rounded-[2.6rem] transition-opacity duration-700"
          style={{
            opacity: fallIntensity * 0.85,
            background:
              'radial-gradient(ellipse 64% 50% at 50% 98%, rgba(255,0,85,0.55) 0%, rgba(122,0,184,0.34) 44%, rgba(0,82,255,0.12) 68%, transparent 82%)',
          }}
        />
        <div
          aria-hidden="true"
          className="reentry-plasma-plume pointer-events-none absolute -bottom-12 left-[12%] h-28 w-[76%] rounded-full transition-opacity duration-700"
          style={{
            opacity: fallIntensity * 0.95,
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(255,214,170,0.8) 0%, rgba(255,0,85,0.52) 38%, rgba(122,0,184,0.22) 68%, transparent 100%)',
          }}
        />

        {/* Side vertical wind trails hugging the card edges as air rushes upward */}
        <span
          aria-hidden="true"
          className="reentry-plasma-plume pointer-events-none absolute -left-2.5 bottom-0 h-[85%] w-[3px] rounded-full transition-opacity duration-700"
          style={{
            opacity: fallIntensity * 0.9,
            background:
              'linear-gradient(0deg, #ffb4c8 0%, #ff0055 25%, #7a00b8 62%, transparent 100%)',
          }}
        />
        <span
          aria-hidden="true"
          className="reentry-plasma-plume pointer-events-none absolute -right-2.5 bottom-0 h-[85%] w-[3px] rounded-full transition-opacity duration-700"
          style={{
            opacity: fallIntensity * 0.9,
            background:
              'linear-gradient(0deg, #b8dcff 0%, #0052ff 25%, #7a00b8 62%, transparent 100%)',
          }}
        />

        {/* Physically centered loading card with subtle aerodynamic micro-shake that settles at 100% */}
        <div
          data-testid="loader-card"
          className={`relative w-full overflow-hidden rounded-2xl border bg-[rgba(9,6,26,0.9)] p-8 sm:p-11 ${
            settled ? 'reentry-settled border-[#7a00b8]/70' : 'reentry-shake border-[#a855f7]/60'
          }`}
          style={{
            boxShadow: settled
              ? '0 24px 64px rgba(0,0,0,0.72), 0 0 34px rgba(122,0,184,0.34), 0 0 18px rgba(0,82,255,0.22)'
              : '0 24px 64px rgba(0,0,0,0.72), 0 14px 40px rgba(255,0,85,0.42), 0 -4px 26px rgba(0,82,255,0.26), inset 0 -10px 26px rgba(255,0,85,0.24)',
          }}
        >
          {/* Top gradient accent hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{
              background: 'linear-gradient(90deg, #0052ff 0%, #7a00b8 52%, #ff0055 100%)',
            }}
          />

          {/* Glowing atmospheric friction heat rim along the bottom edge */}
          <span
            aria-hidden="true"
            className="reentry-heat-rim pointer-events-none absolute inset-x-0 bottom-0 h-[4px] transition-opacity duration-700"
            style={{
              opacity: settled ? 0.35 : 1,
              background:
                'linear-gradient(90deg, rgba(0,82,255,0.35) 0%, #ff0055 24%, #ffe0b8 50%, #ff0055 76%, rgba(122,0,184,0.4) 100%)',
              boxShadow: '0 0 18px rgba(255,0,85,0.9), 0 0 8px rgba(255,214,170,0.85)',
            }}
          />

          <h1 className="text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#f7f2fc] [text-wrap:balance]">
            Move, wait, or stay?
          </h1>
          <p className="mt-5 text-sm sm:text-base leading-[1.72] text-[#cabce0]">
            A dead rocket fragment is predicted to pass 420 m from Meghna-Sat 1 in 26 hours. Scrub through the night and inspect the realistic 3D Earth or rotate freely around the satellite.
          </p>

          <div className="mt-7 pt-6 border-t border-[rgba(122,0,184,0.3)] text-xs sm:text-sm leading-[1.75] text-[#cabce0]">
            <p>
              <strong className="font-semibold text-[#f7f2fc]">Supernova-21</strong>
            </p>
          </div>

          <div className="mt-7">
            <div className="flex items-center justify-between text-xs text-[#d6c8eb] mb-3">
              <span>{ready ? 'Descent stabilized · Scene ready' : 'Entering orbit · Loading 3D Earth & debris…'}</span>
              <span className="font-mono-num font-semibold text-white">{Math.round(pct)}%</span>
            </div>
            <div className="relative pt-4">
              <div
                data-testid="loader-bd-satellite"
                aria-hidden="true"
                className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 transition-all duration-300 ease-out"
                style={{ left: `${pct}%` }}
              >
                <svg
                  width="32"
                  height="18"
                  viewBox="0 0 32 18"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="block drop-shadow-[0_0_8px_rgba(255,0,85,0.75)]"
                >
                  <rect x="0.5" y="6.5" width="7" height="5" rx="0.6" fill="#0052ff" stroke="#a6c8ff" strokeWidth="0.7" />
                  <line x1="4" y1="6.5" x2="4" y2="11.5" stroke="#a6c8ff" strokeWidth="0.5" />
                  <line x1="7.5" y1="9" x2="9.5" y2="9" stroke="#e8dcf8" strokeWidth="1" />
                  <rect x="9.5" y="5.5" width="6" height="7" rx="1" fill="#f3ecfb" stroke="#7a00b8" strokeWidth="0.7" />
                  <circle cx="12.5" cy="9" r="1.2" fill="#ff0055" />
                  <line x1="15.5" y1="9" x2="18.2" y2="9" stroke="#e8dcf8" strokeWidth="0.9" />
                  <rect x="18.2" y="4.5" width="13.2" height="8" rx="0.6" fill="#006A4E" stroke="#cfe8df" strokeWidth="0.4" />
                  <circle cx="24" cy="8.5" r="2.5" fill="#F42A41" />
                </svg>
              </div>

              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#050314] border border-[rgba(122,0,184,0.35)]">
                <div
                  className="loader-progress-bar h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${Math.max(6, pct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={onEnter}
              className="og-gradient-btn whitespace-nowrap shrink-0 rounded-full border border-[#ff4d8a]/55 px-6 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03] cursor-pointer"
            >
              Enter view
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
