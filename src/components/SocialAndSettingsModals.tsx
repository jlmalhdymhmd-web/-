import React, { useState } from 'react';
import {
  Cloud,
  Crown,
  Download,
  Globe,
  LogOut,
  Play,
  RotateCcw,
  Smartphone,
  Trophy,
  UserCheck,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  GraphicsQuality,
  LeaderboardEntry,
  PlayerProfile,
  RunEndSummary,
} from '../game/types';

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#04140e] text-white p-6 text-center">
          <h1 className="text-xl font-black text-amber-300 mb-2">Jeddah Run 3D</h1>
          <p className="text-sm text-white/80 mb-4 max-w-md">{this.state.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
          >
            Reload Game
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const LeaderboardModal: React.FC<{
  profile: PlayerProfile;
  entries: LeaderboardEntry[];
  onClose: () => void;
}> = ({ profile, entries, onClose }) => {
  const lang = profile.settings.language;
  const [filter, setFilter] = useState<'global' | 'friends'>('global');
  const shown = filter === 'friends' ? entries.filter((e) => e.isFriend || e.uid === profile.uid) : entries;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-3 sm:p-5">
      <div className="w-full max-w-lg rounded-2xl bg-[#051a13] border-2 border-emerald-500/60 shadow-2xl p-4 sm:p-5 max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-black text-white">
              {lang === 'ar' ? 'أفضل اللاعبين' : 'Leaderboard'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <button
            onClick={() => setFilter('global')}
            className={`py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
              filter === 'global' ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/75'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>{lang === 'ar' ? 'الترتيب العالمي' : 'Global'}</span>
          </button>
          <button
            onClick={() => setFilter('friends')}
            className={`py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
              filter === 'friends' ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/75'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{lang === 'ar' ? 'الأصدقاء' : 'Friends'}</span>
          </button>
        </div>

        <div className="overflow-y-auto space-y-2 pr-1">
          {shown.map((e, idx) => (
            <div
              key={e.uid}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl border ${
                e.uid === profile.uid
                  ? 'bg-emerald-800/60 border-amber-400'
                  : 'bg-white/5 border-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-game font-black text-xs ${
                    idx === 0
                      ? 'bg-amber-400 text-[#04140e]'
                      : idx === 1
                        ? 'bg-slate-300 text-[#04140e]'
                        : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-white/10 text-white'
                  }`}
                >
                  {idx + 1}
                </span>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <span>{e.displayName}</span>
                    <span className="text-[11px]">{e.countryCode === 'SD' ? '🇸🇩' : '🇸🇦'}</span>
                    {e.isVip && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                  </div>
                  <div className="text-[11px] text-emerald-300 tabular-nums">
                    {e.coinsCollected.toLocaleString()} 🪙
                  </div>
                </div>
              </div>
              <span className="font-game font-black text-base text-amber-300 tabular-nums">
                {e.score.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC<{
  profile: PlayerProfile;
  canInstallPWA: boolean;
  isInstalledPWA: boolean;
  isIOS: boolean;
  onInstallPWA: () => void;
  onUpdateSettings: (patch: Partial<PlayerProfile['settings']>) => void;
  onClose: () => void;
}> = ({
  profile,
  canInstallPWA,
  isInstalledPWA,
  isIOS,
  onInstallPWA,
  onUpdateSettings,
  onClose,
}) => {
  const s = profile.settings;
  const lang = s.language;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-3 sm:p-5">
      <div className="w-full max-w-md rounded-2xl bg-[#051a13] border-2 border-emerald-500/60 shadow-2xl p-5 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-white">
            {lang === 'ar' ? 'الإعدادات' : 'Settings'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Music Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              {s.musicEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-red-400" />}
              <span>{lang === 'ar' ? 'الموسيقى الحماسية' : 'Music'}</span>
            </div>
            <button
              onClick={() => onUpdateSettings({ musicEnabled: !s.musicEnabled })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black cursor-pointer ${
                s.musicEnabled ? 'bg-emerald-500 text-white' : 'bg-white/15 text-white/70'
              }`}
            >
              {s.musicEnabled ? (lang === 'ar' ? 'تعمل' : 'ON') : lang === 'ar' ? 'متوقفة' : 'OFF'}
            </button>
          </div>

          {/* SFX Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              {s.sfxEnabled ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4 text-red-400" />}
              <span>{lang === 'ar' ? 'المؤثرات الصوتية' : 'Sound Effects'}</span>
            </div>
            <button
              onClick={() => onUpdateSettings({ sfxEnabled: !s.sfxEnabled })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black cursor-pointer ${
                s.sfxEnabled ? 'bg-emerald-500 text-white' : 'bg-white/15 text-white/70'
              }`}
            >
              {s.sfxEnabled ? (lang === 'ar' ? 'تعمل' : 'ON') : lang === 'ar' ? 'متوقفة' : 'OFF'}
            </button>
          </div>

          {/* Language */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-sm font-bold text-white">
              {lang === 'ar' ? 'اللغة' : 'Language'}
            </span>
            <div className="flex gap-1.5">
              {(['ar', 'en'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => onUpdateSettings({ language: l })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${
                    s.language === l ? 'bg-amber-500 text-[#04140e]' : 'bg-white/10 text-white'
                  }`}
                >
                  {l === 'ar' ? '🇸🇦 اللغة العربية' : '🇬🇧 English'}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Quality */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-sm font-bold text-white">
              {lang === 'ar' ? 'جودة الرسوميات' : 'Graphics Quality'}
            </span>
            <div className="flex gap-1.5">
              {(['high', 'medium', 'low'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  onClick={() => onUpdateSettings({ quality: q })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    s.quality === q ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/75'
                  }`}
                >
                  {q === 'high'
                    ? lang === 'ar'
                      ? 'عالية'
                      : 'High'
                    : q === 'medium'
                      ? lang === 'ar'
                        ? 'متوسطة'
                        : 'Med'
                      : lang === 'ar'
                        ? 'منخفضة'
                        : 'Low'}
                </button>
              ))}
            </div>
          </div>

          {/* Dedicated Game Developer Section */}
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-950/95 via-[#072219] to-amber-950/50 border border-amber-400/50">
            <div className="text-xs font-black text-amber-300 mb-2">
              {lang === 'ar' ? 'مطور اللعبة' : 'Game Developer'}
            </div>
            <div className="space-y-1 text-xs text-white/90">
              <div>
                <span className="text-emerald-300 font-bold">
                  {lang === 'ar' ? 'اسم المطور: ' : 'Developer: '}
                </span>
                <span className="font-extrabold">
                  {lang === 'ar'
                    ? 'جمال علم الهدى محمد البشير'
                    : 'Jamal Alam Al-Huda Mohammed Al-Bashir'}
                </span>
              </div>
              <div>
                <span className="text-emerald-300 font-bold">
                  {lang === 'ar' ? 'الجنسية: ' : 'Nationality: '}
                </span>
                <span>
                  {lang === 'ar' ? 'جمهورية السودان 🇸🇩' : 'Republic of Sudan 🇸🇩'}
                </span>
              </div>
              <div>
                <span className="text-emerald-300 font-bold">
                  {lang === 'ar' ? 'مكان الميلاد: ' : 'Place of Birth: '}
                </span>
                <span>
                  {lang === 'ar' ? 'المملكة العربية السعودية 🇸🇦' : 'Kingdom of Saudi Arabia 🇸🇦'}
                </span>
              </div>
              <div>
                <span className="text-emerald-300 font-bold">
                  {lang === 'ar' ? 'الصفة: ' : 'Role: '}
                </span>
                <span>
                  {lang === 'ar' ? 'مطور ومصمم اللعبة' : 'Game Developer & Designer'}
                </span>
              </div>
              <div className="pt-1 text-[11px] font-bold text-amber-200 border-t border-white/10 mt-1.5">
                {lang === 'ar'
                  ? 'حقوق التطوير محفوظة للمطور © 2026'
                  : 'All development rights reserved to the developer © 2026'}
              </div>
            </div>
          </div>

          {/* Android APK & Offline Box */}
          <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/40">
            <div className="flex items-center gap-2 text-xs font-black text-emerald-300 mb-1.5">
              <Smartphone className="w-4 h-4" />
              <span>
                {lang === 'ar' ? 'تطبيق Android APK واللعب أوفلاين' : 'Android APK & Offline Play'}
              </span>
            </div>
            <p className="text-[11px] text-white/80 leading-relaxed mb-2">
              {isInstalledPWA
                ? lang === 'ar'
                  ? 'التطبيق يعمل في الوضع المستقل مع دعم كامل للعب بدون إنترنت.'
                  : 'Running in standalone mode with full offline single-player support.'
                : isIOS
                  ? lang === 'ar'
                    ? 'على iPhone/iPad: اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية".'
                    : 'On iOS Safari: Tap Share then Add to Home Screen.'
                  : lang === 'ar'
                    ? 'معرّف الحزمة: com.jamal.jeddahrun3d · يدعم التثبيت المباشر على Android وبناء APK موقع عبر GitHub Actions.'
                    : 'Package: com.jamal.jeddahrun3d · Supports direct Android install & Signed Release APK via GitHub Actions.'}
            </p>
            {canInstallPWA && !isInstalledPWA && (
              <button
                onClick={onInstallPWA}
                className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تثبيت التطبيق الآن' : 'Install App Now'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AccountModal: React.FC<{
  profile: PlayerProfile;
  authStatusMsg: string | null;
  onGoogleLogin: () => void;
  onFacebookLogin: () => void;
  onLogout: () => void;
  onClose: () => void;
}> = ({ profile, authStatusMsg, onGoogleLogin, onFacebookLogin, onLogout, onClose }) => {
  const lang = profile.settings.language;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-3 sm:p-5">
      <div className="w-full max-w-md rounded-2xl bg-[#051a13] border-2 border-emerald-500/60 shadow-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black text-white">
            {lang === 'ar' ? 'الحساب والمزامنة السحابية' : 'Account & Cloud Sync'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 rounded-xl bg-white/5 border border-white/15 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-6 h-6 text-emerald-400" />
            <div>
              <div className="text-sm font-black text-white">{profile.displayName}</div>
              <div className="text-[11px] text-emerald-300 flex items-center gap-1">
                <Cloud className="w-3 h-3" />
                <span>
                  {profile.isGuest
                    ? lang === 'ar'
                      ? 'وضع الضيف (محفوظ محلياً)'
                      : 'Guest Mode (Local Save)'
                    : lang === 'ar'
                      ? 'متصل ومزامن سحابياً'
                      : 'Cloud Synced'}
                </span>
              </div>
            </div>
          </div>
          {!profile.isGuest && (
            <button
              onClick={onLogout}
              className="px-2.5 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'خروج' : 'Sign Out'}</span>
            </button>
          )}
        </div>

        {authStatusMsg && (
          <div className="mb-3 p-2.5 rounded-xl bg-amber-900/60 border border-amber-400/50 text-amber-200 text-xs">
            {authStatusMsg}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            onClick={onGoogleLogin}
            className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>G</span>
            <span>{lang === 'ar' ? 'تسجيل الدخول عبر Google' : 'Sign in with Google'}</span>
          </button>

          <button
            onClick={onFacebookLogin}
            className="w-full py-2.5 rounded-xl bg-[#1877f2] hover:bg-[#166fe5] text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>f</span>
            <span>{lang === 'ar' ? 'تسجيل الدخول عبر Facebook (اختياري)' : 'Sign in with Facebook (Optional)'}</span>
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-sm cursor-pointer"
          >
            {lang === 'ar' ? 'متابعة اللعب كضيف' : 'Continue as Guest'}
          </button>
        </div>

        <div className="mt-5 pt-3 border-t border-white/15 text-center space-y-1">
          <div className="text-xs font-black text-amber-300">
            {lang === 'ar'
              ? 'المطور: جمال علم الهدى محمد البشير'
              : 'Developer: Jamal Alam Al-Huda Mohammed Al-Bashir'}
          </div>
          <div className="text-[11px] font-bold text-white/85">
            {lang === 'ar'
              ? 'جمهورية السودان 🇸🇩 · مواليد المملكة العربية السعودية 🇸🇦'
              : 'Republic of Sudan 🇸🇩 · Born in Saudi Arabia 🇸🇦'}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PauseModal: React.FC<{
  lang: 'ar' | 'en';
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}> = ({ lang, onResume, onRestart, onMenu }) => (
  <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
    <div className="w-full max-w-xs rounded-2xl bg-[#051a13] border-2 border-emerald-500 p-5 text-center shadow-2xl">
      <h2 className="text-2xl font-black text-white mb-4">
        {lang === 'ar' ? 'إيقاف مؤقت' : 'PAUSED'}
      </h2>
      <div className="space-y-2.5">
        <button
          onClick={onResume}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-white" />
          <span>{lang === 'ar' ? 'استئناف اللعب' : 'Resume'}</span>
        </button>
        <button
          onClick={onRestart}
          className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#04140e] font-black flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إعادة الجولة' : 'Restart'}</span>
        </button>
        <button
          onClick={onMenu}
          className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
        >
          {lang === 'ar' ? 'القائمة الرئيسية' : 'Main Menu'}
        </button>
      </div>
    </div>
  </div>
);

export const GameOverModal: React.FC<{
  summary: RunEndSummary;
  coinsBalance: number;
  highScore: number;
  lang: 'ar' | 'en';
  onReviveCoins: () => void;
  onReviveAd: () => void;
  onRestart: () => void;
  onMenu: () => void;
}> = ({ summary, coinsBalance, highScore, lang, onReviveCoins, onReviveAd, onRestart, onMenu }) => {
  const [adCountdown, setAdCountdown] = useState<number | null>(null);

  const startAd = () => {
    setAdCountdown(3);
    const timer = window.setInterval(() => {
      setAdCountdown((prev) => {
        if (prev === null || prev <= 1) {
          window.clearInterval(timer);
          onReviveAd();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#07261c] to-[#04140e] border-2 border-red-500/85 p-5 text-center shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
        <div className="inline-block px-5 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 border border-amber-300/60 text-white font-black text-base shadow-lg mb-2.5">
          {lang === 'ar' ? 'انتهت اللعبة' : 'GAME OVER'}
        </div>

        <div className="px-3 py-2 rounded-xl bg-red-950/55 border border-red-400/35 text-xs font-extrabold text-amber-200 mb-3">
          {lang === 'ar' ? summary.reasonAr : summary.reasonEn}
        </div>

        {summary.isNewHighScore && (
          <div className="mb-3 py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-[#04140e] font-black text-xs shadow">
            {lang === 'ar' ? '🏆 رقم قياسي جديد!' : '🏆 NEW HIGH SCORE!'}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 mb-2.5">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/15">
            <div className="text-[11px] font-bold text-white/75">
              {lang === 'ar' ? 'النتيجة النهائية' : 'FINAL SCORE'}
            </div>
            <div className="font-game font-black text-xl text-white tabular-nums mt-0.5">
              {summary.score.toLocaleString()}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-amber-400/30">
            <div className="text-[11px] font-bold text-white/75">
              {lang === 'ar' ? 'العملات المجموعة' : 'COINS COLLECTED'}
            </div>
            <div className="font-game font-black text-xl text-amber-300 tabular-nums mt-0.5">
              +{summary.coins.toLocaleString()} 🪙
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/35 border border-white/10 text-[11px] font-bold text-emerald-200 mb-3.5 tabular-nums">
          <span>
            {lang === 'ar' ? 'أعلى نتيجة:' : 'High Score:'}{' '}
            <strong className="text-amber-300">{Math.max(highScore, summary.score).toLocaleString()}</strong>
          </span>
          <span>
            {lang === 'ar' ? 'الرصيد الكلي:' : 'Total Coins:'}{' '}
            <strong className="text-amber-300">{coinsBalance.toLocaleString()} 🪙</strong>
          </span>
        </div>

        {!summary.revivedOnce && (
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              onClick={onReviveCoins}
              disabled={coinsBalance < 300}
              className={`py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                coinsBalance >= 300
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-300/60'
                  : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              {lang === 'ar' ? 'إحياء (300 🪙)' : 'Revive (300 🪙)'}
            </button>
            <button
              onClick={startAd}
              disabled={adCountdown !== null}
              className="py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#04140e] text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>
                {adCountdown !== null
                  ? `${adCountdown}s`
                  : lang === 'ar'
                    ? 'إحياء مجاني'
                    : 'Free Revive'}
              </span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={onRestart}
            className="py-3.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-700 border-2 border-amber-200 border-b-4 border-b-emerald-950 text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-lg hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang === 'ar' ? 'إعادة اللعب' : 'Play Again'}</span>
          </button>
          <button
            onClick={onMenu}
            className="py-3.5 rounded-2xl bg-white/12 hover:bg-white/20 border-2 border-white/25 border-b-4 border-b-slate-950 text-white font-black text-sm active:translate-y-0.5 transition-all cursor-pointer"
          >
            {lang === 'ar' ? 'القائمة الرئيسية' : 'Main Menu'}
          </button>
        </div>
      </div>
    </div>
  );
};
