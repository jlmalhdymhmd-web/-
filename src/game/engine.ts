import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gameAudio } from './audio';
import {
  buildCharacterRig,
  buildChaserRig,
  buildEnvironmentChunk,
  buildGoldCoin,
  buildObstacle,
  buildPowerUpMesh,
  buildSkylineLandmarks,
  buildVehicle,
  type CharacterRig,
  type ChaserRig,
  type ObstacleKind,
  type VehicleKind,
} from './models';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import {
  CHARACTERS,
  POWERUPS,
  RIDE_GEAR,
  SPECIAL_MOVES,
  type ActivePowerUpState,
  type CharacterId,
  type GraphicsQuality,
  type JeddahZoneId,
  type OutfitId,
  type PowerUpType,
  type RideGearId,
  type RunEndSummary,
  type RunHudState,
  type ShoeId,
  type SpecialMoveId,
  type WeatherMode,
} from './types';

export type EngineMode = 'menu' | 'customize' | 'playing' | 'paused' | 'gameover';

export interface EngineCallbacks {
  onHudUpdate: (hud: RunHudState) => void;
  onGameOver: (summary: RunEndSummary) => void;
  onPauseToggle: () => void;
  onMissionDelta: (delta: {
    coins?: number;
    jumps?: number;
    slides?: number;
    powerups?: number;
    distance?: number;
  }) => void;
}

interface ActiveObstacle {
  mesh: THREE.Group;
  lane: number; // -1, 0, 1
  z: number;
  width: number;
  height: number;
  minY: number;
  depth: number;
  speed: number; // moving vehicles move toward player (+Z)
  kind: VehicleKind | ObstacleKind;
  reasonAr: string;
  reasonEn: string;
  stumbled?: boolean;
}

interface ActiveCoin {
  mesh: THREE.Group;
  lane: number;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

interface ActivePowerUp {
  mesh: THREE.Group;
  type: PowerUpType;
  lane: number;
  y: number;
  z: number;
  collected: boolean;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

const LANE_X = [-2.85, 0, 2.85];
const CHUNK_LEN = 36;
const CHUNK_COUNT = 8;

const _vec3A = new THREE.Vector3();

export class JeddahRunEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextureSet;
  private isSoftwareGl: boolean;

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;

  private playerRig: CharacterRig;
  private chaserRig: ChaserRig;
  private skyline: { group: THREE.Group; fountainStream: THREE.Mesh };

  private chunks: { group: THREE.Group; z: number; index: number; zone: JeddahZoneId }[] = [];
  private obstacles: ActiveObstacle[] = [];
  private coins: ActiveCoin[] = [];
  private powerUps: ActivePowerUp[] = [];
  private sparks: SparkParticle[] = [];
  private rainLines: THREE.LineSegments | null = null;
  private rainPositions: Float32Array | null = null;

  private mode: EngineMode = 'menu';
  private frameId = 0;
  private lastTime = performance.now();
  private elapsed = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;

  // Player appearance & config
  private charId: CharacterId = 'rayyan';
  private outfitId: OutfitId = 'saudi_green';
  private shoeId: ShoeId = 'emerald_kicks';
  private rideId: RideGearId = 'classic_board';
  private moveId: SpecialMoveId = 'standard_stride';
  private weather: WeatherMode = 'day';
  private quality: GraphicsQuality = 'high';
  private startingZone: JeddahZoneId = 'corniche';
  private currentZone: JeddahZoneId = 'corniche';
  private isVip = false;
  private powerUpLevels: Record<PowerUpType, number> = {
    magnet: 1,
    sneakers: 1,
    shield: 1,
    multiplier: 1,
    jetpack: 1,
    boost: 1,
  };

  // Run simulation state
  private lane = 1; // 0, 1, 2 -> LANE_X
  private playerX = 0;
  private playerY = 0;
  private playerVy = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private slideTimer = 0;
  private jumpFlipTimer = 0;
  private squashY = 1;
  private laneBank = 0;
  private cameraRoll = 0;
  private coinFlourishTimer = 0;
  private stepDustAccum = 0;
  private activeRideTimer = 0;
  private activeRideDuration = 12;
  private rideCooldownTimer = 0;
  private lastTapTime = 0;
  private runSpeed = 22;
  private distance = 0;
  private score = 0;
  private runCoins = 0;
  private runJumps = 0;
  private runSlides = 0;
  private runPowerups = 0;
  private revivedOnce = false;
  private chaserProximity = 0.28; // 0 = far, 1 = caught
  private invulnTimer = 0;
  private nextSpawnZ = -48;
  private nextChunkIndex = 0;
  private spawnRowCount = 0;
  private hudEmitAccum = 0;

  // Active powerups timers
  private activePowerUps = new Map<PowerUpType, { remaining: number; duration: number }>();

  // Touch & Pointer swipe tracking
  private touchStartX = 0;
  private touchStartY = 0;
  private touchActive = false;
  private touchDidSwipe = false;
  private activeTouchId: number | null = null;

