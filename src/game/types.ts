export type Language = 'ar' | 'en';
export type WeatherMode = 'day' | 'night' | 'rain';
export type GraphicsQuality = 'high' | 'medium' | 'low';
export type JeddahZoneId = 'corniche' | 'fountain' | 'albalad' | 'tower';

export type PowerUpType =
  | 'magnet'
  | 'sneakers'
  | 'shield'
  | 'multiplier'
  | 'jetpack'
  | 'boost';

export type CharacterId = 'rayyan' | 'noura' | 'fahad' | 'tariq' | 'lama';
export type OutfitId =
  | 'saudi_green'
  | 'white_thobe'
  | 'black_bisht'
  | 'red_racer'
  | 'gold_hoodie'
  | 'crown_black'
  | 'purple_urban'
  | 'red_jacket';
export type ShoeId = 'emerald_kicks' | 'obsidian_kicks' | 'crimson_kicks' | 'azure_kicks';
export type RideGearId = 'classic_board' | 'falcon_board' | 'jeddah_bmx' | 'haramain_hoverbike';
export type SpecialMoveId = 'standard_stride' | 'arabian_backflip' | 'drift_spin' | 'falcon_tornado';

export interface RideGearDef {
  id: RideGearId;
  kind: 'hoverboard' | 'bike';
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
  currency: 'coins' | 'gems';
  primaryColor: string;
  accentColor: string;
  duration: number;
}

export interface SpecialMoveDef {
  id: SpecialMoveId;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
  currency: 'coins' | 'gems';
  scoreBonusMult: number;
  jumpFlip?: boolean;
  slideSpin?: boolean;
  badgeColor: string;
}

export interface RareItemDef {
  id: string;
  kind: 'chest' | 'relic';
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  price: number;
  currency: 'coins' | 'gems';
  accentColor: string;
}

export interface CharacterDef {
  id: CharacterId;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  rarity: 'starter' | 'rare' | 'epic' | 'legendary';
  price: number;
  vipOnly?: boolean;
  defaultOutfit: OutfitId;
  defaultShoes: ShoeId;
  skinColor: string;
  hairColor: string;
  gender: 'male' | 'female';
  headwear: 'hair' | 'hijab' | 'shemagh' | 'shades' | 'cap';
  stats: {
    speed: number; // 1-10
    jump: number; // 1-10
    power: number; // 1-10
  };
}

export interface OutfitDef {
  id: OutfitId;
  nameAr: string;
  nameEn: string;
  price: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pantsColor: string;
  isThobe?: boolean;
  isBisht?: boolean;
  vipOnly?: boolean;
}

export interface ShoeDef {
  id: ShoeId;
  nameAr: string;
  nameEn: string;
  price: number;
  primaryColor: string;
  soleColor: string;
  accentColor: string;
}

export interface PowerUpDef {
  id: PowerUpType;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  baseDuration: number;
  upgradeCosts: number[];
  color: string;
}

export interface JeddahZoneDef {
  id: JeddahZoneId;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  accentColor: string;
  mapX: number; // percentage on Jeddah map
  mapY: number;
}

export interface MissionDef {
  id: string;
  type: 'daily' | 'weekly';
  metric: 'coins' | 'jumps' | 'powerups' | 'distance' | 'slides';
  target: number;
  rewardCoins: number;
  titleAr: string;
  titleEn: string;
}

export interface PlayerMissionProgress {
  [missionId: string]: {
    progress: number;
    claimed: boolean;
  };
}

export interface PlayerProfile {
  uid: string;
  displayName: string;
  isGuest: boolean;
  provider: 'guest' | 'google' | 'facebook';
  coins: number;
  gems: number;
  highScore: number;
  totalRuns: number;
  selectedCharacter: CharacterId;
  selectedOutfit: OutfitId;
  selectedShoes: ShoeId;
  selectedRide: RideGearId;
  selectedMove: SpecialMoveId;
  unlockedCharacters: CharacterId[];
  unlockedOutfits: OutfitId[];
  unlockedShoes: ShoeId[];
  unlockedRides: RideGearId[];
  unlockedMoves: SpecialMoveId[];
  unlockedRareItems: string[];
  isVip: boolean;
  powerUpLevels: Record<PowerUpType, number>;
  missions: PlayerMissionProgress;
  dailyClaimDay: number;
  lastDailyClaim: string;
  settings: {
    musicEnabled: boolean;
    sfxEnabled: boolean;
    language: Language;
    quality: GraphicsQuality;
    weather: WeatherMode;
    startingZone: JeddahZoneId;
  };
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  countryCode: string;
  score: number;
  coinsCollected: number;
  characterId: CharacterId;
  isVip: boolean;
  isFriend?: boolean;
}

