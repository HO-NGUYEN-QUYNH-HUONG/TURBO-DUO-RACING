import type {
  CarColorId,
  CarModelId,
  GameConfig,
  GameDifficulty,
  ObstacleKind,
  QuestionTopic,
  RaceDistance,
  Season,
  TimeOfDay,
} from '../types/game';

export const LANE_COUNT = 3;
export const RACE_DISTANCES: RaceDistance[] = [1000, 2000, 3000];
export const DEFAULT_RACE_DISTANCE: RaceDistance = 1000;

// Speed settings in meters per second (display multiplies by 3.6 for km/h)
export const BASE_SPEED = 32; // ~115 km/h cruising speed
export const MAX_SPEED = 47; // ~169 km/h when holding accelerate
export const MIN_SPEED = 14; // ~50 km/h when braking
export const CRASH_SPEED = 11; // ~40 km/h sharp slowdown on obstacle hit
export const SPEED_TO_KMH = 3.6;

// Acceleration rates (m/s^2)
export const ACCEL_RATE = 24;
export const BRAKE_RATE = 34;
export const COAST_RETURN_RATE = 18;
export const CRASH_RECOVERY_RATE = 11;

// Timers (seconds)
export const INVULNERABLE_DURATION = 1.5;
export const SHAKE_DURATION = 0.42;
export const HIT_FLASH_DURATION = 0.25;
export const BUFF_POP_DURATION = 1.35;
export const COUNTDOWN_DURATION = 3.0;
export const BLINK_FREQUENCY_HZ = 12;

// Mystery Box & Quiz settings (Step 3 balanced)
export const QUIZ_DURATION_SECONDS = 12;
export const BOT_QUIZ_SOLVE_SECONDS = 1.5;
export const BUFF_DURATION_SECONDS = 3.5;
export const SCRAMBLED_DURATION_SECONDS = 2.0;
export const TOAST_DURATION_SECONDS = 2.8;
export const NITRO_SPEED_MULTIPLIER = 1.8;
export const SLOW_OPPONENT_MULTIPLIER = 0.6; // -40% speed

export const MYSTERY_BOX_MIN_START = 95;
export const MYSTERY_BOX_MIN_GAP_METERS = 115;
export const MYSTERY_BOX_MAX_GAP_METERS = 170;
export const MYSTERY_BOX_PICKUP_HALF_LEN = 2.4;
export const MYSTERY_BOX_PICKUP_HALF_WIDTH = 0.42;

// Lane switching animation
export const LANE_LERP_SPEED = 16;
export const WINTER_LANE_LERP_SPEED = 8.2; // Slightly slippery / drift inertia on snow

export interface SeasonMeta {
  id: Season;
  label: string;
  icon: string;
  desc: string;
}

export const SEASONS: SeasonMeta[] = [
  { id: 'spring', label: 'Xuân', icon: '🌸', desc: 'Hoa anh đào rơi' },
  { id: 'summer', label: 'Hạ', icon: '☀️', desc: 'Nắng rực rỡ' },
  { id: 'autumn', label: 'Thu', icon: '🍂', desc: 'Lá vàng bay' },
  { id: 'winter', label: 'Đông', icon: '❄️', desc: 'Tuyết rơi, hơi trượt' },
];

// Collision dimensions (in world meters along the road)
export const PLAYER_LENGTH_METERS = 4.6;
export const PLAYER_WIDTH_RATIO = 0.56;
export const PLAYER_HITBOX_SHRINK_X = 0.8;
export const PLAYER_HITBOX_SHRINK_Y = 0.82;

// Rendering scale (pixels per meter at reference viewport height)
export const BASE_VISIBLE_METERS = 46;
export const PLAYER_SCREEN_Y_RATIO = 0.78;

// Traffic spawning range
export const TRAFFIC_MIN_START = 45;
export const TRAFFIC_MIN_GAP_METERS = 30;
export const TRAFFIC_MAX_GAP_METERS = 48;

export interface CarModelMeta {
  id: CarModelId;
  name: string;
  shortName: string;
  desc: string;
}

