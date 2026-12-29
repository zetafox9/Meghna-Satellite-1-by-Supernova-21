import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Flame,
  Home,
  LayoutGrid,
  Radar,
  Satellite,
} from 'lucide-react';
import { NavTarget, routeToHash } from '../lib/orbital';

interface SidebarProps {
  activeNav: NavTarget;
  onNavigate: (target: NavTarget) => void;
}

interface NavItem {
  id: NavTarget;
  label: string;
  icon: typeof LayoutGrid;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'homepage', label: 'Homepage', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'satellites', label: 'Satellites', icon: Satellite },
  { id: 'tracking', label: 'Live Tracking', icon: Radar },
  { id: 'debris-sim', label: 'Debris Simulation', icon: Flame },
  { id: 'analytics', label: 'Data & Analytics', icon: BarChart3 },
];

export function Sidebar({ activeNav, onNavigate }: SidebarProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Partial<Record<NavTarget, HTMLAnchorElement | null>>>({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollIndicators = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < maxScroll - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollIndicators();
    el.addEventListener('scroll', updateScrollIndicators, { passive: true });
    window.addEventListener('resize', updateScrollIndicators, { passive: true });

    const ro = new ResizeObserver(() => {
      updateScrollIndicators();
    });
    ro.observe(el);

    return () => {
      el.removeEventListener('scroll', updateScrollIndicators);
      window.removeEventListener('resize', updateScrollIndicators);
      ro.disconnect();
    };
  }, [updateScrollIndicators]);

  // Smoothly scroll the active tab cleanly into view whenever activeNav changes
  useEffect(() => {
    const targetEl = itemRefs.current[activeNav];
    const container = scrollRef.current;
    if (!targetEl || !container) return;

    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 2) return;

    targetEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    const id = window.setTimeout(updateScrollIndicators, 320);
    return () => window.clearTimeout(id);
  }, [activeNav, updateScrollIndicators]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientWidth * 0.55));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:px-5 lg:px-6">
      <nav
        data-ui-panel
        aria-label="Primary navigation"
        className="top-nav-pill pointer-events-auto relative flex w-full max-w-[1140px] items-center overflow-hidden rounded-full border border-[#38bdf8]/40"
      >
        {/* Scrollable inner pill row */}
        <div
          ref={scrollRef}
          data-testid="nav-scroll-container"
          className="no-scrollbar flex w-full items-center justify-between gap-1.5 overflow-x-auto scroll-smooth px-2.5 py-1.5 sm:gap-2 sm:px-3.5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            const isHome = item.id === 'homepage';

            return (
              <a
                key={item.id}
                ref={(node) => {
                  itemRefs.current[item.id] = node;
                }}
                href={routeToHash(item.id)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                  e.currentTarget.scrollIntoView({
                    behavior: 'smooth',
                    inline: 'center',
                    block: 'nearest',
                  });
                }}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`nav-${item.id}`}
                className={`group relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-3.5 py-2 text-[13px] font-medium transition-all duration-200 sm:px-4 ${
                  isHome
                    ? 'rounded-full bg-[#2563eb] text-white shadow-[0_0_20px_rgba(37,99,235,0.58)] hover:bg-[#3b82f6]'
                    : isActive
                      ? 'text-white'
                      : 'text-[#d5e3f7]/85 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                    isHome
                      ? 'text-white'
                      : isActive
                        ? 'text-[#38bdf8]'
                        : 'text-[#b5c7e0] group-hover:text-[#38bdf8]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>

                {/* Glowing electric-blue underline under the active tab */}
                {isActive && !isHome && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1 bottom-0 h-[2.5px] rounded-full bg-[#38bdf8] shadow-[0_0_12px_rgba(56,189,248,0.98),0_0_4px_rgba(56,189,248,0.9)] transition-all duration-200"
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* Left gradient fade mask + subtle circular scroll button when scrolled right */}
        {canScrollLeft && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-16 rounded-l-full bg-gradient-to-r from-[#030b1c] via-[#030b1c]/90 to-transparent"
            />
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Scroll navigation left"
              data-testid="nav-scroll-left"
              className="absolute left-1.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#38bdf8]/45 bg-[#041432]/95 text-[#dbeafe] shadow-[0_0_12px_rgba(3,11,28,0.9)] transition-colors hover:border-[#38bdf8] hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Right gradient fade mask + subtle circular scroll button when overflow exists to the right */}
        {canScrollRight && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-16 rounded-r-full bg-gradient-to-l from-[#030b1c] via-[#030b1c]/90 to-transparent"
            />
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Scroll navigation right"
              data-testid="nav-scroll-right"
              className="absolute right-1.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#38bdf8]/45 bg-[#041432]/95 text-[#dbeafe] shadow-[0_0_12px_rgba(3,11,28,0.9)] transition-colors hover:border-[#38bdf8] hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
