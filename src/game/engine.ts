import { pickRandomQuestion } from '../data/questions';
import {
  ACCEL_RATE,
  BASE_SPEED,
  BOT_QUIZ_SOLVE_SECONDS,
  BRAKE_RATE,
  BUFF_DURATION_SECONDS,
  BUFF_POP_DURATION,
  CAR_COLOR_MAP,
  COAST_RETURN_RATE,
  COUNTDOWN_DURATION,
  CRASH_RECOVERY_RATE,
  CRASH_SPEED,
  DEFAULT_GAME_CONFIG,
  DIFFICULTY_SPECS,
  HIT_FLASH_DURATION,
  INVULNERABLE_DURATION,
  LANE_COUNT,
  LANE_LERP_SPEED,
  MAX_SPEED,
  MIN_SPEED,
  MYSTERY_BOX_MAX_GAP_METERS,
  MYSTERY_BOX_MIN_GAP_METERS,
  MYSTERY_BOX_MIN_START,
  MYSTERY_BOX_PICKUP_HALF_LEN,
  MYSTERY_BOX_PICKUP_HALF_WIDTH,
  NITRO_SPEED_MULTIPLIER,
  OBSTACLE_PRESETS,
  PLAYER_HITBOX_SHRINK_X,
  PLAYER_HITBOX_SHRINK_Y,
  PLAYER_LENGTH_METERS,
  PLAYER_WIDTH_RATIO,
  QUIZ_DURATION_SECONDS,
  SCRAMBLED_DURATION_SECONDS,
  SHAKE_DURATION,
  SLOW_OPPONENT_MULTIPLIER,
  SPEED_TO_KMH,
  TOAST_DURATION_SECONDS,
  TRAFFIC_MIN_START,
} from './constants';
import type {
  ActiveEffects,
  BuffType,
  CarColorId,
  CarModelId,
  GameConfig,
  GameDifficulty,
  GameHudSnapshot,
  GameSoundEvent,
  GameState,
  LaneIndex,
  MysteryBox,
  Obstacle,
  Particle,
  PlayerHudSnapshot,
  PlayerId,
  PlayerState,
  QuizQuestion,
  RaceDistance,
} from '../types/game';

/** Deterministic PRNG (Mulberry32) so both players share the exact same fair track */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface TrackLayout {
  obstacles: Obstacle[];
  mysteryBoxes: MysteryBox[];
}

function generateTrackLayout(
  seed: number,
  raceDistance: RaceDistance,
  difficulty: GameDifficulty,
): TrackLayout {
  const rng = createRng(seed);
  const spec = DIFFICULTY_SPECS[difficulty];
  const obstacles: Obstacle[] = [];
  const mysteryBoxes: MysteryBox[] = [];

  const trafficMaxEnd = raceDistance + 30;
  const mysteryBoxMaxEnd = Math.max(200, raceDistance - 90);

  let obsId = 1;
  let boxId = 1;
  let cursor = TRAFFIC_MIN_START;
  let prevOpenLane: LaneIndex = 1;
  let nextBoxCursor = MYSTERY_BOX_MIN_START + rng() * 35;

  while (cursor < trafficMaxEnd) {
    const progress = Math.min(1, cursor / raceDistance);
    const doubleWaveChance = spec.doubleWaveBase + progress * spec.doubleWaveRamp;
    const spawnCount = rng() < doubleWaveChance ? 2 : 1;

    const lanes: LaneIndex[] = [0, 1, 2];
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = lanes[i];
      lanes[i] = lanes[j];
      lanes[j] = tmp;
    }

    const chosenLanes = lanes.slice(0, spawnCount);
    if (spawnCount === 2 && !chosenLanes.includes(prevOpenLane) && rng() < 0.35) {
      chosenLanes[0] = prevOpenLane;
    }
    const openLane = lanes.find((lane) => !chosenLanes.includes(lane)) ?? 1;
    prevOpenLane = openLane;

    for (let idx = 0; idx < chosenLanes.length; idx++) {
      const lane = chosenLanes[idx];
      const preset = OBSTACLE_PRESETS[Math.floor(rng() * OBSTACLE_PRESETS.length)];
      const colorPair = preset.palette[Math.floor(rng() * preset.palette.length)];
      const speed = preset.speedMin + rng() * (preset.speedMax - preset.speedMin);
      const stagger = idx === 1 ? (rng() - 0.5) * 8 : 0;

      obstacles.push({
        id: obsId++,
        lane,
        distance: cursor + stagger,
        speed,
        lengthMeters: preset.lengthMeters,
        widthRatio: preset.widthRatio,
        bodyColor: colorPair.body,
        accentColor: colorPair.accent,
        kind: preset.kind,
        hit: false,
        hitOffsetX: 0,
        hitSpin: 0,
      });
    }

    if (cursor >= nextBoxCursor && cursor <= mysteryBoxMaxEnd) {
      mysteryBoxes.push({
        id: boxId++,
        lane: openLane,
        distance: cursor + 3,
        collected: false,
        phase: rng() * Math.PI * 2,
      });
      nextBoxCursor =
        cursor +
        MYSTERY_BOX_MIN_GAP_METERS +
        rng() * (MYSTERY_BOX_MAX_GAP_METERS - MYSTERY_BOX_MIN_GAP_METERS);
    }

    const gapScale = 1 - progress * 0.18;
    const gap =
      (spec.trafficGapMin + rng() * (spec.trafficGapMax - spec.trafficGapMin)) * gapScale;
    cursor += gap;
  }

  return { obstacles, mysteryBoxes };
}