export interface ActivePowerUpState {
  type: PowerUpType;
  remaining: number;
  duration: number;
}

export interface RunHudState {
  score: number;
  coins: number;
  distance: number;
  multiplier: number;
  speedKmh: number;
  zone: JeddahZoneId;
  activePowerUps: ActivePowerUpState[];
  activeRideRemaining: number;
  activeRideDuration: number;
  activeRideKind: 'hoverboard' | 'bike' | null;
  rideCooldown: number;
  chaserProximity: number; // 0 (far) to 1 (right behind!)
}

export interface RunEndSummary {
  score: number;
  coins: number;
  distance: number;
  reasonAr: string;
  reasonEn: string;
  jumps: number;
  slides: number;
  powerupsUsed: number;
  isNewHighScore: boolean;
  revivedOnce: boolean;
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'rayyan',
    nameAr: 'ريان',
    nameEn: 'Rayyan',
    titleAr: 'بطل الكورنيش',
    titleEn: 'Corniche Runner',
    rarity: 'starter',
    price: 0,
    defaultOutfit: 'saudi_green',
    defaultShoes: 'emerald_kicks',
    skinColor: '#d99a6c',
    hairColor: '#1a1412',
    gender: 'male',
    headwear: 'hair',
    stats: { speed: 7, jump: 7, power: 7 },
  },
  {
    id: 'noura',
    nameAr: 'نورة',
    nameEn: 'Noura',
    titleAr: 'عدّاءة جدة',
    titleEn: 'Jeddah Sprinter',
    rarity: 'rare',
    price: 1200,
    defaultOutfit: 'saudi_green',
    defaultShoes: 'emerald_kicks',
    skinColor: '#e1a87e',
    hairColor: '#141414',
    gender: 'female',
    headwear: 'hijab',
    stats: { speed: 8, jump: 8, power: 7 },
  },
  {
    id: 'fahad',
    nameAr: 'فهد',
    nameEn: 'Fahad',
    titleAr: 'فارس البلد',
    titleEn: 'Al-Balad Knight',
    rarity: 'epic',
    price: 2500,
    defaultOutfit: 'white_thobe',
    defaultShoes: 'obsidian_kicks',
    skinColor: '#c9885b',
    hairColor: '#1b1410',
    gender: 'male',
    headwear: 'shemagh',
    stats: { speed: 8, jump: 7, power: 9 },
  },
  {
    id: 'tariq',
    nameAr: 'طارق',
    nameEn: 'Tariq',
    titleAr: 'الأسطورة الملكية',
    titleEn: 'Royal Legend',
    rarity: 'legendary',
    price: 4500,
    vipOnly: false,
    defaultOutfit: 'black_bisht',
    defaultShoes: 'crimson_kicks',
    skinColor: '#b7774c',
    hairColor: '#121010',
    gender: 'male',
    headwear: 'shades',
    stats: { speed: 10, jump: 9, power: 10 },
  },
  {
    id: 'lama',
    nameAr: 'لمى',
    nameEn: 'Lama',
    titleAr: 'نجمة التحلية',
    titleEn: 'Tahlia Star',
    rarity: 'epic',
    price: 3000,
    defaultOutfit: 'purple_urban',
    defaultShoes: 'azure_kicks',
    skinColor: '#e7b48d',
    hairColor: '#2d1c16',
    gender: 'female',
    headwear: 'cap',
    stats: { speed: 9, jump: 10, power: 8 },
  },
];

