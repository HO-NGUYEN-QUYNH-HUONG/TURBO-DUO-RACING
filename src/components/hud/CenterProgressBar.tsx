import type { CSSProperties } from 'react';
import {
  Flag,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SEASONS } from '../../game/constants';
import { BGM_TRACK_MAP } from '../../game/soundManager';
import type { BgmMode, GameHudSnapshot } from '../../types/game';
import styles from './CenterProgressBar.module.css';

interface CenterProgressBarProps {
  hud: GameHudSnapshot;
  bgmMode: BgmMode;
  sfxEnabled: boolean;
  onPauseToggle: () => void;
  onRestart: () => void;
  onNextTrack: () => void;
  onToggleMuteBgm: () => void;
  onToggleSfx: () => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  if (mins > 0) {
    return `${mins}:${secs.toString().padStart(2, '0')}.${tenths}`;
  }
  return `${secs.toString().padStart(2, '0')}.${tenths}s`;
}

export function CenterProgressBar({
  hud,
  bgmMode,
  sfxEnabled,
  onPauseToggle,
  onRestart,
  onNextTrack,
  onToggleMuteBgm,
  onToggleSfx,
}: CenterProgressBarProps) {
  const p1Pct = hud.p1.progress * 100;
  const p2Pct = hud.p2.progress * 100;
  const dist = hud.raceDistance;
  const seasonMeta = SEASONS.find((s) => s.id === hud.season) ?? SEASONS[0];

  const trackLabel = bgmMode === 'off' ? 'Nhạc: Tắt' : BGM_TRACK_MAP[bgmMode].name;
  const bgmBtnClass = `${styles.iconBtn} ${bgmMode === 'off' ? styles.bgmOff : styles.bgmEnergetic}`;
  const sfxBtnClass = `${styles.iconBtn} ${sfxEnabled ? styles.sfxOn : styles.sfxOff}`;

  const p1Vars = {
    '--player-color': hud.p1.color,
    '--player-light': hud.p1.colorLight,
  } as CSSProperties;

  const p2Vars = {
    '--player-color': hud.p2.color,
    '--player-light': hud.p2.colorLight,
  } as CSSProperties;

  const leaderVars = {
    '--leader-color': hud.leader === 'p1' ? hud.p1.colorLight : hud.p2.colorLight,
  } as CSSProperties;

  return (
    <aside className={styles.sidebar}>
      {/* Top Timer, Season, Track Name & Quick Audio Controls */}
      <div className={styles.topGroup}>
        <div className={styles.infoBox}>
          <div className={styles.infoLabel}>
            {hud.timeOfDay === 'night' ? '🌙' : '☀️'} {seasonMeta.icon} {seasonMeta.label}
          </div>
          <div className={styles.timerValue}>{formatTime(hud.elapsedTime)}</div>
        </div>

        <div className={styles.trackName} title={trackLabel}>
          ♪ {trackLabel}
        </div>

        <div className={styles.iconRow}>
          <button
            type="button"
            onClick={onToggleMuteBgm}
            title={bgmMode === 'off' ? 'Bật nhạc nền' : 'Tắt nhạc nền'}
            className={bgmBtnClass}
          >
            <Music className={styles.icon} />
          </button>
          <button
            type="button"
            onClick={onNextTrack}
            title="Đổi bài nhạc kế tiếp"
            className={styles.iconBtn}
          >
            <SkipForward className={styles.icon} />
          </button>
        </div>

        <div className={styles.iconRow}>
          <button
            type="button"
            onClick={onToggleSfx}
            title={sfxEnabled ? 'Tắt âm thanh SFX' : 'Bật âm thanh SFX'}
            className={sfxBtnClass}
          >
            {sfxEnabled ? <Volume2 className={styles.icon} /> : <VolumeX className={styles.icon} />}
          </button>

          {(hud.phase === 'racing' || hud.phase === 'paused') && (
            <>
              <button
                type="button"
                onClick={onPauseToggle}
                title="Tạm dừng (P)"
                className={styles.iconBtn}
              >
                {hud.phase === 'paused' ? (
                  <Play className={styles.icon} />
                ) : (
                  <Pause className={styles.icon} />
                )}
              </button>
            </>
          )}
        </div>

        {(hud.phase === 'racing' || hud.phase === 'paused') && (
          <button
            type="button"
            onClick={onRestart}
            title="Chơi lại (R)"
            className={styles.iconBtn}
          >
            <RotateCcw className={styles.icon} />
          </button>
        )}
      </div>

      {/* Center Vertical Dynamic Progress Track */}
      <div className={styles.trackSection}>
        <div className={styles.finishBadge}>
          <Flag className={styles.flagIcon} />
          <span>{dist}m</span>
        </div>

        <div className={styles.trackWrapper}>
          <div className={styles.trackRail}>
            {[25, 50, 75].map((pct) => (
              <div key={pct} className={styles.tick} style={{ bottom: `${pct}%` }}>
                <div className={styles.tickLine} />
                <span className={styles.tickLabel}>{Math.round((dist * pct) / 100)}</span>
              </div>
            ))}

            <div className={`${styles.laneBar} ${styles.laneBarLeft}`} style={p1Vars}>
              <div className={styles.laneFill} style={{ height: `${p1Pct}%` }} />
            </div>

            <div className={`${styles.laneBar} ${styles.laneBarRight}`} style={p2Vars}>
              <div className={styles.laneFill} style={{ height: `${p2Pct}%` }} />
            </div>

            <div
              className={`${styles.marker} ${styles.markerLeft}`}
              style={{ ...p1Vars, bottom: `${p1Pct}%` }}
            >
              1
            </div>

            <div
              className={`${styles.marker} ${styles.markerRight}`}
              style={{ ...p2Vars, bottom: `${p2Pct}%` }}
            >
              {hud.p2.isBot ? 'B' : '2'}
            </div>
          </div>
        </div>

        <div className={styles.startLabel}>0m</div>
      </div>

      {/* Bottom Lead Gap Indicator */}
      <div className={styles.leaderBox}>
        <div className={styles.leaderLabel}>Dẫn đầu</div>
        {hud.leader === 'tie' ? (
          <div className={styles.leaderTie}>Hòa</div>
        ) : (
          <div className={styles.leaderValue} style={leaderVars}>
            {hud.leader === 'p1' ? hud.p1.name : hud.p2.name} +{Math.round(hud.gapMeters)}m
          </div>
        )}
      </div>
    </aside>
  );
}