function cloneObstacles(obstacles: Obstacle[]): Obstacle[] {
  return obstacles.map((obs) => ({ ...obs }));
}

function cloneBoxes(boxes: MysteryBox[]): MysteryBox[] {
  return boxes.map((box) => ({ ...box }));
}

function createEmptyEffects(): ActiveEffects {
  return {
    nitroTimer: 0,
    shieldTimer: 0,
    slowedTimer: 0,
    scrambledTimer: 0,
  };
}

function sanitizePlayerName(raw: string, fallback: string): string {
  const trimmed = raw.trim().slice(0, 14);
  return trimmed.length > 0 ? trimmed : fallback;
}

function createPlayerState(
  id: PlayerId,
  name: string,
  carModel: CarModelId,
  colorId: CarColorId,
  isBot: boolean,
  obstacles: Obstacle[],
  mysteryBoxes: MysteryBox[],
): PlayerState {
  const preset = CAR_COLOR_MAP[colorId];
  return {
    id,
    name,
    isBot,
    carModel,
    colorId,
    color: preset.color,
    colorLight: preset.colorLight,
    colorDark: preset.colorDark,
    lane: 1,
    visualLane: 1,
    steerAngle: 0,
    distance: 0,
    speed: 0,
    maxSpeedReached: 0,
    invulnerableTimer: 0,
    shakeTimer: 0,
    hitFlashTimer: 0,
    buffPopTimer: 0,
    hits: 0,
    boxesCollected: 0,
    quizCorrect: 0,
    effects: createEmptyEffects(),
    botQuiz: { active: false, timer: 0 },
    botAi: { decisionTimer: 0, laneCooldown: 0, pendingLane: null, pendingDelay: 0 },
    toast: null,
    finishTime: null,
    input: {
      accelerate: false,
      brake: false,
    },
    obstacles,
    mysteryBoxes,
    particles: [],
  };
}

export function createInitialGameState(
  seed = Math.floor(Math.random() * 1_000_000_000),
  config: GameConfig = DEFAULT_GAME_CONFIG,
): GameState {
  const layout = generateTrackLayout(seed, config.raceDistance, config.difficulty);
  const p2IsBot = config.mode === '1p';
  const p1Label = sanitizePlayerName(config.p1Name, 'P1');
  const p2Label = p2IsBot ? 'BOT' : sanitizePlayerName(config.p2Name, 'P2');

  return {
    phase: 'idle',
    config: { ...config },
    countdownTimer: COUNTDOWN_DURATION,
    elapsedTime: 0,
    winner: null,
    seed,
    activeQuizzes: { p1: null, p2: null },
    newRecordPlayerIds: [],
    usedQuestionIds: [],
    nextToastId: 1,
    soundQueue: [],
    players: {
      p1: createPlayerState(
        'p1',
        p1Label,
        config.p1CarModel,
        config.p1Color,
        false,
        cloneObstacles(layout.obstacles),
        cloneBoxes(layout.mysteryBoxes),
      ),
      p2: createPlayerState(
        'p2',
        p2Label,
        config.p2CarModel,
        config.p2Color,
        p2IsBot,
        cloneObstacles(layout.obstacles),
        cloneBoxes(layout.mysteryBoxes),
      ),
    },
  };
}

export function startRace(state: GameState, nextConfig?: GameConfig): void {
  const config = nextConfig ? { ...nextConfig } : { ...state.config };
  const freshSeed = Math.floor(Math.random() * 1_000_000_000);
  const layout = generateTrackLayout(freshSeed, config.raceDistance, config.difficulty);
  const p2IsBot = config.mode === '1p';
  const p1Label = sanitizePlayerName(config.p1Name, 'P1');
  const p2Label = p2IsBot ? 'BOT' : sanitizePlayerName(config.p2Name, 'P2');

  state.config = config;
  state.seed = freshSeed;
  state.phase = 'countdown';
  state.countdownTimer = COUNTDOWN_DURATION;
  state.elapsedTime = 0;
  state.winner = null;
  state.activeQuizzes = { p1: null, p2: null };
  state.newRecordPlayerIds = [];
  state.usedQuestionIds = [];
  state.soundQueue = [{ type: 'countdown', value: 3 }];
  state.players.p1 = createPlayerState(
    'p1',
    p1Label,
    config.p1CarModel,
    config.p1Color,
    false,
    cloneObstacles(layout.obstacles),
    cloneBoxes(layout.mysteryBoxes),
  );
  state.players.p2 = createPlayerState(
    'p2',
    p2Label,
    config.p2CarModel,
    config.p2Color,
    p2IsBot,
    cloneObstacles(layout.obstacles),
    cloneBoxes(layout.mysteryBoxes),
  );
}

