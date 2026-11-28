import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bike,
  Check,
  CloudRain,
  Coins,
  Crown,
  Gem,
  Gift,
  Lock,
  MapPin,
  Moon,
  Play,
  Shirt,
  ShoppingBag,
  Sparkles,
  Sun,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react';
import {
  CHARACTERS,
  JEDDAH_ZONES,
  MISSIONS,
  OUTFITS,
  POWERUPS,
  RARE_ITEMS,
  RIDE_GEAR,
  SHOES,
  SPECIAL_MOVES,
  type CharacterId,
  type JeddahZoneId,
  type OutfitId,
  type PlayerProfile,
  type PowerUpType,
  type RideGearId,
  type ShoeId,
  type SpecialMoveId,
  type WeatherMode,
} from '../game/types';

export type ShopTabId = 'characters' | 'outfits' | 'rides' | 'moves' | 'rare_vip';

export interface SharedModalProps {
  profile: PlayerProfile;
  initialShopTab?: ShopTabId;
  onClose: () => void;
  onSelectCharacter: (id: CharacterId) => void;
  onBuyCharacter: (id: CharacterId, price: number) => boolean;
  onSelectOutfit: (id: OutfitId) => void;
  onBuyOutfit: (id: OutfitId, price: number) => boolean;
  onSelectShoes: (id: ShoeId) => void;
  onBuyShoes: (id: ShoeId, price: number) => boolean;
  onSelectRide: (id: RideGearId) => void;
  onBuyRide: (id: RideGearId, price: number, currency: 'coins' | 'gems') => boolean;
  onSelectMove: (id: SpecialMoveId) => void;
  onBuyMove: (id: SpecialMoveId, price: number, currency: 'coins' | 'gems') => boolean;
  onBuyRareItem: (id: string, price: number, currency: 'coins' | 'gems') => { ok: boolean; rewardTextAr?: string; rewardTextEn?: string };
  onBuyVipWithBalance: (price: number, currency: 'coins' | 'gems') => boolean;
  onSelectZone: (zone: JeddahZoneId) => void;
  onSelectWeather: (w: WeatherMode) => void;
  onUpgradePowerUp: (p: PowerUpType) => boolean;
  onGrantCoins: (amount: number, source: string) => void;
  onGrantGems: (amount: number, source: string) => void;
  onClaimMission: (missionId: string) => void;
  onClaimDaily: () => void;
  onStartFromMap: () => void;
}

