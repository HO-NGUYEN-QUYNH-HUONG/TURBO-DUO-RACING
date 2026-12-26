import { useEffect } from 'react';
import {
  Gamepad2,
  HelpCircle,
  Map as MapIcon,
  Shield,
  Shuffle,
  Snowflake,
  X,
  Zap,
} from 'lucide-react';
import {
  BUFF_DURATION_SECONDS,
  INVULNERABLE_DURATION,
  QUIZ_DURATION_SECONDS,
  SCRAMBLED_DURATION_SECONDS,
} from '../../game/constants';
import styles from './HowToPlayModal.module.css';

interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.iconBadge}>
              <HelpCircle className={styles.headerIcon} />
            </span>
            <div>
              <h2 className={styles.title}>Cách chơi Turbo Duo</h2>
              <p className={styles.subtitle}>Nắm nhanh luật đua, phím tắt và cơ chế Hộp Bí Ẩn</p>
            </div>
          </div>

          <button type="button" onClick={onClose} className={styles.closeBtn} title="Đóng (Esc)">
            <X className={styles.closeIcon} />
          </button>
        </div>

        <div className={styles.scrollBody}>
          {/* Section 1: Objective & Controls */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIconBlue}>
                <Gamepad2 className={styles.smallIcon} />
              </span>
              <h3 className={styles.cardTitle}>1. Mục tiêu & Điều khiển</h3>
            </div>

            <div className={styles.twoCol}>
              <div className={styles.controlBox}>
                <div className={styles.controlTitleP1}>P1 • Nửa màn hình trái</div>
                <div className={styles.controlList}>
                  <div className={styles.controlRow}>
                    <span>Chuyển làn trái / phải</span>
                    <span>
                      <kbd className={styles.kbd}>A</kbd> <kbd className={styles.kbd}>D</kbd>
                    </span>
                  </div>
                  <div className={styles.controlRow}>
                    <span>Tăng tốc / Phanh</span>
                    <span>
                      <kbd className={styles.kbd}>W</kbd> <kbd className={styles.kbd}>S</kbd>
                    </span>
                  </div>
                  <div className={styles.controlRow}>
                    <span>Trả lời câu hỏi nhanh</span>
                    <kbd className={styles.kbdAmber}>1 2 3 4</kbd>
                  </div>
                </div>
              </div>

              <div className={styles.controlBox}>
                <div className={styles.controlTitleP2}>P2 • Nửa màn hình phải (2P)</div>
                <div className={styles.controlList}>
                  <div className={styles.controlRow}>
                    <span>Chuyển làn trái / phải</span>
                    <span>
                      <kbd className={styles.kbd}>←</kbd> <kbd className={styles.kbd}>→</kbd>
                    </span>
                  </div>
                  <div className={styles.controlRow}>
                    <span>Tăng tốc / Phanh</span>
                    <span>
                      <kbd className={styles.kbd}>↑</kbd> <kbd className={styles.kbd}>↓</kbd>
                    </span>
                  </div>
                  <div className={styles.controlRow}>
                    <span>Trả lời câu hỏi nhanh</span>
                    <kbd className={styles.kbdAmber}>J K L ;</kbd>
                  </div>
                </div>
              </div>
            </div>

            <p className={styles.tipLine}>
              Vượt qua xe cản để cán đích trước đối thủ. Phím chung:{' '}
              <kbd className={styles.kbd}>P</kbd> / <kbd className={styles.kbd}>Esc</kbd> tạm dừng,{' '}
              <kbd className={styles.kbd}>R</kbd> đua lại nhanh. Giữ ga sẽ phun lửa ống xả nhỏ &amp;
              vệt gió để nhận biết tốc độ tăng.
            </p>
          </section>

          {/* Section 2: Mystery Box */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIconPurple}>
                <HelpCircle className={styles.smallIcon} />
              </span>
              <h3 className={styles.cardTitle}>
                2. Cơ chế Hộp Bí Ẩn (?) — Đếm ngược {QUIZ_DURATION_SECONDS}s
              </h3>
            </div>

            <div className={styles.effectsGrid}>
              <div className={`${styles.effectItem} ${styles.effectNitro}`}>
                <Zap className={styles.iconNitro} />
                <div>
                  <div className={styles.effectTitle}>Đúng → Nitro x1.8 ({BUFF_DURATION_SECONDS}s)</div>
                  <div>Tăng tốc bùng nổ, phụt lửa kép sau đuôi xe và đường tốc độ vàng.</div>
                </div>
              </div>

              <div className={`${styles.effectItem} ${styles.effectShield}`}>
                <Shield className={styles.iconShield} />
                <div>
                  <div className={styles.effectTitle}>Đúng → Khiên ({BUFF_DURATION_SECONDS}s)</div>
                  <div>Vòm năng lượng giúp húc văng xe cản mà không bị giảm tốc hay phạt va chạm.</div>
                </div>
              </div>

              <div className={`${styles.effectItem} ${styles.effectSlow}`}>
                <Snowflake className={styles.iconSlow} />
                <div>
                  <div className={styles.effectTitle}>
                    Đúng → Làm chậm đối thủ ({BUFF_DURATION_SECONDS}s)
                  </div>
                  <div>Giảm 40% tốc độ của đối phương để bạn bứt phá vượt lên.</div>
                </div>
              </div>

              <div className={`${styles.effectItem} ${styles.effectScramble}`}>
                <Shuffle className={styles.iconScramble} />
                <div>
                  <div className={styles.effectTitle}>
                    Sai / Hết giờ → Nhiễu sóng ({SCRAMBLED_DURATION_SECONDS}s)
                  </div>
                  <div>Đảo ngược phím Trái ↔ Phải kèm cảnh báo nhấp nháy ngay trên đầu xe.</div>
                </div>
              </div>
            </div>

            <p className={styles.tipLine}>
              Nếu cả 2 người cùng chạm Hộp Bí Ẩn cùng lúc, 2 thẻ câu hỏi sẽ mở song song ở 2 nửa màn
              hình mà không ghi đè nhau. Đáp án luôn được xáo trộn ngẫu nhiên mỗi lần mở hộp.
            </p>
          </section>

          {/* Section 3: Track & Weather */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardIconAmber}>
                <MapIcon className={styles.smallIcon} />
              </span>
              <h3 className={styles.cardTitle}>3. Yếu tố đường đua & Thời tiết</h3>
            </div>

            <ul className={styles.bulletList}>
              <li>
                <strong>Va chạm xe cản:</strong> Bị giảm tốc mạnh, rung màn hình và nhấp nháy miễn
                nhiễm trong <strong>{INVULNERABLE_DURATION}s</strong> để tránh va chạm liên hoàn.
              </li>
              <li>
                <strong>4 Mùa & Độ khó:</strong> Xuân (hoa anh đào, mức Khó có gió mạnh nghiêng xe),
                Hạ (nắng & cầu qua sông; mức Vừa mưa rào, mức Khó bão giông có chớp), Thu (lá bay &
                bão mưa mức Khó), Đông (tuyết rơi & mặt đường trơn hơn khi tăng độ khó).
              </li>
              <li>
                <strong>Chế độ Ngày / Đêm:</strong> Ban đêm phủ ánh sáng xanh tối, tự động bật đèn
                pha hình nón cho mọi xe và làm Hộp Bí Ẩn nổi bật hơn.
              </li>
              <li>
                <strong>Biến hóa theo cự ly:</strong> <strong>1000m</strong> đường mùa tiêu chuẩn •{' '}
                <strong>2000m</strong> thêm cao tốc đèn LED (1000–2000m) • <strong>3000m</strong> qua
                cầu lớn vượt sông (1000–2000m) rồi vào đại lộ cao tốc (2000–3000m).
              </li>
            </ul>
          </section>
        </div>

        <div className={styles.footer}>
          <button type="button" onClick={onClose} className={styles.doneBtn}>
            Đã hiểu, vào đua thôi!
          </button>
        </div>
      </div>
    </div>
  );
}
