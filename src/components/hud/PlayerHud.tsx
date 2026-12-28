import type { CSSProperties } from 'react';
import {
  AlertTriangle,
  Bot,
  Gauge,
  HelpCircle,
  Shield,
  Shuffle,
  Snowflake,
  Sparkles,
  Zap,
} from 'lucide-react';
import { DIFFICULTY_SPECS } from '../../game/constants';
import type { GameDifficulty, PlayerHudSnapshot, RaceDistance } from '../../types/game';
import styles from './PlayerHud.module.css';

interface PlayerHudProps {
  player: PlayerHudSnapshot;
  raceDistance: RaceDistance;
  showKeyHint: boolean;
  difficulty?: GameDifficulty;
  compactBotStrip?: boolean;
}

export function PlayerHud({
  player,
  raceDistance,
  showKeyHint,
  difficulty,
  compactBotStrip = false,
}: PlayerHudProps) {
  const isP1 = player.id === 'p1';
  const remainingMeters = Math.max(0, Math.ceil(raceDistance - player.distance));
  const { nitroTimer, shieldTimer, slowedTimer, scrambledTimer } = player.effects;

  const speedAccent =
    nitroTimer > 0
      ? '#fde047'
      : slowedTimer > 0
        ? '#818cf8'
        : player.isAccelerating
          ? '#34d399'
          : player.isBraking
            ? '#fbbf24'
            : player.colorLight;

  const hudVars = {
    '--player-color': player.color,
    '--player-light': player.colorLight,
    '--player-border': `${player.colorLight}88`,
    '--speed-accent': speedAccent,
  } as CSSProperties;

  return (
    <div
      className={`${styles.hud} ${compactBotStrip ? styles.hudBotStrip : ''}`}
      style={hudVars}
    >
      {/* Ultra-compact badge shown only on narrow 1P mobile portrait Bot strip */}
      {compactBotStrip && (
        <div className={styles.botStripBadge}>
          <Bot className={styles.badgeIcon} />
          <span>BOT</span>
          {player.botSolvingQuiz && <HelpCircle className={styles.iconSm} />}
        </div>
      )}
      <div className={styles.topRow}>
        {/* Player Badge & Distance */}
        <div className={styles.playerCard}>
          <span className={styles.playerBadge}>
            {player.isBot ? <Bot className={styles.badgeIcon} /> : isP1 ? 'P1' : 'P2'}
          </span>
          <div className={styles.playerMeta}>
            <div className={styles.playerName}>
              <span>
                {player.isBot
                  ? `BOT • ${difficulty ? DIFFICULTY_SPECS[difficulty].label : ''}`
                  : player.name}
              </span>
            </div>
            <div className={styles.distanceRow}>
              <span className={styles.distanceValue}>{Math.floor(player.distance)}m</span>
              <span className={styles.distanceSub}>
                /{raceDistance}m (còn {remainingMeters}m)
              </span>
            </div>
          </div>
        </div>

        {/* Speedometer */}
        <div className={styles.speedCard}>
          <div className={styles.speedTop}>
            <Gauge className={styles.gaugeIcon} />
            <span className={styles.speedValue}>{player.speedKmh}</span>
            <span className={styles.speedUnit}>km/h</span>
          </div>
          <div className={styles.speedBarTrack}>
            <div
              className={styles.speedBarFill}
              style={{ width: `${Math.round(player.speedRatio * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active Effects, Bot Solving & Key Hints */}
      <div className={styles.statusRow}>
        <div className={styles.pillGroup}>
          {player.botSolvingQuiz && (
            <div className={`${styles.pill} ${styles.pillPulse} ${styles.pillBotSolving}`}>
              <HelpCircle className={styles.iconAmber} />
              <span>Bot đang giải đố...</span>
            </div>
          )}

          {nitroTimer > 0 && (
            <div className={`${styles.pill} ${styles.pillNitro}`}>
              <Zap className={styles.iconNitro} />
              <span>NITRO x1.8 • {nitroTimer.toFixed(1)}s</span>
            </div>
          )}

          {shieldTimer > 0 && (
            <div className={`${styles.pill} ${styles.pillShield}`}>
              <Shield className={styles.iconSm} />
              <span>KHIÊN • {shieldTimer.toFixed(1)}s</span>
            </div>
          )}

          {slowedTimer > 0 && (
            <div className={`${styles.pill} ${styles.pillSlowed}`}>
              <Snowflake className={styles.iconSm} />
              <span>CHẬM -40% • {slowedTimer.toFixed(1)}s</span>
            </div>
          )}

          {scrambledTimer > 0 && (
            <div className={`${styles.pill} ${styles.pillPulse} ${styles.pillScrambled}`}>
              <Shuffle className={styles.iconSm} />
              <span>NHIỄU SÓNG ↔ • {scrambledTimer.toFixed(1)}s</span>
            </div>
          )}

          {player.invulnerable && shieldTimer <= 0 && (
            <div className={`${styles.pill} ${styles.pillPulse} ${styles.pillInvulnerable}`}>
              <Shield className={styles.iconSm} />
              <span>MIỄN NHIỄM {player.invulnerableRemaining.toFixed(1)}s</span>
            </div>
          )}

          {showKeyHint && !player.isBot && (
            <div className={styles.keyHint}>
              {isP1 ? (
                <>
                  <kbd className={`${styles.keyCap} ${styles.keyP1}`}>A</kbd>
                  <kbd className={`${styles.keyCap} ${styles.keyP1}`}>D</kbd>
                  <span className={styles.keyHintLabel}>làn</span>
                  <kbd className={`${styles.keyCap} ${styles.keyAccel}`}>W</kbd>
                  <kbd className={`${styles.keyCap} ${styles.keyBrake}`}>S</kbd>
                </>
              ) : (
                <>
                  <kbd className={`${styles.keyCap} ${styles.keyP2}`}>←</kbd>
                  <kbd className={`${styles.keyCap} ${styles.keyP2}`}>→</kbd>
                  <span className={styles.keyHintLabel}>làn</span>
                  <kbd className={`${styles.keyCap} ${styles.keyAccel}`}>↑</kbd>
                  <kbd className={`${styles.keyCap} ${styles.keyBrake}`}>↓</kbd>
                </>
              )}
            </div>
          )}
        </div>

        <div className={styles.statsGroup}>
          {player.boxesCollected > 0 && (
            <div className={styles.statPillBoxes}>
              <HelpCircle className={styles.iconAmberSm} />
              <span>
                {player.quizCorrect}/{player.boxesCollected}
              </span>
            </div>
          )}
          {player.hits > 0 && (
            <div className={styles.statPillHits}>
              <AlertTriangle className={styles.iconSm} />
              <span>{player.hits}</span>
            </div>
          )}
        </div>
      </div>

      {/* Prominent "+1 BUFF!" or Outcome Toast */}
      {player.toast && (
        <div className={styles.toastWrap}>
          <div
            key={player.toast.id}
            className={`${styles.toast} ${
              player.toast.correct ? styles.toastCorrect : styles.toastWrong
            }`}
          >
            <div className={styles.toastTitle}>
              {player.toast.correct && <Sparkles className={styles.sparkleIcon} />}
              <span>{player.toast.label}</span>
            </div>
            <div className={styles.toastDetail}>{player.toast.detail}</div>
          </div>
        </div>
      )}
    </div>
  );
}
