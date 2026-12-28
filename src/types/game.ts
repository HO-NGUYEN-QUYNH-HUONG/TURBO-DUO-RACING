export type GamePhase = 'idle' | 'countdown' | 'racing' | 'quiz' | 'paused' | 'finished';

export type GameMode = '1p' | '2p';

export type GameDifficulty = 'easy' | 'medium' | 'hard';

export type RaceDistance = 1000 | 2000 | 3000;

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export type TimeOfDay = 'day' | 'night';

export type UiTheme = 'dark' | 'light';

export type BgmTrackId = 'neon_turbo' | 'sakura_chill' | 'cyber_sprint' | 'midnight_cruise';

export type BgmMode = BgmTrackId | 'off';

export interface BgmTrackMeta {
  id: BgmTrackId;
  name: string;
  mood: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  carModel: CarModelId;
  colorId: CarColorId;
  raceDistance: RaceDistance;
  difficulty: GameDifficulty;
  season: Season;
  finishTime: number;
  quizCorrect: number;
  boxesCollected: number;
  createdAt: number;
}

export type CarModelId = 'sport' | 'formula' | 'muscle' | 'suv';

export type CarColorId = 'blue' | 'red' | 'emerald' | 'purple' | 'amber' | 'cyan';

export type QuestionTopic = 'anime' | 'english' | 'trivia';

export type QuizTopicFilter = 'all' | QuestionTopic;

export type PlayerId = 'p1' | 'p2';

export type LaneIndex = 0 | 1 | 2;

export type ObstacleKind = 'sedan' | 'hatchback' | 'coupe' | 'van' | 'taxi';

export type BuffType = 'nitro' | 'shield' | 'slow_opponent';

export type EffectKind = BuffType | 'slowed' | 'scrambled';

export interface GameConfig {
  mode: GameMode;
  difficulty: GameDifficulty;
  topicFilter: QuizTopicFilter;
  raceDistance: RaceDistance;
  season: Season;
  timeOfDay: TimeOfDay;
  p1Name: string;
  p2Name: string;
  p1Color: CarColorId;
  p2Color: CarColorId;
  p1CarModel: CarModelId;
  p2CarModel: CarModelId;
}

export interface QuizQuestion {
  id: number;
  topic: QuestionTopic;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface MysteryBox {
  id: number;
  lane: LaneIndex;
  distance: number;
  collected: boolean;
  phase: number;
}

export interface Obstacle {
  id: number;
  lane: LaneIndex;
  distance: number;
  speed: number;
  lengthMeters: number;
  widthRatio: number;
  bodyColor: string;
  accentColor: string;
  kind: ObstacleKind;
  hit: boolean;
  hitOffsetX: number;
  hitSpin: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'spark' | 'smoke' | 'confetti' | 'boost' | 'flame' | 'mystery' | 'shield';
}

export interface InputState {
  accelerate: boolean;
  brake: boolean;
}

export interface ActiveEffects {
  nitroTimer: number;
  shieldTimer: number;
  slowedTimer: number;
  scrambledTimer: number;
}

export interface EffectToast {
  id: number;
  kind: EffectKind;
  correct: boolean;
  label: string;
  detail: string;
  timer: number;
}

export interface BotQuizState {
  active: boolean;
  timer: number;
}

export interface ActiveQuiz {
  playerId: PlayerId;
  question: QuizQuestion;
  timeRemaining: number;
  duration: number;
}

export interface BotState {
  decisionTimer: number;
  laneCooldown: number;
  pendingLane: LaneIndex | null;
  pendingDelay: number;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  isBot: boolean;
  carModel: CarModelId;
  colorId: CarColorId;
  color: string;
  colorLight: string;
  colorDark: string;
  lane: LaneIndex;
  visualLane: number;
  steerAngle: number;
  distance: number;
  speed: number;
  maxSpeedReached: number;
  invulnerableTimer: number;
  shakeTimer: number;
  hitFlashTimer: number;
  /** Floating "+1 BUFF!" visual timer on player viewport */
  buffPopTimer: number;
  hits: number;
  boxesCollected: number;
  quizCorrect: number;
  effects: ActiveEffects;
  botQuiz: BotQuizState;
  botAi: BotState;
  toast: EffectToast | null;
  finishTime: number | null;
  input: InputState;
  obstacles: Obstacle[];
  mysteryBoxes: MysteryBox[];
  particles: Particle[];
}

export type GameSoundEvent =
  | { type: 'countdown'; value: number }
  | { type: 'go' }
  | { type: 'lane' }
  | { type: 'pickup' }
  | { type: 'correct' }
  | { type: 'wrong' }
  | { type: 'nitro' }
  | { type: 'shield' }
  | { type: 'slow' }
  | { type: 'crash' }
  | { type: 'shield_smash' }
  | { type: 'finish' };

export interface GameState {
  phase: GamePhase;
  config: GameConfig;
  countdownTimer: number;
  elapsedTime: number;
  winner: PlayerId | 'draw' | null;
  seed: number;
  activeQuizzes: Record<PlayerId, ActiveQuiz | null>;
  newRecordPlayerIds: PlayerId[];
  usedQuestionIds: number[];
  nextToastId: number;
  /** Sound events emitted during the latest simulation step */
  soundQueue: GameSoundEvent[];
  players: Record<PlayerId, PlayerState>;
}

export interface PlayerHudSnapshot {
  id: PlayerId;
  name: string;
  isBot: boolean;
  carModel: CarModelId;
  colorId: CarColorId;
  color: string;
  colorLight: string;
  distance: number;
  speedKmh: number;
  speedRatio: number;
  progress: number;
  invulnerable: boolean;
  invulnerableRemaining: number;
  buffPopActive: boolean;
  hits: number;
  boxesCollected: number;
  quizCorrect: number;
  maxSpeedKmh: number;
  finishTime: number | null;
  isAccelerating: boolean;
  isBraking: boolean;
  effects: ActiveEffects;
  botSolvingQuiz: boolean;
  botQuizRemaining: number;
  toast: EffectToast | null;
}

export interface GameHudSnapshot {
  phase: GamePhase;
  config: GameConfig;
  raceDistance: RaceDistance;
  season: Season;
  timeOfDay: TimeOfDay;
  countdownDisplay: number | null;
  elapsedTime: number;
  winner: PlayerId | 'draw' | null;
  leader: PlayerId | 'tie';
  gapMeters: number;
  activeQuizzes: Record<PlayerId, ActiveQuiz | null>;
  newRecordPlayerIds: PlayerId[];
  p1: PlayerHudSnapshot;
  p2: PlayerHudSnapshot;
}