export const OUTFITS: OutfitDef[] = [
  {
    id: 'saudi_green',
    nameAr: 'هودي السعودية الأخضر',
    nameEn: 'Saudi Green Hoodie',
    price: 0,
    primaryColor: '#007a3d',
    secondaryColor: '#ffffff',
    accentColor: '#facc15',
    pantsColor: '#15202b',
  },
  {
    id: 'white_thobe',
    nameAr: 'الثوب السعودي الأبيض',
    nameEn: 'Classic White Thobe',
    price: 800,
    primaryColor: '#f8fafc',
    secondaryColor: '#e2e8f0',
    accentColor: '#d97706',
    pantsColor: '#f1f5f9',
    isThobe: true,
  },
  {
    id: 'black_bisht',
    nameAr: 'البشت الملكي الأسود والذهبي',
    nameEn: 'Royal Black & Gold Bisht',
    price: 2200,
    primaryColor: '#0f172a',
    secondaryColor: '#f59e0b',
    accentColor: '#fde68a',
    pantsColor: '#090d16',
    isBisht: true,
  },
  {
    id: 'red_racer',
    nameAr: 'بدلة السباق الحجازية',
    nameEn: 'Hijaz Street Racer',
    price: 1100,
    primaryColor: '#dc2626',
    secondaryColor: '#f8fafc',
    accentColor: '#38bdf8',
    pantsColor: '#1e293b',
  },
  {
    id: 'gold_hoodie',
    nameAr: 'هودي شمس جدة الذهبي',
    nameEn: 'Jeddah Sun Gold Hoodie',
    price: 950,
    primaryColor: '#eab308',
    secondaryColor: '#1e293b',
    accentColor: '#ffffff',
    pantsColor: '#0f172a',
  },
  {
    id: 'crown_black',
    nameAr: 'السترة الملكية السوداء',
    nameEn: 'Crown Black VIP Jacket',
    price: 1800,
    primaryColor: '#111827',
    secondaryColor: '#f59e0b',
    accentColor: '#10b981',
    pantsColor: '#030712',
    vipOnly: true,
  },
  {
    id: 'purple_urban',
    nameAr: 'هودي البحر الأحمر البنفسجي',
    nameEn: 'Red Sea Urban Purple',
    price: 1300,
    primaryColor: '#6d28d9',
    secondaryColor: '#ec4899',
    accentColor: '#fde047',
    pantsColor: '#1e1b4b',
  },
  {
    id: 'red_jacket',
    nameAr: 'جاكيت الكورنيش الرياضي',
    nameEn: 'Corniche Sport Jacket',
    price: 1000,
    primaryColor: '#b91c1c',
    secondaryColor: '#0f172a',
    accentColor: '#22c55e',
    pantsColor: '#111827',
  },
];

export const SHOES: ShoeDef[] = [
  {
    id: 'emerald_kicks',
    nameAr: 'حذاء النخلة الأخضر',
    nameEn: 'Emerald Kicks',
    price: 0,
    primaryColor: '#059669',
    soleColor: '#ffffff',
    accentColor: '#facc15',
  },
  {
    id: 'obsidian_kicks',
    nameAr: 'حذاء الليل الأسود',
    nameEn: 'Obsidian Runners',
    price: 450,
    primaryColor: '#111827',
    soleColor: '#f59e0b',
    accentColor: '#ffffff',
  },
  {
    id: 'crimson_kicks',
    nameAr: 'حذاء الصقر الأحمر',
    nameEn: 'Falcon Crimson',
    price: 650,
    primaryColor: '#dc2626',
    soleColor: '#f8fafc',
    accentColor: '#111827',
  },
  {
    id: 'azure_kicks',
    nameAr: 'حذاء أمواج البحر الأحمر',
    nameEn: 'Red Sea Azure',
    price: 750,
    primaryColor: '#0284c7',
    soleColor: '#ffffff',
    accentColor: '#38bdf8',
  },
];

