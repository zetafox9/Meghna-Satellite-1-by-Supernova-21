import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Eye,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  DEBRIS_SIM_ITEMS,
  SAT_COLLAPSE_SEC,
  SIM_TOTAL_DURATION_SEC,
  evaluateDebrisSnapshot,
} from '../lib/debrisSimulation';
import { ScrollUpButton } from './ScrollUpButton';

const SPEED_OPTIONS = [0.5, 1, 2, 3] as const;

interface DebrisSimPageProps {
  simSec: number;
  simSpeed: number;
  isPlaying: boolean;
  visionaryMode: boolean;
  onToggleVisionary: () => void;
  onTogglePlay: () => void;
  onSpeedChange: (speed: number) => void;
  onScrub: (sec: number) => void;
  onScrubStart: () => void;
  onScrubEnd: () => void;
  onReplay: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
}

export function DebrisSimPage({
  simSec,
  simSpeed,
  isPlaying,
  visionaryMode,
  onToggleVisionary,
  onTogglePlay,
  onSpeedChange,
  onScrub,
  onScrubStart,
  onScrubEnd,
  onReplay,
  onZoomIn,
  onZoomOut,
  onResetView,
}: DebrisSimPageProps) {
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const satHit = simSec >= SAT_COLLAPSE_SEC;
  const passByCount = DEBRIS_SIM_ITEMS.filter((item) => {
    if (item.hitsSatellite) return false;
    return evaluateDebrisSnapshot(item, simSec).passedClosest;
  }).length;
  const isComplete = simSec >= SIM_TOTAL_DURATION_SEC - 0.05;

  const progressPct = Math.max(
    0,
    Math.min(100, (simSec / SIM_TOTAL_DURATION_SEC) * 100)
  );
  const impactPct = (SAT_COLLAPSE_SEC / SIM_TOTAL_DURATION_SEC) * 100;

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      onScrub(ratio * SIM_TOTAL_DURATION_SEC);
    },
    [onScrub]
  );

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => {
      seekFromClientX(e.clientX);
    };
    const onUp = () => {
      setIsDragging(false);
      onScrubEnd();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isDragging, seekFromClientX, onScrubEnd]);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    onScrubStart();
    seekFromClientX(e.clientX);
  };

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onScrub(Math.min(SIM_TOTAL_DURATION_SEC, simSec + (e.shiftKey ? 1 : 0.25)));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onScrub(Math.max(0, simSec - (e.shiftKey ? 1 : 0.25)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onScrub(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onScrub(SIM_TOTAL_DURATION_SEC);
    } else if (e.key === ' ') {
      e.preventDefault();
      onTogglePlay();
    }
  };

  const handleScrollDown = () => {
    setShowScrollUp(true);
    const el = document.getElementById('debris-sim-details');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative">
      {/* Full-screen interactive 3D Debris Simulation viewport (just Earth, satellite, and debris) */}
      <section
        data-free-view-zone
        data-testid="debris-sim-view"
        className="relative flex h-[calc(100svh-76px)] min-h-[520px] w-full flex-col justify-between pt-4 pb-3"
      >
        {/* Centered floating control bar: Visionary View toggle + Zoom/Reset (no Earth impacts, no sound/muted) */}
        <div className="pointer-events-auto flex w-full flex-col items-center gap-2.5 pt-1 sm:pt-3">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onToggleVisionary}
              aria-pressed={visionaryMode}
              data-ui-panel
              data-testid="visionary-view-btn"
              className={`floating-control-pill inline-flex h-11 items-center gap-2 rounded-2xl border px-5 text-[13.5px] font-medium transition-all duration-200 cursor-pointer ${
                visionaryMode
                  ? 'visionary-active text-[#d8ffcf]'
                  : 'text-[#e6eefc] hover:border-[#38bdf8] hover:text-white'
              }`}
            >
              <Eye
                className={`h-4 w-4 transition-colors ${
                  visionaryMode ? 'text-[#39ff14]' : 'text-[#9fd6ff]'
                }`}
                aria-hidden="true"
              />
              <span>Visionary View</span>
            </button>

            <div
              data-ui-panel
              className="floating-control-pill inline-flex h-11 items-center gap-1 rounded-2xl border border-[#38bdf8]/40 px-2"
            >
              <button
                type="button"
                onClick={onZoomOut}
                aria-label="Zoom out"
                data-testid="debris-zoom-out"
                className="inline-flex h-8 w-10 items-center justify-center rounded-xl text-[#e6eefc] transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onZoomIn}
                aria-label="Zoom in"
                data-testid="debris-zoom-in"
                className="inline-flex h-8 w-10 items-center justify-center rounded-xl text-[#e6eefc] transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onResetView}
                aria-label="Reset camera view"
                data-testid="debris-zoom-reset"
                className="inline-flex h-8 w-10 items-center justify-center rounded-xl text-[#e6eefc] transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Clean floating legend shown ONLY when Visionary View is ON */}
          {visionaryMode && (
            <div
              data-ui-panel
              data-testid="visionary-legend"
              className="floating-control-pill inline-flex items-center gap-4 rounded-full border border-[#38bdf8]/35 px-4 py-1.5 text-[11.5px] font-medium text-[#e6eefc]"
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-[#39ff14] shadow-[0_0_10px_#39ff14]"
                />
                Satellite Hit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-[#ff073a] shadow-[0_0_10px_#ff073a]"
                />
                Missed / Non-hit
              </span>
            </div>
          )}
        </div>

        {/* Bottom dock: sleek video-style Timeline Scrubber / Playback Progress Bar */}
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <div
            data-ui-panel
            data-testid="debris-sim-controls"
            className="floating-control-pill w-full max-w-[880px] rounded-full border border-[#38bdf8]/35 px-3.5 py-2.5 sm:px-5"
          >
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Play / Pause button */}
              <button
                type="button"
                onClick={() => {
                  if (isComplete && !isPlaying) {
                    onReplay();
                  } else {
                    onTogglePlay();
                  }
                }}
                aria-label={isPlaying ? 'Pause simulation' : isComplete ? 'Replay simulation' : 'Play simulation'}
                data-testid="debris-sim-play-btn"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#38bdf8]/55 bg-[#2563eb] text-white shadow-[0_0_14px_rgba(37,99,235,0.55)] transition-transform hover:scale-105 hover:bg-[#3b82f6] cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 translate-x-[1px] fill-current" aria-hidden="true" />
                )}
              </button>

              {/* Interactive seek bar / scrubber track */}
              <div
                ref={trackRef}
                role="slider"
                tabIndex={0}
                aria-label="Debris simulation timeline scrubber"
                aria-valuemin={0}
                aria-valuemax={SIM_TOTAL_DURATION_SEC}
                aria-valuenow={Number(simSec.toFixed(2))}
                aria-valuetext={`${simSec.toFixed(1)} of ${SIM_TOTAL_DURATION_SEC.toFixed(1)} seconds`}
                data-testid="debris-sim-scrubber"
                onPointerDown={handleTrackPointerDown}
                onKeyDown={handleTrackKeyDown}
                className="group relative flex h-8 flex-1 cursor-pointer touch-none items-center select-none"
              >
                {/* Unfilled track */}
                <div className="relative h-1.5 w-full rounded-full bg-white/15">
                  {/* Filled glowing progress track */}
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563eb] via-[#38a3ff] to-[#38bdf8] shadow-[0_0_10px_rgba(56,189,248,0.85)]"
                    style={{ width: `${progressPct}%` }}
                  />
                  {/* Subtle marker for exact satellite collision moment (5.2s) */}
                  <span
                    aria-hidden="true"
                    title="Satellite impact (5.2s)"
                    className="pointer-events-none absolute top-1/2 h-3 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffd275]/85 shadow-[0_0_6px_rgba(255,210,117,0.9)]"
                    style={{ left: `${impactPct}%` }}
                  />
                </div>

                {/* Draggable glowing white/cyan thumb */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#38bdf8] bg-white shadow-[0_0_14px_rgba(56,189,248,0.98)] transition-transform duration-150 ${
                    isDragging ? 'scale-125' : 'group-hover:scale-125'
                  }`}
                  style={{ left: `${progressPct}%` }}
                />
              </div>

              {/* Timestamp / total duration readout */}
              <span
                data-testid="debris-sim-time-readout"
                className="shrink-0 font-mono-num text-[11.5px] font-medium text-[#dce8f8] whitespace-nowrap sm:text-xs"
              >
                t = {simSec.toFixed(1)}s / {SIM_TOTAL_DURATION_SEC.toFixed(1)}s
              </span>

              {/* Replay icon button */}
              <button
                type="button"
                onClick={onReplay}
                aria-label="Replay simulation from start"
                data-testid="debris-sim-replay-btn"
                className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#38bdf8]/35 bg-[#020d22]/85 text-[#cfe1f8] transition-colors hover:border-[#38bdf8] hover:text-white cursor-pointer sm:inline-flex"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Compact secondary row: status + speed presets + Scroll for details */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div
              className="floating-control-pill inline-flex items-center gap-1 rounded-full border border-[#38bdf8]/30 px-2 py-1"
              role="group"
              aria-label="Simulation speed presets"
            >
              {SPEED_OPTIONS.map((preset) => {
                const active = Math.abs(simSpeed - preset) < 0.01;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onSpeedChange(preset)}
                    data-testid={`debris-sim-preset-${preset}`}
                    className={`rounded-full px-2.5 py-0.5 font-mono-num text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#2563eb] text-white'
                        : 'text-[#b5cde8] hover:text-white'
                    }`}
                  >
                    {preset}×
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleScrollDown}
              data-testid="debris-sim-scroll-btn"
              className="floating-control-pill inline-flex items-center gap-1.5 rounded-full border border-[#38bdf8]/35 px-4 py-1 text-[11.5px] font-medium text-[#dce8f8] transition-colors hover:border-[#38bdf8] hover:text-white cursor-pointer"
            >
              <ChevronDown className="h-3.5 w-3.5 text-[#38bdf8]" aria-hidden="true" />
              Scroll for details
            </button>
          </div>
        </div>
      </section>

      {/* Scroll-down technical breakdown */}
      <section
        id="debris-sim-details"
        data-testid="debris-sim-details"
        className="pointer-events-auto relative z-10 -mx-4 sm:-mx-6 lg:-mx-7 space-y-5 border-t border-[#1E90FF]/25 bg-[#020814] px-4 sm:px-6 lg:px-7 pt-10 pb-24"
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div
            data-ui-panel
            className="rounded-2xl border border-[#0A4FB0] bg-[var(--panel-solid)] p-5"
          >
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Why 1 debris destroys Meghna-Sat 1
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
              In default view, all orbit lines are hidden so you see only Earth, Meghna-Sat 1, and
              the 7 incoming debris fragments. Only <strong className="text-[#ffd275]">DEB-02</strong>{' '}
              intersects Meghna-Sat 1 at t = {SAT_COLLAPSE_SEC.toFixed(1)} s, triggering a
              hypervelocity breakup explosion and drifting wreckage.
            </p>
          </div>

          <div
            data-ui-panel
            className="rounded-2xl border border-[#0A4FB0] bg-[var(--panel-solid)] p-5"
          >
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Visionary View &amp; Timeline Scrubber
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">
              Toggle <strong className="text-[#39ff14]">Visionary View</strong> to highlight the
              satellite-hitting fragment in neon green and the 6 passing fragments in neon red along
              with glowing trajectory paths. Drag the seek bar below to jump instantaneously to any
              timestamp across the full {SIM_TOTAL_DURATION_SEC.toFixed(1)}-second encounter.
            </p>
          </div>
        </div>

        {/* Per-debris flyby breakdown table */}
        <div
          data-ui-panel
          className="rounded-2xl border border-[#0A4FB0] bg-[var(--panel-solid)] p-5 overflow-x-auto"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--ink)]">
              Debris encounter breakdown
            </h2>
            <span className="font-mono-num text-xs text-[#9ab4d4]">
              Sat hit: {satHit ? '1/1' : '0/1'} · Flybys: {passByCount}/6
            </span>
          </div>
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#1E90FF]/25 text-[#9ab4d4]">
                <th className="py-2.5 pr-4 font-semibold">Object</th>
                <th className="py-2.5 pr-4 font-semibold">Satellite encounter</th>
                <th className="py-2.5 pr-4 font-semibold">Flyby path &amp; region</th>
                <th className="py-2.5 pr-4 font-semibold">Closest pass</th>
                <th className="py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {DEBRIS_SIM_ITEMS.map((item) => {
                const snap = evaluateDebrisSnapshot(item, simSec);
                const statusLabel = snap.satHitActive
                  ? 'Impacted Sat'
                  : item.hitsSatellite
                    ? 'Intercepting'
                    : snap.passedClosest
                      ? 'Passed Safely'
                      : snap.phase === 'closest'
                        ? 'Closest Pass'
                        : 'Approaching';
                const statusTone = snap.satHitActive
                  ? 'border-[#39ff14]/55 bg-[#39ff14]/15 text-[#b8ffab]'
                  : item.hitsSatellite
                    ? 'border-[#ffd275]/45 bg-[#ffd275]/15 text-[#ffe1a1]'
                    : 'border-[#ff073a]/40 bg-[#ff073a]/10 text-[#ff9bb0]';

                return (
                  <tr
                    key={item.id}
                    className="border-b border-[#1E90FF]/15 align-top last:border-b-0"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-mono-num font-semibold text-[#eef6ff]">{item.id}</p>
                      <p className="mt-0.5 text-[11px] text-[#9ab4d4]">{item.label}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#e6eefc]">
                        {item.hitsSatellite
                          ? `Hits Meghna-Sat 1 at ${SAT_COLLAPSE_SEC.toFixed(1)} s`
                          : 'Passes safely (misses)'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9ab4d4]">{item.missReason}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="text-[#dce8f8]">
                        {item.trajectoryType} · {item.passRegion}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9ab4d4]">{item.trajectorySummary}</p>
                    </td>
                    <td className="py-3 pr-4 font-mono-num text-[#dce8f8]">
                      {item.closestApproachRadius.toFixed(2)} R⊕
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${statusTone}`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ScrollUpButton visible={showScrollUp} />
    </div>
  );
}