export const CAR_MODELS: CarModelMeta[] = [
  { id: 'sport', name: 'Xe Thể Thao', shortName: 'Sport', desc: 'Cân bằng, khí động học, cánh gió GT' },
  { id: 'formula', name: 'Siêu Xe Formula', shortName: 'Formula', desc: 'Bánh hở tốc độ, mũi nhọn F1' },
  { id: 'muscle', name: 'Xe Cơ Bắp', shortName: 'Muscle', desc: 'Thân rộng hầm hố, hốc gió capo' },
  { id: 'suv', name: 'Xe Địa Hình', shortName: 'SUV', desc: 'Gầm cao khỏe khoắn, giá nóc thể thao' },
];

export interface CarColorPreset {
  id: CarColorId;
  label: string;
  color: string;
  colorLight: string;
  colorDark: string;
}

export const CAR_COLOR_PRESETS: CarColorPreset[] = [
  {
    id: 'blue',
    label: 'Xanh Neon',
    color: '#2563eb',
    colorLight: '#60a5fa',
    colorDark: '#1d4ed8',
  },
  {
    id: 'red',
    label: 'Đỏ Laser',
    color: '#dc2626',
    colorLight: '#f87171',
    colorDark: '#b91c1c',
  },
  {
    id: 'emerald',
    label: 'Lục Cyber',
    color: '#059669',
    colorLight: '#34d399',
    colorDark: '#047857',
  },
  {
    id: 'purple',
    label: 'Tím Synth',
    color: '#9333ea',
    colorLight: '#c084fc',
    colorDark: '#7e22ce',
  },
  {
    id: 'amber',
    label: 'Vàng Nitro',
    color: '#d97706',
    colorLight: '#fbbf24',
    colorDark: '#b45309',
  },
  {
    id: 'cyan',
    label: 'Băng Cyan',
    color: '#0891b2',
    colorLight: '#22d3ee',
    colorDark: '#0e7490',
  },
];

export const CAR_COLOR_MAP: Record<CarColorId, CarColorPreset> = {
  blue: CAR_COLOR_PRESETS[0],
  red: CAR_COLOR_PRESETS[1],
  emerald: CAR_COLOR_PRESETS[2],
  purple: CAR_COLOR_PRESETS[3],
  amber: CAR_COLOR_PRESETS[4],
  cyan: CAR_COLOR_PRESETS[5],
};

export const TIME_OF_DAY_OPTIONS: Array<{ id: TimeOfDay; label: string; icon: string }> = [
  { id: 'day', label: 'Ngày', icon: '☀️' },
  { id: 'night', label: 'Đêm', icon: '🌙' },
];

export const DEFAULT_GAME_CONFIG: GameConfig = {
  mode: '1p',
  difficulty: 'medium',
  topicFilter: 'all',
  raceDistance: DEFAULT_RACE_DISTANCE,
  season: 'spring',
  timeOfDay: 'day',
  p1Name: 'P1',
  p2Name: 'P2',
  p1Color: 'blue',
  p2Color: 'red',
  p1CarModel: 'sport',
  p2CarModel: 'formula',
};

export interface DifficultySpec {
  label: string;
  desc: string;
  weatherNote: string;
  /** Shared road speed multiplier for both players */
  playerSpeedScale: number;
  /** Winter icy lane-change responsiveness (lower = more slippery) */
  winterLaneLerp: number;
  /** Spring strong wind sway amplitude (visual + steering feel) */
  springWindStrength: number;
  /** Traffic wave spacing (meters) */
  trafficGapMin: number;
  trafficGapMax: number;
  /** Chance of spawning 2 obstacle cars in one wave */
  doubleWaveBase: number;
  doubleWaveRamp: number;
  /** Bot behavior tuning */
  quizAccuracy: number;
  botSpeedMultiplier: number;
  reactionDelayMin: number;
  reactionDelayMax: number;
  decisionInterval: number;
  laneCooldown: number;
  lookaheadMeters: number;
  accelerateChance: number;
  boxSeekMeters: number;
  mistakeChance: number;
}

