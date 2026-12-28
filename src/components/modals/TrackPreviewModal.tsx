import { useEffect, useRef, useState } from 'react';
import { Eye, Pause, Play, X } from 'lucide-react';
import { DIFFICULTY_SPECS, SEASONS } from '../../game/constants';
import { createInitialGameState, stepGameState } from '../../game/engine';
import { renderPlayerViewport } from '../../game/renderer';
import type { GameConfig, GameState } from '../../types/game';
import styles from './TrackPreviewModal.module.css';

interface TrackPreviewModalProps {
  config: GameConfig;
  onClose: () => void;
}

function getZoneDisplayLabel(meter: number, config: GameConfig): string {
  if (config.raceDistance === 2000 && meter >= 1000) {
    return '⚡ Chặng 2: Cao tốc hiện đại';
  }
  if (config.raceDistance === 3000) {
    if (meter >= 2000) return '⚡ Chặng 3: Đại lộ cao tốc';
    if (meter >= 1000) return '🌊 Chặng 2: Cầu lớn vượt sông';
  }
  if (config.season === 'summer') {
    const cycle = ((meter % 200) + 200) % 200;
    if (cycle >= 60 && cycle < 140) {
      return '🌊 Cầu sông mùa Hạ';
    }
  }
  const seasonMeta = SEASONS.find((s) => s.id === config.season) ?? SEASONS[0];
  return `${seasonMeta.icon} Đường đua mùa ${seasonMeta.label}`;
}

function buildDemoState(config: GameConfig, startMeter = 0): GameState {
  // Reuse the real engine with mode='1p' so players.p2 runs the real auto-driving Bot AI
  const demoConfig: GameConfig = {
    ...config,
    mode: '1p',
    p2CarModel: config.p1CarModel,
    p2Color: config.p1Color,
    p2Name: config.p1Name || 'DEMO',
  };
  const state = createInitialGameState(20261226, demoConfig);
  state.phase = 'racing';
  state.players.p2.speed = 32;
  state.players.p2.distance = Math.min(config.raceDistance - 15, startMeter);
  // Keep demo car safely invincible so preview cruise stays smooth
  state.players.p2.invulnerableTimer = 99999;
  state.players.p1.distance = -999; // Keep P1 out of the finish race in demo
  return state;
}

