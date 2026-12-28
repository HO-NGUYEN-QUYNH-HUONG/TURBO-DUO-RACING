import { useEffect, useState } from 'react';
import { Trash2, Trophy, X } from 'lucide-react';
import { CAR_MODELS, DIFFICULTY_SPECS, RACE_DISTANCES } from '../../game/constants';
import type { LeaderboardEntry, RaceDistance } from '../../types/game';
import { CarThumbnail } from '../overlay/CarThumbnail';
import styles from './LeaderboardModal.module.css';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  onClear: () => void;
  onClose: () => void;
}

type DistanceFilter = 'all' | RaceDistance;

export function LeaderboardModal({ entries, onClear, onClose }: LeaderboardModalProps) {
  const [filter, setFilter] = useState<DistanceFilter>('all');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filtered =
    filter === 'all'
      ? entries
      : entries.filter((item) => item.raceDistance === filter);

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.trophyBadge}>
              <Trophy className={styles.trophyIcon} />
            </span>
            <div>
              <h2 className={styles.title}>Bảng xếp hạng kỷ lục</h2>
              <p className={styles.subtitle}>Top 10 thành tích về đích nhanh nhất (lưu trên máy)</p>
            </div>
          </div>

          <button type="button" onClick={onClose} className={styles.closeBtn} title="Đóng">
            <X className={styles.closeIcon} />
          </button>
        </div>

        <div className={styles.filterRow}>
          <div className={styles.tabs}>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`${styles.tabBtn} ${filter === 'all' ? styles.tabActive : ''}`}
            >
              Tất cả
            </button>
            {RACE_DISTANCES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setFilter(d)}
                className={`${styles.tabBtn} ${filter === d ? styles.tabActive : ''}`}
              >
                {d}m
              </button>
            ))}
          </div>

          {entries.length > 0 && (
            <button type="button" onClick={onClear} className={styles.clearBtn}>
              <Trash2 className={styles.clearIcon} />
              Xóa kỷ lục
            </button>
          )}
        </div>

        <div className={styles.tableWrap}>
          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              Chưa có kỷ lục nào {filter === 'all' ? '' : `ở cự ly ${filter}m`}. Hãy cán đích để ghi
              tên vào Top 10!
            </div>
          ) : (
            <>
              {/* Desktop / Tablet Table View */}
              <div className={styles.desktopTable}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Hạng</th>
                      <th>Tên người chơi</th>
                      <th>Kiểu xe</th>
                      <th>Cự ly</th>
                      <th>Độ khó</th>
                      <th>Thời gian</th>
                      <th>Câu đúng</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((entry, idx) => {
                      const rank = idx + 1;
                      const modelMeta =
                        CAR_MODELS.find((m) => m.id === entry.carModel) ?? CAR_MODELS[0];
                      const rankClass =
                        rank === 1
                          ? styles.rank1
                          : rank === 2
                            ? styles.rank2
                            : rank === 3
                              ? styles.rank3
                              : '';
                      return (
                        <tr key={entry.id}>
                          <td className={`${styles.rankCell} ${rankClass}`}>
                            {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                          </td>
                          <td className={styles.playerName}>{entry.playerName}</td>
                          <td>
                            <div className={styles.carCell}>
                              <CarThumbnail
                                model={entry.carModel}
                                colorId={entry.colorId}
                                width={28}
                                height={28}
                                rotateDeg={-25}
                              />
                              <span className={styles.carName}>{modelMeta.shortName}</span>
                            </div>
                          </td>
                          <td>{entry.raceDistance}m</td>
                          <td>
                            <span className={styles.diffTag}>
                              {DIFFICULTY_SPECS[entry.difficulty].label}
                            </span>
                          </td>
                          <td className={styles.timeCell}>{entry.finishTime.toFixed(2)}s</td>
                          <td className={styles.quizCell}>
                            {entry.quizCorrect}/{entry.boxesCollected}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Vertical Card List (< 640px) — Zero horizontal scrolling */}
              <div className={styles.mobileCards}>
                {filtered.map((entry, idx) => {
                  const rank = idx + 1;
                  const modelMeta =
                    CAR_MODELS.find((m) => m.id === entry.carModel) ?? CAR_MODELS[0];
                  const rankClass =
                    rank === 1
                      ? styles.rank1
                      : rank === 2
                        ? styles.rank2
                        : rank === 3
                          ? styles.rank3
                          : '';
                  return (
                    <article key={entry.id} className={styles.entryCard}>
                      <div className={styles.entryTop}>
                        <span className={`${styles.entryRank} ${rankClass}`}>
                          {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                        </span>
                        <CarThumbnail
                          model={entry.carModel}
                          colorId={entry.colorId}
                          width={30}
                          height={30}
                          rotateDeg={-22}
                        />
                        <div className={styles.entryIdentity}>
                          <div className={styles.playerName}>{entry.playerName}</div>
                          <div className={styles.entryCarSub}>{modelMeta.shortName}</div>
                        </div>
                      </div>

                      <div className={styles.entryBottom}>
                        <span className={styles.entryChip}>{entry.raceDistance}m</span>
                        <span className={styles.diffTag}>
                          {DIFFICULTY_SPECS[entry.difficulty].label}
                        </span>
                        <span className={`${styles.entryChip} ${styles.timeCell}`}>
                          {entry.finishTime.toFixed(2)}s
                        </span>
                        <span className={`${styles.entryChip} ${styles.quizCell}`}>
                          ✓ {entry.quizCorrect}/{entry.boxesCollected}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
