import { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import styles from './App.module.css';
import { CenterProgressBar } from './components/hud/CenterProgressBar';
import { PlayerHud } from './components/hud/PlayerHud';
import { TouchControls } from './components/hud/TouchControls';
import { GarageModal } from './components/modals/GarageModal';
import { HowToPlayModal } from './components/modals/HowToPlayModal';
import { LeaderboardModal } from './components/modals/LeaderboardModal';
import { QuizModal } from './components/modals/QuizModal';
import { TrackPreviewModal } from './components/modals/TrackPreviewModal';
import { GameOverlay } from './components/overlay/GameOverlay';
import { TrackCanvas } from './components/track/TrackCanvas';
import { loadUiTheme, saveUiTheme } from './game/storage';
import { useRacingGame } from './hooks/useRacingGame';
import type { PlayerId, UiTheme } from './types/game';

function App() {
  const [uiTheme, setUiTheme] = useState<UiTheme>(() => loadUiTheme());
  const [garagePlayer, setGaragePlayer] = useState<PlayerId | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [showTrackPreview, setShowTrackPreview] = useState<boolean>(false);
  const [hideRotateBanner, setHideRotateBanner] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', uiTheme);
  }, [uiTheme]);

  const handleToggleUiTheme = () => {
    setUiTheme((prev) => {
      const next: UiTheme = prev === 'dark' ? 'light' : 'dark';
      saveUiTheme(next);
      return next;
    });
  };

  const isModalOpen =
    garagePlayer !== null || showLeaderboard || showHowToPlay || showTrackPreview;

  const {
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
  } = useRacingGame(isModalOpen);

  const showKeyHint = hud.phase === 'countdown' || (hud.phase === 'racing' && hud.elapsedTime < 6);
  const isQuizPhase = hud.phase === 'quiz';
  const isTouchActive = hud.phase === 'countdown' || hud.phase === 'racing';
  const is1P = hud.config.mode === '1p';

  return (
    <main className={`${styles.app} ${is1P ? styles.mode1P : styles.mode2P}`}>
      {/* Portrait Mobile Orientation Suggestion Banner (dismissible) */}
      {!hideRotateBanner && (
        <div className={styles.rotateBanner} role="status">
          <span className={styles.rotateText}>
            <Smartphone className={styles.rotateIcon} />
            Xoay ngang điện thoại để có trải nghiệm đua tốt nhất
          </span>
          <button
            type="button"
            onClick={() => setHideRotateBanner(true)}
            className={styles.rotateCloseBtn}
            aria-label="Đóng gợi ý xoay màn hình"
          >
            <X className={styles.rotateCloseIcon} />
          </button>
        </div>
      )}

      {/* Player 1 Viewport (Left) + Touch/Swipe Controls + Scoped Split Quiz Modal */}
      <section className={`${styles.viewport} ${styles.p1Viewport}`}>
        <TrackCanvas
          playerId="p1"
          registerCanvas={registerCanvas}
          interactive={isTouchActive}
          onLaneShift={handleLaneShift}
          onTouchInput={handleSetTouchInput}
        />
        <PlayerHud
          player={hud.p1}
          raceDistance={hud.raceDistance}
          showKeyHint={showKeyHint}
        />
        <TouchControls
          playerId="p1"
          accentColor={hud.p1.colorLight}
          visible={isTouchActive}
          onLaneShift={handleLaneShift}
          onTouchInput={handleSetTouchInput}
        />
        {isQuizPhase && (
          <QuizModal
            quiz={hud.activeQuizzes.p1}
            playerId="p1"
            playerName={hud.p1.name}
            accentColor={hud.p1.color}
            opponentAnswering={hud.activeQuizzes.p2 !== null}
            onAnswer={handleAnswerQuiz}
          />
        )}
      </section>

      {/* Center Split-Screen Progress Bar & Playlist Controls */}
      <CenterProgressBar
        hud={hud}
        bgmMode={bgmMode}
        sfxEnabled={sfxEnabled}
        onPauseToggle={handlePauseToggle}
        onRestart={handleStart}
        onNextTrack={handleNextTrack}
        onToggleMuteBgm={handleToggleMuteBgm}
        onToggleSfx={handleToggleSfx}
      />

      {/* Player 2 / BOT Viewport (Right) + Touch/Swipe (2P only) + Scoped Split Quiz Modal */}
      <section className={`${styles.viewport} ${styles.p2Viewport}`}>
        <TrackCanvas
          playerId="p2"
          registerCanvas={registerCanvas}
          interactive={isTouchActive && !hud.p2.isBot}
          onLaneShift={handleLaneShift}
          onTouchInput={handleSetTouchInput}
        />
        <PlayerHud
          player={hud.p2}
          raceDistance={hud.raceDistance}
          showKeyHint={showKeyHint}
          difficulty={hud.config.difficulty}
          compactBotStrip={hud.p2.isBot}
        />
        {!hud.p2.isBot && (
          <TouchControls
            playerId="p2"
            accentColor={hud.p2.colorLight}
            visible={isTouchActive}
            onLaneShift={handleLaneShift}
            onTouchInput={handleSetTouchInput}
          />
        )}
        {isQuizPhase && (
          <QuizModal
            quiz={hud.activeQuizzes.p2}
            playerId="p2"
            playerName={hud.p2.name}
            accentColor={hud.p2.color}
            opponentAnswering={hud.activeQuizzes.p1 !== null}
            onAnswer={handleAnswerQuiz}
          />
        )}
      </section>

      {/* Home / Countdown / Pause / Finish Comparison Overlays */}
      <GameOverlay
        hud={hud}
        bgmMode={bgmMode}
        sfxEnabled={sfxEnabled}
        uiTheme={uiTheme}
        onToggleUiTheme={handleToggleUiTheme}
        onConfigChange={handleConfigChange}
        onOpenGarage={(id) => setGaragePlayer(id)}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onOpenHowToPlay={() => setShowHowToPlay(true)}
        onOpenTrackPreview={() => setShowTrackPreview(true)}
        onStart={handleStart}
        onPauseToggle={handlePauseToggle}
        onBackToMenu={handleBackToMenu}
        onSetBgmMode={handleSetBgmMode}
        onNextTrack={handleNextTrack}
        onToggleMuteBgm={handleToggleMuteBgm}
        onToggleSfx={handleToggleSfx}
      />

      {/* 360° Garage Modal */}
      {hud.phase === 'idle' && garagePlayer && (
        <GarageModal
          playerId={garagePlayer}
          playerName={garagePlayer === 'p1' ? hud.p1.name : hud.p2.name}
          model={garagePlayer === 'p1' ? hud.config.p1CarModel : hud.config.p2CarModel}
          colorId={garagePlayer === 'p1' ? hud.config.p1Color : hud.config.p2Color}
          onChangeModel={(model) =>
            handleConfigChange(garagePlayer === 'p1' ? { p1CarModel: model } : { p2CarModel: model })
          }
          onChangeColor={(colorId) =>
            handleConfigChange(garagePlayer === 'p1' ? { p1Color: colorId } : { p2Color: colorId })
          }
          onClose={() => setGaragePlayer(null)}
        />
      )}

      {/* Top 10 Leaderboard Modal */}
      {showLeaderboard && (
        <LeaderboardModal
          entries={leaderboard}
          onClear={handleClearLeaderboard}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {/* How to Play Modal */}
      {showHowToPlay && (
        <HowToPlayModal onClose={() => setShowHowToPlay(false)} />
      )}

      {/* Live Track & Weather Preview Modal */}
      {hud.phase === 'idle' && showTrackPreview && (
        <TrackPreviewModal
          config={hud.config}
          onClose={() => setShowTrackPreview(false)}
        />
      )}
    </main>
  );
}

export default App;
