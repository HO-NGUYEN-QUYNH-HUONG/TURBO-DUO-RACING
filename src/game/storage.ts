import { CAR_COLOR_MAP, CAR_MODELS, DEFAULT_GAME_CONFIG, RACE_DISTANCES } from './constants';
import type {
  CarColorId,
  CarModelId,
  GameConfig,
  GameDifficulty,
  LeaderboardEntry,
  QuizTopicFilter,
  RaceDistance,
  Season,
  UiTheme,
} from '../types/game';

const CONFIG_STORAGE_KEY = 'turbo_duo_config_v1';
const LEADERBOARD_STORAGE_KEY = 'turbo_duo_leaderboard_v1';
const UI_THEME_STORAGE_KEY = 'turbo_duo_theme_v1';
const MAX_LEADERBOARD_ENTRIES = 10;

const VALID_MODELS = new Set<CarModelId>(CAR_MODELS.map((m) => m.id));
const VALID_COLORS = new Set<CarColorId>(Object.keys(CAR_COLOR_MAP) as CarColorId[]);
const VALID_SEASONS = new Set<Season>(['spring', 'summer', 'autumn', 'winter']);
const VALID_DIFFICULTIES = new Set<GameDifficulty>(['easy', 'medium', 'hard']);
const VALID_TOPICS = new Set<QuizTopicFilter>(['all', 'anime', 'english', 'trivia']);
const VALID_DISTANCES = new Set<RaceDistance>(RACE_DISTANCES);

export function loadUiTheme(): UiTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const raw = window.localStorage.getItem(UI_THEME_STORAGE_KEY);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveUiTheme(theme: UiTheme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UI_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore quota/privacy errors
  }
}

export function loadSavedConfig(): GameConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_GAME_CONFIG };
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_CONFIG };
    const parsed = JSON.parse(raw) as Partial<GameConfig>;

    return {
      mode: parsed.mode === '2p' ? '2p' : '1p',
      difficulty:
        parsed.difficulty && VALID_DIFFICULTIES.has(parsed.difficulty)
          ? parsed.difficulty
          : DEFAULT_GAME_CONFIG.difficulty,
      topicFilter:
        parsed.topicFilter && VALID_TOPICS.has(parsed.topicFilter)
          ? parsed.topicFilter
          : DEFAULT_GAME_CONFIG.topicFilter,
      raceDistance:
        parsed.raceDistance && VALID_DISTANCES.has(parsed.raceDistance)
          ? parsed.raceDistance
          : DEFAULT_GAME_CONFIG.raceDistance,
      season:
        parsed.season && VALID_SEASONS.has(parsed.season)
          ? parsed.season
          : DEFAULT_GAME_CONFIG.season,
      timeOfDay: parsed.timeOfDay === 'night' ? 'night' : 'day',
      p1Name: typeof parsed.p1Name === 'string' ? parsed.p1Name.slice(0, 14) : DEFAULT_GAME_CONFIG.p1Name,
      p2Name: typeof parsed.p2Name === 'string' ? parsed.p2Name.slice(0, 14) : DEFAULT_GAME_CONFIG.p2Name,
      p1Color:
        parsed.p1Color && VALID_COLORS.has(parsed.p1Color)
          ? parsed.p1Color
          : DEFAULT_GAME_CONFIG.p1Color,
      p2Color:
        parsed.p2Color && VALID_COLORS.has(parsed.p2Color)
          ? parsed.p2Color
          : DEFAULT_GAME_CONFIG.p2Color,
      p1CarModel:
        parsed.p1CarModel && VALID_MODELS.has(parsed.p1CarModel)
          ? parsed.p1CarModel
          : DEFAULT_GAME_CONFIG.p1CarModel,
      p2CarModel:
        parsed.p2CarModel && VALID_MODELS.has(parsed.p2CarModel)
          ? parsed.p2CarModel
          : DEFAULT_GAME_CONFIG.p2CarModel,
    };
  } catch {
    return { ...DEFAULT_GAME_CONFIG };
  }
}

export function saveConfig(config: GameConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota/privacy errors
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is LeaderboardEntry =>
          item &&
          typeof item.id === 'string' &&
          typeof item.playerName === 'string' &&
          typeof item.finishTime === 'number' &&
          Number.isFinite(item.finishTime),
      )
      .sort((a, b) => a.finishTime - b.finishTime)
      .slice(0, MAX_LEADERBOARD_ENTRIES);
  } catch {
    return [];
  }
}

export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LEADERBOARD_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_LEADERBOARD_ENTRIES)),
    );
  } catch {
    // Ignore quota/privacy errors
  }
}

export function clearLeaderboard(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LEADERBOARD_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/** Add a finishing entry if it ranks inside Top 10 fastest times; returns whether it made Top 10 */
export function addLeaderboardEntry(entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>): {
  entries: LeaderboardEntry[];
  madeTop10: boolean;
} {
  const existing = loadLeaderboard();
  const fullEntry: LeaderboardEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };

  const merged = [...existing, fullEntry].sort((a, b) => a.finishTime - b.finishTime);
  const top10 = merged.slice(0, MAX_LEADERBOARD_ENTRIES);
  const madeTop10 = top10.some((item) => item.id === fullEntry.id);

  if (madeTop10) {
    saveLeaderboard(top10);
  }
  return { entries: top10, madeTop10 };
}