export function updateGameConfig(state: GameState, nextConfig: GameConfig): void {
  state.config = { ...nextConfig };
  const p2IsBot = nextConfig.mode === '1p';

  const p1Color = CAR_COLOR_MAP[nextConfig.p1Color];
  state.players.p1.name = sanitizePlayerName(nextConfig.p1Name, 'P1');
  state.players.p1.carModel = nextConfig.p1CarModel;
  state.players.p1.colorId = nextConfig.p1Color;
  state.players.p1.color = p1Color.color;
  state.players.p1.colorLight = p1Color.colorLight;
  state.players.p1.colorDark = p1Color.colorDark;

  const p2Color = CAR_COLOR_MAP[nextConfig.p2Color];
  state.players.p2.isBot = p2IsBot;
  state.players.p2.name = p2IsBot ? 'BOT' : sanitizePlayerName(nextConfig.p2Name, 'P2');
  state.players.p2.carModel = nextConfig.p2CarModel;
  state.players.p2.colorId = nextConfig.p2Color;
  state.players.p2.color = p2Color.color;
  state.players.p2.colorLight = p2Color.colorLight;
  state.players.p2.colorDark = p2Color.colorDark;
}

export function drainSoundEvents(state: GameState): GameSoundEvent[] {
  if (state.soundQueue.length === 0) return [];
  const events = state.soundQueue.slice();
  state.soundQueue.length = 0;
  return events;
}

export function togglePause(state: GameState): void {
  if (state.phase === 'racing') {
    state.phase = 'paused';
  } else if (state.phase === 'paused') {
    state.phase = 'racing';
  }
}

export function shiftPlayerLane(state: GameState, id: PlayerId, delta: -1 | 1): void {
  if (state.phase !== 'racing' && state.phase !== 'countdown') return;
  const player = state.players[id];
  // Instant direction cancel: always update target lane immediately with NO lock timer
  const effectiveDelta = player.effects.scrambledTimer > 0 ? (-delta as -1 | 1) : delta;
  const nextLane = Math.max(0, Math.min(LANE_COUNT - 1, player.lane + effectiveDelta)) as LaneIndex;
  if (nextLane !== player.lane) {
    player.lane = nextLane;
    if (!player.isBot) {
      state.soundQueue.push({ type: 'lane' });
    }
  }
}

export function setPlayerInput(
  state: GameState,
  id: PlayerId,
  control: 'accelerate' | 'brake',
  active: boolean,
): void {
  const player = state.players[id];
  if (player.isBot) return;
  player.input[control] = active;
}

function getOpponentId(id: PlayerId): PlayerId {
  return id === 'p1' ? 'p2' : 'p1';
}

function pushToast(
  state: GameState,
  player: PlayerState,
  kind: NonNullable<PlayerState['toast']>['kind'],
  correct: boolean,
  label: string,
  detail: string,
): void {
  player.toast = {
    id: state.nextToastId++,
    kind,
    correct,
    label,
    detail,
    timer: TOAST_DURATION_SECONDS,
  };
}

function spawnCrashParticles(player: PlayerState): void {
  const colors = ['#facc15', '#fb923c', '#ffffff', '#ef4444'];
  for (let i = 0; i < 22; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 80 + Math.random() * 200;
    const isSmoke = i >= 14;
    player.particles.push({
      x: (Math.random() - 0.5) * 18,
      y: -14 + (Math.random() - 0.5) * 12,
      vx: Math.cos(angle) * (isSmoke ? speed * 0.35 : speed),
      vy: Math.sin(angle) * (isSmoke ? speed * 0.35 : speed) + (isSmoke ? 40 : 0),
      life: isSmoke ? 0.55 + Math.random() * 0.25 : 0.28 + Math.random() * 0.2,
      maxLife: isSmoke ? 0.8 : 0.48,
      size: isSmoke ? 7 + Math.random() * 6 : 2.5 + Math.random() * 3.5,
      color: isSmoke ? 'rgba(226, 232, 240, 0.7)' : colors[i % colors.length],
      kind: isSmoke ? 'smoke' : 'spark',
    });
  }
}

function spawnShieldSmashParticles(player: PlayerState): void {
  const colors = ['#22d3ee', '#38bdf8', '#facc15', '#ffffff'];
  for (let i = 0; i < 20; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 100 + Math.random() * 210;
    player.particles.push({
      x: (Math.random() - 0.5) * 20,
      y: -16 + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.3 + Math.random() * 0.2,
      maxLife: 0.5,
      size: 3 + Math.random() * 3.5,
      color: colors[i % colors.length],
      kind: 'shield',
    });
  }
}

function spawnMysteryBurstParticles(player: PlayerState): void {
  const colors = ['#facc15', '#c084fc', '#fde047', '#a855f7', '#ffffff'];
  for (let i = 0; i < 22; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 80 + Math.random() * 190;
    player.particles.push({
      x: (Math.random() - 0.5) * 14,
      y: -6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.3,
      maxLife: 0.75,
      size: 3 + Math.random() * 4,
      color: colors[i % colors.length],
      kind: 'mystery',
    });
  }
}

