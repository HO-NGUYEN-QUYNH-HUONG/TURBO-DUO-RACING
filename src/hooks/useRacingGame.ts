import { useCallback, useEffect, useRef, useState } from 'react';
import {
  answerPlayerQuiz,
  buildHudSnapshot,
  createInitialGameState,
  drainSoundEvents,
  setPlayerInput,
  shiftPlayerLane,
  startRace,
  stepGameState,
  togglePause,
  updateGameConfig,
} from '../game/engine';
import { renderPlayerViewport } from '../game/renderer';
import { soundManager } from '../game/soundManager';
import {
  addLeaderboardEntry,
  clearLeaderboard,
  loadLeaderboard,
  loadSavedConfig,
  saveConfig,
} from '../game/storage';
import type {
  BgmMode,
  GameConfig,
  GameHudSnapshot,
  GameState,
  LeaderboardEntry,
  PlayerId,
} from '../types/game';

export interface CanvasHandle {
  canvas: HTMLCanvasElement | null;
  width: number;
  height: number;
}

const P1_ANSWER_CODES: Record<string, 0 | 1 | 2 | 3> = {
  Digit1: 0,
  Numpad1: 0,
  Digit2: 1,
  Numpad2: 1,
  Digit3: 2,
  Numpad3: 2,
  Digit4: 3,
  Numpad4: 3,
};