export const CharactersModal: React.FC<SharedModalProps> = ({
  profile,
  onClose,
  onSelectCharacter,
  onBuyCharacter,
}) => {
  const lang = profile.settings.language;
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);
  const activeChar =
    CHARACTERS.find((c) => c.id === profile.selectedCharacter) || CHARACTERS[0];

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:p-5 flex justify-center pointer-events-none">
      <div className="w-full max-w-2xl rounded-2xl bg-[#051a13]/95 border-2 border-emerald-500/60 shadow-2xl p-4 pointer-events-auto">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-black text-white">
              {lang === 'ar' ? 'الشخصيات' : 'Runners'}
            </h2>
            <p className="text-xs text-emerald-300">
              {lang === 'ar' ? activeChar.titleAr : activeChar.titleEn}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/40 border border-amber-400/50 text-amber-300 text-xs font-bold tabular-nums">
              <Coins className="w-3.5 h-3.5" />
              {profile.coins.toLocaleString()}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`mb-2.5 px-3 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
              feedback.error
                ? 'bg-red-900/80 border border-red-400 text-red-100'
                : 'bg-emerald-800/80 border border-emerald-400 text-emerald-100'
            }`}
          >
            {feedback.error && <AlertCircle className="w-3.5 h-3.5" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-5 gap-2 mb-3">
          {CHARACTERS.map((char) => {
            const unlocked =
              profile.unlockedCharacters.includes(char.id) ||
              (char.vipOnly && profile.isVip);
            const selected = profile.selectedCharacter === char.id;
            return (
              <button
                key={char.id}
                onClick={() => {
                  if (unlocked) {
                    onSelectCharacter(char.id);
                    setFeedback({
                      text: lang === 'ar' ? `تم تجهيز ${char.nameAr}` : `Equipped ${char.nameEn}`,
                      error: false,
                    });
                  } else {
                    const ok = onBuyCharacter(char.id, char.price);
                    setFeedback(
                      ok
                        ? {
                            text: lang === 'ar' ? `تم شراء وتجهيز ${char.nameAr}!` : `Purchased & equipped ${char.nameEn}!`,
                            error: false,
                          }
                        : {
                            text: lang === 'ar' ? 'الرصيد غير كافٍ' : 'Insufficient balance!',
                            error: true,
                          },
                    );
                  }
                }}
                className={`relative flex flex-col items-center p-2 rounded-xl border-2 transition-all cursor-pointer ${
                  selected
                    ? 'bg-emerald-700/60 border-amber-400 shadow-lg'
                    : 'bg-white/5 border-white/15 hover:border-emerald-400/60'
                }`}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center font-game font-black text-sm text-white border border-white/40 mb-1"
                  style={{ backgroundColor: char.skinColor }}
                >
                  {(lang === 'ar' ? char.nameAr : char.nameEn).slice(0, 1)}
                </div>
                <span className="text-[11px] font-bold text-white truncate max-w-full">
                  {lang === 'ar' ? char.nameAr : char.nameEn}
                </span>
                <span className="text-[9px] text-amber-300 font-bold">
                  {unlocked
                    ? selected
                      ? lang === 'ar'
                        ? 'مُجهّز'
                        : 'Equipped'
                      : lang === 'ar'
                        ? 'اختيار'
                        : 'Select'
                    : `${char.price.toLocaleString()} 🪙`}
                </span>
                {!unlocked && (
                  <Lock className="w-3 h-3 text-amber-300 absolute top-1.5 right-1.5" />
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2 bg-black/35 rounded-xl p-2.5 border border-white/10">
          {[
            { label: lang === 'ar' ? 'السرعة' : 'Speed', val: activeChar.stats.speed, color: '#10b981' },
            { label: lang === 'ar' ? 'القفز' : 'Jump', val: activeChar.stats.jump, color: '#38bdf8' },
            { label: lang === 'ar' ? 'القدرة' : 'Power', val: activeChar.stats.power, color: '#f59e0b' },
          ].map((st) => (
            <div key={st.label}>
              <div className="flex justify-between text-[11px] font-bold text-white/90 mb-1">
                <span>{st.label}</span>
                <span className="tabular-nums">{st.val}/10</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${st.val * 10}%`, backgroundColor: st.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const OutfitsModal: React.FC<SharedModalProps> = ({
  profile,
  onClose,
  onSelectOutfit,
  onBuyOutfit,
  onSelectShoes,
  onBuyShoes,
}) => {
  const lang = profile.settings.language;
  const [tab, setTab] = useState<'outfits' | 'shoes'>('outfits');
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:p-5 flex justify-center pointer-events-none">
      <div className="w-full max-w-2xl rounded-2xl bg-[#051a13]/95 border-2 border-emerald-500/60 shadow-2xl p-4 pointer-events-auto max-h-[58vh] flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab('outfits')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                tab === 'outfits' ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/75'
              }`}
            >
              {lang === 'ar' ? 'الملابس والأثواب' : 'Outfits'}
            </button>
            <button
              onClick={() => setTab('shoes')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                tab === 'shoes' ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/75'
              }`}
            >
              {lang === 'ar' ? 'الأحذية الرياضية' : 'Sneakers'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/40 border border-amber-400/50 text-amber-300 text-xs font-bold tabular-nums">
              <Coins className="w-3.5 h-3.5" />
              {profile.coins.toLocaleString()}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`mb-2 px-3 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
              feedback.error
                ? 'bg-red-900/80 border border-red-400 text-red-100'
                : 'bg-emerald-800/80 border border-emerald-400 text-emerald-100'
            }`}
          >
            {feedback.error && <AlertCircle className="w-3.5 h-3.5" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-2 pr-1">
          {tab === 'outfits'
            ? OUTFITS.map((o) => {
                const owned =
                  profile.unlockedOutfits.includes(o.id) || (o.vipOnly && profile.isVip);
                const selected = profile.selectedOutfit === o.id;
                return (
                  <button
                    key={o.id}
                    onClick={() => {
                      if (owned) {
                        onSelectOutfit(o.id);
                        setFeedback(null);
                      } else {
                        const ok = onBuyOutfit(o.id, o.price);
                        setFeedback(
                          ok
                            ? { text: lang === 'ar' ? `تم شراء ${o.nameAr}` : `Bought ${o.nameEn}`, error: false }
                            : { text: lang === 'ar' ? 'الرصيد غير كافٍ' : 'Insufficient balance!', error: true },
                        );
                      }
                    }}
                    className={`flex flex-col items-start p-2.5 rounded-xl border-2 text-start transition-all cursor-pointer ${
                      selected
                        ? 'bg-emerald-700/60 border-amber-400'
                        : 'bg-white/5 border-white/15 hover:border-emerald-400/60'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-5 h-5 rounded-md border border-white/50"
                          style={{ backgroundColor: o.primaryColor }}
                        />
                        <span
                          className="w-3 h-5 rounded-md border border-white/40"
                          style={{ backgroundColor: o.accentColor }}
                        />
                      </div>
                      {o.vipOnly && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <span className="text-xs font-bold text-white leading-snug">
                      {lang === 'ar' ? o.nameAr : o.nameEn}
                    </span>
                    <span className="text-[10px] font-bold text-amber-300 mt-1">
                      {owned
                        ? selected
                          ? lang === 'ar'
                            ? 'مُجهّز'
                            : 'Equipped'
                          : lang === 'ar'
                            ? 'اختيار'
                            : 'Select'
                        : `${o.price.toLocaleString()} 🪙`}
                    </span>
                  </button>
                );
              })
            : SHOES.map((s) => {
                const owned = profile.unlockedShoes.includes(s.id);
                const selected = profile.selectedShoes === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      if (owned) {
                        onSelectShoes(s.id);
                        setFeedback(null);
                      } else {
                        const ok = onBuyShoes(s.id, s.price);
                        setFeedback(
                          ok
                            ? { text: lang === 'ar' ? `تم شراء ${s.nameAr}` : `Bought ${s.nameEn}`, error: false }
                            : { text: lang === 'ar' ? 'الرصيد غير كافٍ' : 'Insufficient balance!', error: true },
                        );
                      }
                    }}
                    className={`flex flex-col items-start p-2.5 rounded-xl border-2 text-start transition-all cursor-pointer ${
                      selected
                        ? 'bg-emerald-700/60 border-amber-400'
                        : 'bg-white/5 border-white/15 hover:border-emerald-400/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span
                        className="w-6 h-4 rounded border border-white/50"
                        style={{ backgroundColor: s.primaryColor }}
                      />
                      <span
                        className="w-6 h-2 rounded border border-white/40"
                        style={{ backgroundColor: s.soleColor }}
                      />
                    </div>
                    <span className="text-xs font-bold text-white leading-snug">
                      {lang === 'ar' ? s.nameAr : s.nameEn}
                    </span>
                    <span className="text-[10px] font-bold text-amber-300 mt-1">
                      {owned
                        ? selected
                          ? lang === 'ar'
                            ? 'مُجهّز'
                            : 'Equipped'
                          : lang === 'ar'
                            ? 'اختيار'
                            : 'Select'
                        : `${s.price.toLocaleString()} 🪙`}
                    </span>
                  </button>
                );
              })}
        </div>
      </div>
    </div>
  );
};

export const JeddahMapModal: React.FC<SharedModalProps> = ({
  profile,
  onClose,
  onSelectZone,
  onSelectWeather,
  onStartFromMap,
}) => {
  const lang = profile.settings.language;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-3 sm:p-5">
      <div className="w-full max-w-2xl rounded-2xl bg-[#051a13] border-2 border-emerald-500/60 shadow-2xl p-4 sm:p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-black text-white">
            {lang === 'ar' ? 'خريطة ومعالم مدينة جدة' : 'Jeddah City Map & Landmarks'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative w-full h-56 rounded-2xl overflow-hidden border-2 border-sky-400/50 bg-gradient-to-r from-sky-700 via-cyan-700 to-emerald-900 mb-4">
          <svg viewBox="0 0 400 200" className="absolute inset-0 w-full h-full">
            <path d="M0 0 L155 0 C140 50 185 95 160 140 C140 175 170 200 170 200 L0 200 Z" fill="#0369a1" />
            <path d="M155 0 C140 50 185 95 160 140 C140 175 170 200 170 200 L400 200 L400 0 Z" fill="#064e3b" />
            <path
              d="M110 72 Q220 40 250 65 T295 140 Q210 165 136 128 Z"
              fill="none"
              stroke="#facc15"
              strokeWidth="4"
              strokeDasharray="8 6"
            />
          </svg>

          {JEDDAH_ZONES.map((z) => {
            const active = profile.settings.startingZone === z.id;
            return (
              <button
                key={z.id}
                onClick={() => onSelectZone(z.id)}
                style={{ left: `${z.mapX}%`, top: `${z.mapY}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-2 text-xs font-extrabold shadow-lg transition-transform cursor-pointer ${
                  active
                    ? 'bg-emerald-500 border-amber-300 text-white scale-110'
                    : 'bg-[#04140e]/90 border-white/40 text-white hover:scale-105'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                <span>{lang === 'ar' ? z.nameAr : z.nameEn}</span>
              </button>
            );
          })}
        </div>

        <div className="mb-4">
          <div className="text-xs font-bold text-emerald-300 mb-2">
            {lang === 'ar' ? 'أجواء المدينة:' : 'City Atmosphere:'}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'day' as WeatherMode, ar: 'نهار مشمس', en: 'Sunny Day', icon: <Sun className="w-4 h-4 text-amber-300" /> },
              { id: 'night' as WeatherMode, ar: 'ليل جدة', en: 'Jeddah Night', icon: <Moon className="w-4 h-4 text-sky-300" /> },
              { id: 'rain' as WeatherMode, ar: 'أمطار جدة', en: 'Rainy Storm', icon: <CloudRain className="w-4 h-4 text-cyan-300" /> },
            ].map((w) => (
              <button
                key={w.id}
                onClick={() => onSelectWeather(w.id)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                  profile.settings.weather === w.id
                    ? 'bg-emerald-700/70 border-amber-400 text-white'
                    : 'bg-white/5 border-white/15 text-white/80'
                }`}
              >
                {w.icon}
                <span>{lang === 'ar' ? w.ar : w.en}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onStartFromMap}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-700 border-2 border-amber-300 text-white font-black text-base flex items-center justify-center gap-2 cursor-pointer hover:brightness-110"
        >
          <Play className="w-5 h-5 fill-white" />
          <span>{lang === 'ar' ? 'انطلق من هذه المنطقة' : 'Run This District'}</span>
        </button>
      </div>
    </div>
  );
};

export const PowerUpsModal: React.FC<SharedModalProps> = ({
  profile,
  onClose,
  onUpgradePowerUp,
}) => {
  const lang = profile.settings.language;
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-3 sm:p-5">
      <div className="w-full max-w-2xl rounded-2xl bg-[#051a13] border-2 border-emerald-500/60 shadow-2xl p-4 sm:p-5 max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-black text-white">
            {lang === 'ar' ? 'القدرات الخاصة والترقيات' : 'Special Power-Ups'}
          </h2>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-amber-400/50 text-amber-300 text-xs font-bold tabular-nums">
              {profile.coins.toLocaleString()} 🪙
            </span>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`mb-2.5 px-3 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
              feedback.error
                ? 'bg-red-900/80 border border-red-400 text-red-100'
                : 'bg-emerald-800/80 border border-emerald-400 text-emerald-100'
            }`}
          >
            {feedback.error && <AlertCircle className="w-3.5 h-3.5" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {POWERUPS.map((p) => {
            const lvl = profile.powerUpLevels[p.id] || 1;
            const maxLvl = 5;
            const cost = lvl < maxLvl ? p.upgradeCosts[lvl - 1] : 0;
            const canAfford = profile.coins >= cost;
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between p-3 rounded-xl bg-white/5 border border-white/15"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-sm text-white">
                      {lang === 'ar' ? p.nameAr : p.nameEn}
                    </span>
                    <span
                      className="text-[11px] font-black px-2 py-0.5 rounded-md text-[#04140e]"
                      style={{ backgroundColor: p.color }}
                    >
                      Lv.{lvl}/{maxLvl}
                    </span>
                  </div>
                  <p className="text-xs text-white/75 mb-2">
                    {lang === 'ar' ? p.descAr : p.descEn}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <span className="text-[11px] text-emerald-300 font-bold tabular-nums">
                    {p.baseDuration + (lvl - 1) * 2}s
                  </span>
                  {lvl < maxLvl ? (
                    <button
                      onClick={() => {
                        const ok = onUpgradePowerUp(p.id);
                        setFeedback(
                          ok
                            ? {
                                text: lang === 'ar' ? `تمت ترقية ${p.nameAr}!` : `Upgraded ${p.nameEn}!`,
                                error: false,
                              }
                            : {
                                text: lang === 'ar' ? 'الرصيد غير كافٍ' : 'Insufficient balance!',
                                error: true,
                              },
                        );
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                        canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                          : 'bg-white/15 text-white/80 hover:bg-red-500/40'
                      }`}
                    >
                      {lang === 'ar' ? `ترقية ${cost} 🪙` : `Upgrade ${cost} 🪙`}
                    </button>
                  ) : (
                    <span className="text-xs font-black text-emerald-400">
                      {lang === 'ar' ? 'الحد الأقصى' : 'MAXED'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ShopModal: React.FC<SharedModalProps> = ({
  profile,
  initialShopTab = 'characters',
  onClose,
  onSelectCharacter,
  onBuyCharacter,
  onSelectOutfit,
  onBuyOutfit,
  onSelectShoes,
  onBuyShoes,
  onSelectRide,
  onBuyRide,
  onSelectMove,
  onBuyMove,
  onBuyRareItem,
  onBuyVipWithBalance,
  onGrantCoins,
}) => {
  const lang = profile.settings.language;
  const [tab, setTab] = useState<ShopTabId>(initialShopTab);
  const [adTimer, setAdTimer] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    setTab(initialShopTab);
  }, [initialShopTab]);

  useEffect(() => {
    if (adTimer === null) return;
    if (adTimer <= 0) {
      setAdTimer(null);
      onGrantCoins(250, 'ad_reward');
      setNotice({
        text: lang === 'ar' ? 'تمت إضافة +250 عملة ذهبية إلى رصيدك!' : 'Added +250 Gold Coins!',
        isError: false,
      });
      return;
    }
    const id = window.setTimeout(() => setAdTimer((t) => (t !== null ? t - 1 : null)), 1000);
    return () => window.clearTimeout(id);
  }, [adTimer, lang, onGrantCoins]);

  const showInsufficient = () => {
    setNotice({
      text: lang === 'ar' ? 'الرصيد غير كافٍ' : 'Insufficient balance!',
      isError: true,
    });
  };

  const tabs: { id: ShopTabId; ar: string; en: string; icon: React.ReactNode }[] = [
    { id: 'characters', ar: 'الشخصيات', en: 'Characters', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'outfits', ar: 'الملابس', en: 'Outfits', icon: <Shirt className="w-3.5 h-3.5" /> },
    { id: 'rides', ar: 'الدراجات والألواح', en: 'Bikes & Boards', icon: <Bike className="w-3.5 h-3.5" /> },
    { id: 'moves', ar: 'الحركات الخاصة', en: 'Special Moves', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'rare_vip', ar: 'النوادر و VIP', en: 'Rare & VIP', icon: <Crown className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2.5 sm:p-5">
      <div className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#07261c] to-[#04140e] border-2 border-amber-400/70 shadow-2xl p-3.5 sm:p-5 max-h-[90vh] flex flex-col">
        {/* Header with Real Coins & Gems Balances */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 border border-amber-200 flex items-center justify-center shadow">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                {lang === 'ar' ? 'متجر جدة المتكامل' : 'Jeddah Official Shop'}
              </h2>
              <p className="text-[10px] sm:text-xs text-emerald-300">
                {lang === 'ar'
                  ? 'اشترِ بالعملات أو الجواهر مع الحفظ التلقائي'
                  : 'Purchase with Coins & Gems · Auto-saved locally'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/45 border border-amber-400/60 text-amber-300 text-xs font-black tabular-nums">
              <Coins className="w-3.5 h-3.5" />
              {profile.coins.toLocaleString()}
            </span>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/45 border border-cyan-400/60 text-cyan-200 text-xs font-black tabular-nums">
              <Gem className="w-3.5 h-3.5" />
              {profile.gems.toLocaleString()}
            </span>
            <button
              onClick={onClose}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 5 Section Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 mb-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id);
                setNotice(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                tab === t.id
                  ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-[#04140e] shadow-md border border-yellow-100'
                  : 'bg-white/10 hover:bg-white/15 text-white border border-white/10'
              }`}
            >
              {t.icon}
              <span className="truncate">{lang === 'ar' ? t.ar : t.en}</span>
            </button>
          ))}
        </div>

        {/* Purchase / Insufficient Balance Feedback */}
        {notice && (
          <div
            role="status"
            className={`mb-3 px-3 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow ${
              notice.isError
                ? 'bg-red-900/90 border-2 border-red-400 text-white'
                : 'bg-emerald-800/90 border-2 border-amber-300 text-amber-100'
            }`}
          >
            {notice.isError ? (
              <AlertCircle className="w-4 h-4 text-red-200 shrink-0" />
            ) : (
              <Check className="w-4 h-4 text-emerald-200 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Section Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3">
          {/* 1. CHARACTERS */}
          {tab === 'characters' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CHARACTERS.map((char) => {
                const owned =
                  profile.unlockedCharacters.includes(char.id) ||
                  (char.vipOnly && profile.isVip);
                const equipped = profile.selectedCharacter === char.id;
                return (
                  <div
                    key={char.id}
                    className={`flex flex-col justify-between p-3 rounded-2xl border-2 ${
                      equipped
                        ? 'bg-emerald-800/50 border-amber-400'
                        : 'bg-white/5 border-white/15'
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-2.5">
                      <div
                        className="w-12 h-12 rounded-2xl border-2 border-white/50 flex items-center justify-center font-game font-black text-lg text-white shrink-0 shadow"
                        style={{ backgroundColor: char.skinColor }}
                      >
                        {(lang === 'ar' ? char.nameAr : char.nameEn).slice(0, 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-black text-sm text-white truncate">
                            {lang === 'ar' ? char.nameAr : char.nameEn}
                          </span>
                          <span className="text-[10px] font-bold text-amber-300">
                            {lang === 'ar' ? char.titleAr : char.titleEn}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 text-[10px] font-bold text-sky-200 tabular-nums">
                          <span>{lang === 'ar' ? 'السرعة' : 'SPD'} {char.stats.speed}</span>
                          <span>·</span>
                          <span>{lang === 'ar' ? 'القفز' : 'JMP'} {char.stats.jump}</span>
                          <span>·</span>
                          <span>{lang === 'ar' ? 'القدرة' : 'PWR'} {char.stats.power}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (owned) {
                          onSelectCharacter(char.id);
                          setNotice({
                            text: lang === 'ar' ? `تم تجهيز الشخصية: ${char.nameAr}` : `Equipped: ${char.nameEn}`,
                            isError: false,
                          });
                        } else {
                          const ok = onBuyCharacter(char.id, char.price);
                          if (ok) {
                            setNotice({
                              text: lang === 'ar' ? `تم شراء ${char.nameAr} وخصم ${char.price.toLocaleString()} عملة!` : `Purchased ${char.nameEn}!`,
                              isError: false,
                            });
                          } else {
                            showInsufficient();
                          }
                        }
                      }}
                      className={`w-full py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                        equipped
                          ? 'bg-emerald-500 text-[#04140e] border border-emerald-200'
                          : owned
                            ? 'bg-sky-600 hover:bg-sky-500 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                      }`}
                    >
                      {equipped
                        ? lang === 'ar'
                          ? 'مُجهّز ✓'
                          : 'Equipped ✓'
                        : owned
                          ? lang === 'ar'
                            ? 'اختيار'
                            : 'Select'
                          : lang === 'ar'
                            ? `شراء (${char.price.toLocaleString()} 🪙)`
                            : `Buy (${char.price.toLocaleString()} 🪙)`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. OUTFITS & SNEAKERS */}
          {tab === 'outfits' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-black text-amber-300 mb-2">
                  {lang === 'ar' ? 'التيشيرتات والأزياء السعودية (تظهر على اللاعب)' : 'Outfits & Streetwear (Rendered Live in 3D)'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {OUTFITS.map((o) => {
                    const owned =
                      profile.unlockedOutfits.includes(o.id) || (o.vipOnly && profile.isVip);
                    const equipped = profile.selectedOutfit === o.id;
                    return (
                      <div
                        key={o.id}
                        className={`flex flex-col justify-between p-2.5 rounded-2xl border-2 ${
                          equipped
                            ? 'bg-emerald-800/50 border-amber-400'
                            : 'bg-white/5 border-white/15'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-6 h-6 rounded-lg border border-white/50"
                                style={{ backgroundColor: o.primaryColor }}
                              />
                              <span
                                className="w-3.5 h-6 rounded-lg border border-white/40"
                                style={{ backgroundColor: o.accentColor }}
                              />
                            </div>
                            {o.vipOnly && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                          </div>
                          <div className="text-xs font-bold text-white mb-2">
                            {lang === 'ar' ? o.nameAr : o.nameEn}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (owned) {
                              onSelectOutfit(o.id);
                              setNotice({
                                text: lang === 'ar' ? `تم ارتداء: ${o.nameAr}` : `Equipped: ${o.nameEn}`,
                                isError: false,
                              });
                            } else {
                              const ok = onBuyOutfit(o.id, o.price);
                              if (ok) {
                                setNotice({
                                  text: lang === 'ar' ? `تم شراء وارتداء ${o.nameAr}!` : `Bought & equipped ${o.nameEn}!`,
                                  isError: false,
                                });
                              } else {
                                showInsufficient();
                              }
                            }
                          }}
                          className={`w-full py-1.5 rounded-xl text-[11px] font-black cursor-pointer ${
                            equipped
                              ? 'bg-emerald-500 text-[#04140e]'
                              : owned
                                ? 'bg-sky-600 hover:bg-sky-500 text-white'
                                : 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                          }`}
                        >
                          {equipped
                            ? lang === 'ar'
                              ? 'مُجهّز ✓'
                              : 'Equipped ✓'
                            : owned
                              ? lang === 'ar'
                                ? 'اختيار'
                                : 'Select'
                              : `${o.price.toLocaleString()} 🪙`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-black text-sky-300 mb-2">
                  {lang === 'ar' ? 'الأحذية الرياضية' : 'Running Sneakers'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SHOES.map((s) => {
                    const owned = profile.unlockedShoes.includes(s.id);
                    const equipped = profile.selectedShoes === s.id;
                    return (
                      <div
                        key={s.id}
                        className={`flex flex-col justify-between p-2.5 rounded-2xl border-2 ${
                          equipped
                            ? 'bg-emerald-800/50 border-amber-400'
                            : 'bg-white/5 border-white/15'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span
                              className="w-6 h-4 rounded border border-white/50"
                              style={{ backgroundColor: s.primaryColor }}
                            />
                            <span
                              className="w-6 h-2 rounded border border-white/40"
                              style={{ backgroundColor: s.soleColor }}
                            />
                          </div>
                          <div className="text-xs font-bold text-white mb-2">
                            {lang === 'ar' ? s.nameAr : s.nameEn}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (owned) {
                              onSelectShoes(s.id);
                              setNotice({
                                text: lang === 'ar' ? `تم تجهيز الحذاء: ${s.nameAr}` : `Equipped: ${s.nameEn}`,
                                isError: false,
                              });
                            } else {
                              const ok = onBuyShoes(s.id, s.price);
                              if (ok) {
                                setNotice({
                                  text: lang === 'ar' ? `تم شراء ${s.nameAr}!` : `Bought ${s.nameEn}!`,
                                  isError: false,
                                });
                              } else {
                                showInsufficient();
                              }
                            }
                          }}
                          className={`w-full py-1.5 rounded-xl text-[11px] font-black cursor-pointer ${
                            equipped
                              ? 'bg-emerald-500 text-[#04140e]'
                              : owned
                                ? 'bg-sky-600 hover:bg-sky-500 text-white'
                                : 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                          }`}
                        >
                          {equipped
                            ? lang === 'ar'
                              ? 'مُجهّز ✓'
                              : 'Equipped ✓'
                            : owned
                              ? lang === 'ar'
                                ? 'اختيار'
                                : 'Select'
                              : `${s.price.toLocaleString()} 🪙`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. HOVERBOARDS & BIKES */}
          {tab === 'rides' && (
            <div className="space-y-3">
              <div className="px-3 py-2 rounded-xl bg-sky-950/75 border border-sky-400/50 text-xs font-bold text-sky-200 text-center">
                {lang === 'ar'
                  ? '💡 اضغط مرتين (Double Tap) على الشاشة أثناء الجري لتفعيل اللوح الطائر أو الدراجة وحمايتك من الاصطدام!'
                  : '💡 Double-Tap the screen while running to deploy your Hoverboard or Bike shield!'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {RIDE_GEAR.map((ride) => {
                  const owned = profile.unlockedRides.includes(ride.id);
                  const equipped = profile.selectedRide === ride.id;
                  const currencyIcon = ride.currency === 'gems' ? '💎' : '🪙';

                  return (
                    <div
                      key={ride.id}
                      className={`flex flex-col justify-between p-3 rounded-2xl border-2 ${
                        equipped
                          ? 'bg-emerald-800/50 border-amber-400'
                          : 'bg-white/5 border-white/15'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-black text-sm text-white">
                            {lang === 'ar' ? ride.nameAr : ride.nameEn}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded-lg text-[10px] font-black text-[#04140e]"
                            style={{ backgroundColor: ride.accentColor }}
                          >
                            {ride.duration}s {lang === 'ar' ? 'حماية' : 'Shield'}
                          </span>
                        </div>
                        <p className="text-xs text-white/75 mb-3">
                          {lang === 'ar' ? ride.descAr : ride.descEn}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          if (owned) {
                            onSelectRide(ride.id);
                            setNotice({
                              text: lang === 'ar' ? `تم تجهيز: ${ride.nameAr}` : `Equipped: ${ride.nameEn}`,
                              isError: false,
                            });
                          } else {
                            const ok = onBuyRide(ride.id, ride.price, ride.currency);
                            if (ok) {
                              setNotice({
                                text: lang === 'ar' ? `تم شراء وتجهيز ${ride.nameAr}!` : `Purchased & equipped ${ride.nameEn}!`,
                                isError: false,
                              });
                            } else {
                              showInsufficient();
                            }
                          }
                        }}
                        className={`w-full py-2 rounded-xl text-xs font-black cursor-pointer ${
                          equipped
                            ? 'bg-emerald-500 text-[#04140e]'
                            : owned
                              ? 'bg-sky-600 hover:bg-sky-500 text-white'
                              : 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                        }`}
                      >
                        {equipped
                          ? lang === 'ar'
                            ? 'مُجهّز ✓'
                            : 'Equipped ✓'
                          : owned
                            ? lang === 'ar'
                              ? 'اختيار'
                              : 'Select'
                            : lang === 'ar'
                              ? `شراء (${ride.price.toLocaleString()} ${currencyIcon})`
                              : `Buy (${ride.price.toLocaleString()} ${currencyIcon})`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. SPECIAL MOVES */}
          {tab === 'moves' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SPECIAL_MOVES.map((mv) => {
                const owned = profile.unlockedMoves.includes(mv.id);
                const equipped = profile.selectedMove === mv.id;
                const currencyIcon = mv.currency === 'gems' ? '💎' : '🪙';

                return (
                  <div
                    key={mv.id}
                    className={`flex flex-col justify-between p-3 rounded-2xl border-2 ${
                      equipped
                        ? 'bg-emerald-800/50 border-amber-400'
                        : 'bg-white/5 border-white/15'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-black text-sm text-white">
                          {lang === 'ar' ? mv.nameAr : mv.nameEn}
                        </span>
                        {mv.scoreBonusMult > 0 && (
                          <span
                            className="px-2 py-0.5 rounded-lg text-[10px] font-black text-white"
                            style={{ backgroundColor: mv.badgeColor }}
                          >
                            +{mv.scoreBonusMult}x {lang === 'ar' ? 'نقاط' : 'Score'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/75 mb-3">
                        {lang === 'ar' ? mv.descAr : mv.descEn}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        if (owned) {
                          onSelectMove(mv.id);
                          setNotice({
                            text: lang === 'ar' ? `تم تفعيل الحركة: ${mv.nameAr}` : `Equipped: ${mv.nameEn}`,
                            isError: false,
                          });
                        } else {
                          const ok = onBuyMove(mv.id, mv.price, mv.currency);
                          if (ok) {
                            setNotice({
                              text: lang === 'ar' ? `تم شراء وتفعيل ${mv.nameAr}!` : `Bought & equipped ${mv.nameEn}!`,
                              isError: false,
                            });
                          } else {
                            showInsufficient();
                          }
                        }
                      }}
                      className={`w-full py-2 rounded-xl text-xs font-black cursor-pointer ${
                        equipped
                          ? 'bg-emerald-500 text-[#04140e]'
                          : owned
                            ? 'bg-sky-600 hover:bg-sky-500 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                      }`}
                    >
                      {equipped
                        ? lang === 'ar'
                          ? 'مُجهّز ✓'
                          : 'Equipped ✓'
                        : owned
                          ? lang === 'ar'
                            ? 'اختيار'
                            : 'Select'
                          : lang === 'ar'
                            ? `شراء (${mv.price.toLocaleString()} ${currencyIcon})`
                            : `Buy (${mv.price.toLocaleString()} ${currencyIcon})`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* 5. RARE ITEMS & ROYAL VIP */}
          {tab === 'rare_vip' && (
            <div className="space-y-3">
              {/* Royal VIP Subscription Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950 via-[#0e1b34] to-amber-950/70 border-2 border-amber-400 text-center shadow-lg">
                <Crown className="w-11 h-11 text-amber-300 mx-auto mb-1.5" />
                <h3 className="text-lg font-black text-amber-300 mb-1.5">
                  {lang === 'ar' ? 'الاشتراك الملكي VIP' : 'ROYAL VIP MEMBERSHIP'}
                </h3>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-white/90 mb-3">
                  <span>✓ {lang === 'ar' ? 'مضاعفة العملات 2x دائماً' : 'Permanent 2x Coins'}</span>
                  <span>✓ {lang === 'ar' ? 'فتح الشخصيات والملابس الحصرية' : 'Exclusive VIP Outfits'}</span>
                  <span>✓ {lang === 'ar' ? '+1,000 عملة فورية' : '+1,000 Bonus Coins'}</span>
                </div>

                {profile.isVip ? (
                  <div className="py-2.5 rounded-xl bg-emerald-600 text-white font-black text-xs">
                    {lang === 'ar' ? 'العضوية الملكية VIP مُفعّلة ✓' : 'ROYAL VIP ACTIVE ✓'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        const ok = onBuyVipWithBalance(3500, 'coins');
                        if (ok) {
                          setNotice({
                            text: lang === 'ar' ? 'تم تفعيل الاشتراك الملكي VIP!' : 'Royal VIP Activated!',
                            isError: false,
                          });
                        } else {
                          showInsufficient();
                        }
                      }}
                      className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#04140e] font-black text-xs cursor-pointer"
                    >
                      {lang === 'ar' ? 'تفعيل VIP (3,500 🪙)' : 'Activate VIP (3,500 🪙)'}
                    </button>
                    <button
                      onClick={() => {
                        const ok = onBuyVipWithBalance(150, 'gems');
                        if (ok) {
                          setNotice({
                            text: lang === 'ar' ? 'تم تفعيل الاشتراك الملكي VIP!' : 'Royal VIP Activated!',
                            isError: false,
                          });
                        } else {
                          showInsufficient();
                        }
                      }}
                      className="py-2.5 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#04140e] font-black text-xs cursor-pointer"
                    >
                      {lang === 'ar' ? 'تفعيل VIP (150 💎)' : 'Activate VIP (150 💎)'}
                    </button>
                  </div>
                )}
              </div>

              {/* Rare Items & Chests */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {RARE_ITEMS.map((item) => {
                  const ownedRelic =
                    item.kind === 'relic' && profile.unlockedRareItems.includes(item.id);
                  const currencyIcon = item.currency === 'gems' ? '💎' : '🪙';

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between p-3 rounded-2xl bg-white/5 border border-amber-400/35"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <Gift className="w-6 h-6" style={{ color: item.accentColor }} />
                          <span className="text-[10px] font-black text-amber-300">
                            {item.kind === 'relic'
                              ? lang === 'ar'
                                ? 'نادر'
                                : 'RELIC'
                              : lang === 'ar'
                                ? 'صندوق'
                                : 'CHEST'}
                          </span>
                        </div>
                        <div className="text-xs font-black text-white mb-1">
                          {lang === 'ar' ? item.nameAr : item.nameEn}
                        </div>
                        <p className="text-[11px] text-white/75 mb-3">
                          {lang === 'ar' ? item.descAr : item.descEn}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          if (ownedRelic) return;
                          const res = onBuyRareItem(item.id, item.price, item.currency);
                          if (res.ok) {
                            setNotice({
                              text:
                                (lang === 'ar' ? res.rewardTextAr : res.rewardTextEn) ||
                                (lang === 'ar' ? 'تمت عملية الشراء بنجاح!' : 'Purchase complete!'),
                              isError: false,
                            });
                          } else {
                            showInsufficient();
                          }
                        }}
                        className={`w-full py-2 rounded-xl text-xs font-black cursor-pointer ${
                          ownedRelic
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                        }`}
                      >
                        {ownedRelic
                          ? lang === 'ar'
                            ? 'مُجهّز ✓'
                            : 'Equipped ✓'
                          : lang === 'ar'
                            ? `شراء (${item.price.toLocaleString()} ${currencyIcon})`
                            : `Buy (${item.price.toLocaleString()} ${currencyIcon})`}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Free Reward Ad for extra coins */}
              <button
                onClick={() => adTimer === null && setAdTimer(3)}
                disabled={adTimer !== null}
                className="w-full py-2.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-400/50 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Video className="w-4 h-4 text-amber-300" />
                <span>
                  {adTimer !== null
                    ? lang === 'ar'
                      ? `جاري إضافة العملات... ${adTimer}ث`
                      : `Loading reward... ${adTimer}s`
                    : lang === 'ar'
                      ? 'مشاهدة إعلان مجاني (+250 عملة ذهبية)'
                      : 'Watch Free Reward Ad (+250 Gold Coins)'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const MissionsModal: React.FC<SharedModalProps> = ({
  profile,
  onClose,
  onClaimMission,
  onClaimDaily,
}) => {
  const lang = profile.settings.language;
  const todayStr = new Date().toISOString().slice(0, 10);
  const dailyAvailable = profile.lastDailyClaim !== todayStr;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-3 sm:p-5">
      <div className="w-full max-w-xl rounded-2xl bg-[#051a13] border-2 border-emerald-500/60 shadow-2xl p-4 sm:p-5 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-black text-white">
            {lang === 'ar' ? 'المهام والجوائز اليومية' : 'Missions & Daily Rewards'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-900/90 to-amber-900/60 border border-amber-400/50 mb-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-7 h-7 text-amber-300" />
            <div>
              <div className="text-sm font-black text-white">
                {lang === 'ar' ? `مكافأة اليوم #${(profile.dailyClaimDay % 7) + 1}` : `Daily Gift Day #${(profile.dailyClaimDay % 7) + 1}`}
              </div>
              <div className="text-xs text-amber-200">+350 🪙</div>
            </div>
          </div>
          <button
            onClick={onClaimDaily}
            disabled={!dailyAvailable}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
              dailyAvailable
                ? 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                : 'bg-white/10 text-white/40 cursor-not-allowed'
            }`}
          >
            {dailyAvailable
              ? lang === 'ar'
                ? 'استلام'
                : 'Claim'
              : lang === 'ar'
                ? 'تم الاستلام'
                : 'Claimed'}
          </button>
        </div>

        <div className="space-y-2.5">
          {MISSIONS.map((m) => {
            const st = profile.missions[m.id] || { progress: 0, claimed: false };
            const pct = Math.min(100, (st.progress / m.target) * 100);
            const done = st.progress >= m.target;
            return (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-white/5 border border-white/15 flex items-center justify-between gap-3"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-700 text-white">
                      {m.type === 'daily'
                        ? lang === 'ar'
                          ? 'يومية'
                          : 'DAILY'
                        : lang === 'ar'
                          ? 'أسبوعية'
                          : 'WEEKLY'}
                    </span>
                    <span className="text-xs font-bold text-white">
                      {lang === 'ar' ? m.titleAr : m.titleEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-black/45 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[11px] text-white/80 tabular-nums">
                      {Math.min(st.progress, m.target)}/{m.target}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onClaimMission(m.id)}
                  disabled={!done || st.claimed}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer ${
                    st.claimed
                      ? 'bg-emerald-900/60 text-emerald-300'
                      : done
                        ? 'bg-amber-500 hover:bg-amber-400 text-[#04140e]'
                        : 'bg-white/10 text-white/50 cursor-not-allowed'
                  }`}
                >
                  {st.claimed ? <Check className="w-3.5 h-3.5" /> : `+${m.rewardCoins} 🪙`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
