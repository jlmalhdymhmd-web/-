import React from 'react';
import {
  CloudRain,
  Coins,
  Crown,
  Download,
  Gem,
  Globe,
  MapPin,
  Moon,
  Play,
  Plus,
  Settings,
  Shirt,
  ShoppingBag,
  Sparkles,
  Sun,
  Target,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import {
  JEDDAH_ZONES,
  MISSIONS,
  type Language,
  type PlayerProfile,
  type WeatherMode,
} from '../game/types';
import { GameLogo } from './GameLogo';

export type ActiveModal =
  | null
  | 'characters'
  | 'outfits'
  | 'map'
  | 'powerups'
  | 'shop'
  | 'vip'
  | 'missions'
  | 'leaderboard'
  | 'settings'
  | 'account';

interface HomeOverlayProps {
  profile: PlayerProfile;
  isOnline: boolean;
  canInstallPWA: boolean;
  isInstalledPWA: boolean;
  onPlay: () => void;
  onOpenModal: (m: ActiveModal) => void;
  onToggleLanguage: () => void;
  onCycleWeather: () => void;
  onToggleAudio: () => void;
  onInstallPWA: () => void;
}

export const HomeOverlay: React.FC<HomeOverlayProps> = ({
  profile,
  isOnline,
  canInstallPWA,
  isInstalledPWA,
  onPlay,
  onOpenModal,
  onToggleLanguage,
  onCycleWeather,
  onToggleAudio,
  onInstallPWA,
}) => {
  const lang: Language = profile.settings.language;
  const weather: WeatherMode = profile.settings.weather;
  const currentZone =
    JEDDAH_ZONES.find((z) => z.id === profile.settings.startingZone) || JEDDAH_ZONES[0];

  const xpTotal = Math.floor(profile.highScore / 500) + profile.totalRuns * 35;
  const playerLevel = Math.max(1, 1 + Math.floor(xpTotal / 100));
  const levelProgressPct = Math.max(12, xpTotal % 100);

  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyReady = profile.lastDailyClaim !== todayStr ? 1 : 0;
  const missionsReady = MISSIONS.filter((m) => {
    const st = profile.missions[m.id];
    return st && st.progress >= m.target && !st.claimed;
  }).length;
  const missionBadgeCount = dailyReady + missionsReady;

  const weatherIcon =
    weather === 'day' ? (
      <Sun className="w-4 h-4 text-amber-300" />
    ) : weather === 'night' ? (
      <Moon className="w-4 h-4 text-sky-300" />
    ) : (
      <CloudRain className="w-4 h-4 text-cyan-300" />
    );

  const weatherLabel =
    weather === 'day'
      ? lang === 'ar'
        ? 'نهار'
        : 'Day'
      : weather === 'night'
        ? lang === 'ar'
          ? 'ليل'
          : 'Night'
        : lang === 'ar'
          ? 'مطر'
          : 'Rain';

  const quickGridButtons: {
    id: ActiveModal;
    labelAr: string;
    labelEn: string;
    icon: React.ReactNode;
    gradient: string;
    border: string;
    badge?: number;
  }[] = [
    {
      id: 'characters',
      labelAr: 'الشخصيات',
      labelEn: 'Runners',
      icon: <Users className="w-4 h-4 sm:w-5 sm:h-5 text-white" />,
      gradient: 'from-sky-500 to-blue-700',
      border: 'border-cyan-200 border-b-blue-950',
    },
    {
      id: 'outfits',
      labelAr: 'الملابس',
      labelEn: 'Outfits',
      icon: <Shirt className="w-4 h-4 sm:w-5 sm:h-5 text-white" />,
      gradient: 'from-violet-500 to-indigo-700',
      border: 'border-sky-300 border-b-indigo-950',
    },
    {
      id: 'missions',
      labelAr: 'المهام',
      labelEn: 'Missions',
      icon: <Target className="w-4 h-4 sm:w-5 sm:h-5 text-white" />,
      gradient: 'from-amber-400 to-amber-600',
      border: 'border-yellow-200 border-b-amber-900',
      badge: missionBadgeCount > 0 ? missionBadgeCount : undefined,
    },
    {
      id: 'map',
      labelAr: currentZone.nameAr,
      labelEn: currentZone.nameEn,
      icon: <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-sky-200" />,
      gradient: 'from-teal-600 to-emerald-800',
      border: 'border-emerald-300 border-b-emerald-950',
    },
    {
      id: 'powerups',
      labelAr: 'القدرات',
      labelEn: 'Boosts',
      icon: <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />,
      gradient: 'from-cyan-600 to-sky-800',
      border: 'border-sky-300 border-b-slate-950',
    },
    {
      id: 'leaderboard',
      labelAr: 'الترتيب',
      labelEn: 'Ranks',
      icon: <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-200" />,
      gradient: 'from-emerald-600 to-green-800',
      border: 'border-lime-300 border-b-green-950',
    },
  ];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-2.5 sm:p-4 md:p-5 overflow-x-hidden overflow-y-auto">
      {/* TOP BAR: Organized Player Profile, Gold Coins, Gems, Language & Settings */}
      <header className="w-full max-w-7xl mx-auto flex flex-col gap-1.5 pointer-events-auto shrink-0">
        <div className="w-full flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Player Profile + Level */}
          <button
            onClick={() => onOpenModal('account')}
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 rounded-2xl bg-[#07213a]/95 border-2 border-sky-400 border-b-4 border-b-slate-950 shadow-lg hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer min-w-0 shrink"
          >
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-700 border-2 border-amber-300 flex items-center justify-center shrink-0">
              {profile.isVip ? (
                <Crown className="w-4 h-4 text-amber-300" />
              ) : (
                <User className="w-4 h-4 text-white" />
              )}
            </div>
            <div className="flex flex-col items-start min-w-[66px] sm:min-w-[92px]">
              <div className="flex items-center gap-1 w-full justify-between">
                <span className="text-[11px] sm:text-sm font-black text-white truncate max-w-[74px] sm:max-w-[100px]">
                  {profile.displayName}
                </span>
                <span className="text-[10px] font-game font-black text-amber-300 tabular-nums shrink-0">
                  Lv.{playerLevel}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-950 border border-white/15 overflow-hidden mt-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-300"
                  style={{ width: `${levelProgressPct}%` }}
                />
              </div>
            </div>
          </button>

          {/* Right Utility Actions: Weather (desktop), Audio, Language, Settings */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={onCycleWeather}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-[#07213a]/95 border-2 border-sky-300/60 border-b-4 border-b-slate-950 text-xs font-black text-white hover:brightness-110 cursor-pointer"
            >
              {weatherIcon}
              <span>{weatherLabel}</span>
            </button>

            <button
              onClick={onToggleAudio}
              aria-label={lang === 'ar' ? 'تبديل الصوت' : 'Toggle Audio'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#07213a]/95 border-2 border-sky-300/60 border-b-4 border-b-slate-950 flex items-center justify-center text-white hover:brightness-110 active:translate-y-0.5 cursor-pointer"
            >
              {profile.settings.musicEnabled || profile.settings.sfxEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-400" />
              )}
            </button>

            <button
              onClick={onToggleLanguage}
              className="flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl bg-gradient-to-b from-emerald-500 to-emerald-700 border-2 border-amber-300 border-b-4 border-b-emerald-950 text-[11px] sm:text-xs font-black text-white shadow-lg hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-200" />
              <span>{lang === 'ar' ? 'عربي | EN' : 'EN | عربي'}</span>
            </button>

            <button
              onClick={() => onOpenModal('settings')}
              aria-label={lang === 'ar' ? 'الإعدادات' : 'Settings'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-b from-sky-500 to-blue-700 border-2 border-sky-200 border-b-4 border-b-blue-950 flex items-center justify-center text-white shadow-lg hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dedicated Organized Currency Strip: Gold Coins + Gems (+ Offline/Install chips) */}
        <div className="w-full flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2">
          <button
            onClick={() => onOpenModal('shop')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#07213a]/95 border-2 border-amber-400 border-b-3 border-b-amber-900 shadow-md hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            title={lang === 'ar' ? 'رصيد العملات الذهبية' : 'Gold Coins'}
          >
            <Coins className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-game font-black text-amber-300 text-xs sm:text-sm tabular-nums">
              {profile.coins.toLocaleString()}
            </span>
            <span className="w-4 h-4 rounded bg-emerald-500 border border-emerald-200 flex items-center justify-center text-white">
              <Plus className="w-3 h-3 stroke-[3]" />
            </span>
          </button>

          <button
            onClick={() => onOpenModal('shop')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#07213a]/95 border-2 border-cyan-400 border-b-3 border-b-cyan-950 shadow-md hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            title={lang === 'ar' ? 'رصيد الجواهر' : 'Gems'}
          >
            <Gem className="w-4 h-4 text-cyan-300 shrink-0" />
            <span className="font-game font-black text-cyan-200 text-xs sm:text-sm tabular-nums">
              {profile.gems.toLocaleString()}
            </span>
            <span className="w-4 h-4 rounded bg-sky-500 border border-sky-200 flex items-center justify-center text-white">
              <Plus className="w-3 h-3 stroke-[3]" />
            </span>
          </button>

          {profile.isVip && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-[#04140e] text-[11px] font-black shadow">
              <Crown className="w-3.5 h-3.5" />
              <span>VIP</span>
            </div>
          )}

          {!isOnline && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-600 border border-amber-300 text-white text-[11px] font-black shadow">
              <WifiOff className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'أوفلاين' : 'Offline'}</span>
            </div>
          )}

          {canInstallPWA && !isInstalledPWA && (
            <button
              onClick={onInstallPWA}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-300 text-white text-[11px] font-black shadow cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تثبيت' : 'Install'}</span>
            </button>
          )}
        </div>
      </header>

      {/* TOP-CENTER LOGO: Guaranteed centered & zero horizontal clipping on portrait mobile */}
      <div className="w-full flex justify-center items-center px-2 pt-0.5 shrink-0">
        <GameLogo lang={lang} />
      </div>

      {/* DESKTOP SIDE PANELS (md+) / OPEN 3D SHOWCASE CENTER ON MOBILE */}
      <div className="flex-1 w-full max-w-7xl mx-auto flex items-center justify-between gap-3 min-h-[70px]">
        {/* Desktop Left: Developer Card */}
        <aside className="hidden md:flex flex-col items-start gap-2 pointer-events-auto max-w-[225px]">
          <div className="w-full rounded-2xl bg-gradient-to-b from-[#0a2a4a]/95 to-[#06182c]/95 border-2 border-amber-400 border-b-4 border-b-amber-800 p-3 shadow-2xl">
            <div className="flex items-center gap-1.5 mb-1">
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-xs font-black text-amber-300 truncate">
                {lang === 'ar' ? 'مطور اللعبة' : 'Game Developer'}
              </span>
            </div>
            <div className="text-sm font-black text-white leading-snug">
              {lang === 'ar' ? 'جمال علم الهدى محمد البشير' : 'Jamal Alam Al-Huda'}
            </div>
            <div className="mt-1 flex flex-col gap-0.5 text-[11px] font-bold text-sky-200/95">
              <span>🇸🇩 {lang === 'ar' ? 'جمهورية السودان' : 'Republic of Sudan'}</span>
              <span>🇸🇦 {lang === 'ar' ? 'مواليد السعودية' : 'Born in Saudi Arabia'}</span>
            </div>
            <div className="mt-1.5 pt-1.5 border-t border-white/15 flex items-center justify-between text-[10px] font-bold text-emerald-300">
              <span>{lang === 'ar' ? 'مطور ومصمم' : 'Creator'}</span>
              <span className="tabular-nums text-amber-300">v1.0.0</span>
            </div>
          </div>
        </aside>

        {/* Desktop Right: Prominent Shop + VIP + 2x3 Action Grid */}
        <nav
          aria-label={lang === 'ar' ? 'قائمة المتجر والنوافذ' : 'Menu Popups'}
          className="hidden md:flex flex-col items-end gap-2 pointer-events-auto w-[280px]"
        >
          <div className="grid grid-cols-2 gap-2 w-full">
            <button
              onClick={() => onOpenModal('shop')}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-gradient-to-b from-rose-500 to-orange-600 border-2 border-amber-200 border-b-4 border-b-rose-950 text-white font-black text-xs shadow-xl hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">
                {lang === 'ar' ? 'المتجر (Shop)' : 'Shop'}
              </span>
            </button>
            <button
              onClick={() => onOpenModal('vip')}
              className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 border-2 border-yellow-100 border-b-4 border-b-amber-900 text-[#04140e] font-black text-xs shadow-xl hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
            >
              <Crown className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">
                {lang === 'ar' ? 'الاشتراك الملكي VIP' : 'Royal VIP'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 w-full">
            {quickGridButtons.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenModal(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-2xl bg-gradient-to-b ${item.gradient} border-2 border-b-4 ${item.border} shadow-lg hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer`}
              >
                {item.icon}
                <span className="text-[10px] font-black text-white leading-tight truncate max-w-full">
                  {lang === 'ar' ? item.labelAr : item.labelEn}
                </span>
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -start-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 border-2 border-white text-[9px] font-black text-white flex items-center justify-center shadow tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* BOTTOM ACTION CLUSTER: Mobile Portrait Shop + VIP + Neat Grid + Green Play CTA */}
      <div className="w-full max-w-md mx-auto flex flex-col items-center gap-2 pointer-events-auto pb-1 shrink-0">
        {/* Mobile Portrait Only: Prominent Shop & Royal VIP + Organized 3x2 Button Grid */}
        <div className="w-full flex md:hidden flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-2 w-full">
            <button
              onClick={() => onOpenModal('shop')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-gradient-to-b from-rose-500 to-orange-600 border-2 border-amber-200 border-b-4 border-b-rose-950 text-white font-black text-xs shadow-xl active:translate-y-0.5 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="truncate">{lang === 'ar' ? 'المتجر' : 'Shop'}</span>
            </button>
            <button
              onClick={() => onOpenModal('vip')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 border-2 border-yellow-100 border-b-4 border-b-amber-900 text-[#04140e] font-black text-xs shadow-xl active:translate-y-0.5 transition-all cursor-pointer"
            >
              <Crown className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {lang === 'ar' ? 'الاشتراك الملكي VIP' : 'Royal VIP'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 w-full">
            {quickGridButtons.map((item) => (
              <button
                key={item.id}
                onClick={() => onOpenModal(item.id)}
                className={`relative flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl bg-gradient-to-b ${item.gradient} border-2 border-b-3 ${item.border} shadow-md active:translate-y-0.5 transition-all cursor-pointer min-w-0`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="text-[11px] font-black text-white truncate">
                  {lang === 'ar' ? item.labelAr : item.labelEn}
                </span>
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -start-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 border-2 border-white text-[9px] font-black text-white flex items-center justify-center shadow tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* High Score & Compact Developer Line on Mobile */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-3.5 py-1 rounded-xl bg-[#07213a]/90 border border-sky-400/50 text-[11px] font-black text-amber-200 shadow tabular-nums">
          <span>
            {lang === 'ar' ? 'أعلى نتيجة:' : 'Best:'}{' '}
            <strong className="text-amber-300">{profile.highScore.toLocaleString()}</strong>
          </span>
          <span aria-hidden="true" className="text-white/40">
            ·
          </span>
          <span>
            {lang === 'ar' ? 'الجولات:' : 'Runs:'}{' '}
            <strong className="text-emerald-300">{profile.totalRuns}</strong>
          </span>
          <span className="md:hidden text-sky-200/90">
            · 🇸🇩 {lang === 'ar' ? 'جمال البشير' : 'Jamal Al-Bashir'}
          </span>
        </div>

        {/* Primary Play CTA */}
        <button
          onClick={onPlay}
          className="w-full sm:w-auto min-w-[240px] flex items-center justify-center gap-3 px-8 sm:px-14 py-3 sm:py-3.5 rounded-3xl bg-gradient-to-b from-lime-400 via-emerald-500 to-emerald-700 border-3 border-amber-200 border-b-[7px] border-b-emerald-950 shadow-[0_12px_32px_rgba(16,185,129,0.65)] hover:brightness-110 active:translate-y-1 transition-all cursor-pointer"
        >
          <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/20 border-2 border-white/60 flex items-center justify-center shrink-0">
            <Play className="w-4 h-4 sm:w-6 sm:h-6 text-white fill-white" />
          </span>
          <div className="flex flex-col items-start leading-none">
            <span className="font-game font-black text-lg sm:text-2xl text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
              {lang === 'ar' ? 'ابدأ اللعب' : 'Play Now'}
            </span>
            <span className="text-[10px] sm:text-xs font-extrabold text-amber-200 tracking-wide mt-0.5">
              {lang === 'ar' ? 'Play Now' : 'ابدأ اللعب'}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