export const RIDE_GEAR: RideGearDef[] = [
  {
    id: 'classic_board',
    kind: 'hoverboard',
    nameAr: 'لوح الكورنيش الطائر',
    nameEn: 'Corniche Hoverboard',
    descAr: 'لوح طائر يحميك من اصطدام واحد عند الضغط المزدوج أثناء الجري.',
    descEn: 'Hoverboard that shields you from one crash on double-tap.',
    price: 0,
    currency: 'coins',
    primaryColor: '#007a3d',
    accentColor: '#38bdf8',
    duration: 12,
  },
  {
    id: 'falcon_board',
    kind: 'hoverboard',
    nameAr: 'لوح الصقر الذهبي',
    nameEn: 'Golden Falcon Board',
    descAr: 'لوح سريع بزخارف ذهبية ومدة حماية أطول.',
    descEn: 'Sleek golden hoverboard with extended crash protection.',
    price: 1500,
    currency: 'coins',
    primaryColor: '#eab308',
    accentColor: '#059669',
    duration: 15,
  },
  {
    id: 'jeddah_bmx',
    kind: 'bike',
    nameAr: 'دراجة جدة الهوائية',
    nameEn: 'Jeddah Street Bike',
    descAr: 'دراجة هوائية رياضية بعجلات دوارة تحطم الحواجز عند الاصطدام.',
    descEn: 'Agile street bicycle that shatters one obstacle on impact.',
    price: 2200,
    currency: 'coins',
    primaryColor: '#10b981',
    accentColor: '#ffffff',
    duration: 16,
  },
  {
    id: 'haramain_hoverbike',
    kind: 'bike',
    nameAr: 'دراجة الحرمين الطائرة',
    nameEn: 'Haramain Hyper-Bike',
    descAr: 'دراجة مستقبلية فائقة النُدرة بدرع طاقة ممتد.',
    descEn: 'Ultra-rare futuristic hoverbike with long crash shield.',
    price: 120,
    currency: 'gems',
    primaryColor: '#0284c7',
    accentColor: '#facc15',
    duration: 20,
  },
];

export const SPECIAL_MOVES: SpecialMoveDef[] = [
  {
    id: 'standard_stride',
    nameAr: 'الجري الكلاسيكي',
    nameEn: 'Classic Runner',
    descAr: 'حركة القفز والانزلاق الأساسية في شوارع جدة.',
    descEn: 'Standard jump and slide mechanics.',
    price: 0,
    currency: 'coins',
    scoreBonusMult: 0,
    badgeColor: '#64748b',
  },
  {
    id: 'arabian_backflip',
    nameAr: 'الشقلبة البهلوانية 360°',
    nameEn: 'Acrobatic 360° Flip',
    descAr: 'شقلبة هوائية كاملة عند القفز تزيد مضاعف النقاط +1x.',
    descEn: 'Performs a full 360° flip on every jump (+1x score multiplier).',
    price: 900,
    currency: 'coins',
    scoreBonusMult: 1,
    jumpFlip: true,
    badgeColor: '#10b981',
  },
  {
    id: 'drift_spin',
    nameAr: 'انزلاق الدوران التوربيني',
    nameEn: 'Turbo Drift Slide',
    descAr: 'انزلاق بهلواني دوّار مع شرارات سرعة (+1x مضاعف نقاط).',
    descEn: 'Spins stylishly through slides with sparks (+1x score multiplier).',
    price: 1400,
    currency: 'coins',
    scoreBonusMult: 1,
    slideSpin: true,
    badgeColor: '#f59e0b',
  },
  {
    id: 'falcon_tornado',
    nameAr: 'إعصار الصقر الأسطوري',
    nameEn: 'Falcon Tornado Combo',
    descAr: 'شقلبة عند القفز ودوران عند التزلج مع مضاعف نقاط +2x.',
    descEn: 'Combines aerial flip + drift slide for +2x score multiplier.',
    price: 90,
    currency: 'gems',
    scoreBonusMult: 2,
    jumpFlip: true,
    slideSpin: true,
    badgeColor: '#a855f7',
  },
];

export const RARE_ITEMS: RareItemDef[] = [
  {
    id: 'corniche_chest',
    kind: 'chest',
    nameAr: 'صندوق الكورنيش النادر',
    nameEn: 'Corniche Mystery Chest',
    descAr: 'جائزة عشوائية بين 350 إلى 900 عملة ذهبية فوراً.',
    descEn: 'Instant mystery reward between 350 and 900 Gold Coins.',
    price: 300,
    currency: 'coins',
    accentColor: '#f59e0b',
  },
  {
    id: 'diamond_chest',
    kind: 'chest',
    nameAr: 'الصندوق الماسي الأسطوري',
    nameEn: 'Legendary Diamond Chest',
    descAr: 'كنز نادر يمنح 1,500 إلى 3,200 عملة ذهبية فوراً.',
    descEn: 'Rare treasure awarding 1,500 to 3,200 Gold Coins.',
    price: 60,
    currency: 'gems',
    accentColor: '#38bdf8',
  },
  {
    id: 'jeddah_royal_crown',
    kind: 'relic',
    nameAr: 'تاج جدة الملكي النادر',
    nameEn: 'Royal Jeddah Crown Relic',
    descAr: 'وسام نادر يُضاعف مكافآت الصناديق ويضيف +2,500 عملة عند الاقتناء.',
    descEn: 'Collector relic granting +2,500 bonus coins & royal prestige.',
    price: 150,
    currency: 'gems',
    accentColor: '#fbbf24',
  },
];

