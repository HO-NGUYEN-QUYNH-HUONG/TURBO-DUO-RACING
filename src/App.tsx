import { useState } from 'react';
import styles from './App.module.css';
import { CenterProgressBar } from './components/CenterProgressBar';
import { GameOverlay } from './components/GameOverlay';
import { GarageModal } from './components/GarageModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { PlayerHud } from './components/PlayerHud';
import { QuizModal } from './components/QuizModal';
import { TrackCanvas } from './components/TrackCanvas';
import { useRacingGame } from './hooks/useRacingGame';
import type { PlayerId } from './types/game';

function App() {
  const [garagePlayer, setGaragePlayer] = useState<PlayerId | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);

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
  } = useRacingGame(garagePlayer !== null || showLeaderboard);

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
    </main>
  );
}

export default App;
