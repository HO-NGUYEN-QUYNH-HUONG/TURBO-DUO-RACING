import { useState } from 'react';
import styles from './App.module.css';
import { CenterProgressBar } from './components/hud/CenterProgressBar';
import { PlayerHud } from './components/hud/PlayerHud';
import { GarageModal } from './components/modals/GarageModal';
import { HowToPlayModal } from './components/modals/HowToPlayModal';
import { LeaderboardModal } from './components/modals/LeaderboardModal';
import { QuizModal } from './components/modals/QuizModal';
import { TrackPreviewModal } from './components/modals/TrackPreviewModal';
import { GameOverlay } from './components/overlay/GameOverlay';
import { TrackCanvas } from './components/track/TrackCanvas';
import { useRacingGame } from './hooks/useRacingGame';
import type { PlayerId } from './types/game';

function App() {
  const [garagePlayer, setGaragePlayer] = useState<PlayerId | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [showTrackPreview, setShowTrackPreview] = useState<boolean>(false);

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
    handleSetBgmMode,
    handleNextTrack,
    handleToggleMuteBgm,
    handleToggleSfx,
    handleClearLeaderboard,
  } = useRacingGame(isModalOpen);

  const showKeyHint = hud.phase === 'countdown' || (hud.phase === 'racing' && hud.elapsedTime < 6);
  const isQuizPhase = hud.phase === 'quiz';

  return (
    <main className={styles.app}>
      {/* Player 1 Viewport (Left) + Scoped Split Quiz Modal */}
      <section className={styles.viewport}>
        <TrackCanvas playerId="p1" registerCanvas={registerCanvas} />
        <PlayerHud
          player={hud.p1}
          raceDistance={hud.raceDistance}
          showKeyHint={showKeyHint}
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

      {/* Player 2 / BOT Viewport (Right) + Scoped Split Quiz Modal */}
      <section className={styles.viewport}>
        <TrackCanvas playerId="p2" registerCanvas={registerCanvas} />
        <PlayerHud
          player={hud.p2}
          raceDistance={hud.raceDistance}
          showKeyHint={showKeyHint}
          difficulty={hud.config.difficulty}
        />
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