  // Shared coin/spark geometries
  private sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
  private sparkMatGold = new THREE.MeshBasicMaterial({ color: '#fde047' });
  private sparkMatCyan = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  private sparkMatDust = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });

  private disposed = false;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // 1. Software WebGL probe
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      260,
    );

    // 2. Mandatory RoomEnvironment PMREM
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 3. Three-point Outdoor Lighting Rig
    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#854d0e', 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#fff7ed', 2.0);
    this.keyLight.position.set(16, 28, 18);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 90;
    const d = 22;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight('#38bdf8', 0.65);
    this.rimLight.position.set(-18, 12, -24);
    this.scene.add(this.rimLight);

    this.textures = createProceduralTextures(
      this.isSoftwareGl ? 1 : Math.min(8, this.renderer.capabilities.getMaxAnisotropy()),
    );

    this.skyline = buildSkylineLandmarks();
    this.scene.add(this.skyline.group);

    this.playerRig = buildCharacterRig(
      this.charId,
      this.outfitId,
      this.shoeId,
      this.textures,
      this.rideId,
    );
    this.scene.add(this.playerRig.root);

    this.chaserRig = buildChaserRig();
    this.chaserRig.root.position.set(0, 0, 5.2);
    this.scene.add(this.chaserRig.root);

    this.initRain();
    this.rebuildTrack();
    this.applyAtmosphere();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastTime = performance.now();
    this.tick();
  }

  private initRain() {
    const count = 320;
    const positions = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 26;
      const y = Math.random() * 18;
      const z = (Math.random() - 0.5) * 60 - 15;
      positions[i * 6] = x;
      positions[i * 6 + 1] = y;
      positions[i * 6 + 2] = z;
      positions[i * 6 + 3] = x - 0.12;
      positions[i * 6 + 4] = y - 1.1;
      positions[i * 6 + 5] = z + 0.35;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.52,
    });
    this.rainLines = new THREE.LineSegments(geo, mat);
    this.rainLines.visible = false;
    this.rainPositions = positions;
    this.scene.add(this.rainLines);
  }

  private applyAtmosphere() {
    const isNight = this.weather === 'night';
    const isRain = this.weather === 'rain';

    if (isNight) {
      this.scene.background = new THREE.Color('#04111f');
      this.scene.fog = new THREE.Fog('#04111f', 42, 165);
      this.hemiLight.color.set('#38bdf8');
      this.hemiLight.groundColor.set('#0f172a');
      this.hemiLight.intensity = 0.55;
      this.keyLight.color.set('#bae6fd');
      this.keyLight.intensity = 1.1;
      this.rimLight.color.set('#10b981');
      this.rimLight.intensity = 0.9;
      this.renderer.toneMappingExposure = 1.2;
    } else if (isRain) {
      this.scene.background = new THREE.Color('#334e68');
      this.scene.fog = new THREE.Fog('#334e68', 32, 130);
      this.hemiLight.color.set('#94a3b8');
      this.hemiLight.groundColor.set('#1e293b');
      this.hemiLight.intensity = 0.72;
      this.keyLight.color.set('#e2e8f0');
      this.keyLight.intensity = 1.25;
      this.rimLight.color.set('#38bdf8');
      this.rimLight.intensity = 0.75;
      this.renderer.toneMappingExposure = 1.05;
    } else {
      // Bright Jeddah Coastal Daylight
      this.scene.background = new THREE.Color('#38bdf8');
      this.scene.fog = new THREE.Fog('#7dd3fc', 55, 180);
      this.hemiLight.color.set('#e0f2fe');
      this.hemiLight.groundColor.set('#854d0e');
      this.hemiLight.intensity = 0.9;
      this.keyLight.color.set('#fffbeb');
      this.keyLight.intensity = 2.05;
      this.rimLight.color.set('#0ea5e9');
      this.rimLight.intensity = 0.65;
      this.renderer.toneMappingExposure = 1.1;
    }

    if (this.rainLines) {
      this.rainLines.visible = isRain;
    }
  }

  public updateConfig(cfg: {
    character?: CharacterId;
    outfit?: OutfitId;
    shoes?: ShoeId;
    ride?: RideGearId;
    specialMove?: SpecialMoveId;
    weather?: WeatherMode;
    quality?: GraphicsQuality;
    startingZone?: JeddahZoneId;
    isVip?: boolean;
    powerUpLevels?: Record<PowerUpType, number>;
  }) {
    let rebuildCharacter = false;
    let rebuildTrackNeeded = false;

    if (cfg.character && cfg.character !== this.charId) {
      this.charId = cfg.character;
      rebuildCharacter = true;
    }
    if (cfg.outfit && cfg.outfit !== this.outfitId) {
      this.outfitId = cfg.outfit;
      rebuildCharacter = true;
    }
    if (cfg.shoes && cfg.shoes !== this.shoeId) {
      this.shoeId = cfg.shoes;
      rebuildCharacter = true;
    }
    if (cfg.ride && cfg.ride !== this.rideId) {
      this.rideId = cfg.ride;
      rebuildCharacter = true;
    }
    if (cfg.specialMove && cfg.specialMove !== this.moveId) {
      this.moveId = cfg.specialMove;
    }
    if (cfg.weather && cfg.weather !== this.weather) {
      this.weather = cfg.weather;
      this.applyAtmosphere();
      rebuildTrackNeeded = true;
    }
    if (cfg.quality && cfg.quality !== this.quality) {
      this.quality = cfg.quality;
      const maxDpr = this.quality === 'high' ? 2 : this.quality === 'medium' ? 1.5 : 1;
      this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, maxDpr));
      this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.quality !== 'low';
    }
    if (cfg.startingZone && cfg.startingZone !== this.startingZone) {
      this.startingZone = cfg.startingZone;
      if (this.mode !== 'playing') {
        this.currentZone = cfg.startingZone;
        rebuildTrackNeeded = true;
      }
    }
    if (typeof cfg.isVip === 'boolean') this.isVip = cfg.isVip;
    if (cfg.powerUpLevels) this.powerUpLevels = { ...cfg.powerUpLevels };

    if (rebuildCharacter) {
      this.scene.remove(this.playerRig.root);
      this.playerRig = buildCharacterRig(
        this.charId,
        this.outfitId,
        this.shoeId,
        this.textures,
        this.rideId,
      );
      this.playerRig.root.position.set(this.playerX, this.playerY, 0);
      this.scene.add(this.playerRig.root);
    }

    if (rebuildTrackNeeded && this.mode !== 'playing') {
      this.rebuildTrack();
    }
  }

  private rebuildTrack() {
    for (const c of this.chunks) {
      this.scene.remove(c.group);
    }
    this.chunks = [];
    this.nextChunkIndex = 0;

    const nightMode = this.weather === 'night';
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const z = 18 - i * CHUNK_LEN;
      const group = buildEnvironmentChunk(
        this.nextChunkIndex,
        CHUNK_LEN,
        this.currentZone,
        this.textures,
        nightMode,
      );
      group.position.z = z;
      this.scene.add(group);
      this.chunks.push({ group, z, index: this.nextChunkIndex, zone: this.currentZone });
      this.nextChunkIndex++;
    }
  }

  public setMode(mode: EngineMode) {
    this.mode = mode;
    if (mode === 'menu' || mode === 'customize') {
      this.clearEntities();
      this.playerX = 0;
      this.playerY = 0;
      this.lane = 1;
      this.playerRig.root.position.set(0, 0, 0);
      this.playerRig.bodyGroup.scale.set(1, 1, 1);
      this.playerRig.jetpackMesh.visible = false;
      this.playerRig.shieldMesh.visible = false;
      this.playerRig.magnetHalo.visible = false;
      this.playerRig.sneakerGlow.visible = false;
      this.playerRig.rideMesh.visible = false;
      this.chaserRig.root.visible = false;
      this.chaserRig.root.position.set(0, 0, 2.4);
    }
  }

  public startNewRun() {
    this.clearEntities();
    this.mode = 'playing';
    this.lane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.playerVy = 0;
    this.isGrounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.slideTimer = 0;
    this.jumpFlipTimer = 0;
    this.squashY = 1;
    this.laneBank = 0;
    this.cameraRoll = 0;
    this.coinFlourishTimer = 0;
    this.stepDustAccum = 0;
    this.activeRideTimer = 0;
    this.rideCooldownTimer = 0;
    this.playerRig.headGroup.rotation.set(0, 0, 0);
    this.playerRig.upperBodyGroup.rotation.set(0, 0, 0);
    this.playerRig.bodyGroup.rotation.set(0, 0, 0);
    this.playerRig.bodyGroup.scale.set(1, 1, 1);
    this.playerRig.leftFoot.rotation.set(0, 0, 0);
    this.playerRig.rightFoot.rotation.set(0, 0, 0);
    this.playerRig.rideMesh.visible = false;

    const charDef = CHARACTERS.find((c) => c.id === this.charId) || CHARACTERS[0];
    this.runSpeed = 21 + (charDef.stats.speed - 7) * 0.6;
    this.distance = 0;
    this.score = 0;
    this.runCoins = 0;
    this.runJumps = 0;
    this.runSlides = 0;
    this.runPowerups = 0;
    this.revivedOnce = false;
    this.chaserProximity = 0.88;
    this.invulnTimer = 0;
    this.currentZone = this.startingZone;
    this.nextSpawnZ = -44;
    this.spawnRowCount = 0;
    this.activePowerUps.clear();
    this.chaserRig.root.visible = true;

    this.rebuildTrack();
    this.emitHud();
    gameAudio.unlock();
    gameAudio.startMusic(true);
  }

  public reviveRun() {
    if (this.mode !== 'gameover') return;
    this.revivedOnce = true;
    this.mode = 'playing';
    this.invulnTimer = 3.0;
    this.chaserProximity = 0.85;
    this.playerY = 0;
    this.playerVy = 0;
    this.isGrounded = true;
    // Clear nearby obstacles so player spawns safely
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      if (this.obstacles[i].z > -36 && this.obstacles[i].z < 12) {
        this.scene.remove(this.obstacles[i].mesh);
        this.obstacles.splice(i, 1);
      }
    }
    this.activatePowerUp('shield');
    gameAudio.startMusic(true);
  }

  public pauseRun() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      gameAudio.startMusic(false);
    }
  }

  public resumeRun() {
    if (this.mode === 'paused') {
      this.mode = 'playing';
      this.lastTime = performance.now();
      gameAudio.startMusic(true);
    }
  }

  public triggerAction(action: 'left' | 'right' | 'jump' | 'slide') {
    if (this.mode !== 'playing') return;
    if (action === 'left') {
      if (this.lane > 0) {
        this.lane--;
        gameAudio.playLaneSwitch();
      }
    } else if (action === 'right') {
      if (this.lane < 2) {
        this.lane++;
        gameAudio.playLaneSwitch();
      }
    } else if (action === 'jump') {
      this.jumpBufferTimer = 0.14;
    } else if (action === 'slide') {
      if (this.activePowerUps.has('jetpack')) return;
      if (!this.isGrounded) {
        // Fast fall!
        this.playerVy = Math.min(this.playerVy, -26);
      }
      this.slideTimer = 0.65;
      this.runSlides++;
      this.callbacks.onMissionDelta({ slides: 1 });
      gameAudio.playSlide();
    }
  }

  public activateEquippedRide() {
    if (this.mode !== 'playing') return;
    if (this.activeRideTimer > 0 || this.rideCooldownTimer > 0) return;
    const rideDef = RIDE_GEAR.find((r) => r.id === this.rideId) || RIDE_GEAR[0];
    this.activeRideDuration = rideDef.duration;
    this.activeRideTimer = rideDef.duration;
    this.playerRig.rideMesh.visible = true;
    this.spawnBurst(this.playerX, this.playerY + 0.4, 0, 10, 'cyan');
    gameAudio.playPowerUp();
    this.emitHud();
  }

  private clearEntities() {
    for (const o of this.obstacles) this.scene.remove(o.mesh);
    for (const c of this.coins) this.scene.remove(c.mesh);
    for (const p of this.powerUps) this.scene.remove(p.mesh);
    this.obstacles = [];
    this.coins = [];
    this.powerUps = [];
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    variant: 'gold' | 'cyan' | 'dust' | boolean = false,
  ) {
    const mat =
      variant === true || variant === 'cyan'
        ? this.sparkMatCyan
        : variant === 'dust'
          ? this.sparkMatDust
          : this.sparkMatGold;
    for (let i = 0; i < count; i++) {
      if (this.sparks.length > 100) break;
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.sparks.push({
        mesh,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 4.5 + 1.2,
        vz: (Math.random() - 0.5) * 5,
        life: 0.4,
        maxLife: 0.4,
      });
    }
  }

  private activatePowerUp(type: PowerUpType) {
    const def = POWERUPS.find((p) => p.id === type)!;
    const lvl = this.powerUpLevels[type] || 1;
    const duration = def.baseDuration + (lvl - 1) * 2;
    this.activePowerUps.set(type, { remaining: duration, duration });
    this.runPowerups++;
    this.callbacks.onMissionDelta({ powerups: 1 });
    gameAudio.playPowerUp();

    if (type === 'jetpack') {
      this.slideTimer = 0;
      this.spawnSkyCoins();
    }
    this.emitHud();
  }

  private spawnSkyCoins() {
    for (let i = 0; i < 14; i++) {
      const laneIdx = Math.floor(i / 4) % 3;
      const coinMesh = buildGoldCoin(this.textures);
      const x = LANE_X[laneIdx];
      const y = 6.2;
      const z = -12 - i * 4.5;
      coinMesh.position.set(x, y, z);
      this.scene.add(coinMesh);
      this.coins.push({ mesh: coinMesh, lane: laneIdx, x, y, z, collected: false });
    }
  }

  private pickPowerUpType(): PowerUpType {
    const coreTypes: PowerUpType[] = ['magnet', 'sneakers', 'multiplier'];
    if (this.spawnRowCount <= 3) {
      return coreTypes[(this.spawnRowCount - 1) % coreTypes.length];
    }
    const weightedPool: PowerUpType[] = [
      'magnet',
      'magnet',
      'sneakers',
      'sneakers',
      'multiplier',
      'multiplier',
      'shield',
      'jetpack',
      'boost',
    ];
    return weightedPool[Math.floor(Math.random() * weightedPool.length)];
  }

  private spawnRow(z: number) {
    this.spawnRowCount++;
    const r = Math.random();
    const lanes = [0, 1, 2];
    const forcePowerUpRow = this.spawnRowCount === 2;

    if (!forcePowerUpRow && r < 0.34) {
      // Red & White Striped Traffic Barriers (Jump-over low or Slide-under high) + Coin arcs
      const obsLane = Math.floor(Math.random() * 3);
      const isHigh = Math.random() < 0.45;
      const kind: ObstacleKind = isHigh ? 'barrier_high' : 'barrier_low';
      const mesh = buildObstacle(kind, this.textures);
      mesh.position.set(LANE_X[obsLane], 0, z);
      this.scene.add(mesh);
      this.obstacles.push({
        mesh,
        lane: obsLane,
        z,
        width: 2.0,
        height: isHigh ? 2.5 : 1.05,
        minY: isHigh ? 1.15 : 0,
        depth: 0.9,
        speed: 0,
        kind,
        reasonAr: isHigh ? 'لقد اصطدمت بالحاجز المروري العلوي!' : 'لقد اصطدمت بالحاجز المروري!',
        reasonEn: isHigh ? 'Hit an overhead striped barrier!' : 'Hit a red & white traffic barrier!',
      });

      // Second striped barrier occasionally on another lane
      if (Math.random() < 0.42) {
        const secondLane = (obsLane + 2) % 3;
        const secondKind: ObstacleKind = Math.random() < 0.5 ? 'barrier_low' : 'barrier_high';
        const mesh2 = buildObstacle(secondKind, this.textures);
        mesh2.position.set(LANE_X[secondLane], 0, z);
        this.scene.add(mesh2);
        this.obstacles.push({
          mesh: mesh2,
          lane: secondLane,
          z,
          width: 2.0,
          height: secondKind === 'barrier_high' ? 2.5 : 1.05,
          minY: secondKind === 'barrier_high' ? 1.15 : 0,
          depth: 0.9,
          speed: 0,
          kind: secondKind,
          reasonAr: secondKind === 'barrier_high' ? 'لقد اصطدمت بالحاجز المروري العلوي!' : 'لقد اصطدمت بالحاجز المروري!',
          reasonEn: secondKind === 'barrier_high' ? 'Hit an overhead striped barrier!' : 'Hit a red & white traffic barrier!',
        });
      }

      // Coin arc over low barrier or coins under high barrier
      const coinLane = isHigh ? obsLane : (obsLane + 1) % 3;
      for (let i = 0; i < 5; i++) {
        const cz = z + 4 - i * 2.4;
        const cy = isHigh ? 0.85 : i === 2 && coinLane === obsLane ? 2.2 : 0.85;
        const coinMesh = buildGoldCoin(this.textures);
        coinMesh.position.set(LANE_X[coinLane], cy, cz);
        this.scene.add(coinMesh);
        this.coins.push({ mesh: coinMesh, lane: coinLane, x: LANE_X[coinLane], y: cy, z: cz, collected: false });
      }
    } else if (!forcePowerUpRow && r < 0.72) {
      // Jeddah Green/White Buses & Haramain High-Speed Trains (+ sleek sports cars)
      const count = Math.random() < 0.55 ? 2 : 1;
      const shuffled = lanes.sort(() => Math.random() - 0.5);
      for (let k = 0; k < count; k++) {
        const vLane = shuffled[k];
        const vr = Math.random();
        let kind: VehicleKind = 'bus';
        let height = 2.65;
        let depth = 6.2;
        let speed = 4;
        let reasonAr = 'لقد اصطدمت بباص جدة!';
        let reasonEn = 'Hit a Jeddah Bus!';

        if (vLane === 2 && vr < 0.58) {
          kind = 'train';
          height = 2.9;
          depth = 9.5;
          speed = 11 + this.runSpeed * 0.25;
          reasonAr = 'لقد اصطدمت بقطار الحرمين السريع!';
          reasonEn = 'Hit the Haramain High-Speed Train!';
        } else if (vr < 0.65) {
          kind = 'bus';
          height = 2.65;
          depth = 6.2;
          speed = 4;
          reasonAr = 'لقد اصطدمت بباص جدة الأخضر!';
          reasonEn = 'Hit a Jeddah Green & White Bus!';
        } else if (vr < 0.85) {
          kind = 'greensuper';
          height = 1.45;
          depth = 3.9;
          speed = 8.5;
          reasonAr = 'لقد اصطدمت بالسيارة الرياضية الخضراء!';
          reasonEn = 'Hit a green supercar!';
        } else {
          kind = 'sportscar';
          height = 1.45;
          depth = 3.9;
          speed = 7.5;
          reasonAr = 'لقد اصطدمت بسيارة رياضية!';
          reasonEn = 'Hit a sports car!';
        }

        const mesh = buildVehicle(kind, this.textures);
        mesh.position.set(LANE_X[vLane], 0, z);
        this.scene.add(mesh);
        this.obstacles.push({
          mesh,
          lane: vLane,
          z,
          width: 1.9,
          height,
          minY: 0,
          depth,
          speed,
          kind,
          reasonAr,
          reasonEn,
        });
      }

      // Shining crown coins in the open lane
      const safeLane = shuffled[count];
      for (let i = 0; i < 6; i++) {
        const cz = z + 5 - i * 2.3;
        const coinMesh = buildGoldCoin(this.textures);
        coinMesh.position.set(LANE_X[safeLane], 0.9, cz);
        this.scene.add(coinMesh);
        this.coins.push({ mesh: coinMesh, lane: safeLane, x: LANE_X[safeLane], y: 0.9, z: cz, collected: false });
      }
    } else {
      // Striped Traffic Barrier + Collectible PowerUp pickup (Magnet / Super Sneakers / 2X Multiplier / etc.)
      const cLane = Math.floor(Math.random() * 3);
      const mesh = buildObstacle('barrier_low', this.textures);
      mesh.position.set(LANE_X[cLane], 0, z);
      this.scene.add(mesh);
      this.obstacles.push({
        mesh,
        lane: cLane,
        z,
        width: 2.0,
        height: 1.05,
        minY: 0,
        depth: 0.9,
        speed: 0,
        kind: 'barrier_low',
        reasonAr: 'لقد اصطدمت بالحاجز المروري!',
        reasonEn: 'Hit a red & white traffic barrier!',
      });

      const pLane = forcePowerUpRow ? 1 : (cLane + 1) % 3;
      const pType = this.pickPowerUpType();
      const pMesh = buildPowerUpMesh(pType, this.textures);
      pMesh.position.set(LANE_X[pLane], 1.15, z);
      this.scene.add(pMesh);
      this.powerUps.push({
        mesh: pMesh,
        type: pType,
        lane: pLane,
        y: 1.15,
        z,
        collected: false,
      });

      // Trailing coins behind the powerup to reward picking it up
      const coinTrailLane = pLane;
      for (let i = 1; i <= 4; i++) {
        const cz = z - i * 2.4;
        const coinMesh = buildGoldCoin(this.textures);
        coinMesh.position.set(LANE_X[coinTrailLane], 0.9, cz);
        this.scene.add(coinMesh);
        this.coins.push({
          mesh: coinMesh,
          lane: coinTrailLane,
          x: LANE_X[coinTrailLane],
          y: 0.9,
          z: cz,
          collected: false,
        });
      }
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateCamera(dt);
      this.renderer.render(this.scene, this.camera);
      this.scheduleNext();
      return;
    }

    this.elapsed += dt;

    // Gentle fountain animation in skyline
    this.skyline.fountainStream.scale.y = 0.92 + Math.sin(this.elapsed * 4.5) * 0.08;

    if (this.mode === 'menu' || this.mode === 'customize') {
      this.updateShowcase(dt);
    } else if (this.mode === 'playing') {
      this.updateRun(dt);
    }

    this.updateRain(dt);
    this.updateSparks(dt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNext();
  };

  private scheduleNext() {
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateShowcase(dt: number) {
    // Relaxed athletic idle breathing & slow turntable on customize screen
    const breathe = Math.sin(this.elapsed * 2.6);
    this.playerRig.bodyGroup.position.y = breathe * 0.025;
    this.playerRig.bodyGroup.rotation.set(0, 0, 0);
    this.playerRig.upperBodyGroup.rotation.set(-0.04, Math.sin(this.elapsed * 1.1) * 0.05, 0);
    this.playerRig.headGroup.rotation.set(0.03, Math.sin(this.elapsed * 0.9) * 0.08, 0);
    this.playerRig.leftArm.rotation.set(breathe * 0.06, 0, 0.09);
    this.playerRig.rightArm.rotation.set(-breathe * 0.06, 0, -0.09);
    this.playerRig.leftForearm.rotation.x = -0.32 + breathe * 0.04;
    this.playerRig.rightForearm.rotation.x = -0.32 - breathe * 0.04;
    this.playerRig.leftLeg.rotation.set(-0.04, 0, 0.03);
    this.playerRig.rightLeg.rotation.set(0.04, 0, -0.03);
    this.playerRig.leftShin.rotation.x = 0.06;
    this.playerRig.rightShin.rotation.x = 0.04;
    this.playerRig.leftFoot.rotation.x = -0.02;
    this.playerRig.rightFoot.rotation.x = -0.04;

    if (this.mode === 'customize') {
      this.playerRig.root.rotation.y += dt * 0.85;
      _vec3A.set(0, 2.0, 4.3);
      this.camera.position.lerp(_vec3A, 1 - Math.exp(-6 * dt));
      this.camera.lookAt(0, 1.1, 0);
    } else {
      // Hero title screen angle: frames the 3D runner below the centered logo against Jeddah Fountain & Skyline
      this.playerRig.root.rotation.y = THREE.MathUtils.damp(
        this.playerRig.root.rotation.y,
        Math.PI * 0.94,
        6,
        dt,
      );
      _vec3A.set(-0.9, 1.95, 5.2);
      this.camera.position.lerp(_vec3A, 1 - Math.exp(-5 * dt));
      this.camera.lookAt(0, 1.55, -12);
    }
  }

  private updateRun(dt: number) {
    this.playerRig.root.rotation.y = THREE.MathUtils.damp(this.playerRig.root.rotation.y, 0, 12, dt);

    // 1. Speed & Powerup timers
    const hasBoost = this.activePowerUps.has('boost');
    const hasJetpack = this.activePowerUps.has('jetpack');
    const hasMagnet = this.activePowerUps.has('magnet');
    const hasSneakers = this.activePowerUps.has('sneakers');
    const hasShield = this.activePowerUps.has('shield');
    const hasMult = this.activePowerUps.has('multiplier');

    let powerUpExpired = false;
    this.activePowerUps.forEach((val, key) => {
      val.remaining -= dt;
      if (val.remaining <= 0) {
        this.activePowerUps.delete(key);
        powerUpExpired = true;
      }
    });
    if (powerUpExpired) {
      this.emitHud();
    }

    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.rideCooldownTimer > 0) this.rideCooldownTimer = Math.max(0, this.rideCooldownTimer - dt);
    if (this.activeRideTimer > 0) {
      this.activeRideTimer -= dt;
      if (this.activeRideTimer <= 0) {
        this.activeRideTimer = 0;
        this.rideCooldownTimer = 3.0;
        this.playerRig.rideMesh.visible = false;
        this.emitHud();
      }
    }

    // Smooth difficulty ramp
    const targetSpeed = Math.min(44, 21 + this.distance * 0.0042) * (hasBoost ? 1.45 : 1);
    this.runSpeed = THREE.MathUtils.damp(this.runSpeed, targetSpeed, 4, dt);

    const moveDist = this.runSpeed * dt;
    this.distance += moveDist;

    const charDef = CHARACTERS.find((c) => c.id === this.charId) || CHARACTERS[0];
    const moveDef = SPECIAL_MOVES.find((m) => m.id === this.moveId) || SPECIAL_MOVES[0];
    const mult =
      (hasMult ? 2 : 1) *
      (this.isVip ? 2 : 1) *
      (charDef.rarity === 'legendary' ? 2 : 1) +
      moveDef.scoreBonusMult;
    this.score += moveDist * 10 * mult;

    // Zone progression every 450m
    const zones: JeddahZoneId[] = ['corniche', 'fountain', 'albalad', 'tower'];
    const startIdx = zones.indexOf(this.startingZone);
    const zoneStep = Math.floor(this.distance / 420);
    const nextZone = zones[(startIdx + zoneStep) % zones.length];
    if (nextZone !== this.currentZone) {
      this.currentZone = nextZone;
    }

    // 2. Lane Switching with Exponential Damping
    const targetX = LANE_X[this.lane];
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.damp(this.playerX, targetX, 16, dt);
    const lateralSpeed = dt > 0.0001 ? (prevX - this.playerX) / dt : 0;
    const bankTarget = THREE.MathUtils.clamp(lateralSpeed * 0.032, -0.4, 0.4);
    this.laneBank = THREE.MathUtils.damp(this.laneBank, bankTarget, 15, dt);

    // 3. Jump, Coyote Time, Input Buffering, Slide, Jetpack
    if (this.isGrounded) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0 && !hasJetpack) {
        this.jumpBufferTimer = 0;
        this.coyoteTimer = 0;
        this.isGrounded = false;
        this.slideTimer = 0;
        const jumpPower = 13.8 + (charDef.stats.jump - 7) * 0.35;
        this.playerVy = hasSneakers ? jumpPower * 1.4 : jumpPower;
        if (hasSneakers) {
          this.spawnBurst(this.playerX, 0.25, 0.2, 8, 'cyan');
        }
        if (moveDef.jumpFlip) {
          this.jumpFlipTimer = 0.56;
          this.spawnBurst(this.playerX, 0.7, 0, 6, 'gold');
        }
        this.squashY = 1.24;
        this.runJumps++;
        this.callbacks.onMissionDelta({ jumps: 1 });
        gameAudio.playJump();
      }
    }

    if (hasJetpack) {
      this.playerY = THREE.MathUtils.damp(this.playerY, 5.8, 6, dt);
      this.playerVy = 0;
      this.isGrounded = false;
    } else {
      this.playerVy -= 36 * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= 0) {
        if (!this.isGrounded && this.playerVy < -6) {
          this.squashY = 0.78;
          this.spawnBurst(this.playerX, 0.15, 0.2, 5, 'dust');
        }
        this.playerY = 0;
        this.playerVy = 0;
        this.isGrounded = true;
      }
    }

    if (this.slideTimer > 0) {
      this.slideTimer -= dt;
      this.stepDustAccum += dt;
      if (this.stepDustAccum >= 0.075 && this.isGrounded) {
        this.stepDustAccum = 0;
        this.spawnBurst(this.playerX, 0.14, 0.35, 2, moveDef.slideSpin ? 'gold' : 'dust');
      }
    }
    if (this.jumpFlipTimer > 0) {
      this.jumpFlipTimer = Math.max(0, this.jumpFlipTimer - dt);
    }
    if (this.coinFlourishTimer > 0) {
      this.coinFlourishTimer = Math.max(0, this.coinFlourishTimer - dt);
    }

    // 4. Articulated Stylized Runner, Ride & Special Move Animations
    const hasRide = this.activeRideTimer > 0 && !hasJetpack;
    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 14, dt);
    this.playerRig.root.position.set(this.playerX, 0, 0);
    const isSliding = this.slideTimer > 0 && this.isGrounded;
    const runPhase = this.elapsed * (this.runSpeed * 0.62);
    const strideBounce = hasRide
      ? Math.sin(this.elapsed * 9) * 0.05 + 0.18
      : this.isGrounded && !isSliding
        ? Math.abs(Math.cos(runPhase)) * 0.085
        : 0;

    this.playerRig.bodyGroup.position.y = this.playerY + strideBounce;
    this.playerRig.bodyGroup.scale.set(
      isSliding ? 1.04 : 1,
      isSliding ? 0.52 * this.squashY : this.squashY,
      1,
    );

    // Body bank + yaw into lane changes, plus jump pitch
    const jumpTiltPitch = !this.isGrounded && !hasJetpack
      ? THREE.MathUtils.clamp(-0.22 + (-this.playerVy / 18) * 0.18, -0.28, 0.12)
      : 0;

    this.playerRig.bodyGroup.rotation.z = this.laneBank;
    this.playerRig.bodyGroup.rotation.x =
      this.jumpFlipTimer > 0 && !this.isGrounded
        ? -((1 - this.jumpFlipTimer / 0.56) * Math.PI * 2)
        : hasJetpack
          ? -0.34
          : isSliding
            ? -0.52
            : hasRide
              ? -0.06
              : !this.isGrounded
                ? jumpTiltPitch
                : -0.08;
    this.playerRig.bodyGroup.rotation.y =
      (isSliding && moveDef.slideSpin ? (1 - this.slideTimer / 0.65) * Math.PI * 2 : 0) +
      this.laneBank * 0.45;
    this.playerRig.rideMesh.visible = hasRide;

    if (hasJetpack) {
      this.playerRig.upperBodyGroup.rotation.set(-0.18, 0, this.laneBank * 0.25);
      this.playerRig.leftArm.rotation.set(0.45, 0, 0.15);
      this.playerRig.rightArm.rotation.set(0.45, 0, -0.15);
      this.playerRig.leftForearm.rotation.x = -0.3;
      this.playerRig.rightForearm.rotation.x = -0.3;
      this.playerRig.leftLeg.rotation.set(0.28, 0, 0);
      this.playerRig.rightLeg.rotation.set(0.18, 0, 0);
      this.playerRig.leftShin.rotation.x = 0.22;
      this.playerRig.rightShin.rotation.x = 0.25;
      this.playerRig.leftFoot.rotation.x = 0.25;
      this.playerRig.rightFoot.rotation.x = 0.25;
      this.stepDustAccum += dt;
      if (this.stepDustAccum >= 0.06) {
        this.stepDustAccum = 0;
        this.spawnBurst(this.playerX, this.playerY + 0.55, 0.35, 2, 'gold');
      }
    } else if (isSliding) {
      this.playerRig.upperBodyGroup.rotation.set(-0.24, 0, this.laneBank * 0.2);
      this.playerRig.leftArm.rotation.set(0.62, 0, 0.22);
      this.playerRig.rightArm.rotation.set(-0.35, 0, -0.22);
      this.playerRig.leftForearm.rotation.x = -0.55;
      this.playerRig.rightForearm.rotation.x = -0.65;
      this.playerRig.leftLeg.rotation.set(-0.82, 0, 0);
      this.playerRig.rightLeg.rotation.set(0.32, 0, 0);
      this.playerRig.leftShin.rotation.x = 0.18;
      this.playerRig.rightShin.rotation.x = 1.15;
      this.playerRig.leftFoot.rotation.x = -0.25;
      this.playerRig.rightFoot.rotation.x = 0.25;
    } else if (!this.isGrounded) {
      // Dynamic mid-air athletic jump pose (forward lean at launch -> landing prep)
      const apexBlend = THREE.MathUtils.clamp(-this.playerVy / 14, -1, 1);
      this.playerRig.upperBodyGroup.rotation.set(-0.18 + apexBlend * 0.12, 0, this.laneBank * 0.35);
      this.playerRig.leftArm.rotation.set(-1.18 + apexBlend * 0.22, 0, 0.2);
      this.playerRig.rightArm.rotation.set(-0.82 + apexBlend * 0.15, 0, -0.2);
      this.playerRig.leftForearm.rotation.x = -0.58;
      this.playerRig.rightForearm.rotation.x = -0.68;
      this.playerRig.leftLeg.rotation.set(-0.78 + apexBlend * 0.2, 0, 0);
      this.playerRig.rightLeg.rotation.set(0.38 - apexBlend * 0.15, 0, 0);
      this.playerRig.leftShin.rotation.x = 1.05;
      this.playerRig.rightShin.rotation.x = 0.68;
      this.playerRig.leftFoot.rotation.x = 0.32;
      this.playerRig.rightFoot.rotation.x = 0.22;
    } else if (hasRide) {
      // Surfer / Bike stance
      this.playerRig.upperBodyGroup.rotation.set(-0.14, 0.22, this.laneBank * 0.4);
      this.playerRig.leftArm.rotation.set(-0.2, 0, 0.38);
      this.playerRig.rightArm.rotation.set(0.2, 0, -0.38);
      this.playerRig.leftForearm.rotation.x = -0.45;
      this.playerRig.rightForearm.rotation.x = -0.45;
      this.playerRig.leftLeg.rotation.set(-0.35, 0, 0);
      this.playerRig.rightLeg.rotation.set(0.28, 0, 0);
      this.playerRig.leftShin.rotation.x = 0.42;
      this.playerRig.rightShin.rotation.x = 0.38;
      this.playerRig.leftFoot.rotation.x = -0.05;
      this.playerRig.rightFoot.rotation.x = -0.05;
    } else {
      // Realistic articulated sprinting cycle with torso twist & ankle flex
      const swing = Math.sin(runPhase) * 0.96;
      const counterTwist = Math.sin(runPhase) * 0.14;
      this.playerRig.upperBodyGroup.rotation.set(-0.12, counterTwist, this.laneBank * 0.32);

      this.playerRig.leftArm.rotation.set(swing, 0, 0.08);
      this.playerRig.rightArm.rotation.set(-swing, 0, -0.08);
      this.playerRig.leftForearm.rotation.x = -0.95 + Math.sin(runPhase) * 0.38;
      this.playerRig.rightForearm.rotation.x = -0.95 - Math.sin(runPhase) * 0.38;

      this.playerRig.leftLeg.rotation.set(-swing * 1.04, 0, 0);
      this.playerRig.rightLeg.rotation.set(swing * 1.04, 0, 0);
      this.playerRig.leftShin.rotation.x = Math.max(0.08, -Math.cos(runPhase) * 1.18 + 0.14);
      this.playerRig.rightShin.rotation.x = Math.max(0.08, Math.cos(runPhase) * 1.18 + 0.14);
      this.playerRig.leftFoot.rotation.x = Math.sin(runPhase) * 0.35;
      this.playerRig.rightFoot.rotation.x = -Math.sin(runPhase) * 0.35;

      // Subtle running footstep dust puffs
      this.stepDustAccum += dt;
      if (this.stepDustAccum >= 0.16) {
        this.stepDustAccum = 0;
        const stepFootX = this.playerX + (Math.sin(runPhase) > 0 ? 0.16 : -0.16);
        this.spawnBurst(stepFootX, 0.08, 0.28, 1, 'dust');
      }
    }

    // Coin-collection micro-flourish + horizon head stabilization on bank
    if (this.coinFlourishTimer > 0) {
      const f = this.coinFlourishTimer / 0.18;
      this.playerRig.headGroup.rotation.y = Math.sin(f * Math.PI * 2) * 0.22;
      this.playerRig.headGroup.rotation.x = -0.1 * f;
      this.playerRig.headGroup.rotation.z = -this.laneBank * 0.42;
    } else {
      const targetHeadYaw = -this.playerRig.upperBodyGroup.rotation.y * 0.65;
      this.playerRig.headGroup.rotation.y = THREE.MathUtils.damp(this.playerRig.headGroup.rotation.y, targetHeadYaw, 14, dt);
      this.playerRig.headGroup.rotation.x = THREE.MathUtils.damp(this.playerRig.headGroup.rotation.x, 0.08, 14, dt);
      this.playerRig.headGroup.rotation.z = THREE.MathUtils.damp(this.playerRig.headGroup.rotation.z, -this.laneBank * 0.42, 14, dt);
    }

    this.playerRig.shadowPlane.scale.setScalar(Math.max(0.35, 1 - this.playerY * 0.1));
    this.playerRig.jetpackMesh.visible = hasJetpack;
    this.playerRig.shieldMesh.visible = hasShield || this.invulnTimer > 0;
    this.playerRig.shieldMesh.rotation.y += dt * 2.5;
    this.playerRig.magnetHalo.visible = hasMagnet;
    this.playerRig.magnetHalo.rotation.z += dt * 4;
    this.playerRig.sneakerGlow.visible = hasSneakers;
    this.playerRig.sneakerGlow.rotation.y += dt * 5;

    // 5. Animate Chaser Officer & K9 Dog (visible inside camera behind player at start & on stumble)
    this.chaserProximity = Math.max(0.28, this.chaserProximity - dt * 0.055);
    const chaserZ = THREE.MathUtils.lerp(4.95, 2.05, this.chaserProximity);
    this.chaserRig.root.position.set(
      THREE.MathUtils.damp(this.chaserRig.root.position.x, this.playerX * 0.78, 6, dt),
      0,
      chaserZ,
    );
    const cSwing = Math.sin(this.elapsed * 14) * 0.85;
    this.chaserRig.officerLeftArm.rotation.x = cSwing;
    this.chaserRig.officerRightArm.rotation.x = -cSwing;
    this.chaserRig.officerLeftLeg.rotation.x = -cSwing;
    this.chaserRig.officerRightLeg.rotation.x = cSwing;
    this.chaserRig.dogLegs.forEach((l, idx) => {
      l.rotation.x = Math.sin(this.elapsed * 18 + (idx < 2 ? 0 : Math.PI)) * 0.75;
    });
    this.chaserRig.dogTail.rotation.y = Math.sin(this.elapsed * 22) * 0.48;

    // 6. Recycle Environment Chunks
    const nightMode = this.weather === 'night';
    for (const chunk of this.chunks) {
      chunk.z += moveDist;
      chunk.group.position.z = chunk.z;
      if (chunk.z > CHUNK_LEN * 1.4) {
        chunk.z -= CHUNK_LEN * CHUNK_COUNT;
        if (chunk.zone !== this.currentZone) {
          this.scene.remove(chunk.group);
          chunk.zone = this.currentZone;
          chunk.group = buildEnvironmentChunk(
            this.nextChunkIndex++,
            CHUNK_LEN,
            this.currentZone,
            this.textures,
            nightMode,
          );
          this.scene.add(chunk.group);
        }
        chunk.group.position.z = chunk.z;
      }
    }

    // 7. Spawn New Rows Ahead
    this.nextSpawnZ += moveDist;
    while (this.nextSpawnZ > -145) {
      this.spawnRow(this.nextSpawnZ - 32);
      this.nextSpawnZ -= 24 + Math.random() * 7;
    }

    // 8. Update & Collide Coins (Spin & Shine)
    const playerH = isSliding ? 0.95 : 1.85;
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.z += moveDist;
      c.mesh.rotation.y += dt * 4.8;

      if (hasMagnet && !c.collected && c.z > -28 && c.z < 4) {
        c.x = THREE.MathUtils.damp(c.x, this.playerX, 12, dt);
        c.y = THREE.MathUtils.damp(c.y, this.playerY + 1.0, 12, dt);
        c.z = THREE.MathUtils.damp(c.z, 0, 9, dt);
      }

      const coinBob = Math.sin(this.elapsed * 5 + c.z * 0.25) * 0.08;
      c.mesh.position.set(c.x, c.y + coinBob, c.z);

      if (!c.collected) {
        const dx = Math.abs(c.x - this.playerX);
        const dz = Math.abs(c.z);
        const dy = Math.abs(c.y - (this.playerY + playerH * 0.5));
        if (dx < 1.05 && dz < 1.15 && dy < 1.25) {
          c.collected = true;
          const coinGain = (hasMult ? 2 : 1) * (this.isVip ? 2 : 1);
          this.runCoins += coinGain;
          this.score += 25 * coinGain;
          this.coinFlourishTimer = 0.18;
          this.squashY = Math.max(this.squashY, 1.08);
          this.callbacks.onMissionDelta({ coins: coinGain });
          this.spawnBurst(c.x, c.y, c.z, 6, 'gold');
          gameAudio.playCoin();
          this.scene.remove(c.mesh);
          this.coins.splice(i, 1);
          continue;
        }
      }

      if (c.z > 10) {
        this.scene.remove(c.mesh);
        this.coins.splice(i, 1);
      }
    }

    // 9. Update & Collide PowerUps
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const p = this.powerUps[i];
      p.z += moveDist;
      p.mesh.position.set(LANE_X[p.lane], p.y + Math.sin(this.elapsed * 4) * 0.15, p.z);
      p.mesh.rotation.y += dt * 3;

      const dx = Math.abs(LANE_X[p.lane] - this.playerX);
      const dz = Math.abs(p.z);
      const dy = Math.abs(p.y - (this.playerY + 1.0));
      if (!p.collected && dx < 1.1 && dz < 1.25 && dy < 1.35) {
        p.collected = true;
        this.activatePowerUp(p.type);
        this.spawnBurst(LANE_X[p.lane], p.y, p.z, 10, true);
        this.scene.remove(p.mesh);
        this.powerUps.splice(i, 1);
        continue;
      }

      if (p.z > 10) {
        this.scene.remove(p.mesh);
        this.powerUps.splice(i, 1);
      }
    }

    // 10. Update & Collide Obstacles / Vehicles
    const playerMinY = this.playerY;
    const playerMaxY = this.playerY + playerH;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.z += moveDist + o.speed * dt;
      o.mesh.position.z = o.z;

      if (!hasJetpack && this.invulnTimer <= 0) {
        const dx = Math.abs(LANE_X[o.lane] - this.playerX);
        const dz = Math.abs(o.z);
        const hitX = dx < o.width * 0.45 + 0.35;
        const hitZ = dz < o.depth * 0.48 + 0.35;
        const hitY = playerMaxY > o.minY + 0.08 && playerMinY < o.height - 0.1;

        if (hitX && hitZ && hitY) {
          if (hasShield || hasBoost || this.activeRideTimer > 0) {
            // Blast obstacle away!
            if (this.activeRideTimer > 0 && !hasBoost) {
              this.activeRideTimer = 0;
              this.rideCooldownTimer = 3.0;
              this.invulnTimer = 1.6;
              this.playerRig.rideMesh.visible = false;
              gameAudio.playShieldBreak();
              this.emitHud();
            } else if (hasShield && !hasBoost) {
              this.activePowerUps.delete('shield');
              gameAudio.playShieldBreak();
            }
            this.shakeIntensity = 0.35;
            this.spawnBurst(LANE_X[o.lane], 1.2, o.z, 14, true);
            this.scene.remove(o.mesh);
            this.obstacles.splice(i, 1);
            continue;
          }

          // Grazing / Stumble check on edges or cones vs direct lethal crash
          const isGlancing = dx > o.width * 0.32 || o.kind === 'cone';
          if (isGlancing && !o.stumbled && this.chaserProximity < 0.72) {
            o.stumbled = true;
            this.chaserProximity = 0.92;
            this.invulnTimer = 0.65;
            this.shakeIntensity = 0.4;
            this.hitstopTimer = 0.04;
            gameAudio.playStumbleAndBark();
          } else {
            // Full collision -> Game Over!
            this.handleCrash(o.reasonAr, o.reasonEn);
            return;
          }
        }
      }

      if (o.z > 16) {
        this.scene.remove(o.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // 11. Camera Follow & Speed FOV
    this.updateCamera(dt);

    // 12. Throttled HUD callback (~15Hz)
    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.065) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private handleCrash(reasonAr: string, reasonEn: string) {
    this.mode = 'gameover';
    this.hitstopTimer = 0.065;
    this.shakeIntensity = 0.75;
    gameAudio.playCrash();
    gameAudio.startMusic(false);
    this.spawnBurst(this.playerX, this.playerY + 1.0, 0, 18, false);

    // Knock player flat on asphalt
    this.playerRig.bodyGroup.rotation.x = -Math.PI / 2;
    this.playerRig.bodyGroup.position.y = 0.25;

    this.callbacks.onMissionDelta({ distance: Math.floor(this.distance) });
    this.emitHud();
    this.callbacks.onGameOver({
      score: Math.floor(this.score),
      coins: this.runCoins,
      distance: Math.floor(this.distance),
      reasonAr,
      reasonEn,
      jumps: this.runJumps,
      slides: this.runSlides,
      powerupsUsed: this.runPowerups,
      isNewHighScore: false,
      revivedOnce: this.revivedOnce,
    });
  }

  private updateCamera(dt: number) {
    const hasJetpack = this.activePowerUps.has('jetpack');
    const hasBoost = this.activePowerUps.has('boost');

    const targetFov = hasBoost ? 76 : hasJetpack ? 70 : 62 + (this.runSpeed - 21) * 0.25;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
    this.camera.updateProjectionMatrix();

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0.005) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 10, dt);
    }

    const camX = THREE.MathUtils.damp(this.camera.position.x, this.playerX * 0.65, 8, dt) + shakeX;
    const camY = THREE.MathUtils.damp(this.camera.position.y, 4.45 + this.playerY * 0.65, 8, dt) + shakeY;
    const camZ = THREE.MathUtils.damp(this.camera.position.z, 7.6, 8, dt);

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this.playerX * 0.45, 1.45 + this.playerY * 0.55, -14);
    this.cameraRoll = THREE.MathUtils.damp(this.cameraRoll, -this.laneBank * 0.14, 10, dt);
    this.camera.rotation.z += this.cameraRoll;
  }

  private updateRain(dt: number) {
    if (!this.rainLines || !this.rainLines.visible || !this.rainPositions) return;
    const pos = this.rainPositions;
    for (let i = 0; i < pos.length; i += 6) {
      pos[i + 1] -= 28 * dt;
      pos[i + 4] -= 28 * dt;
      pos[i + 2] += 14 * dt;
      pos[i + 5] += 14 * dt;
      if (pos[i + 1] < 0) {
        const x = (Math.random() - 0.5) * 26;
        const y = 16 + Math.random() * 4;
        const z = (Math.random() - 0.5) * 55 - 15;
        pos[i] = x;
        pos[i + 1] = y;
        pos[i + 2] = z;
        pos[i + 3] = x - 0.12;
        pos[i + 4] = y - 1.1;
        pos[i + 5] = z + 0.35;
      }
    }
    this.rainLines.geometry.attributes.position.needsUpdate = true;
  }

  private updateSparks(dt: number) {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy -= 14 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.scale.setScalar(s.life / s.maxLife);
    }
  }

  private emitHud() {
    const activePowerUps: ActivePowerUpState[] = [];
    this.activePowerUps.forEach((v, type) => {
      activePowerUps.push({ type, remaining: v.remaining, duration: v.duration });
    });
    const charDef = CHARACTERS.find((c) => c.id === this.charId) || CHARACTERS[0];
    const moveDef = SPECIAL_MOVES.find((m) => m.id === this.moveId) || SPECIAL_MOVES[0];
    const rideDef = RIDE_GEAR.find((r) => r.id === this.rideId) || RIDE_GEAR[0];
    const mult =
      (this.activePowerUps.has('multiplier') ? 2 : 1) *
      (this.isVip ? 2 : 1) *
      (charDef.rarity === 'legendary' ? 2 : 1) +
      moveDef.scoreBonusMult;

    this.callbacks.onHudUpdate({
      score: Math.floor(this.score),
      coins: this.runCoins,
      distance: Math.floor(this.distance),
      multiplier: mult,
      speedKmh: Math.round(this.runSpeed * 3.2),
      zone: this.currentZone,
      activePowerUps,
      activeRideRemaining: this.activeRideTimer,
      activeRideDuration: this.activeRideDuration,
      activeRideKind: this.activeRideTimer > 0 ? rideDef.kind : null,
      rideCooldown: this.rideCooldownTimer,
      chaserProximity: this.chaserProximity,
    });
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (this.mode === 'playing' || this.mode === 'paused') {
        e.preventDefault();
        this.callbacks.onPauseToggle();
      }
      return;
    }
    if (this.mode !== 'playing') return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      this.triggerAction('left');
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      this.triggerAction('right');
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      e.preventDefault();
      this.triggerAction('jump');
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      this.triggerAction('slide');
    } else if (e.code === 'KeyB' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      e.preventDefault();
      this.activateEquippedRide();
    }
  };

  private evaluateSwipe(dx: number, dy: number, minDelta: number): boolean {
    if (Math.abs(dx) < minDelta && Math.abs(dy) < minDelta) return false;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.triggerAction(dx > 0 ? 'right' : 'left');
    } else {
      this.triggerAction(dy < 0 ? 'jump' : 'slide');
    }
    return true;
  }

  private registerTapForDoubleTap() {
    const now = performance.now();
    if (now - this.lastTapTime < 320) {
      this.lastTapTime = 0;
      this.activateEquippedRide();
    } else {
      this.lastTapTime = now;
    }
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return; // Handled natively by TouchEvent for Android reliability
    this.touchStartX = e.clientX;
    this.touchStartY = e.clientY;
    this.touchActive = true;
    this.touchDidSwipe = false;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || !this.touchActive || this.mode !== 'playing') return;
    if (this.evaluateSwipe(e.clientX - this.touchStartX, e.clientY - this.touchStartY, 24)) {
      this.touchActive = false;
      this.touchDidSwipe = true;
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (this.touchActive && this.mode === 'playing') {
      const swiped = this.evaluateSwipe(e.clientX - this.touchStartX, e.clientY - this.touchStartY, 18);
      if (!swiped && !this.touchDidSwipe) {
        this.registerTapForDoubleTap();
      }
    }
    this.touchActive = false;
  };

  private onTouchStart = (e: TouchEvent) => {
    if (this.mode !== 'playing' || e.changedTouches.length === 0) return;
    const t = e.changedTouches[0];
    this.activeTouchId = t.identifier;
    this.touchStartX = t.clientX;
    this.touchStartY = t.clientY;
    this.touchActive = true;
    this.touchDidSwipe = false;
  };

  private onTouchMove = (e: TouchEvent) => {
    if (this.mode === 'playing') {
      e.preventDefault();
    }
    if (!this.touchActive || this.mode !== 'playing') return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (this.activeTouchId === null || t.identifier === this.activeTouchId) {
        if (this.evaluateSwipe(t.clientX - this.touchStartX, t.clientY - this.touchStartY, 22)) {
          this.touchActive = false;
          this.touchDidSwipe = true;
          this.activeTouchId = null;
        }
        break;
      }
    }
  };

  private onTouchEnd = (e: TouchEvent) => {
    if (this.touchActive && this.mode === 'playing') {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (this.activeTouchId === null || t.identifier === this.activeTouchId) {
          const swiped = this.evaluateSwipe(t.clientX - this.touchStartX, t.clientY - this.touchStartY, 18);
          if (!swiped && !this.touchDidSwipe) {
            this.registerTapForDoubleTap();
          }
          break;
        }
      }
    }
    this.touchActive = false;
    this.activeTouchId = null;
  };

  private onBlur = () => {
    this.touchActive = false;
    this.activeTouchId = null;
  };

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('blur', this.onBlur);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onBlur);
    canvas.addEventListener('touchstart', this.onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
    canvas.addEventListener('touchend', this.onTouchEnd, { passive: true });
    canvas.addEventListener('touchcancel', this.onBlur, { passive: true });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onBlur);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('touchstart', this.onTouchStart);
    canvas.removeEventListener('touchmove', this.onTouchMove);
    canvas.removeEventListener('touchend', this.onTouchEnd);
    canvas.removeEventListener('touchcancel', this.onBlur);
    this.textures.dispose();
    this.sparkGeo.dispose();
    this.sparkMatGold.dispose();
    this.sparkMatCyan.dispose();
    this.sparkMatDust.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
