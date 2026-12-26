import type { CSSProperties } from 'react';
import { Clock, HelpCircle, Sparkles } from 'lucide-react';
import { SCRAMBLED_DURATION_SECONDS, TOPIC_LABELS } from '../../game/constants';
import type { ActiveQuiz, PlayerId } from '../../types/game';
import styles from './QuizModal.module.css';

interface QuizModalProps {
  quiz: ActiveQuiz | null;
  playerId: PlayerId;
  playerName: string;
  accentColor: string;
  opponentAnswering: boolean;
  onAnswer: (playerId: PlayerId, choiceIndex: 0 | 1 | 2 | 3) => void;
}

const P1_KEYS = ['1', '2', '3', '4'] as const;
const P2_KEYS = ['J', 'K', 'L', ';'] as const;

export function QuizModal({
  quiz,
  playerId,
  playerName,
  accentColor,
  opponentAnswering,
  onAnswer,
}: QuizModalProps) {
  // Show subtle waiting status if THIS player isn't answering while opponent still is
  if (!quiz) {
    if (!opponentAnswering) return null;
    return (
      <div className={styles.waitingOverlay}>
        <div className={styles.waitingBadge}>⏳ Đang chờ đối thủ trả lời...</div>
      </div>
    );
  }

  const keys = playerId === 'p1' ? P1_KEYS : P2_KEYS;
  const pct = Math.max(0, Math.min(100, (quiz.timeRemaining / quiz.duration) * 100));
  const urgent = quiz.timeRemaining <= 3.0;

  const cardVars = {
    '--quiz-accent': accentColor,
    '--quiz-glow': `${accentColor}44`,
    '--quiz-key-bg': `${accentColor}dd`,
  } as CSSProperties;

  return (
    <div className={styles.viewportOverlay}>
      <div className={styles.card} style={cardVars}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.playerTag}>
              <HelpCircle className={styles.headerIcon} />
              {playerName}
            </span>
            <span className={styles.topicTag}>{TOPIC_LABELS[quiz.question.topic]}</span>
          </div>

          <div className={`${styles.timerPill} ${urgent ? styles.timerUrgent : ''}`}>
            <Clock className={styles.timerIcon} />
            <span>{Math.max(0, quiz.timeRemaining).toFixed(1)}s</span>
          </div>
        </div>

        <div className={styles.progressTrack}>
          <div
            className={`${styles.progressFill} ${urgent ? styles.progressUrgent : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className={styles.questionBox}>
          <p className={styles.questionText}>{quiz.question.question}</p>
        </div>

        <div className={styles.optionsGrid}>
          {quiz.question.options.map((option, idx) => {
            const choiceIdx = idx as 0 | 1 | 2 | 3;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onAnswer(playerId, choiceIdx)}
                className={styles.optionBtn}
              >
                <kbd className={styles.keyBadge}>{keys[choiceIdx]}</kbd>
                <span className={styles.optionText}>{option}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.footer}>
          <span className={styles.legendCorrect}>
            <Sparkles className={styles.legendIcon} /> Đúng: +1 BUFF
          </span>
          <span className={styles.legendPenalty}>
            Sai/hết giờ: Nhiễu sóng {SCRAMBLED_DURATION_SECONDS}s (↔)
          </span>
        </div>
      </div>
    </div>
  );
}
