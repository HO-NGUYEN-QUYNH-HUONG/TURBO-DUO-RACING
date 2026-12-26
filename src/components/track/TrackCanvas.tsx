import { useEffect, useRef } from 'react';
import type { CanvasHandle } from '../../hooks/useRacingGame';
import type { PlayerId } from '../../types/game';
import styles from './TrackCanvas.module.css';

interface TrackCanvasProps {
  playerId: PlayerId;
  registerCanvas: (playerId: PlayerId, handle: CanvasHandle) => void;
}

export function TrackCanvas({ playerId, registerCanvas }: TrackCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      registerCanvas(playerId, { canvas, width, height });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);

    return () => {
      observer.disconnect();
      registerCanvas(playerId, { canvas: null, width: 0, height: 0 });
    };
  }, [playerId, registerCanvas]);

  return (
    <div ref={containerRef} className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