function spawnConfettiParticles(player: PlayerState): void {
  const colors = ['#3b82f6', '#ef4444', '#facc15', '#22c55e', '#f472b6', '#ffffff'];
  for (let i = 0; i < 42; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 110 + Math.random() * 260;
    player.particles.push({
      x: (Math.random() - 0.5) * 80,
      y: -25,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.4 + Math.random() * 1.0,
      maxLife: 2.4,
      size: 4 + Math.random() * 4,
      color: colors[i % colors.length],
      kind: 'confetti',
    });
  }
}

function applyCorrectQuizReward(state: GameState, playerId: PlayerId): void {
  const player = state.players[playerId];
  const opponent = state.players[getOpponentId(playerId)];
  player.quizCorrect += 1;
  player.buffPopTimer = BUFF_POP_DURATION;

  const buffs: BuffType[] = ['nitro', 'shield', 'slow_opponent'];
  const chosen = buffs[Math.floor(Math.random() * buffs.length)];

  if (!player.isBot) {
    state.soundQueue.push({ type: 'correct' });
  }

  if (chosen === 'nitro') {
    player.effects.nitroTimer = BUFF_DURATION_SECONDS;
    pushToast(state, player, 'nitro', true, '+1 BUFF! NITRO x1.8', 'Tăng tốc siêu hạng 3.5s');
    state.soundQueue.push({ type: 'nitro' });
  } else if (chosen === 'shield') {
    player.effects.shieldTimer = BUFF_DURATION_SECONDS;
    pushToast(state, player, 'shield', true, '+1 BUFF! KHIÊN', 'Húc văng xe cản 3.5s');
    state.soundQueue.push({ type: 'shield' });
  } else {
    opponent.effects.slowedTimer = BUFF_DURATION_SECONDS;
    pushToast(state, player, 'slow_opponent', true, '+1 BUFF! LÀM CHẬM', 'Giảm 40% tốc độ đối thủ');
    pushToast(
      state,
      opponent,
      'slowed',
      false,
      'BỊ LÀM CHẬM -40%',
      `${player.name} vừa tung hiệu ứng!`,
    );
    state.soundQueue.push({ type: 'slow' });
  }
  spawnMysteryBurstParticles(player);
}

function applyWrongQuizPenalty(state: GameState, playerId: PlayerId, timedOut = false): void {
  const player = state.players[playerId];
  player.effects.scrambledTimer = SCRAMBLED_DURATION_SECONDS;
  if (!player.isBot) {
    state.soundQueue.push({ type: 'wrong' });
  }
  pushToast(
    state,
    player,
    'scrambled',
    false,
    timedOut ? 'HẾT GIỜ! NHIỄU SÓNG' : 'SAI! NHIỄU SÓNG',
    `Đảo ngược Trái ↔ Phải ${SCRAMBLED_DURATION_SECONDS}s`,
  );
}

export function answerPlayerQuiz(
  state: GameState,
  playerId: PlayerId,
  choiceIndex: 0 | 1 | 2 | 3,
): void {
  if (state.phase !== 'quiz') return;
  const quiz = state.activeQuizzes[playerId];
  if (!quiz) return;

  const isCorrect = choiceIndex === quiz.question.correctIndex;
  if (isCorrect) {
    applyCorrectQuizReward(state, playerId);
  } else {
    applyWrongQuizPenalty(state, playerId, false);
  }

  state.activeQuizzes[playerId] = null;

  // Resume racing ONLY when ALL open quizzes have been answered or timed out
  if (state.activeQuizzes.p1 === null && state.activeQuizzes.p2 === null) {
    state.phase = 'racing';
  }
}

function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  // Fisher-Yates shuffle on a fresh copy so the original question bank is never mutated
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = indexed[i];
    indexed[i] = indexed[j];
    indexed[j] = tmp;
  }
  const newCorrect = indexed.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
  return {
    ...question,
    options: [indexed[0].text, indexed[1].text, indexed[2].text, indexed[3].text],
    correctIndex: newCorrect,
  };
}

function triggerHumanQuiz(state: GameState, player: PlayerState): void {
  if (state.activeQuizzes[player.id] !== null) return;
  const rawQuestion = pickRandomQuestion(state.config.topicFilter, state.usedQuestionIds);
  state.usedQuestionIds.push(rawQuestion.id);
  const question = shuffleQuestionOptions(rawQuestion);
  state.activeQuizzes[player.id] = {
    playerId: player.id,
    question,
    timeRemaining: QUIZ_DURATION_SECONDS,
    duration: QUIZ_DURATION_SECONDS,
  };
  state.phase = 'quiz';
}

function updateParticles(particles: Particle[], dt: number): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'confetti') {
      p.vy += 260 * dt;
      p.vx *= 0.985;
    } else if (p.kind === 'smoke') {
      p.size += 16 * dt;
    }
  }
}