export const POWERUPS: PowerUpDef[] = [
  {
    id: 'magnet',
    nameAr: 'مغناطيس العملات',
    nameEn: 'Coin Magnet',
    descAr: 'يجذب جميع القروش الذهبية من المسارات الثلاثة تلقائياً.',
    descEn: 'Pulls nearby gold coins across all 3 lanes.',
    baseDuration: 8,
    upgradeCosts: [250, 500, 900, 1500],
    color: '#ef4444',
  },
  {
    id: 'sneakers',
    nameAr: 'حذاء القفز العالي',
    nameEn: 'Super Sneakers',
    descAr: 'قفزات شاهقة لتجاوز الباصات والقطارات بسهولة.',
    descEn: 'Soar high over buses and high-speed trains.',
    baseDuration: 9,
    upgradeCosts: [250, 500, 900, 1500],
    color: '#3b82f6',
  },
  {
    id: 'shield',
    nameAr: 'درع الحماية',
    nameEn: 'Energy Shield',
    descAr: 'يحمي اللاعب من اصطدام واحد ويحطم العقبة أمامك.',
    descEn: 'Absorbs one collision and blasts obstacles away.',
    baseDuration: 12,
    upgradeCosts: [300, 600, 1100, 1800],
    color: '#06b6d4',
  },
  {
    id: 'multiplier',
    nameAr: 'مضاعف العملات 2x',
    nameEn: '2x Multiplier',
    descAr: 'يضاعف النتيجة والعملات الذهبية خلال مدة التفعيل.',
    descEn: 'Doubles your score and gold coins while active.',
    baseDuration: 10,
    upgradeCosts: [300, 600, 1100, 1800],
    color: '#f59e0b',
  },
  {
    id: 'jetpack',
    nameAr: 'حقيبة الطيران',
    nameEn: 'Jeddah Jetpack',
    descAr: 'حلّق فوق شوارع جدة واجمع العملات في السماء بدون عقبات.',
    descEn: 'Fly above Jeddah traffic collecting sky coin trails.',
    baseDuration: 7,
    upgradeCosts: [400, 800, 1400, 2200],
    color: '#f97316',
  },
  {
    id: 'boost',
    nameAr: 'اندفاع السرعة الفائقة',
    nameEn: 'Turbo Speed Boost',
    descAr: 'انطلاقة خارقة محمية تتجاوز بها المطاردة والمركبات.',
    descEn: 'Invincible hyper-sprint past traffic and chasers.',
    baseDuration: 6,
    upgradeCosts: [350, 700, 1200, 2000],
    color: '#10b981',
  },
];

