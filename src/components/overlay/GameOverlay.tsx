import type { CSSProperties } from 'react';
import {
  Bot,
  Eye,
  Flag,
  HelpCircle,
  Home,
  Moon,
  Music,
  Play,
  Palette,
  RotateCcw,
  Route,
  SkipForward,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CAR_COLOR_MAP,
  CAR_MODELS,
  DIFFICULTY_SPECS,
  RACE_DISTANCES,
  SEASONS,
  TIME_OF_DAY_OPTIONS,
  TOPIC_LABELS,
} from '../../game/constants';
import { BGM_PLAYLIST } from '../../game/soundManager';
import type {
  BgmMode,
  GameConfig,
  GameDifficulty,
  GameHudSnapshot,
  PlayerId,
  QuizTopicFilter,
  UiTheme,
} from '../../types/game';
import { CarThumbnail } from './CarThumbnail';
import { SeasonPreview } from '../track/SeasonPreview';
import styles from './GameOverlay.module.css';

interface GameOverlayProps {
  hud: GameHudSnapshot;
  bgmMode: BgmMode;
  sfxEnabled: boolean;
  uiTheme: UiTheme;
  onToggleUiTheme: () => void;
  onConfigChange: (partial: Partial<GameConfig>) => void;
  onOpenGarage: (playerId: PlayerId) => void;
  onOpenLeaderboard: () => void;
  onOpenHowToPlay: () => void;
  onOpenTrackPreview: () => void;
  onStart: () => void;
  onPauseToggle: () => void;
  onBackToMenu: () => void;
  onSetBgmMode: (mode: BgmMode) => void;
  onNextTrack: () => void;
  onToggleMuteBgm: () => void;
  onToggleSfx: () => void;
}

function formatTime(seconds: number): string {
  return `${seconds.toFixed(2)}s`;
}

function formatPlayerFinishStatus(finishTime: number | null, elapsedTime: number): string {
  if (finishTime !== null) return formatTime(finishTime);
  return `Chưa về đích (${formatTime(elapsedTime)})`;
}

const DIFFICULTIES: GameDifficulty[] = ['easy', 'medium', 'hard'];
const TOPICS: QuizTopicFilter[] = ['all', 'anime', 'english', 'trivia'];