/** Balanced lane-scoring AI with realistic ~0.2-0.3s reaction delay */
function updateBotAI(state: GameState, bot: PlayerState, dt: number): void {
  const spec = DIFFICULTY_SPECS[state.config.difficulty];

  // Bot handles its own non-blocking 1.5s quiz timer when carrying a mystery box
  if (bot.botQuiz.active) {
    bot.botQuiz.timer -= dt;
    if (bot.botQuiz.timer <= 0) {
      bot.botQuiz.active = false;
      bot.botQuiz.timer = 0;
      if (Math.random() < spec.quizAccuracy) {
        applyCorrectQuizReward(state, bot.id);
      } else {
        applyWrongQuizPenalty(state, bot.id, false);
      }
    }
  }

  bot.botAi.laneCooldown = Math.max(0, bot.botAi.laneCooldown - dt);

  // Execute delayed pending lane switch once reaction delay expires
  if (bot.botAi.pendingLane !== null) {
    bot.botAi.pendingDelay -= dt;
    if (bot.botAi.pendingDelay <= 0) {
      const targetLane = bot.botAi.pendingLane;
      bot.botAi.pendingLane = null;
      bot.botAi.pendingDelay = 0;
      if (targetLane !== bot.lane && bot.botAi.laneCooldown <= 0) {
        const step: -1 | 1 = targetLane > bot.lane ? 1 : -1;
        shiftPlayerLane(state, bot.id, step);
        bot.botAi.laneCooldown = spec.laneCooldown;
      }
    }
  }

  bot.botAi.decisionTimer -= dt;
  if (bot.botAi.decisionTimer > 0) return;
  bot.botAi.decisionTimer = spec.decisionInterval;

  // Throttle decision (still respects Bot's slower base speedMultiplier)
  let immediateThreatAhead = false;
  for (let i = 0; i < bot.obstacles.length; i++) {
    const obs = bot.obstacles[i];
    if (obs.hit || obs.lane !== bot.lane) continue;
    const rel = obs.distance - bot.distance;
    if (rel > -2 && rel < 15) {
      immediateThreatAhead = true;
      break;
    }
  }

  if (bot.effects.shieldTimer > 0 || bot.effects.nitroTimer > 0) {
    bot.input.accelerate = true;
    bot.input.brake = false;
  } else if (immediateThreatAhead && bot.botAi.laneCooldown > 0 && state.config.difficulty !== 'easy') {
    bot.input.accelerate = false;
    bot.input.brake = true;
  } else {
    bot.input.brake = false;
    bot.input.accelerate = Math.random() < spec.accelerateChance;
  }

  if (bot.botAi.laneCooldown > 0 || bot.botAi.pendingLane !== null) return;

  const hasShield = bot.effects.shieldTimer > 0;
  const scores: [number, number, number] = [0, 0, 0];

  for (let lane = 0; lane < LANE_COUNT; lane++) {
    let score = lane === bot.lane ? 5 : -Math.abs(lane - bot.lane) * 2;

    if (!hasShield) {
      for (let i = 0; i < bot.obstacles.length; i++) {
        const obs = bot.obstacles[i];
        if (obs.hit || obs.lane !== lane) continue;
        const rel = obs.distance - bot.distance;
        if (rel > -5.5 && rel < spec.lookaheadMeters) {
          const urgency = rel <= 0 ? 1.0 : 1 - rel / spec.lookaheadMeters;
          score -= 100 + urgency * 180;
        }
      }
    }

    if (!bot.botQuiz.active) {
      for (let i = 0; i < bot.mysteryBoxes.length; i++) {
        const box = bot.mysteryBoxes[i];
        if (box.collected || box.lane !== lane) continue;
        const rel = box.distance - bot.distance;
        if (rel > 2 && rel < spec.boxSeekMeters && score > -40) {
          const closeness = 1 - rel / spec.boxSeekMeters;
          score += 48 + closeness * 42;
        }
      }
    }

    scores[lane] = score;
  }

  let bestLane: LaneIndex = bot.lane;
  let bestScore = scores[bot.lane];
  for (let lane = 0; lane < LANE_COUNT; lane++) {
    if (scores[lane] > bestScore + 1) {
      bestScore = scores[lane];
      bestLane = lane as LaneIndex;
    }
  }

  // Realistic human-like occasional misjudgment
  if (Math.random() < spec.mistakeChance && scores[bot.lane] < -50) {
    return;
  }

  if (bestLane !== bot.lane) {
    // Queue lane switch with realistic ~0.2-0.3s reaction delay!
    const delay =
      spec.reactionDelayMin + Math.random() * (spec.reactionDelayMax - spec.reactionDelayMin);
    bot.botAi.pendingLane = bestLane;
    bot.botAi.pendingDelay = delay;
  }
}

