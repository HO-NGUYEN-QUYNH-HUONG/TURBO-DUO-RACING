import { useEffect, useRef } from 'react';
import type { Season } from '../../types/game';
import styles from './SeasonPreview.module.css';

interface SeasonPreviewProps {
  season: Season;
  icon: string;
  label: string;
  desc: string;
  active: boolean;
  onSelect: (season: Season) => void;
}

function drawSeasonMiniScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  season: Season,
): void {
  // Ground / River base
  if (season === 'spring') {
    ctx.fillStyle = '#1d6f54';
    ctx.fillRect(0, 0, w, h);
  } else if (season === 'summer') {
    // River water across both banks!
    const waterGrad = ctx.createLinearGradient(0, 0, w, 0);
    waterGrad.addColorStop(0, '#0284c7');
    waterGrad.addColorStop(0.5, '#0ea5e9');
    waterGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 0, w, h);

    // Sparkling ripples
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
    ctx.lineWidth = 1.4;
    [
      [10, 14],
      [18, 38],
      [w - 22, 18],
      [w - 14, 42],
    ].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.moveTo(rx - 7, ry);
      ctx.quadraticCurveTo(rx, ry - 3, rx + 7, ry);
      ctx.stroke();
    });
  } else if (season === 'autumn') {
    ctx.fillStyle = '#6b5a27';
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(0, 0, w, h);
  }

  // Mini road down center
  const roadW = w * 0.42;
  const roadX = (w - roadW) / 2;
  ctx.fillStyle =
    season === 'summer'
      ? '#333b49'
      : season === 'autumn'
        ? '#302b2e'
        : season === 'winter'
          ? '#2b394d'
          : '#263042';
  ctx.fillRect(roadX, 0, roadW, h);

  // Curbs / Summer bridge guardrails
  if (season === 'summer') {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(roadX - 4, 0, 4, h);
    ctx.fillRect(roadX + roadW, 0, 4, h);
    ctx.fillStyle = '#475569';
    [8, 26, 44].forEach((py) => {
      ctx.fillRect(roadX - 5, py, 5, 4);
      ctx.fillRect(roadX + roadW, py, 5, 4);
    });
  } else {
    const curbA = season === 'spring' ? '#f472b6' : season === 'autumn' ? '#f97316' : '#38bdf8';
    const curbB = season === 'spring' ? '#fff1f2' : season === 'autumn' ? '#fef3c7' : '#ffffff';
    for (let y = 0; y < h; y += 9) {
      ctx.fillStyle = (y / 9) % 2 === 0 ? curbA : curbB;
      ctx.fillRect(roadX - 4, y, 4, 9);
      ctx.fillRect(roadX + roadW, y, 4, 9);
    }
  }

  // Dashed lane divider
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  for (let y = 4; y < h; y += 14) {
    ctx.fillRect(w / 2 - 1, y, 2, 8);
  }

  // Signature roadside props
  if (season === 'spring') {
    // Pink cherry blossom trees + floating petals
    [
      [13, 15],
      [16, 40],
      [w - 13, 18],
      [w - 16, 42],
    ].forEach(([tx, ty]) => {
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(tx, ty, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(tx - 2, ty - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#fff1f2';
    [
      [w * 0.42, 14],
      [w * 0.58, 30],
      [w * 0.47, 45],
    ].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.ellipse(px, py, 2.5, 1.4, 0.6, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (season === 'summer') {
    // Golden sun flare at top corner
    const sun = ctx.createRadialGradient(w * 0.16, 6, 2, w * 0.16, 6, 36);
    sun.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    sun.addColorStop(0.5, 'rgba(253, 224, 71, 0.2)');
    sun.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    // Tiny green banks at very bottom
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, h - 8, roadX - 4, 8);
    ctx.fillRect(roadX + roadW + 4, h - 8, w - (roadX + roadW + 4), 8);
  } else if (season === 'autumn') {
    // Golden/orange autumn foliage + drifting leaves
    [
      [13, 14, '#d97706', '#fbbf24'],
      [15, 40, '#c2410c', '#fb923c'],
      [w - 13, 18, '#b45309', '#f59e0b'],
      [w - 15, 42, '#ea580c', '#fde047'],
    ].forEach(([tx, ty, outer, inner]) => {
      ctx.fillStyle = outer as string;
      ctx.beginPath();
      ctx.arc(tx as number, ty as number, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = inner as string;
      ctx.beginPath();
      ctx.arc((tx as number) - 2, (ty as number) - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#fde047';
    [
      [w * 0.39, 20],
      [w * 0.6, 36],
      [w * 0.5, 10],
    ].forEach(([lx, ly]) => {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 2.8, 1.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Snow-capped evergreen pine trees + falling snow
    [
      [13, 16],
      [15, 41],
      [w - 13, 19],
      [w - 15, 42],
    ].forEach(([tx, ty]) => {
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.arc(tx, ty, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tx - 1, ty - 1, 5.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#ffffff';
    [
      [w * 0.38, 12],
      [w * 0.52, 26],
      [w * 0.64, 15],
      [w * 0.45, 44],
      [w * 0.59, 40],
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

export function SeasonPreview({
  season,
  icon,
  label,
  desc,
  active,
  onSelect,
}: SeasonPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 120;
    const h = 54;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSeasonMiniScene(ctx, w, h, season);
  }, [season]);

  return (
    <button
      type="button"
      title={desc}
      onClick={() => onSelect(season)}
      className={`${styles.card} ${active ? styles.active : ''}`}
    >
      <canvas ref={canvasRef} className={styles.previewCanvas} />
      <div className={styles.footer}>
        <span className={styles.icon}>{icon}</span>
        <span className={styles.label}>{label}</span>
      </div>
    </button>
  );
}
