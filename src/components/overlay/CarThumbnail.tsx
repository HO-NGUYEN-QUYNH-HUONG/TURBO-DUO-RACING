import { useEffect, useRef } from 'react';
import { drawStyledCar } from '../../game/carRenderer';
import { CAR_COLOR_MAP } from '../../game/constants';
import type { CarColorId, CarModelId } from '../../types/game';
import styles from './CarThumbnail.module.css';

interface CarThumbnailProps {
  model: CarModelId;
  colorId: CarColorId;
  width?: number;
  height?: number;
  rotateDeg?: number;
}

export function CarThumbnail({
  model,
  colorId,
  width = 44,
  height = 44,
  rotateDeg = 0,
}: CarThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const preset = CAR_COLOR_MAP[colorId];
    ctx.save();
    ctx.translate(width / 2, height / 2);
    if (rotateDeg !== 0) {
      ctx.rotate((rotateDeg * Math.PI) / 180);
    }
    const carH = Math.min(width, height) * 0.84;
    const carW = carH * 0.52;
    drawStyledCar(ctx, {
      model,
      color: preset.color,
      colorLight: preset.colorLight,
      colorDark: preset.colorDark,
      width: carW,
      height: carH,
    });
    ctx.restore();
  }, [model, colorId, width, height, rotateDeg]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.thumb}
      style={{ width: `${width}px`, height: `${height}px` }}
    />
  );
}