function updatePlayerPhysics(
  state: GameState,
  player: PlayerState,
  dt: number,
  elapsedTime: number,
): boolean {
  const raceDistance = state.config.raceDistance;
  const diffSpec = DIFFICULTY_SPECS[state.config.difficulty];
  const isWinter = state.config.season === 'winter';
  const isSpring = state.config.season === 'spring';

  // Difficulty scales winter slipperiness (easy: good grip, medium: light slip, hard: very slippery)
  const baseLaneLerp = isWinter ? diffSpec.winterLaneLerp : LANE_LERP_SPEED;
  const steerLerp = isWinter ? Math.max(5.8, diffSpec.winterLaneLerp + 1.2) : 18;

  const laneDiff = player.lane - player.visualLane;
  // Boost responsiveness when counter-steering mid-shift so reversing direction feels instant
  const isReversingDirection =
    laneDiff !== 0 &&
    player.steerAngle !== 0 &&
    Math.sign(laneDiff) !== Math.sign(player.steerAngle) &&
    Math.abs(laneDiff) > 0.15;
  const laneLerp = isReversingDirection ? baseLaneLerp * 1.28 : baseLaneLerp;
  const lerpStep = Math.min(1, laneLerp * dt);
  player.visualLane += laneDiff * lerpStep;
  if (Math.abs(player.lane - player.visualLane) < 0.002) {
    player.visualLane = player.lane;
  }

  // Spring strong wind gust only adds subtle visual tilt — never overrides or delays lane commands!
  const windGust =
    isSpring && diffSpec.springWindStrength > 0 && Math.abs(laneDiff) < 0.05
      ? Math.sin(elapsedTime * 3.1) * diffSpec.springWindStrength
      : 0;
  const targetSteer = Math.max(-1, Math.min(1, laneDiff * (isWinter ? 2.4 : 1.9) + windGust));
  player.steerAngle += (targetSteer - player.steerAngle) * Math.min(1, steerLerp * dt);

  // Timers
  if (player.invulnerableTimer > 0) player.invulnerableTimer = Math.max(0, player.invulnerableTimer - dt);
  if (player.shakeTimer > 0) player.shakeTimer = Math.max(0, player.shakeTimer - dt);
  if (player.hitFlashTimer > 0) player.hitFlashTimer = Math.max(0, player.hitFlashTimer - dt);
  if (player.buffPopTimer > 0) player.buffPopTimer = Math.max(0, player.buffPopTimer - dt);
  if (player.effects.nitroTimer > 0) player.effects.nitroTimer = Math.max(0, player.effects.nitroTimer - dt);
  if (player.effects.shieldTimer > 0) player.effects.shieldTimer = Math.max(0, player.effects.shieldTimer - dt);
  if (player.effects.slowedTimer > 0) player.effects.slowedTimer = Math.max(0, player.effects.slowedTimer - dt);
  if (player.effects.scrambledTimer > 0) {
    player.effects.scrambledTimer = Math.max(0, player.effects.scrambledTimer - dt);
  }
  if (player.toast) {
    player.toast.timer -= dt;
    if (player.toast.timer <= 0) {
      player.toast = null;
    }
  }

  // Speed dynamics with shared course difficulty scale + Bot balance + Nitro + Slow
  const { accelerate, brake } = player.input;
  const hasNitro = player.effects.nitroTimer > 0;
  const isSlowed = player.effects.slowedTimer > 0;
  const botMult = player.isBot ? diffSpec.botSpeedMultiplier : 1;
  const multiplier =
    diffSpec.playerSpeedScale *
    botMult *
    (hasNitro ? NITRO_SPEED_MULTIPLIER : 1) *
    (isSlowed ? SLOW_OPPONENT_MULTIPLIER : 1);

  const effectiveMin = MIN_SPEED * multiplier;
  const effectiveBase = BASE_SPEED * multiplier;
  const effectiveMax = MAX_SPEED * multiplier;

  let targetSpeed: number;
  let rate: number;

  if (brake && !accelerate) {
    targetSpeed = effectiveMin;
    rate = BRAKE_RATE;
  } else if (accelerate && !brake) {
    targetSpeed = effectiveMax;
    rate = hasNitro ? 72 : player.speed < effectiveBase - 1 ? CRASH_RECOVERY_RATE + 5 : ACCEL_RATE;
  } else {
    targetSpeed = effectiveBase;
    rate = hasNitro ? 65 : player.speed < effectiveBase ? CRASH_RECOVERY_RATE : COAST_RETURN_RATE;
  }

  if (player.speed < targetSpeed) {
    player.speed = Math.min(targetSpeed, player.speed + rate * dt);
  } else if (player.speed > targetSpeed) {
    const decelRate = hasNitro ? 40 : isSlowed ? 48 : rate;
    player.speed = Math.max(targetSpeed, player.speed - decelRate * dt);
  }

  if (player.speed > player.maxSpeedReached) {
    player.maxSpeedReached = player.speed;
  }

  player.distance += player.speed * dt;

  // Exhaust / Nitro flames
  if (hasNitro) {
    for (let k = 0; k < 2; k++) {
      player.particles.push({
        x: (k === 0 ? -1 : 1) * (6 + Math.random() * 2.5),
        y: 28 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 28,
        vy: 150 + Math.random() * 90,
        life: 0.16 + Math.random() * 0.12,
        maxLife: 0.28,
        size: 4.5 + Math.random() * 3.5,
        color: Math.random() < 0.45 ? '#fde047' : Math.random() < 0.75 ? '#fb923c' : '#38bdf8',
        kind: 'flame',
      });
    }
  } else if (accelerate && !brake) {
    // Richer throttle feedback: thicker smoke trail + occasional warm exhaust sparks
    if (Math.random() < 0.72) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const isSpark = Math.random() < 0.38;
      player.particles.push({
        x: side * (6 + Math.random() * 2.5),
        y: 28 + Math.random() * 3,
        vx: (Math.random() - 0.5) * (isSpark ? 26 : 18),
        vy: isSpark ? 125 + Math.random() * 65 : 75 + Math.random() * 45,
        life: isSpark ? 0.14 + Math.random() * 0.08 : 0.32 + Math.random() * 0.18,
        maxLife: isSpark ? 0.22 : 0.5,
        size: isSpark ? 2.4 + Math.random() * 1.8 : 4.2 + Math.random() * 3.8,
        color: isSpark
          ? Math.random() < 0.5
            ? '#fde047'
            : '#fb923c'
          : 'rgba(226, 232, 240, 0.45)',
        kind: isSpark ? 'boost' : 'smoke',
      });
    }
  }

  // Obstacles & Collisions
  const playerHalfLen = (PLAYER_LENGTH_METERS * PLAYER_HITBOX_SHRINK_Y) / 2;
  const playerHalfWidth = (PLAYER_WIDTH_RATIO * PLAYER_HITBOX_SHRINK_X) / 2;

  for (let i = 0; i < player.obstacles.length; i++) {
    const obs = player.obstacles[i];
    obs.distance += obs.speed * dt;

    if (obs.hit) {
      obs.hitOffsetX += (obs.hitOffsetX >= 0 ? 1 : -1) * 2.2 * dt;
      obs.hitSpin += (obs.hitOffsetX >= 0 ? 1 : -1) * 2.8 * dt;
      continue;
    }

    const obsHalfLen = (obs.lengthMeters * 0.85) / 2;
    const obsHalfWidth = (obs.widthRatio * 0.82) / 2;

    const distDelta = Math.abs(obs.distance - player.distance);
    const laneDelta = Math.abs(obs.lane - player.visualLane);

    if (distDelta < playerHalfLen + obsHalfLen && laneDelta < playerHalfWidth + obsHalfWidth) {
      if (player.effects.shieldTimer > 0) {
        obs.hit = true;
        obs.hitOffsetX = player.visualLane <= obs.lane ? 0.16 : -0.16;
        player.shakeTimer = SHAKE_DURATION * 0.45;
        spawnShieldSmashParticles(player);
        state.soundQueue.push({ type: 'shield_smash' });
        continue;
      }

      if (player.invulnerableTimer > 0) continue;

      obs.hit = true;
      obs.hitOffsetX = player.visualLane <= obs.lane ? 0.08 : -0.08;
      player.hits += 1;
      player.speed = Math.min(player.speed, CRASH_SPEED);
      player.invulnerableTimer = INVULNERABLE_DURATION;
      player.shakeTimer = SHAKE_DURATION;
      player.hitFlashTimer = HIT_FLASH_DURATION;
      spawnCrashParticles(player);
      state.soundQueue.push({ type: 'crash' });
    }
  }

  // Mystery Boxes
  let triggeredHumanQuiz = false;
  for (let i = 0; i < player.mysteryBoxes.length; i++) {
    const box = player.mysteryBoxes[i];
    if (box.collected) continue;

    const distDelta = Math.abs(box.distance - player.distance);
    const laneDelta = Math.abs(box.lane - player.visualLane);

    if (
      distDelta < playerHalfLen + MYSTERY_BOX_PICKUP_HALF_LEN &&
      laneDelta < playerHalfWidth + MYSTERY_BOX_PICKUP_HALF_WIDTH
    ) {
      box.collected = true;
      player.boxesCollected += 1;
      spawnMysteryBurstParticles(player);
      state.soundQueue.push({ type: 'pickup' });

      if (player.isBot) {
        if (!player.botQuiz.active) {
          player.botQuiz = { active: true, timer: BOT_QUIZ_SOLVE_SECONDS };
        }
      } else if (!triggeredHumanQuiz && state.activeQuizzes[player.id] === null) {
        triggerHumanQuiz(state, player);
        triggeredHumanQuiz = true;
      }
    }
  }

  // Finish line check against configured raceDistance
  if (player.distance >= raceDistance && player.finishTime === null) {
    player.distance = raceDistance;
    player.finishTime = elapsedTime;
  }

  updateParticles(player.particles, dt);
  return triggeredHumanQuiz;
}

