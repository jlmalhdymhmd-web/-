import { initializeApp } from 'firebase/app';
import {
  FacebookAuthProvider,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_PROFILE,
  SEED_LEADERBOARD,
  type CharacterId,
  type LeaderboardEntry,
  type OutfitId,
  type PlayerProfile,
  type ShoeId,
} from '../game/types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore client is offline — using local offline cache.');
      return false;
    }
    return true;
  }
}

testConnection();

export function subscribeAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

export async function signInGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInFacebook(): Promise<User> {
  const provider = new FacebookAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function logoutAccount(): Promise<void> {
  await signOut(auth);
}

function sanitizeSlug(val: string, fallback: string): string {
  const clean = val.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  return clean.length > 0 ? clean : fallback;
}

export async function loadCloudProfile(user: User): Promise<Partial<PlayerProfile> | null> {
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: user.uid,
      displayName: typeof data.displayName === 'string' ? data.displayName : user.displayName || 'Player',
      coins: typeof data.coins === 'number' ? data.coins : 500,
      highScore: typeof data.highScore === 'number' ? data.highScore : 0,
      totalRuns: typeof data.totalRuns === 'number' ? data.totalRuns : 0,
      selectedCharacter: (data.selectedCharacter as CharacterId) || 'rayyan',
      selectedOutfit: (data.selectedOutfit as OutfitId) || 'saudi_green',
      selectedShoes: (data.selectedShoes as ShoeId) || 'emerald_kicks',
      unlockedCharacters: Array.isArray(data.unlockedCharacters)
        ? (data.unlockedCharacters as CharacterId[])
        : ['rayyan'],
      unlockedOutfits: Array.isArray(data.unlockedOutfits)
        ? (data.unlockedOutfits as OutfitId[])
        : ['saudi_green'],
      unlockedShoes: Array.isArray(data.unlockedShoes)
        ? (data.unlockedShoes as ShoeId[])
        : ['emerald_kicks'],
      isVip: Boolean(data.isVip),
      powerUpLevels: data.powerUpLevels || DEFAULT_PROFILE.powerUpLevels,
      dailyClaimDay: typeof data.dailyClaimDay === 'number' ? data.dailyClaimDay : 0,
      lastDailyClaim: typeof data.lastDailyClaim === 'string' ? data.lastDailyClaim : '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProfile(user: User, profile: PlayerProfile): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const existingSnap = await getDoc(ref);
    const displayName = (profile.displayName || user.displayName || 'Jeddah Runner').slice(0, 60);
    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      coins: Math.max(0, Math.min(999999999, Math.floor(profile.coins))),
      highScore: Math.max(0, Math.min(999999999, Math.floor(profile.highScore))),
      totalRuns: Math.max(0, Math.min(9999999, Math.floor(profile.totalRuns))),
      selectedCharacter: sanitizeSlug(profile.selectedCharacter, 'rayyan'),
      selectedOutfit: sanitizeSlug(profile.selectedOutfit, 'saudi_green'),
      selectedShoes: sanitizeSlug(profile.selectedShoes, 'emerald_kicks'),
      unlockedCharacters: profile.unlockedCharacters.slice(0, 20),
      unlockedOutfits: profile.unlockedOutfits.slice(0, 30),
      unlockedShoes: profile.unlockedShoes.slice(0, 20),
      isVip: Boolean(profile.isVip),
      powerUpLevels: {
        magnet: Math.max(1, Math.min(5, Math.floor(profile.powerUpLevels.magnet || 1))),
        sneakers: Math.max(1, Math.min(5, Math.floor(profile.powerUpLevels.sneakers || 1))),
        shield: Math.max(1, Math.min(5, Math.floor(profile.powerUpLevels.shield || 1))),
        multiplier: Math.max(1, Math.min(5, Math.floor(profile.powerUpLevels.multiplier || 1))),
        jetpack: Math.max(1, Math.min(5, Math.floor(profile.powerUpLevels.jetpack || 1))),
        boost: Math.max(1, Math.min(5, Math.floor(profile.powerUpLevels.boost || 1))),
      },
      dailyClaimDay: Math.max(0, Math.min(30, Math.floor(profile.dailyClaimDay || 0))),
      lastDailyClaim: (profile.lastDailyClaim || '').slice(0, 40),
      updatedAt: serverTimestamp(),
    };
    if (!existingSnap.exists()) {
      payload.createdAt = serverTimestamp();
    } else {
      payload.createdAt = existingSnap.data().createdAt;
    }
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitCloudLeaderboard(
  user: User,
  profile: PlayerProfile,
  score: number,
  coinsCollected: number,
): Promise<void> {
  if (!user.emailVerified) return;
  const path = `leaderboard/${user.uid}`;
  try {
    const ref = doc(db, 'leaderboard', user.uid);
    const existingSnap = await getDoc(ref);
    const prevScore = existingSnap.exists() ? Number(existingSnap.data().score || 0) : 0;
    const bestScore = Math.max(prevScore, Math.floor(score), Math.floor(profile.highScore));
    const displayName = (profile.displayName || user.displayName || 'Jeddah Runner').slice(0, 40);
    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      countryCode: 'SA',
      score: Math.max(0, Math.min(999999999, bestScore)),
      coinsCollected: Math.max(0, Math.min(99999999, Math.floor(coinsCollected))),
      characterId: sanitizeSlug(profile.selectedCharacter, 'rayyan'),
      isVip: Boolean(profile.isVip),
      updatedAt: serverTimestamp(),
    };
    if (!existingSnap.exists()) {
      payload.createdAt = serverTimestamp();
    } else {
      payload.createdAt = existingSnap.data().createdAt;
    }
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(collection(db, 'leaderboard'), orderBy('score', 'desc'), limit(25));
    const snap = await getDocs(q);
    const live: LeaderboardEntry[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || 'Runner'),
        countryCode: String(data.countryCode || 'SA'),
        score: Number(data.score || 0),
        coinsCollected: Number(data.coinsCollected || 0),
        characterId: (data.characterId as CharacterId) || 'rayyan',
        isVip: Boolean(data.isVip),
      };
    });
    const merged = [...live];
    for (const seed of SEED_LEADERBOARD) {
      if (!merged.some((m) => m.uid === seed.uid)) {
        merged.push(seed);
      }
    }
    return merged.sort((a, b) => b.score - a.score).slice(0, 25);
  } catch {
    return SEED_LEADERBOARD;
  }
}