export const JEDDAH_ZONES: JeddahZoneDef[] = [
  {
    id: 'corniche',
    nameAr: 'كورنيش جدة',
    nameEn: 'Jeddah Corniche',
    subtitleAr: 'إطلالة البحر الأحمر وأشجار النخيل',
    subtitleEn: 'Red Sea waterfront & palm boulevard',
    accentColor: '#06b6d4',
    mapX: 28,
    mapY: 36,
  },
  {
    id: 'fountain',
    nameAr: 'نافورة الملك فهد',
    nameEn: "King Fahd's Fountain",
    subtitleAr: 'أعلى نافورة في العالم على ساحل جدة',
    subtitleEn: 'World’s tallest coastal water jet',
    accentColor: '#38bdf8',
    mapX: 62,
    mapY: 28,
  },
  {
    id: 'albalad',
    nameAr: 'البلد التاريخية',
    nameEn: 'Historic Al-Balad',
    subtitleAr: 'الرواشين الحجازية والأسواق التراثية',
    subtitleEn: 'Heritage Hijazi wooden Rawashin',
    accentColor: '#f59e0b',
    mapX: 74,
    mapY: 68,
  },
  {
    id: 'tower',
    nameAr: 'برج جدة',
    nameEn: 'Jeddah Tower District',
    subtitleAr: 'ناطحات السحاب ومحطات القطار السريع',
    subtitleEn: 'Futuristic skyline & Haramain rail',
    accentColor: '#10b981',
    mapX: 34,
    mapY: 64,
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'd_coins_1000',
    type: 'daily',
    metric: 'coins',
    target: 1000,
    rewardCoins: 500,
    titleAr: 'اجمع 1,000 عملة ذهبية',
    titleEn: 'Collect 1,000 Gold Coins',
  },
  {
    id: 'd_jumps_50',
    type: 'daily',
    metric: 'jumps',
    target: 50,
    rewardCoins: 500,
    titleAr: 'اقفز 50 مرة فوق الحواجز',
    titleEn: 'Jump 50 times over obstacles',
  },
  {
    id: 'd_powerups_5',
    type: 'daily',
    metric: 'powerups',
    target: 5,
    rewardCoins: 1000,
    titleAr: 'استخدم 5 قدرات خاصة أثناء الجري',
    titleEn: 'Use 5 Special Power-Ups',
  },
  {
    id: 'w_distance_10000',
    type: 'weekly',
    metric: 'distance',
    target: 10000,
    rewardCoins: 2500,
    titleAr: 'اقطع مسافة 10,000 متر في جدة',
    titleEn: 'Run 10,000m across Jeddah',
  },
  {
    id: 'w_slides_120',
    type: 'weekly',
    metric: 'slides',
    target: 120,
    rewardCoins: 1800,
    titleAr: 'انزلق 120 مرة تحت اللوحات',
    titleEn: 'Slide 120 times under barriers',
  },
];

export const SEED_LEADERBOARD: LeaderboardEntry[] = [
  { uid: 'seed_1', displayName: 'Ahmed Al-Harbi', countryCode: 'SA', score: 1245000, coinsCollected: 48200, characterId: 'tariq', isVip: true, isFriend: true },
  { uid: 'seed_2', displayName: 'Mohamed El-Amin', countryCode: 'SD', score: 987500, coinsCollected: 36100, characterId: 'rayyan', isVip: true, isFriend: true },
  { uid: 'seed_3', displayName: 'Khalid Al-Ghamdi', countryCode: 'SA', score: 876200, coinsCollected: 29400, characterId: 'fahad', isVip: false, isFriend: true },
  { uid: 'seed_4', displayName: 'Noura Al-Otaibi', countryCode: 'SA', score: 721300, coinsCollected: 24500, characterId: 'noura', isVip: true, isFriend: false },
  { uid: 'seed_5', displayName: 'Hassan Omer', countryCode: 'SD', score: 689750, coinsCollected: 19800, characterId: 'rayyan', isVip: false, isFriend: true },
  { uid: 'seed_6', displayName: 'Lama Al-Zahrani', countryCode: 'SA', score: 540200, coinsCollected: 15200, characterId: 'lama', isVip: false, isFriend: false },
];

export const DEFAULT_PROFILE: PlayerProfile = {
  uid: 'guest_local',
  displayName: 'Player 001',
  isGuest: true,
  provider: 'guest',
  coins: 12560,
  gems: 450,
  highScore: 0,
  totalRuns: 0,
  selectedCharacter: 'rayyan',
  selectedOutfit: 'saudi_green',
  selectedShoes: 'emerald_kicks',
  selectedRide: 'classic_board',
  selectedMove: 'standard_stride',
  unlockedCharacters: ['rayyan'],
  unlockedOutfits: ['saudi_green'],
  unlockedShoes: ['emerald_kicks'],
  unlockedRides: ['classic_board'],
  unlockedMoves: ['standard_stride'],
  unlockedRareItems: [],
  isVip: false,
  powerUpLevels: {
    magnet: 1,
    sneakers: 1,
    shield: 1,
    multiplier: 1,
    jetpack: 1,
    boost: 1,
  },
  missions: {},
  dailyClaimDay: 0,
  lastDailyClaim: '',
  settings: {
    musicEnabled: true,
    sfxEnabled: true,
    language: 'ar',
    quality: 'high',
    weather: 'day',
    startingZone: 'corniche',
  },
};