export const DIFFICULTY_SPECS: Record<GameDifficulty, DifficultySpec> = {
  easy: {
    label: 'Dễ',
    desc: 'Xe cản thưa, tốc độ vừa',
    weatherNote: 'Quang đãng, bám đường tốt',
    playerSpeedScale: 0.9,
    winterLaneLerp: 11.8,
    springWindStrength: 0,
    trafficGapMin: 38,
    trafficGapMax: 60,
    doubleWaveBase: 0.14,
    doubleWaveRamp: 0.22,
    quizAccuracy: 0.45,
    botSpeedMultiplier: 0.89,
    reactionDelayMin: 0.26,
    reactionDelayMax: 0.35,
    decisionInterval: 0.26,
    laneCooldown: 0.44,
    lookaheadMeters: 21,
    accelerateChance: 0.22,
    boxSeekMeters: 28,
    mistakeChance: 0.22,
  },
  medium: {
    label: 'Vừa',
    desc: 'Mật độ cân bằng, chuẩn tốc độ',
    weatherNote: 'Mưa rào / gió lá bay / tuyết trơn nhẹ',
    playerSpeedScale: 1.0,
    winterLaneLerp: 8.2,
    springWindStrength: 0.08,
    trafficGapMin: 30,
    trafficGapMax: 48,
    doubleWaveBase: 0.25,
    doubleWaveRamp: 0.4,
    quizAccuracy: 0.65,
    botSpeedMultiplier: 0.94,
    reactionDelayMin: 0.2,
    reactionDelayMax: 0.28,
    decisionInterval: 0.18,
    laneCooldown: 0.3,
    lookaheadMeters: 27,
    accelerateChance: 0.52,
    boxSeekMeters: 38,
    mistakeChance: 0.11,
  },
  hard: {
    label: 'Khó',
    desc: 'Xe dày đặc, tốc độ cao',
    weatherNote: 'Giông chớp / bão tuyết trượt / gió mạnh',
    playerSpeedScale: 1.14,
    winterLaneLerp: 5.4,
    springWindStrength: 0.35,
    trafficGapMin: 24,
    trafficGapMax: 38,
    doubleWaveBase: 0.38,
    doubleWaveRamp: 0.4,
    quizAccuracy: 0.85,
    botSpeedMultiplier: 0.99,
    reactionDelayMin: 0.12,
    reactionDelayMax: 0.19,
    decisionInterval: 0.11,
    laneCooldown: 0.2,
    lookaheadMeters: 34,
    accelerateChance: 0.84,
    boxSeekMeters: 48,
    mistakeChance: 0.04,
  },
};

export const TOPIC_LABELS: Record<QuestionTopic | 'all', string> = {
  all: 'Tất cả',
  anime: 'Anime & Manga',
  english: 'Tiếng Anh vui',
  trivia: 'Đố mẹo & Game',
};

export interface ObstaclePreset {
  kind: ObstacleKind;
  lengthMeters: number;
  widthRatio: number;
  speedMin: number;
  speedMax: number;
  palette: Array<{ body: string; accent: string }>;
}

export const OBSTACLE_PRESETS: ObstaclePreset[] = [
  {
    kind: 'sedan',
    lengthMeters: 4.5,
    widthRatio: 0.54,
    speedMin: 9,
    speedMax: 15,
    palette: [
      { body: '#e2e8f0', accent: '#94a3b8' },
      { body: '#cbd5e1', accent: '#64748b' },
      { body: '#64748b', accent: '#334155' },
    ],
  },
  {
    kind: 'hatchback',
    lengthMeters: 3.9,
    widthRatio: 0.52,
    speedMin: 11,
    speedMax: 17,
    palette: [
      { body: '#f472b6', accent: '#be185d' },
      { body: '#14b8a6', accent: '#0f766e' },
      { body: '#94a3b8', accent: '#475569' },
    ],
  },
  {
    kind: 'coupe',
    lengthMeters: 4.3,
    widthRatio: 0.55,
    speedMin: 13,
    speedMax: 19,
    palette: [
      { body: '#fb923c', accent: '#c2410c' },
      { body: '#84cc16', accent: '#4d7c0f' },
      { body: '#e5e7eb', accent: '#6b7280' },
    ],
  },
  {
    kind: 'van',
    lengthMeters: 5.7,
    widthRatio: 0.62,
    speedMin: 7,
    speedMax: 12,
    palette: [
      { body: '#d6d3d1', accent: '#78716c' },
      { body: '#0f766e', accent: '#115e59' },
      { body: '#9ca3af', accent: '#4b5563' },
    ],
  },
  {
    kind: 'taxi',
    lengthMeters: 4.6,
    widthRatio: 0.54,
    speedMin: 10,
    speedMax: 16,
    palette: [{ body: '#facc15', accent: '#1e293b' }],
  },
];
