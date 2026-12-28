import type { CSSProperties } from 'react';
import { useEffect, useRef } from 'react';
import { Check, Rotate3D, X } from 'lucide-react';
import { drawCar25DPreview } from '../../game/carRenderer';
import { CAR_COLOR_MAP, CAR_COLOR_PRESETS, CAR_MODELS } from '../../game/constants';
import type { CarColorId, CarModelId, PlayerId } from '../../types/game';
import { CarThumbnail } from '../overlay/CarThumbnail';
import styles from './GarageModal.module.css';

interface GarageModalProps {
  playerId: PlayerId;
  playerName: string;
  model: CarModelId;
  colorId: CarColorId;
  onChangeModel: (model: CarModelId) => void;
  onChangeColor: (colorId: CarColorId) => void;
  onClose: () => void;
}

export function GarageModal({
  playerId,
  playerName,
  model,
  colorId,
  onChangeModel,
  onChangeColor,
  onClose,
}: GarageModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef<number>(-0.55);
  const draggingRef = useRef<boolean>(false);
  const lastXRef = useRef<number>(0);

  const activeColor = CAR_COLOR_MAP[colorId];
  const activeModel = CAR_MODELS.find((m) => m.id === model) ?? CAR_MODELS[0];

  // Smooth 360° turntable rotation loop + manual drag override
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(130, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      return { w, h, dpr };
    };

    let dims = resize();
    const observer = new ResizeObserver(() => {
      dims = resize();
    });
    observer.observe(canvas);

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (!draggingRef.current) {
        angleRef.current += dt * 0.95; // Smooth auto-rotation 360°
      }

      ctx.setTransform(dims.dpr, 0, 0, dims.dpr, 0, 0);
      drawCar25DPreview(
        ctx,
        dims.w,
        dims.h,
        angleRef.current,
        model,
        activeColor.color,
        activeColor.colorLight,
        activeColor.colorDark,
      );

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [model, activeColor]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    angleRef.current += dx * 0.015;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const modalVars = {
    '--garage-accent': activeColor.color,
    '--garage-light': activeColor.colorLight,
    '--garage-glow': `${activeColor.colorLight}55`,
  } as CSSProperties;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.modal}
        style={modalVars}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.playerBadge}>{playerId === 'p1' ? 'P1' : 'P2'}</span>
            <h2 className={styles.title}>Gara độ xe • {playerName}</h2>
          </div>
          <button type="button" onClick={onClose} className={styles.closeBtn} title="Đóng">
            <X className={styles.closeIcon} />
          </button>
        </div>

        <div className={styles.body}>
          {/* 360° Interactive Preview Canvas */}
          <div className={styles.previewBox}>
            <div className={styles.previewMeta}>
              <span className={styles.previewModelName}>{activeModel.name}</span>
              <span className={styles.previewColorName}>{activeColor.label}</span>
            </div>
            <canvas
              ref={canvasRef}
              className={styles.previewCanvas}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
            <div className={styles.previewHint}>
              <Rotate3D className={styles.hintIcon} />
              <span>Tự xoay 360° • Kéo chuột để xoay tay</span>
            </div>
          </div>

          {/* Model & Paint Selectors */}
          <div className={styles.controls}>
            <div>
              <div className={styles.sectionLabel}>Chọn kiểu dáng xe (4 mẫu)</div>
              <div className={styles.modelsGrid}>
                {CAR_MODELS.map((m) => {
                  const selected = m.id === model;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeModel(m.id)}
                      className={`${styles.modelCard} ${selected ? styles.modelCardActive : ''}`}
                    >
                      <CarThumbnail
                        model={m.id}
                        colorId={colorId}
                        width={40}
                        height={44}
                        rotateDeg={-18}
                      />
                      <div className={styles.modelText}>
                        <div className={styles.modelName}>{m.shortName}</div>
                        <div className={styles.modelDesc}>{m.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className={styles.sectionLabel}>Chọn màu sơn Neon / Metallic (6 màu)</div>
              <div className={styles.colorsGrid}>
                {CAR_COLOR_PRESETS.map((preset) => {
                  const selected = preset.id === colorId;
                  const swatchVars = {
                    '--swatch-color': preset.colorLight,
                    '--swatch-glow': `${preset.colorLight}99`,
                  } as CSSProperties;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeColor(preset.id)}
                      className={`${styles.colorBtn} ${selected ? styles.colorBtnActive : ''}`}
                      style={swatchVars}
                    >
                      <span className={styles.swatchDot} />
                      <span className={styles.colorLabel}>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" onClick={onClose} className={styles.confirmBtn}>
            <Check className={styles.confirmIcon} />
            Xác nhận chọn xe
          </button>
        </div>
      </div>
    </div>
  );
}