export function TrackPreviewModal({ config, onClose }: TrackPreviewModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const demoStateRef = useRef<GameState>(buildDemoState(config, 0));
  const pausedRef = useRef<boolean>(false);
  const timeRef = useRef<number>(0);
  const transitionTimerRef = useRef<number | null>(null);

  const [paused, setPaused] = useState<boolean>(false);
  const [displayMeter, setDisplayMeter] = useState<number>(0);
  const [transitioning, setTransitioning] = useState<boolean>(false);

  const seasonMeta = SEASONS.find((s) => s.id === config.season) ?? SEASONS[0];
  const diffSpec = DIFFICULTY_SPECS[config.difficulty];
  const summaryText = `${config.raceDistance}m • ${seasonMeta.label} • ${
    config.timeOfDay === 'night' ? 'Đêm' : 'Ngày'
  } • ${diffSpec.label}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const jumpToMeter = (meter: number) => {
    const clamped = Math.max(0, Math.min(config.raceDistance - 15, meter));
    const state = demoStateRef.current;
    state.players.p2.distance = clamped;
    state.players.p2.finishTime = null;
    state.players.p2.invulnerableTimer = 99999;
    state.phase = 'racing';
    // Shift obstacles cleanly by resetting demo track at target meter
    const rebuilt = buildDemoState(config, clamped);
    // Keep nearby obstacles cleared for a smooth visual jump
    rebuilt.players.p2.obstacles.forEach((obs) => {
      if (obs.distance < clamped - 15) {
        obs.hit = true;
      }
    });
    demoStateRef.current = rebuilt;
    setDisplayMeter(Math.floor(clamped));

    setTransitioning(true);
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      setTransitioning(false);
    }, 160);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let lastUiUpdate = 0;
    let cachedPixelW = 0;
    let cachedPixelH = 0;
    let dims = { width: 260, height: 220, dpr: Math.min(window.devicePixelRatio || 1, 2) };

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = Math.max(220, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextPixelW = Math.floor(width * dpr);
      const nextPixelH = Math.floor(height * dpr);

      // Only reallocate GPU backing buffer when pixel dimensions actually change (fixes mobile flicker)
      if (nextPixelW !== cachedPixelW || nextPixelH !== cachedPixelH) {
        cachedPixelW = nextPixelW;
        cachedPixelH = nextPixelH;
        canvas.width = nextPixelW;
        canvas.height = nextPixelH;
      }
      dims = { width, height, dpr };
    };

    syncCanvasSize();
    const observer = new ResizeObserver(syncCanvasSize);
    observer.observe(stage);

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const state = demoStateRef.current;
      if (!pausedRef.current) {
        timeRef.current += dt;
        // Loop back gracefully to 0m when demo approaches finish
        if (state.players.p2.distance >= config.raceDistance - 8) {
          demoStateRef.current = buildDemoState(config, 0);
        } else {
          state.players.p2.invulnerableTimer = 99999;
          state.players.p2.finishTime = null;
          state.players.p1.distance = -999;
          // Suppress bot quiz popups in visual demo
          state.players.p2.botQuiz.active = false;
          state.players.p2.toast = null;
          stepGameState(state, dt);
          state.soundQueue.length = 0;
        }
      }

      const activeState = demoStateRef.current;
      const demoCar = activeState.players.p2;
      // Draw cleanly without the blinking post-crash ring on demo car
      const prevInvuln = demoCar.invulnerableTimer;
      demoCar.invulnerableTimer = 0;
      ctx.setTransform(dims.dpr, 0, 0, dims.dpr, 0, 0);
      renderPlayerViewport(
        ctx,
        dims.width,
        dims.height,
        demoCar,
        timeRef.current,
        'racing',
        config.raceDistance,
        config.season,
        config.difficulty,
        config.timeOfDay,
        true,
      );
      demoCar.invulnerableTimer = prevInvuln;

      if (now - lastUiUpdate >= 80) {
        lastUiUpdate = now;
        setDisplayMeter(Math.floor(Math.max(0, Math.min(config.raceDistance, demoCar.distance))));
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [config]);

  const jumpMarks: Array<{ meter: number; label: string }> = [
    { meter: 0, label: '0m • Xuất phát' },
  ];
  if (config.raceDistance >= 2000) {
    jumpMarks.push({
      meter: 1000,
      label: config.raceDistance === 3000 ? '1000m • Cầu lớn' : '1000m • Cao tốc',
    });
  }
  if (config.raceDistance >= 3000) {
    jumpMarks.push({ meter: 2000, label: '2000m • Đại lộ' });
  }
  jumpMarks.push({
    meter: Math.max(0, config.raceDistance - 40),
    label: `${config.raceDistance}m • Đích`,
  });

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.iconBadge}>
              <Eye className={styles.headerIcon} />
            </span>
            <div>
              <h2 className={styles.title}>Xem trước lộ trình đường đua</h2>
              <p className={styles.subtitle}>{summaryText}</p>
            </div>
          </div>

          <button type="button" onClick={onClose} className={styles.closeBtn} title="Đóng (Esc)">
            <X className={styles.closeIcon} />
          </button>
        </div>

        <div ref={stageRef} className={styles.stageWrap}>
          <canvas
            ref={canvasRef}
            className={`${styles.canvas} ${transitioning ? styles.canvasTransition : ''}`}
          />
          <div className={styles.hudTop}>
            <span className={styles.zonePill}>{getZoneDisplayLabel(displayMeter, config)}</span>
            <span className={styles.meterPill}>
              {displayMeter}m / {config.raceDistance}m
            </span>
          </div>
        </div>

        <div className={styles.controlsPanel}>
          <div className={styles.sliderRow}>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className={styles.playBtn}
              title={paused ? 'Tiếp tục chạy demo' : 'Tạm dừng demo'}
            >
              {paused ? <Play className={styles.playIcon} /> : <Pause className={styles.playIcon} />}
            </button>
            <span className={styles.sliderBound}>0m</span>
            <input
              type="range"
              min={0}
              max={config.raceDistance - 15}
              step={10}
              value={Math.min(config.raceDistance - 15, displayMeter)}
              onChange={(e) => jumpToMeter(Number(e.target.value))}
              className={styles.slider}
              aria-label="Kéo để xem từng mốc lộ trình"
            />
            <span className={styles.sliderBound}>{config.raceDistance}m</span>
          </div>

          <div className={styles.jumpRow}>
            <div className={styles.jumpGroup}>
              <span className={styles.jumpLabel}>Nhảy nhanh:</span>
              {jumpMarks.map((mark) => (
                <button
                  key={mark.meter}
                  type="button"
                  onClick={() => jumpToMeter(mark.meter)}
                  className={styles.jumpBtn}
                >
                  {mark.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={onClose} className={styles.closeTextBtn}>
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
