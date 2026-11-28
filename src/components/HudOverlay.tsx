import React from 'react';
import {
  Bike,
  Coins,
  Flame,
  Footprints,
  Magnet,
  Pause,
  Rocket,
  Shield,
  Zap,
} from 'lucide-react';
import { JEDDAH_ZONES, POWERUPS, type Language, type PowerUpType, type RunHudState } from '../game/types';

interface HudOverlayProps {
  hud: RunHudState;
  lang: Language;
  onPause: () => void;
}

const POWERUP_ICONS: Record<PowerUpType, React.ReactNode> = {
  magnet: <Magnet className="w-5 h-5 text-red-400" />,
  sneakers: <Footprints className="w-5 h-5 text-sky-400" />,
  shield: <Shield className="w-5 h-5 text-cyan-400" />,
  multiplier: <span className="font-game font-black text-sm text-amber-300 leading-none">2X</span>,
  jetpack: <Rocket className="w-5 h-5 text-orange-400" />,
  boost: <Flame className="w-5 h-5 text-emerald-400" />,
};

const RING_RADIUS = 22;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const HudOverlay: React.FC<HudOverlayProps> = ({ hud, lang, onPause }) => {
  const zone = JEDDAH_ZONES.find((z) => z.id === hud.zone) || JEDDAH_ZONES[0];
  const hasActiveRide = hud.activeRideRemaining > 0 && hud.activeRideKind !== null;
  const rideRatio = hasActiveRide
    ? Math.max(0, Math.min(1, hud.activeRideRemaining / Math.max(1, hud.activeRideDuration)))
    : 0;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5 select-none">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Left: Pause & Jeddah Zone Sign */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={onPause}
            aria-label={lang === 'ar' ? 'إيقاف مؤقت' : 'Pause'}
            className="w-11 h-11 rounded-xl bg-[#041912]/80 backdrop-blur-md border-2 border-emerald-400/70 flex items-center justify-center text-white shadow-lg hover:bg-emerald-800/90 active:scale-95 transition-transform cursor-pointer"
          >
            <Pause className="w-5 h-5" />
          </button>

          <div className="px-3 py-1.5 rounded-xl bg-[#006c35]/85 backdrop-blur-md border-2 border-white/80 shadow-lg flex flex-col">
            <span className="text-[11px] font-bold text-amber-300 leading-none">
              {lang === 'ar' ? zone.nameAr : zone.nameEn}
            </span>
            <span className="text-[10px] text-white/90 tabular-nums mt-0.5">
              {hud.distance} m · {hud.speedKmh} km/h
            </span>
          </div>
        </div>

        {/* Right: Coins, Score & Multiplier */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 rounded-xl bg-[#041912]/80 backdrop-blur-md border border-amber-400/60 flex items-center gap-1.5 shadow-lg">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-game font-extrabold text-amber-300 text-base tabular-nums">
                {hud.coins.toLocaleString()}
              </span>
            </div>

            {hud.multiplier > 1 && (
              <div className="px-2.5 py-1 rounded-xl bg-amber-400 text-[#04140e] font-game font-black text-sm shadow-lg border border-white/60">
                x{hud.multiplier}
              </div>
            )}
          </div>

          <div className="px-3.5 py-1 rounded-xl bg-[#041912]/80 backdrop-blur-md border border-emerald-500/50 shadow-lg">
            <span className="font-game font-black text-xl sm:text-2xl text-white tracking-wider tabular-nums">
              {hud.score.toLocaleString().padStart(6, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Middle-Left: Circular Countdown Timers for Active Power-Ups & Hoverboard/Bike */}
      {(hud.activePowerUps.length > 0 || hasActiveRide) && (
        <div className="flex flex-col gap-2.5 self-start my-auto">
          {hasActiveRide && (
            <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-2xl bg-[#041912]/75 backdrop-blur-md border border-sky-400/50 shadow-lg">
              <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                  <circle
                    cx="28"
                    cy="28"
                    r={RING_RADIUS}
                    fill="rgba(2, 12, 8, 0.55)"
                    stroke="rgba(255, 255, 255, 0.16)"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="28"
                    cy="28"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={RING_CIRCUMFERENCE * (1 - rideRatio)}
                    style={{ transition: 'stroke-dashoffset 80ms linear' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  {hud.activeRideKind === 'bike' ? (
                    <Bike className="w-5 h-5 text-sky-300" />
                  ) : (
                    <Zap className="w-5 h-5 text-sky-300" />
                  )}
                </div>
              </div>
              <div className="flex flex-col pr-1">
                <span className="text-[11px] font-bold text-white leading-tight whitespace-nowrap">
                  {hud.activeRideKind === 'bike'
                    ? lang === 'ar'
                      ? 'دراجة الحماية'
                      : 'Shield Bike'
                    : lang === 'ar'
                      ? 'اللوح الطائر'
                      : 'Hoverboard'}
                </span>
                <span className="font-game font-black text-sm text-sky-300 tabular-nums leading-tight mt-0.5">
                  {Math.ceil(hud.activeRideRemaining)}s
                </span>
              </div>
            </div>
          )}

          {hud.activePowerUps.map((p) => {
            const def = POWERUPS.find((d) => d.id === p.type);
            const ratio = Math.max(0, Math.min(1, p.remaining / p.duration));
            const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);
            const ringColor = def?.color || '#10b981';
            const isExpiring = p.remaining <= 2.5;

            return (
              <div
                key={p.type}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-2xl bg-[#041912]/70 backdrop-blur-md border border-white/20 shadow-lg transition-transform ${
                  isExpiring ? 'animate-pulse border-amber-300/60' : ''
                }`}
              >
                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg className="w-12 h-12 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                    <circle
                      cx="28"
                      cy="28"
                      r={RING_RADIUS}
                      fill="rgba(2, 12, 8, 0.55)"
                      stroke="rgba(255, 255, 255, 0.16)"
                      strokeWidth="4.5"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={ringColor}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={dashOffset}
                      style={{ transition: 'stroke-dashoffset 80ms linear' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    {POWERUP_ICONS[p.type]}
                  </div>
                </div>

                <div className="flex flex-col pr-1">
                  <span className="text-[11px] font-bold text-white leading-tight whitespace-nowrap">
                    {lang === 'ar' ? def?.nameAr : def?.nameEn}
                  </span>
                  <span
                    className="font-game font-black text-sm tabular-nums leading-tight mt-0.5"
                    style={{ color: ringColor }}
                  >
                    {Math.ceil(p.remaining)}s
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Area: Clean Chaser Warning only (Touch Swipe & Keyboard Arrows control gameplay directly, Double-Tap activates Hoverboard/Bike) */}
      <div className="flex flex-col items-center gap-1.5 pb-1">
        {hud.chaserProximity > 0.65 && (
          <div className="px-3.5 py-1 rounded-xl bg-red-600/90 backdrop-blur-sm border border-amber-300/90 text-white text-xs font-extrabold shadow-lg">
            {lang === 'ar' ? 'انتبه! الشرطة خلفك مباشرة!' : 'WARNING! Police right behind!'}
          </div>
        )}
      </div>
    </div>
  );
};
