/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { HomeOverlay, type ActiveModal } from './components/HomeOverlay';
import { HudOverlay } from './components/HudOverlay';
import {
  CharactersModal,
  JeddahMapModal,
  MissionsModal,
  OutfitsModal,
  PowerUpsModal,
  ShopModal,
} from './components/ShopAndCustomizeModals';
import {
  AccountModal,
  ErrorBoundary,
  GameOverModal,
  LeaderboardModal,
  PauseModal,
  SettingsModal,
} from './components/SocialAndSettingsModals';
import {
  fetchGlobalLeaderboard,
  loadCloudProfile,
  logoutAccount,
  saveCloudProfile,
  signInFacebook,
  signInGoogle,
  submitCloudLeaderboard,
  subscribeAuth,
} from './firebase/client';
import { gameAudio } from './game/audio';
import { JeddahRunEngine } from './game/engine';
import {
  CHARACTERS,
  DEFAULT_PROFILE,
  MISSIONS,
  OUTFITS,
  POWERUPS,
  RARE_ITEMS,
  SEED_LEADERBOARD,
  type CharacterId,
  type JeddahZoneId,
  type LeaderboardEntry,
  type OutfitId,
  type PlayerProfile,
  type PowerUpType,
  type RideGearId,
  type RunEndSummary,
  type RunHudState,
  type ShoeId,
  type SpecialMoveId,
  type WeatherMode,
} from './game/types';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';

const STORAGE_KEY = 'jeddah_run_3d_profile_v1';

function loadLocalProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      gems: typeof parsed.gems === 'number' ? parsed.gems : DEFAULT_PROFILE.gems,
      selectedRide: parsed.selectedRide || DEFAULT_PROFILE.selectedRide,
      selectedMove: parsed.selectedMove || DEFAULT_PROFILE.selectedMove,
      unlockedRides: Array.isArray(parsed.unlockedRides) && parsed.unlockedRides.length > 0
        ? parsed.unlockedRides
        : DEFAULT_PROFILE.unlockedRides,
      unlockedMoves: Array.isArray(parsed.unlockedMoves) && parsed.unlockedMoves.length > 0
        ? parsed.unlockedMoves
        : DEFAULT_PROFILE.unlockedMoves,
      unlockedRareItems: Array.isArray(parsed.unlockedRareItems)
        ? parsed.unlockedRareItems
        : DEFAULT_PROFILE.unlockedRareItems,
      displayName:
        parsed.isGuest && (!parsed.displayName || parsed.displayName === 'ضيف جدة' || parsed.displayName === 'Jeddah Guest')
          ? 'Player 001'
          : parsed.displayName || DEFAULT_PROFILE.displayName,
      powerUpLevels: { ...DEFAULT_PROFILE.powerUpLevels, ...(parsed.powerUpLevels || {}) },
      settings: { ...DEFAULT_PROFILE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<JeddahRunEngine | null>(null);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadLocalProfile());
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [screen, setScreen] = useState<'home' | 'playing' | 'paused' | 'gameover'>('home');
  const screenRef = useRef(screen);
  screenRef.current = screen;

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [authStatusMsg, setAuthStatusMsg] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(SEED_LEADERBOARD);
  const [runSummary, setRunSummary] = useState<RunEndSummary | null>(null);
  const [hud, setHud] = useState<RunHudState>({
    score: 0,
    coins: 0,
    distance: 0,
    multiplier: 1,
    speedKmh: 68,
    zone: profile.settings.startingZone,
    activePowerUps: [],
    activeRideRemaining: 0,
    activeRideDuration: 12,
    activeRideKind: null,
    rideCooldown: 0,
    chaserProximity: 0.25,
  });

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Persist locally on every profile update
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
    document.documentElement.lang = profile.settings.language;
    document.documentElement.dir = profile.settings.language === 'ar' ? 'rtl' : 'ltr';
    gameAudio.setSettings(profile.settings.musicEnabled, profile.settings.sfxEnabled);
    engineRef.current?.updateConfig({
      character: profile.selectedCharacter,
      outfit: profile.selectedOutfit,
      shoes: profile.selectedShoes,
      ride: profile.selectedRide,
      specialMove: profile.selectedMove,
      weather: profile.settings.weather,
      quality: profile.settings.quality,
      startingZone: profile.settings.startingZone,
      isVip: profile.isVip,
      powerUpLevels: profile.powerUpLevels,
    });
  }, [profile]);

  // Helper to update profile + sync cloud if signed in
  const commitProfile = useCallback(
    (updater: (prev: PlayerProfile) => PlayerProfile) => {
      setProfile((prev) => {
        const next = updater(prev);
        if (firebaseUser && !next.isGuest) {
          saveCloudProfile(firebaseUser, next).catch(() => {});
        }
        return next;
      });
    },
    [firebaseUser],
  );

  // Firebase Auth subscription
  useEffect(() => {
    const unsub = subscribeAuth(async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const cloud = await loadCloudProfile(user);
          setProfile((prev) => {
            const merged: PlayerProfile = {
              ...prev,
              uid: user.uid,
              displayName: cloud?.displayName || user.displayName || prev.displayName,
              isGuest: false,
              provider: 'google',
              coins: Math.max(prev.coins, cloud?.coins ?? 0),
              highScore: Math.max(prev.highScore, cloud?.highScore ?? 0),
              totalRuns: Math.max(prev.totalRuns, cloud?.totalRuns ?? 0),
              selectedCharacter: cloud?.selectedCharacter || prev.selectedCharacter,
              selectedOutfit: cloud?.selectedOutfit || prev.selectedOutfit,
              selectedShoes: cloud?.selectedShoes || prev.selectedShoes,
              unlockedCharacters: Array.from(
                new Set([...prev.unlockedCharacters, ...(cloud?.unlockedCharacters || [])]),
              ),
              unlockedOutfits: Array.from(
                new Set([...prev.unlockedOutfits, ...(cloud?.unlockedOutfits || [])]),
              ),
              unlockedShoes: Array.from(
                new Set([...prev.unlockedShoes, ...(cloud?.unlockedShoes || [])]),
              ),
              isVip: prev.isVip || Boolean(cloud?.isVip),
            };
            saveCloudProfile(user, merged).catch(() => {});
            return merged;
          });
        } catch {
          // Offline or initial profile creation pending
        }
      }
    });
    return () => unsub();
  }, []);

  // Load Global Leaderboard on startup & when leaderboard modal opens
  useEffect(() => {
    if (isOnline) {
      fetchGlobalLeaderboard().then(setLeaderboard).catch(() => {});
    }
  }, [isOnline, activeModal]);

  // Mount Three.js Engine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new JeddahRunEngine(mount, {
      onHudUpdate: (nextHud) => setHud(nextHud),
      onMissionDelta: (delta) => {
        setProfile((prev) => {
          const nextMissions = { ...prev.missions };
          for (const m of MISSIONS) {
            const cur = nextMissions[m.id] || { progress: 0, claimed: false };
            const inc =
              m.metric === 'coins'
                ? delta.coins || 0
                : m.metric === 'jumps'
                  ? delta.jumps || 0
                  : m.metric === 'slides'
                    ? delta.slides || 0
                    : m.metric === 'powerups'
                      ? delta.powerups || 0
                      : delta.distance || 0;
            if (inc > 0) {
              nextMissions[m.id] = { ...cur, progress: cur.progress + inc };
            }
          }
          return { ...prev, missions: nextMissions };
        });
      },
      onPauseToggle: () => {
        if (screenRef.current === 'playing') {
          engineRef.current?.pauseRun();
          setScreen('paused');
        } else if (screenRef.current === 'paused') {
          engineRef.current?.resumeRun();
          setScreen('playing');
        }
      },
      onGameOver: (summary) => {
        const curProfile = profileRef.current;
        const isNewBest = summary.score > curProfile.highScore;
        setRunSummary({ ...summary, isNewHighScore: isNewBest });
        setScreen('gameover');

        setProfile((prev) => {
          const next: PlayerProfile = {
            ...prev,
            coins: prev.coins + summary.coins,
            highScore: Math.max(prev.highScore, summary.score),
            totalRuns: prev.totalRuns + 1,
          };
          if (firebaseUser && !next.isGuest) {
            saveCloudProfile(firebaseUser, next).catch(() => {});
            submitCloudLeaderboard(firebaseUser, next, summary.score, next.coins).catch(() => {});
          }
          return next;
        });
      },
    });

    engine.updateConfig({
      character: profileRef.current.selectedCharacter,
      outfit: profileRef.current.selectedOutfit,
      shoes: profileRef.current.selectedShoes,
      ride: profileRef.current.selectedRide,
      specialMove: profileRef.current.selectedMove,
      weather: profileRef.current.settings.weather,
      quality: profileRef.current.settings.quality,
      startingZone: profileRef.current.settings.startingZone,
      isVip: profileRef.current.isVip,
      powerUpLevels: profileRef.current.powerUpLevels,
    });
    engine.setMode('menu');
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Switch engine showcase mode when opening Characters or Outfits
  useEffect(() => {
    if (screen === 'home') {
      engineRef.current?.setMode(
        activeModal === 'characters' || activeModal === 'outfits' ? 'customize' : 'menu',
      );
    }
  }, [screen, activeModal]);

  const startPlay = useCallback(() => {
    gameAudio.playUiClick();
    setActiveModal(null);
    setRunSummary(null);
    setScreen('playing');
    engineRef.current?.startNewRun();
  }, []);

  // Keyboard Enter/Space to start on Title Screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screenRef.current === 'home' && !activeModal && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        startPlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, startPlay]);

  const handleGoogleLogin = async () => {
    gameAudio.playUiClick();
    setAuthStatusMsg(null);
    try {
      await signInGoogle();
      setActiveModal(null);
    } catch (err) {
      setAuthStatusMsg(
        err instanceof Error ? err.message : 'Google Sign-In failed. You can continue as Guest.',
      );
    }
  };

  const handleFacebookLogin = async () => {
    gameAudio.playUiClick();
    setAuthStatusMsg(null);
    try {
      await signInFacebook();
      setActiveModal(null);
    } catch {
      setAuthStatusMsg(
        profile.settings.language === 'ar'
          ? 'لتفعيل تسجيل الدخول بـ Facebook، أضف App ID في لوحة Firebase Console > Authentication > Sign-in method. يمكنك استخدام Google أو اللعب كضيف حالياً.'
          : 'To enable Facebook Login, configure your Facebook App ID/Secret in Firebase Console > Authentication > Sign-in method. Google & Guest modes work right away.',
      );
    }
  };

  const handleLogout = async () => {
    gameAudio.playUiClick();
    await logoutAccount();
    commitProfile((p) => ({
      ...p,
      uid: 'guest_local',
      isGuest: true,
      provider: 'guest',
      displayName: 'Player 001',
    }));
  };

  const modalCommonProps = {
    profile,
    onClose: () => {
      gameAudio.playUiClick();
      setActiveModal(null);
    },
    onSelectCharacter: (id: CharacterId) => {
      gameAudio.playUiClick();
      const charDef = CHARACTERS.find((c) => c.id === id);
      commitProfile((p) => ({
        ...p,
        selectedCharacter: id,
        selectedOutfit: charDef ? charDef.defaultOutfit : p.selectedOutfit,
        selectedShoes: charDef ? charDef.defaultShoes : p.selectedShoes,
      }));
    },
    onBuyCharacter: (id: CharacterId, price: number): boolean => {
      if (profile.coins < price) return false;
      gameAudio.playPowerUp();
      const charDef = CHARACTERS.find((c) => c.id === id);
      commitProfile((p) => ({
        ...p,
        coins: p.coins - price,
        unlockedCharacters: Array.from(new Set([...p.unlockedCharacters, id])),
        selectedCharacter: id,
        selectedOutfit: charDef ? charDef.defaultOutfit : p.selectedOutfit,
        selectedShoes: charDef ? charDef.defaultShoes : p.selectedShoes,
      }));
      return true;
    },
    onSelectOutfit: (id: OutfitId) => {
      gameAudio.playUiClick();
      commitProfile((p) => ({ ...p, selectedOutfit: id }));
    },
    onBuyOutfit: (id: OutfitId, price: number): boolean => {
      if (profile.coins < price) return false;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        coins: p.coins - price,
        unlockedOutfits: Array.from(new Set([...p.unlockedOutfits, id])),
        selectedOutfit: id,
      }));
      return true;
    },
    onSelectShoes: (id: ShoeId) => {
      gameAudio.playUiClick();
      commitProfile((p) => ({ ...p, selectedShoes: id }));
    },
    onBuyShoes: (id: ShoeId, price: number): boolean => {
      if (profile.coins < price) return false;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        coins: p.coins - price,
        unlockedShoes: Array.from(new Set([...p.unlockedShoes, id])),
        selectedShoes: id,
      }));
      return true;
    },
    onSelectRide: (id: RideGearId) => {
      gameAudio.playUiClick();
      commitProfile((p) => ({ ...p, selectedRide: id }));
    },
    onBuyRide: (id: RideGearId, price: number, currency: 'coins' | 'gems'): boolean => {
      const bal = currency === 'gems' ? profile.gems : profile.coins;
      if (bal < price) return false;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        coins: currency === 'coins' ? p.coins - price : p.coins,
        gems: currency === 'gems' ? p.gems - price : p.gems,
        unlockedRides: Array.from(new Set([...p.unlockedRides, id])),
        selectedRide: id,
      }));
      return true;
    },
    onSelectMove: (id: SpecialMoveId) => {
      gameAudio.playUiClick();
      commitProfile((p) => ({ ...p, selectedMove: id }));
    },
    onBuyMove: (id: SpecialMoveId, price: number, currency: 'coins' | 'gems'): boolean => {
      const bal = currency === 'gems' ? profile.gems : profile.coins;
      if (bal < price) return false;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        coins: currency === 'coins' ? p.coins - price : p.coins,
        gems: currency === 'gems' ? p.gems - price : p.gems,
        unlockedMoves: Array.from(new Set([...p.unlockedMoves, id])),
        selectedMove: id,
      }));
      return true;
    },
    onBuyRareItem: (
      id: string,
      price: number,
      currency: 'coins' | 'gems',
    ): { ok: boolean; rewardTextAr?: string; rewardTextEn?: string } => {
      const item = RARE_ITEMS.find((r) => r.id === id);
      if (!item) return { ok: false };
      const bal = currency === 'gems' ? profile.gems : profile.coins;
      if (bal < price) return { ok: false };

      gameAudio.playPowerUp();
      const relicMult = profile.unlockedRareItems.includes('jeddah_royal_crown') ? 2 : 1;
      if (item.id === 'corniche_chest') {
        const reward = Math.floor(350 + Math.random() * 550) * relicMult;
        commitProfile((p) => ({
          ...p,
          coins: (currency === 'coins' ? p.coins - price : p.coins) + reward,
          gems: currency === 'gems' ? p.gems - price : p.gems,
        }));
        return {
          ok: true,
          rewardTextAr: `مفاجأة الصندوق: ربحت ${reward.toLocaleString()} عملة ذهبية!`,
          rewardTextEn: `Chest Reward: Won ${reward.toLocaleString()} Gold Coins!`,
        };
      }
      if (item.id === 'diamond_chest') {
        const reward = Math.floor(1500 + Math.random() * 1700) * relicMult;
        commitProfile((p) => ({
          ...p,
          coins: (currency === 'coins' ? p.coins - price : p.coins) + reward,
          gems: currency === 'gems' ? p.gems - price : p.gems,
        }));
        return {
          ok: true,
          rewardTextAr: `كنز الماس: ربحت ${reward.toLocaleString()} عملة ذهبية!`,
          rewardTextEn: `Diamond Treasure: Won ${reward.toLocaleString()} Gold Coins!`,
        };
      }

      // Relic item
      commitProfile((p) => ({
        ...p,
        coins: (currency === 'coins' ? p.coins - price : p.coins) + 2500,
        gems: currency === 'gems' ? p.gems - price : p.gems,
        unlockedRareItems: Array.from(new Set([...p.unlockedRareItems, item.id])),
      }));
      return {
        ok: true,
        rewardTextAr: 'تم اقتناء تاج جدة الملكي + 2,500 عملة ذهبية!',
        rewardTextEn: 'Acquired Royal Jeddah Crown + 2,500 Gold Coins!',
      };
    },
    onBuyVipWithBalance: (price: number, currency: 'coins' | 'gems'): boolean => {
      if (profile.isVip) return true;
      const bal = currency === 'gems' ? profile.gems : profile.coins;
      if (bal < price) return false;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        isVip: true,
        coins: (currency === 'coins' ? p.coins - price : p.coins) + 1000,
        gems: currency === 'gems' ? p.gems - price : p.gems,
        unlockedCharacters: Array.from(
          new Set([...p.unlockedCharacters, ...CHARACTERS.filter((c) => c.vipOnly || c.id === 'tariq').map((c) => c.id)]),
        ),
        unlockedOutfits: Array.from(
          new Set([...p.unlockedOutfits, ...OUTFITS.filter((o) => o.vipOnly).map((o) => o.id)]),
        ),
      }));
      return true;
    },
    onSelectZone: (zone: JeddahZoneId) => {
      gameAudio.playUiClick();
      commitProfile((p) => ({ ...p, settings: { ...p.settings, startingZone: zone } }));
    },
    onSelectWeather: (w: WeatherMode) => {
      gameAudio.playUiClick();
      commitProfile((p) => ({ ...p, settings: { ...p.settings, weather: w } }));
    },
    onUpgradePowerUp: (type: PowerUpType): boolean => {
      const def = POWERUPS.find((d) => d.id === type);
      if (!def) return false;
      const lvl = profile.powerUpLevels[type] || 1;
      if (lvl >= 5) return false;
      const cost = def.upgradeCosts[lvl - 1];
      if (profile.coins < cost) return false;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        coins: p.coins - cost,
        powerUpLevels: { ...p.powerUpLevels, [type]: lvl + 1 },
      }));
      return true;
    },
    onGrantCoins: (amount: number) => {
      gameAudio.playCoin();
      commitProfile((p) => ({ ...p, coins: Math.max(0, p.coins + amount) }));
    },
    onGrantGems: (amount: number) => {
      gameAudio.playPowerUp();
      commitProfile((p) => ({ ...p, gems: Math.max(0, p.gems + amount) }));
    },
    onClaimMission: (missionId: string) => {
      const m = MISSIONS.find((x) => x.id === missionId);
      if (!m) return;
      const st = profile.missions[missionId];
      if (!st || st.progress < m.target || st.claimed) return;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        coins: p.coins + m.rewardCoins,
        missions: { ...p.missions, [missionId]: { ...st, claimed: true } },
      }));
    },
    onClaimDaily: () => {
      const todayStr = new Date().toISOString().slice(0, 10);
      if (profile.lastDailyClaim === todayStr) return;
      gameAudio.playPowerUp();
      commitProfile((p) => ({
        ...p,
        coins: p.coins + 350,
        dailyClaimDay: p.dailyClaimDay + 1,
        lastDailyClaim: todayStr,
      }));
    },
    onStartFromMap: startPlay,
  };

  return (
    <ErrorBoundary>
      <div className="relative w-full h-full overflow-hidden bg-[#04140e]">
        {/* Dedicated Isolated WebGL Canvas Container */}
        <div ref={canvasMountRef} className="fixed inset-0 z-0" />

        {screen === 'home' && (
          <HomeOverlay
            profile={profile}
            isOnline={isOnline}
            canInstallPWA={isInstallable}
            isInstalledPWA={isInstalled}
            onPlay={startPlay}
            onOpenModal={(m) => {
              gameAudio.unlock();
              gameAudio.playUiClick();
              setActiveModal(m);
            }}
            onToggleLanguage={() => {
              gameAudio.playUiClick();
              commitProfile((p) => {
                const nextLang = p.settings.language === 'ar' ? 'en' : 'ar';
                return {
                  ...p,
                  settings: { ...p.settings, language: nextLang },
                };
              });
            }}
            onCycleWeather={() => {
              gameAudio.playUiClick();
              const order: WeatherMode[] = ['day', 'night', 'rain'];
              const next = order[(order.indexOf(profile.settings.weather) + 1) % order.length];
              commitProfile((p) => ({ ...p, settings: { ...p.settings, weather: next } }));
            }}
            onToggleAudio={() => {
              gameAudio.unlock();
              commitProfile((p) => {
                const anyOn = p.settings.musicEnabled || p.settings.sfxEnabled;
                const nextState = !anyOn;
                return {
                  ...p,
                  settings: { ...p.settings, musicEnabled: nextState, sfxEnabled: nextState },
                };
              });
            }}
            onInstallPWA={() => {
              install().catch(() => {});
            }}
          />
        )}

        {(screen === 'playing' || screen === 'paused') && (
          <HudOverlay
            hud={hud}
            lang={profile.settings.language}
            onPause={() => {
              gameAudio.playUiClick();
              engineRef.current?.pauseRun();
              setScreen('paused');
            }}
          />
        )}

        {screen === 'paused' && (
          <PauseModal
            lang={profile.settings.language}
            onResume={() => {
              gameAudio.playUiClick();
              engineRef.current?.resumeRun();
              setScreen('playing');
            }}
            onRestart={startPlay}
            onMenu={() => {
              gameAudio.playUiClick();
              engineRef.current?.setMode('menu');
              setScreen('home');
            }}
          />
        )}

        {screen === 'gameover' && runSummary && (
          <GameOverModal
            summary={runSummary}
            coinsBalance={profile.coins}
            highScore={profile.highScore}
            lang={profile.settings.language}
            onReviveCoins={() => {
              if (profile.coins < 300) return;
              commitProfile((p) => ({ ...p, coins: p.coins - 300 }));
              setRunSummary(null);
              setScreen('playing');
              engineRef.current?.reviveRun();
            }}
            onReviveAd={() => {
              setRunSummary(null);
              setScreen('playing');
              engineRef.current?.reviveRun();
            }}
            onRestart={startPlay}
            onMenu={() => {
              gameAudio.playUiClick();
              engineRef.current?.setMode('menu');
              setScreen('home');
            }}
          />
        )}

        {/* Home Modals */}
        {screen === 'home' && activeModal === 'characters' && <CharactersModal {...modalCommonProps} />}
        {screen === 'home' && activeModal === 'outfits' && <OutfitsModal {...modalCommonProps} />}
        {screen === 'home' && activeModal === 'map' && <JeddahMapModal {...modalCommonProps} />}
        {screen === 'home' && activeModal === 'powerups' && <PowerUpsModal {...modalCommonProps} />}
        {screen === 'home' && (activeModal === 'shop' || activeModal === 'vip') && (
          <ShopModal
            {...modalCommonProps}
            initialShopTab={activeModal === 'vip' ? 'rare_vip' : 'characters'}
          />
        )}
        {screen === 'home' && activeModal === 'missions' && <MissionsModal {...modalCommonProps} />}
        {screen === 'home' && activeModal === 'leaderboard' && (
          <LeaderboardModal
            profile={profile}
            entries={leaderboard}
            onClose={modalCommonProps.onClose}
          />
        )}
        {screen === 'home' && activeModal === 'settings' && (
          <SettingsModal
            profile={profile}
            canInstallPWA={isInstallable}
            isInstalledPWA={isInstalled}
            isIOS={isIOS}
            onInstallPWA={() => install().catch(() => {})}
            onUpdateSettings={(patch) => {
              gameAudio.playUiClick();
              commitProfile((p) => ({
                ...p,
                settings: { ...p.settings, ...patch },
              }));
            }}
            onClose={modalCommonProps.onClose}
          />
        )}
        {screen === 'home' && activeModal === 'account' && (
          <AccountModal
            profile={profile}
            authStatusMsg={authStatusMsg}
            onGoogleLogin={handleGoogleLogin}
            onFacebookLogin={handleFacebookLogin}
            onLogout={handleLogout}
            onClose={modalCommonProps.onClose}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