export function stepGameState(state: GameState, rawDt: number): void {
  const dt = Math.min(rawDt, 0.05);

  if (state.phase === 'paused') {
    return;
  }

  if (state.phase === 'quiz') {
    // Both cars stay frozen while each open quiz counts down independently
    (['p1', 'p2'] as PlayerId[]).forEach((id) => {
      const quiz = state.activeQuizzes[id];
      if (!quiz) return;
      quiz.timeRemaining -= dt;
      if (quiz.timeRemaining <= 0) {
        applyWrongQuizPenalty(state, id, true);
        state.activeQuizzes[id] = null;
      }
    });

    if (state.activeQuizzes.p1 === null && state.activeQuizzes.p2 === null) {
      state.phase = 'racing';
    }
    return;
  }

  if (state.phase === 'idle') {
    updateParticles(state.players.p1.particles, dt);
    updateParticles(state.players.p2.particles, dt);
    return;
  }

  if (state.phase === 'countdown') {
    const prevInt = Math.ceil(state.countdownTimer);
    state.countdownTimer -= dt;
    const nextInt = Math.ceil(state.countdownTimer);

    if (nextInt > 0 && nextInt < prevInt) {
      state.soundQueue.push({ type: 'countdown', value: nextInt });
    }

    (['p1', 'p2'] as PlayerId[]).forEach((id) => {
      const p = state.players[id];
      const diff = p.lane - p.visualLane;
      p.visualLane += diff * Math.min(1, LANE_LERP_SPEED * dt);
      p.steerAngle += (Math.max(-1, Math.min(1, diff * 1.9)) - p.steerAngle) * Math.min(1, 18 * dt);
    });

    if (state.countdownTimer <= 0) {
      state.phase = 'racing';
      state.countdownTimer = 0;
      state.players.p1.speed = BASE_SPEED * 0.72;
      state.players.p2.speed = BASE_SPEED * 0.72;
      state.soundQueue.push({ type: 'go' });
    }
    return;
  }

  if (state.phase === 'finished') {
    (['p1', 'p2'] as PlayerId[]).forEach((id) => {
      const p = state.players[id];
      p.speed = Math.max(0, p.speed - 28 * dt);
      if (p.shakeTimer > 0) p.shakeTimer = Math.max(0, p.shakeTimer - dt);
      if (p.buffPopTimer > 0) p.buffPopTimer = Math.max(0, p.buffPopTimer - dt);
      updateParticles(p.particles, dt);
    });
    return;
  }

  state.elapsedTime += dt;

  const p1 = state.players.p1;
  const p2 = state.players.p2;

  if (p2.isBot) {
    updateBotAI(state, p2, dt);
  }

  // Always step BOTH players so simultaneous Mystery Box pickups never overwrite/skip P2!
  updatePlayerPhysics(state, p1, dt, state.elapsedTime);
  updatePlayerPhysics(state, p2, dt, state.elapsedTime);

  const p1Done = p1.finishTime !== null;
  const p2Done = p2.finishTime !== null;

  if (p1Done || p2Done) {
    state.activeQuizzes = { p1: null, p2: null };
    state.phase = 'finished';
    state.soundQueue.push({ type: 'finish' });
    if (p1Done && p2Done) {
      state.winner = 'draw';
      spawnConfettiParticles(p1);
      spawnConfettiParticles(p2);
    } else if (p1Done) {
      state.winner = 'p1';
      spawnConfettiParticles(p1);
    } else {
      state.winner = 'p2';
      spawnConfettiParticles(p2);
    }
  }
}