export function GameOverlay({
  hud,
  bgmMode,
  sfxEnabled,
  uiTheme,
  onToggleUiTheme,
  onConfigChange,
  onOpenGarage,
  onOpenLeaderboard,
  onOpenHowToPlay,
  onOpenTrackPreview,
  onStart,
  onPauseToggle,
  onBackToMenu,
  onSetBgmMode,
  onNextTrack,
  onToggleMuteBgm,
  onToggleSfx,
}: GameOverlayProps) {
  if (hud.phase === 'racing' || hud.phase === 'quiz') {
    return null;
  }

  // Countdown Overlay (3, 2, 1)
  if (hud.phase === 'countdown') {
    const seasonMeta = SEASONS.find((s) => s.id === hud.season) ?? SEASONS[0];
    const diffSpec = DIFFICULTY_SPECS[hud.config.difficulty];
    return (
      <div className={styles.countdownOverlay}>
        <div className={styles.countdownStack}>
          <div key={hud.countdownDisplay} className={styles.countdownNumber}>
            {hud.countdownDisplay && hud.countdownDisplay > 0 ? hud.countdownDisplay : 'GO!'}
          </div>
          <span className={styles.countdownMeta}>
            {hud.timeOfDay === 'night' ? '🌙 Đêm' : '☀️ Ngày'} • {seasonMeta.icon}{' '}
            {seasonMeta.label} • {diffSpec.label} • {hud.raceDistance}m
          </span>
        </div>
      </div>
    );
  }

  // Pause Overlay
  if (hud.phase === 'paused') {
    return (
      <div className={styles.backdrop}>
        <div className={styles.pauseCard}>
          <h2 className={styles.pauseTitle}>TẠM DỪNG</h2>
          <p className={styles.pauseHint}>Nhấn P hoặc ESC để tiếp tục cuộc đua</p>
          <div className={styles.pauseActions}>
            <button type="button" onClick={onPauseToggle} className={styles.btnPrimary}>
              <Play className={styles.btnIconFill} />
              Tiếp tục
            </button>
            <button type="button" onClick={onStart} className={styles.btnSecondary}>
              <RotateCcw className={styles.btnIcon} />
              Đua lại từ đầu
            </button>
            <button type="button" onClick={onBackToMenu} className={styles.btnGhost}>
              <Home className={styles.btnIcon} />
              Trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Home / Start Screen — Clean 2-Card Layout
  if (hud.phase === 'idle') {
    const is1P = hud.config.mode === '1p';
    const p1ModelMeta = CAR_MODELS.find((m) => m.id === hud.config.p1CarModel) ?? CAR_MODELS[0];
    const p2ModelMeta = CAR_MODELS.find((m) => m.id === hud.config.p2CarModel) ?? CAR_MODELS[1];
    const p1ColorMeta = CAR_COLOR_MAP[hud.config.p1Color];
    const p2ColorMeta = CAR_COLOR_MAP[hud.config.p2Color];

    const heroVars = {
      '--p1-light': hud.p1.colorLight,
      '--p2-light': hud.p2.colorLight,
    } as CSSProperties;

    const p1BoxVars = {
      '--player-color': hud.p1.color,
      '--player-light': hud.p1.colorLight,
      '--player-border': `${hud.p1.colorLight}66`,
    } as CSSProperties;

    const p2BoxVars = {
      '--player-color': hud.p2.color,
      '--player-light': hud.p2.colorLight,
      '--player-border': `${hud.p2.colorLight}66`,
    } as CSSProperties;

    const sfxBtnClass = `${styles.audioBtn} ${sfxEnabled ? styles.audioSfxOn : ''}`;

    return (
      <div className={`${styles.backdrop} ${styles.backdropScroll}`}>
        <div className={styles.homePanel}>
          {/* Top Bar: Title + Playlist + Leaderboard */}
          <div className={styles.homeHeader}>
            <div>
              <div className={styles.eyebrow}>
                <Flag className={styles.btnIconXs} />
                Đua xe & Giải đố
              </div>
              <h1 className={styles.heroTitle} style={heroVars}>
                <span className={styles.heroP1}>TURBO</span>{' '}
                <span className={styles.heroP2}>DUO</span>{' '}
                <span className={styles.heroDist}>{hud.config.raceDistance}m</span>
              </h1>
            </div>

            <div className={styles.audioRow}>
              {/* 4-Track Procedural Playlist Selector */}
              <div
                className={`${styles.playlistControl} ${
                  bgmMode === 'off' ? styles.playlistOff : ''
                }`}
              >
                <Music className={styles.btnIconSm} />
                <select
                  aria-label="Chọn bài nhạc nền"
                  title="Chọn bản nhạc nền"
                  value={bgmMode}
                  onChange={(e) => onSetBgmMode(e.target.value as BgmMode)}
                  className={styles.musicSelect}
                >
                  {BGM_PLAYLIST.map((track) => (
                    <option key={track.id} value={track.id} title={track.mood}>
                      {track.name}
                    </option>
                  ))}
                  <option value="off">Tắt nhạc</option>
                </select>
                <button
                  type="button"
                  onClick={onNextTrack}
                  title="Chuyển bài kế tiếp"
                  className={styles.playlistIconBtn}
                >
                  <SkipForward className={styles.btnIconXs} />
                </button>
                <button
                  type="button"
                  onClick={onToggleMuteBgm}
                  title={bgmMode === 'off' ? 'Bật lại nhạc' : 'Tắt nhạc nền'}
                  className={styles.playlistIconBtn}
                >
                  {bgmMode === 'off' ? (
                    <VolumeX className={styles.btnIconXs} />
                  ) : (
                    <Volume2 className={styles.btnIconXs} />
                  )}
                </button>
              </div>

              <button type="button" onClick={onToggleSfx} className={sfxBtnClass}>
                {sfxEnabled ? (
                  <Volume2 className={styles.btnIconSm} />
                ) : (
                  <VolumeX className={styles.btnIconSm} />
                )}
                <span>SFX</span>
              </button>

              <button
                type="button"
                onClick={onToggleUiTheme}
                className={styles.themeBtn}
                title="Đổi giao diện Sáng / Tối (tách biệt với Ngày/Đêm đường đua)"
              >
                {uiTheme === 'dark' ? (
                  <Moon className={styles.btnIconSm} />
                ) : (
                  <Sun className={styles.btnIconSm} />
                )}
                <span>
                  <span className={styles.themePrefix}>Giao diện: </span>
                  {uiTheme === 'dark' ? 'Tối' : 'Sáng'}
                </span>
              </button>

              <button type="button" onClick={onOpenHowToPlay} className={styles.helpBtn}>
                <HelpCircle className={styles.btnIconSm} />
                <span className={styles.fullLabel}>Cách chơi</span>
                <span className={styles.shortLabel}>Luật</span>
              </button>

              <button type="button" onClick={onOpenLeaderboard} className={styles.leaderboardBtn}>
                <Trophy className={styles.btnIconSm} />
                <span className={styles.fullLabel}>Bảng xếp hạng</span>
                <span className={styles.shortLabel}>BXH</span>
              </button>
            </div>
          </div>

          {/* 2 Organized Cards */}
          <div className={styles.cardsGrid}>
            {/* KHỐI 1: CÀI ĐẶT ĐƯỜNG ĐUA */}
            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.cardIconAmber}>
                  <Route className={styles.btnIcon} />
                </span>
                <h2 className={styles.cardTitle}>1. Cài đặt Đường đua</h2>
              </div>

              <div className={styles.difficultyRow}>
                <div>
                  <div className={styles.fieldLabel}>Chiều dài</div>
                  <div className={styles.grid3Tight}>
                    {RACE_DISTANCES.map((dist) => {
                      const active = hud.config.raceDistance === dist;
                      return (
                        <button
                          key={dist}
                          type="button"
                          onClick={() => onConfigChange({ raceDistance: dist })}
                          className={`${styles.choiceBtn} ${styles.choiceDistance} ${
                            active ? styles.choiceDistanceActive : ''
                          }`}
                        >
                          {dist}m
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className={styles.fieldLabel}>Độ khó đường đua</div>
                  <div className={styles.grid3Tight}>
                    {DIFFICULTIES.map((diff) => {
                      const spec = DIFFICULTY_SPECS[diff];
                      const active = hud.config.difficulty === diff;
                      return (
                        <button
                          key={diff}
                          type="button"
                          title={spec.desc}
                          onClick={() => onConfigChange({ difficulty: diff })}
                          className={`${styles.choiceBtn} ${styles.diffOptionBtn} ${
                            active ? styles.diffOptionActive : ''
                          }`}
                        >
                          <span className={styles.diffOptionLabel}>{spec.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className={styles.diffOptionDesc}>
                Mức <strong>{DIFFICULTY_SPECS[hud.config.difficulty].label}</strong>:{' '}
                {DIFFICULTY_SPECS[hud.config.difficulty].desc} • Thời tiết:{' '}
                <strong>{DIFFICULTY_SPECS[hud.config.difficulty].weatherNote}</strong>
              </div>

              <div>
                <div className={styles.seasonHeaderRow}>
                  <span className={styles.fieldLabel}>Mùa / Thời tiết</span>
                  <div className={styles.timeToggleGroup} role="group" aria-label="Chọn thời điểm Ngày/Đêm">
                    {TIME_OF_DAY_OPTIONS.map((opt) => {
                      const active = hud.config.timeOfDay === opt.id;
                      const activeClass =
                        opt.id === 'day' ? styles.timeBtnDayActive : styles.timeBtnNightActive;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onConfigChange({ timeOfDay: opt.id })}
                          className={`${styles.timeBtn} ${active ? activeClass : ''}`}
                        >
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className={styles.grid4}>
                  {SEASONS.map((s) => (
                    <SeasonPreview
                      key={s.id}
                      season={s.id}
                      icon={s.icon}
                      label={s.label}
                      desc={s.desc}
                      active={hud.config.season === s.id}
                      onSelect={(season) => onConfigChange({ season })}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className={styles.fieldLabel}>Chủ đề Hộp Bí Ẩn (60 câu)</div>
                <div className={styles.grid2}>
                  {TOPICS.map((topic) => {
                    const active = hud.config.topicFilter === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => onConfigChange({ topicFilter: topic })}
                        className={`${styles.choiceBtn} ${active ? styles.topicBtnActive : ''}`}
                      >
                        {TOPIC_LABELS[topic]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenTrackPreview}
                className={styles.previewTrackBtn}
              >
                <span className={styles.previewTrackLeft}>
                  <Eye className={styles.btnIconSm} />
                  <span>Xem trước lộ trình</span>
                </span>
                <span className={styles.previewTrackSummary}>
                  {hud.config.raceDistance}m •{' '}
                  {(SEASONS.find((s) => s.id === hud.config.season) ?? SEASONS[0]).label} •{' '}
                  {hud.config.timeOfDay === 'night' ? 'Đêm' : 'Ngày'} •{' '}
                  {DIFFICULTY_SPECS[hud.config.difficulty].label}
                </span>
              </button>
            </section>

            {/* KHỐI 2: CHẾ ĐỘ & NGƯỜI CHƠI */}
            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.cardIconBlue}>
                  <Users className={styles.btnIcon} />
                </span>
                <h2 className={styles.cardTitle}>2. Chế độ & Người chơi</h2>
              </div>

              <div className={styles.grid2}>
                <button
                  type="button"
                  onClick={() => onConfigChange({ mode: '1p' })}
                  className={`${styles.choiceBtn} ${styles.modeBtn} ${
                    is1P ? styles.modeBtn1PActive : ''
                  }`}
                >
                  <Bot className={styles.modeIconBlue} />
                  1P vs Bot
                </button>
                <button
                  type="button"
                  onClick={() => onConfigChange({ mode: '2p' })}
                  className={`${styles.choiceBtn} ${styles.modeBtn} ${
                    !is1P ? styles.modeBtn2PActive : ''
                  }`}
                >
                  <Users className={styles.modeIconRed} />
                  2P Cùng máy
                </button>
              </div>

              {/* P1 Configuration + Garage Button */}
              <div className={styles.playerBox} style={p1BoxVars}>
                <div className={styles.playerBoxHeader}>
                  <span className={styles.playerTag}>P1 • Bên trái</span>
                  <span className={styles.miniHint}>
                    <kbd className={styles.miniKey}>A/D</kbd>{' '}
                    <kbd className={styles.miniKey}>W/S</kbd> • Quiz{' '}
                    <kbd className={styles.miniKeyAmber}>1-4</kbd>
                  </span>
                </div>
                <div className={styles.playerRow}>
                  <input
                    type="text"
                    maxLength={14}
                    value={hud.config.p1Name}
                    onChange={(e) => onConfigChange({ p1Name: e.target.value })}
                    placeholder="Tên P1..."
                    className={`${styles.nameInput} ${styles.nameInputP1}`}
                  />
                </div>
                <div className={styles.garageRow}>
                  <div className={styles.garagePreview}>
                    <CarThumbnail
                      model={hud.config.p1CarModel}
                      colorId={hud.config.p1Color}
                      width={42}
                      height={42}
                      rotateDeg={-25}
                    />
                    <div className={styles.garageInfo}>
                      <div className={styles.garageModel}>{p1ModelMeta.name}</div>
                      <div className={styles.garageColor}>{p1ColorMeta.label}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenGarage('p1')}
                    className={styles.garageBtn}
                  >
                    <Palette className={styles.garageIcon} />
                    Đổi xe / Màu sắc
                  </button>
                </div>
              </div>

              {/* P2 / BOT Configuration + Garage Button */}
              <div className={styles.playerBox} style={p2BoxVars}>
                <div className={styles.playerBoxHeader}>
                  <span className={styles.playerTag}>
                    {is1P && <Bot className={styles.btnIconXs} />}
                    {is1P ? 'BOT • Bên phải' : 'P2 • Bên phải'}
                  </span>
                  <span className={styles.miniHint}>
                    {is1P ? (
                      'Tự giải đố ngầm 1.5s'
                    ) : (
                      <>
                        <kbd className={styles.miniKey}>←/→</kbd>{' '}
                        <kbd className={styles.miniKey}>↑/↓</kbd> • Quiz{' '}
                        <kbd className={styles.miniKeyAmber}>J-;</kbd>
                      </>
                    )}
                  </span>
                </div>

                {!is1P && (
                  <div className={styles.playerRow}>
                    <input
                      type="text"
                      maxLength={14}
                      value={hud.config.p2Name}
                      onChange={(e) => onConfigChange({ p2Name: e.target.value })}
                      placeholder="Tên P2..."
                      className={`${styles.nameInput} ${styles.nameInputP2}`}
                    />
                  </div>
                )}

                <div className={styles.garageRow}>
                  <div className={styles.garagePreview}>
                    <CarThumbnail
                      model={hud.config.p2CarModel}
                      colorId={hud.config.p2Color}
                      width={42}
                      height={42}
                      rotateDeg={-25}
                    />
                    <div className={styles.garageInfo}>
                      <div className={styles.garageModel}>{p2ModelMeta.name}</div>
                      <div className={styles.garageColor}>{p2ColorMeta.label}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenGarage('p2')}
                    className={styles.garageBtn}
                  >
                    <Palette className={styles.garageIcon} />
                    Đổi xe / Màu sắc
                  </button>
                </div>
              </div>
            </section>
          </div>

          <div className={styles.ctaWrap}>
            <button type="button" onClick={onStart} className={styles.startBtn}>
              <Play className={styles.startIcon} />
              BẮT ĐẦU ĐUA ({hud.config.raceDistance}m)
            </button>
            <span className={styles.shortcutHint}>
              Hoặc nhấn <kbd className={styles.shortcutKey}>Space</kbd> /{' '}
              <kbd className={styles.shortcutKey}>Enter</kbd>
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Finish Screen — Side-by-Side Comparison Table
  const isDraw = hud.winner === 'draw';
  const p1Won = hud.winner === 'p1';
  const winnerLabel = isDraw
    ? 'HÒA NHAU!'
    : p1Won
      ? `${hud.p1.name} CHIẾN THẮNG!`
      : `${hud.p2.name} CHIẾN THẮNG!`;

  const winnerVars = {
    '--winner-bg': isDraw
      ? 'rgba(245, 158, 11, 0.2)'
      : p1Won
        ? `${hud.p1.color}33`
        : `${hud.p2.color}33`,
    '--winner-color': isDraw ? '#fcd34d' : p1Won ? hud.p1.colorLight : hud.p2.colorLight,
  } as CSSProperties;

  const p1HeadVars = {
    '--col-color': hud.p1.colorLight,
    '--dot-color': hud.p1.color,
  } as CSSProperties;

  const p2HeadVars = {
    '--col-color': hud.p2.colorLight,
    '--dot-color': hud.p2.color,
  } as CSSProperties;

  const comparisonRows = [
    {
      label: 'Thời gian hoàn thành',
      p1: formatPlayerFinishStatus(hud.p1.finishTime, hud.elapsedTime),
      p2: formatPlayerFinishStatus(hud.p2.finishTime, hud.elapsedTime),
      p1Better:
        hud.p1.finishTime !== null &&
        (hud.p2.finishTime === null || hud.p1.finishTime < hud.p2.finishTime),
      p2Better:
        hud.p2.finishTime !== null &&
        (hud.p1.finishTime === null || hud.p2.finishTime < hud.p1.finishTime),
    },
    {
      label: 'Quãng đường',
      p1: `${Math.floor(hud.p1.distance)}m`,
      p2: `${Math.floor(hud.p2.distance)}m`,
      p1Better: hud.p1.distance > hud.p2.distance,
      p2Better: hud.p2.distance > hud.p1.distance,
    },
    {
      label: 'Câu hỏi đúng / Hộp',
      p1: `${hud.p1.quizCorrect}/${hud.p1.boxesCollected}`,
      p2: `${hud.p2.quizCorrect}/${hud.p2.boxesCollected}`,
      p1Better: hud.p1.quizCorrect > hud.p2.quizCorrect,
      p2Better: hud.p2.quizCorrect > hud.p1.quizCorrect,
    },
    {
      label: 'Số lần va chạm',
      p1: `${hud.p1.hits} lần`,
      p2: `${hud.p2.hits} lần`,
      p1Better: hud.p1.hits < hud.p2.hits,
      p2Better: hud.p2.hits < hud.p1.hits,
    },
    {
      label: 'Tốc độ tối đa',
      p1: `${hud.p1.maxSpeedKmh} km/h`,
      p2: `${hud.p2.maxSpeedKmh} km/h`,
      p1Better: hud.p1.maxSpeedKmh > hud.p2.maxSpeedKmh,
      p2Better: hud.p2.maxSpeedKmh > hud.p1.maxSpeedKmh,
    },
  ];

  const seasonMeta = SEASONS.find((s) => s.id === hud.season) ?? SEASONS[0];

  return (
    <div className={styles.backdrop}>
      <div className={styles.finishCard} style={winnerVars}>
        <div className={styles.trophyWrap}>
          <Trophy className={styles.trophyIcon} />
        </div>

        <h2 className={styles.winnerTitle}>{winnerLabel}</h2>

        {hud.newRecordPlayerIds.length > 0 && (
          <div className={styles.recordBanner}>
            <Trophy className={styles.btnIconXs} />
            <span>KỶ LỤC TOP 10 MỚI!</span>
          </div>
        )}

        <p className={styles.finishMeta}>
          {hud.timeOfDay === 'night' ? '🌙 Đêm' : '☀️ Ngày'} • {seasonMeta.icon} Mùa{' '}
          {seasonMeta.label} • {DIFFICULTY_SPECS[hud.config.difficulty].label} • {hud.raceDistance}m
          • Tổng thời gian: {formatTime(hud.elapsedTime)}
        </p>

        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span className={styles.tableColLabel}>Chỉ số</span>
            <span className={styles.tablePlayerHead} style={p1HeadVars}>
              <span className={styles.dot} />
              {hud.p1.name}
            </span>
            <span className={styles.tablePlayerHead} style={p2HeadVars}>
              <span className={styles.dot} />
              {hud.p2.name}
            </span>
          </div>

          <div>
            {comparisonRows.map((row) => (
              <div key={row.label} className={styles.tableRow}>
                <span className={styles.rowLabel}>{row.label}</span>
                <span className={`${styles.rowValue} ${row.p1Better ? styles.rowBetter : ''}`}>
                  {row.p1}
                </span>
                <span className={`${styles.rowValue} ${row.p2Better ? styles.rowBetter : ''}`}>
                  {row.p2}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.finishActions}>
          <button
            type="button"
            onClick={onStart}
            className={`${styles.btnPrimary} ${styles.btnRematch}`}
          >
            <RotateCcw className={styles.btnIcon} />
            Đua lại ngay
          </button>
          <button type="button" onClick={onOpenLeaderboard} className={styles.leaderboardBtn}>
            <Trophy className={styles.btnIcon} />
            Bảng xếp hạng
          </button>
          <button
            type="button"
            onClick={onBackToMenu}
            className={`${styles.btnSecondary} ${styles.btnHomeFinish}`}
          >
            <Home className={styles.btnIcon} />
            Trang chủ
          </button>
        </div>
      </div>
    </div>
  );
}