const P2_ANSWER_CODES: Record<string, 0 | 1 | 2 | 3> = {
  KeyJ: 0,
  KeyK: 1,
  KeyL: 2,
  Semicolon: 3,
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Always prefer physical `e.code` so Vietnamese IMEs (Unikey/EVKey sending 'đ', 'ă', 'â', etc.)
 * never break movement or lane switching. Falls back to `e.key` only when `e.code` is empty.
 */
function resolveGameKeyCode(e: KeyboardEvent): string {
  if (e.code) return e.code;
  const k = e.key.toLowerCase();
  if (k === 'a' || k === 'ă' || k === 'â') return 'KeyA';
  if (k === 'd' || k === 'đ') return 'KeyD';
  if (k === 'w' || k === 'ư') return 'KeyW';
  if (k === 's') return 'KeyS';
  if (k === 'arrowleft') return 'ArrowLeft';
  if (k === 'arrowright') return 'ArrowRight';
  if (k === 'arrowup') return 'ArrowUp';
  if (k === 'arrowdown') return 'ArrowDown';
  return '';
}

function blurActiveButton(): void {
  const el = document.activeElement;
  if (el instanceof HTMLButtonElement) {
    el.blur();
  }
}

export function useRacingGame(isOverlayBlocked = false) {
  const gameStateRef = useRef<GameState>(
    createInitialGameState(undefined, loadSavedConfig()),
  );
  const visualTimeRef = useRef<number>(0);
  const overlayBlockedRef = useRef<boolean>(isOverlayBlocked);

  useEffect(() => {
    overlayBlockedRef.current = isOverlayBlocked;
  }, [isOverlayBlocked]);

  const p1CanvasRef = useRef<CanvasHandle>({ canvas: null, width: 0, height: 0 });
  const p2CanvasRef = useRef<CanvasHandle>({ canvas: null, width: 0, height: 0 });

  const [hud, setHud] = useState<GameHudSnapshot>(() =>
    buildHudSnapshot(createInitialGameState(0, loadSavedConfig())),
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [bgmMode, setBgmMode] = useState<BgmMode>(() => soundManager.getBgmMode());
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => soundManager.isSfxEnabled());

  const registerCanvas = useCallback((playerId: PlayerId, handle: CanvasHandle) => {
    if (playerId === 'p1') {
      p1CanvasRef.current = handle;
    } else {
      p2CanvasRef.current = handle;
    }
  }, []);

  const syncHudNow = useCallback(() => {
    setHud(buildHudSnapshot(gameStateRef.current));
  }, []);

  const syncBgmWithPhase = useCallback((phase: GameState['phase']) => {
    if (phase === 'idle' || phase === 'countdown' || phase === 'racing') {
      soundManager.startBgm();
    } else if (phase === 'quiz') {
      soundManager.setBgmDuck(true);
    } else {
      soundManager.stopBgm();
    }
  }, []);

  const handleSetBgmMode = useCallback(
    (mode: BgmMode) => {
      soundManager.unlock();
      soundManager.setBgmMode(mode);
      setBgmMode(mode);
      if (mode !== 'off') {
        syncBgmWithPhase(gameStateRef.current.phase);
      }
    },
    [syncBgmWithPhase],
  );

  const handleNextTrack = useCallback(() => {
    soundManager.unlock();
    const next = soundManager.nextTrack();
    setBgmMode(next);
    syncBgmWithPhase(gameStateRef.current.phase);
  }, [syncBgmWithPhase]);

  const handleToggleMuteBgm = useCallback(() => {
    soundManager.unlock();
    const next = soundManager.toggleMuteBgm();
    setBgmMode(next);
    if (next !== 'off') {
      syncBgmWithPhase(gameStateRef.current.phase);
    }
  }, [syncBgmWithPhase]);

  const handleToggleSfx = useCallback(() => {
    soundManager.unlock();
    const next = !soundManager.isSfxEnabled();
    soundManager.setSfxEnabled(next);
    setSfxEnabled(next);
  }, []);

  const handleConfigChange = useCallback(
    (partial: Partial<GameConfig>) => {
      const next: GameConfig = { ...gameStateRef.current.config, ...partial };
      saveConfig(next);
      updateGameConfig(gameStateRef.current, next);
      syncHudNow();
    },
    [syncHudNow],
  );

  const handleClearLeaderboard = useCallback(() => {
    clearLeaderboard();
    setLeaderboard([]);
  }, []);

  const handleStart = useCallback(() => {
    blurActiveButton();
    soundManager.unlock();
    startRace(gameStateRef.current);
    syncBgmWithPhase(gameStateRef.current.phase);
    soundManager.playEvents(drainSoundEvents(gameStateRef.current));
    syncHudNow();
  }, [syncBgmWithPhase, syncHudNow]);

  const handlePauseToggle = useCallback(() => {
    blurActiveButton();
    soundManager.unlock();
    togglePause(gameStateRef.current);
    syncBgmWithPhase(gameStateRef.current.phase);
    syncHudNow();
  }, [syncBgmWithPhase, syncHudNow]);

  const handleBackToMenu = useCallback(() => {
    blurActiveButton();
    const currentConfig = { ...gameStateRef.current.config };
    gameStateRef.current = createInitialGameState(undefined, currentConfig);
    syncBgmWithPhase('idle');
    syncHudNow();
  }, [syncBgmWithPhase, syncHudNow]);

  const handleAnswerQuiz = useCallback(
    (playerId: PlayerId, choiceIndex: 0 | 1 | 2 | 3) => {
      soundManager.unlock();
      answerPlayerQuiz(gameStateRef.current, playerId, choiceIndex);
      syncBgmWithPhase(gameStateRef.current.phase);
      soundManager.playEvents(drainSoundEvents(gameStateRef.current));
      syncHudNow();
    },
    [syncBgmWithPhase, syncHudNow],
  );

  // Multi-touch / swipe controls — isolated per playerId so simultaneous 2P touch never collides
  const handleLaneShift = useCallback((playerId: PlayerId, delta: -1 | 1) => {
    soundManager.unlock();
    const state = gameStateRef.current;
    if (state.phase !== 'racing' && state.phase !== 'countdown') return;
    if (state.players[playerId].isBot) return;
    shiftPlayerLane(state, playerId, delta);
  }, []);

  const handleSetTouchInput = useCallback(
    (playerId: PlayerId, key: 'accelerate' | 'brake', active: boolean) => {
      if (active) {
        soundManager.unlock();
      }
      const state = gameStateRef.current;
      if (state.players[playerId].isBot) return;
      if (active && state.phase !== 'racing' && state.phase !== 'countdown') return;
      setPlayerInput(state, playerId, key, active);
    },
    [],
  );

  // Prime Lobby BGM and auto-start on the player's very first pointer/key interaction
  useEffect(() => {
    soundManager.startBgm();

    const unlockLobbyAudio = () => {
      soundManager.unlock();
      const phase = gameStateRef.current.phase;
      if (phase === 'idle' || phase === 'countdown' || phase === 'racing') {
        soundManager.startBgm();
      }
    };

    window.addEventListener('pointerdown', unlockLobbyAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockLobbyAudio, { once: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockLobbyAudio);
      window.removeEventListener('keydown', unlockLobbyAudio);
      soundManager.stopBgm();
    };
  }, []);

  // Keyboard bindings (independent simultaneous shortcuts for Split Quiz!)
  useEffect(() => {
    const preventDefaultCodes = new Set([
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'Space',
    ]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;

      const code = resolveGameKeyCode(e);
      if (preventDefaultCodes.has(code)) {
        e.preventDefault();
      }

      soundManager.unlock();
      const state = gameStateRef.current;

      // Split Quiz answer shortcuts: both players can answer independently at any time!
      if (state.phase === 'quiz' && !e.repeat) {
        const p1Choice = P1_ANSWER_CODES[code];
        if (p1Choice !== undefined && state.activeQuizzes.p1) {
          answerPlayerQuiz(state, 'p1', p1Choice);
          syncBgmWithPhase(state.phase);
          soundManager.playEvents(drainSoundEvents(state));
          syncHudNow();
          return;
        }
        const p2Choice = P2_ANSWER_CODES[code];
        if (p2Choice !== undefined && state.activeQuizzes.p2) {
          answerPlayerQuiz(state, 'p2', p2Choice);
          syncBgmWithPhase(state.phase);
          soundManager.playEvents(drainSoundEvents(state));
          syncHudNow();
          return;
        }
        return;
      }

      if (!e.repeat) {
        if (code === 'Space' || code === 'Enter') {
          if (overlayBlockedRef.current) return;
          if (state.phase === 'idle' || state.phase === 'finished') {
            blurActiveButton();
            startRace(state);
            syncBgmWithPhase(state.phase);
            soundManager.playEvents(drainSoundEvents(state));
            syncHudNow();
            return;
          }
        }
        if (code === 'KeyP' || code === 'Escape') {
          if (state.phase === 'racing' || state.phase === 'paused') {
            blurActiveButton();
            togglePause(state);
            syncBgmWithPhase(state.phase);
            syncHudNow();
            return;
          }
        }
        if (code === 'KeyR' && state.phase !== 'idle' && state.phase !== 'quiz') {
          blurActiveButton();
          startRace(state);
          syncBgmWithPhase(state.phase);
          soundManager.playEvents(drainSoundEvents(state));
          syncHudNow();
          return;
        }

        // Physical key codes avoid Unikey/EVKey blocking A/D or emitting 'đ', 'ă', 'â'
        if (code === 'KeyA') shiftPlayerLane(state, 'p1', -1);
        if (code === 'KeyD') shiftPlayerLane(state, 'p1', 1);

        if (!state.players.p2.isBot) {
          if (code === 'ArrowLeft') shiftPlayerLane(state, 'p2', -1);
          if (code === 'ArrowRight') shiftPlayerLane(state, 'p2', 1);
        }
      }

      if (code === 'KeyW') setPlayerInput(state, 'p1', 'accelerate', true);
      if (code === 'KeyS') setPlayerInput(state, 'p1', 'brake', true);
      if (!state.players.p2.isBot) {
        if (code === 'ArrowUp') setPlayerInput(state, 'p2', 'accelerate', true);
        if (code === 'ArrowDown') setPlayerInput(state, 'p2', 'brake', true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = resolveGameKeyCode(e);
      const state = gameStateRef.current;
      if (code === 'KeyW') setPlayerInput(state, 'p1', 'accelerate', false);
      if (code === 'KeyS') setPlayerInput(state, 'p1', 'brake', false);
      if (!state.players.p2.isBot) {
        if (code === 'ArrowUp') setPlayerInput(state, 'p2', 'accelerate', false);
        if (code === 'ArrowDown') setPlayerInput(state, 'p2', 'brake', false);
      }
    };

    const onBlur = () => {
      const state = gameStateRef.current;
      setPlayerInput(state, 'p1', 'accelerate', false);
      setPlayerInput(state, 'p1', 'brake', false);
      setPlayerInput(state, 'p2', 'accelerate', false);
      setPlayerInput(state, 'p2', 'brake', false);
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [syncBgmWithPhase, syncHudNow]);

  // Main 60fps requestAnimationFrame loop
  useEffect(() => {
    let rafId = 0;
    let lastTimestamp = performance.now();
    let lastHudEmit = 0;
    let prevPhase = gameStateRef.current.phase;
    let prevCountdown = Math.ceil(gameStateRef.current.countdownTimer);

    const drawSide = (handle: CanvasHandle, playerId: PlayerId) => {
      const { canvas, width, height } = handle;
      if (!canvas || width <= 0 || height <= 0) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const state = gameStateRef.current;
      renderPlayerViewport(
        ctx,
        width,
        height,
        state.players[playerId],
        state.phase === 'idle' ? visualTimeRef.current : state.elapsedTime || visualTimeRef.current,
        state.phase,
        state.config.raceDistance,
        state.config.season,
        state.config.difficulty,
        state.config.timeOfDay,
      );
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const state = gameStateRef.current;
      if (state.phase !== 'paused' && state.phase !== 'quiz') {
        visualTimeRef.current += dt;
      }

      stepGameState(state, dt);

      const sounds = drainSoundEvents(state);
      if (sounds.length > 0) {
        soundManager.playEvents(sounds);
      }

      const phaseChanged = state.phase !== prevPhase;
      if (phaseChanged) {
        syncBgmWithPhase(state.phase);

        // Save finished human player records to Top 10 Leaderboard!
        if (state.phase === 'finished') {
          const newRecordIds: PlayerId[] = [];
          let latestEntries = loadLeaderboard();
          (['p1', 'p2'] as PlayerId[]).forEach((id) => {
            const p = state.players[id];
            if (!p.isBot && p.finishTime !== null) {
              const res = addLeaderboardEntry({
                playerName: p.name,
                carModel: p.carModel,
                colorId: p.colorId,
                raceDistance: state.config.raceDistance,
                difficulty: state.config.difficulty,
                season: state.config.season,
                finishTime: p.finishTime,
                quizCorrect: p.quizCorrect,
                boxesCollected: p.boxesCollected,
              });
              latestEntries = res.entries;
              if (res.madeTop10) newRecordIds.push(id);
            }
          });
          state.newRecordPlayerIds = newRecordIds;
          setLeaderboard(latestEntries);
        }
      }

      drawSide(p1CanvasRef.current, 'p1');
      drawSide(p2CanvasRef.current, 'p2');

      const currentCountdown = Math.ceil(state.countdownTimer);
      const countdownChanged = state.phase === 'countdown' && currentCountdown !== prevCountdown;

      if (phaseChanged || countdownChanged || now - lastHudEmit >= 50) {
        lastHudEmit = now;
        prevPhase = state.phase;
        prevCountdown = currentCountdown;
        setHud(buildHudSnapshot(state));
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [syncBgmWithPhase]);

  return {
    hud,
    leaderboard,
    bgmMode,
    sfxEnabled,
    registerCanvas,
    handleConfigChange,
    handleStart,
    handlePauseToggle,
    handleBackToMenu,
    handleAnswerQuiz,
    handleLaneShift,
    handleSetTouchInput,
    handleSetBgmMode,
    handleNextTrack,
    handleToggleMuteBgm,
    handleToggleSfx,
    handleClearLeaderboard,
  };
}
