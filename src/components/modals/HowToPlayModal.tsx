import { useEffect, useState } from 'react';
import {
  Gamepad2,
  Hand,
  HelpCircle,
  Map as MapIcon,
  Monitor,
  Shield,
  Shuffle,
  Smartphone,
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

type GuideTab = 'desktop' | 'mobile';

function detectInitialTab(): GuideTab {
  if (typeof window === 'undefined') return 'desktop';
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return isTouch || window.innerWidth < 768 ? 'mobile' : 'desktop';
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>(() => detectInitialTab());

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
              <p className={styles.subtitle}>Nắm nhanh luật đua, điều khiển và cơ chế Hộp Bí Ẩn</p>
            </div>
          </div>

          <button type="button" onClick={onClose} className={styles.closeBtn} title="Đóng (Esc)">
            <X className={styles.closeIcon} />
          </button>
        </div>

        {/* Device Guide Tabs */}
        <div className={styles.tabsRow} role="tablist" aria-label="Chọn nền tảng điều khiển">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'desktop'}
            onClick={() => setActiveTab('desktop')}
            className={`${styles.tabBtn} ${activeTab === 'desktop' ? styles.tabBtnActive : ''}`}
          >
            <Monitor className={styles.tabIcon} />
            <span>Máy tính (Web)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mobile'}
            onClick={() => setActiveTab('mobile')}
            className={`${styles.tabBtn} ${activeTab === 'mobile' ? styles.tabBtnActive : ''}`}
          >
            <Smartphone className={styles.tabIcon} />
            <span>Điện thoại (App / Touch)</span>
          </button>
        </div>

        <div className={styles.scrollBody}>
          {/* Section 1: Controls by Selected Tab */}
          {activeTab === 'desktop' ? (
            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.cardIconBlue}>
                  <Gamepad2 className={styles.smallIcon} />
                </span>
                <h3 className={styles.cardTitle}>1. Điều khiển trên Máy tính (Bàn phím)</h3>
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
                Phím tắt nhanh: <kbd className={styles.kbd}>Space</kbd> /{' '}
                <kbd className={styles.kbd}>Enter</kbd> bắt đầu hoặc đua lại •{' '}
                <kbd className={styles.kbd}>P</kbd> / <kbd className={styles.kbd}>Esc</kbd> tạm
                dừng • <kbd className={styles.kbd}>R</kbd> chơi lại từ đầu. Giữ ga sẽ phun tia lửa
                ống xả nhỏ &amp; vệt gió dọc thân xe.
              </p>
            </section>
          ) : (
            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <span className={styles.cardIconBlue}>
                  <Hand className={styles.smallIcon} />
                </span>
                <h3 className={styles.cardTitle}>1. Điều khiển trên Điện thoại (Cảm ứng)</h3>
              </div>

              <div className={styles.twoCol}>
                <div className={styles.controlBox}>
                  <div className={styles.controlTitleP1}>Vuốt trực tiếp trên làn đua</div>
                  <div className={styles.controlList}>
                    <div className={styles.controlRow}>
                      <span>Chuyển làn</span>
                      <span className={styles.touchChip}>Vuốt Trái / Phải</span>
                    </div>
                    <div className={styles.controlRow}>
                      <span>Tăng tốc</span>
                      <span className={styles.touchChip}>Vuốt giữ Lên</span>
                    </div>
                    <div className={styles.controlRow}>
                      <span>Giảm tốc / Phanh</span>
                      <span className={styles.touchChip}>Vuốt giữ Xuống</span>
                    </div>
                  </div>
                </div>

                <div className={styles.controlBox}>
                  <div className={styles.controlTitleP2}>Nút cảm ứng & Hộp Bí Ẩn</div>
                  <div className={styles.controlList}>
                    <div className={styles.controlRow}>
                      <span>Cụm nút ảo góc dưới</span>
                      <span className={styles.touchChip}>◄ ► ▲ ▼</span>
                    </div>
                    <div className={styles.controlRow}>
                      <span>Trả lời câu hỏi</span>
                      <span className={styles.touchChipAmber}>Chạm đáp án</span>
                    </div>
                    <div className={styles.controlRow}>
                      <span>2 người chơi cùng lúc</span>
                      <span className={styles.touchChip}>Đa chạm độc lập</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className={styles.tipLine}>
                <strong>Cài đặt như App (PWA):</strong> Trên <strong>iOS Safari</strong> bấm{' '}
                <em>Chia sẻ → Thêm vào MH chính</em>; trên <strong>Android Chrome</strong> bấm{' '}
                <em>Menu (⋮) → Cài đặt ứng dụng</em> để chơi toàn màn hình mượt nhất.
              </p>
            </section>
          )}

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
                  <div className={styles.effectTitle}>
                    Đúng → Nitro x1.8 ({BUFF_DURATION_SECONDS}s)
                  </div>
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
                  <div>Đảo ngược điều khiển Trái ↔ Phải kèm cảnh báo nhấp nháy ngay trên đầu xe.</div>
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