function buildPlayerSnapshot(p: PlayerState, raceDistance: RaceDistance): PlayerHudSnapshot {
  return {
    id: p.id,
    name: p.name,
    isBot: p.isBot,
    carModel: p.carModel,
    colorId: p.colorId,
    color: p.color,
    colorLight: p.colorLight,
    distance: Math.min(raceDistance, p.distance),
    speedKmh: Math.round(p.speed * SPEED_TO_KMH),
    speedRatio: Math.max(0, Math.min(1, (p.speed - MIN_SPEED) / (MAX_SPEED * 1.4 - MIN_SPEED))),
    progress: Math.max(0, Math.min(1, p.distance / raceDistance)),
    invulnerable: p.invulnerableTimer > 0,
    invulnerableRemaining: p.invulnerableTimer,
    buffPopActive: p.buffPopTimer > 0,
    hits: p.hits,
    boxesCollected: p.boxesCollected,
    quizCorrect: p.quizCorrect,
    maxSpeedKmh: Math.round(p.maxSpeedReached * SPEED_TO_KMH),
    finishTime: p.finishTime,
    isAccelerating: p.input.accelerate && !p.input.brake,
    isBraking: p.input.brake && !p.input.accelerate,
    effects: { ...p.effects },
    botSolvingQuiz: p.botQuiz.active,
    botQuizRemaining: p.botQuiz.timer,
    toast: p.toast ? { ...p.toast } : null,
  };
}

export function buildHudSnapshot(state: GameState): GameHudSnapshot {
  const p1 = state.players.p1;
  const p2 = state.players.p2;
  const diff = p1.distance - p2.distance;
  const leader: PlayerId | 'tie' = Math.abs(diff) < 0.5 ? 'tie' : diff > 0 ? 'p1' : 'p2';

  let countdownDisplay: number | null = null;
  if (state.phase === 'countdown') {
    countdownDisplay = Math.ceil(state.countdownTimer);
  }

  return {
    phase: state.phase,
    config: { ...state.config },
    raceDistance: state.config.raceDistance,
    season: state.config.season,
    timeOfDay: state.config.timeOfDay,
    countdownDisplay,
    elapsedTime: state.elapsedTime,
    winner: state.winner,
    leader,
    gapMeters: Math.abs(diff),
    activeQuizzes: {
      p1: state.activeQuizzes.p1 ? { ...state.activeQuizzes.p1 } : null,
      p2: state.activeQuizzes.p2 ? { ...state.activeQuizzes.p2 } : null,
    },
    newRecordPlayerIds: [...state.newRecordPlayerIds],
    p1: buildPlayerSnapshot(p1, state.config.raceDistance),
    p2: buildPlayerSnapshot(p2, state.config.raceDistance),
  };
}
