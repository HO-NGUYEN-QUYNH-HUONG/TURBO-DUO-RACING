import { useEffect, useRef } from 'react';
import type { CanvasHandle } from '../../hooks/useRacingGame';
import type { PlayerId } from '../../types/game';
import styles from './TrackCanvas.module.css';

interface TrackCanvasProps {
  playerId: PlayerId;
  registerCanvas: (playerId: PlayerId, handle: CanvasHandle) => void;
  interactive?: boolean;
  onLaneShift?: (playerId: PlayerId, delta: -1 | 1) => void;
  onTouchInput?: (playerId: PlayerId, key: 'accelerate' | 'brake', active: boolean) => void;
}

interface TouchTrackEntry {
  startX: number;
  startY: number;
  verticalState: 'none' | 'accel' | 'brake';
}

const SWIPE_HORIZONTAL_PX = 26;
const SWIPE_VERTICAL_PX = 28;

export function TrackCanvas({
  playerId,
  registerCanvas,
  interactive = false,
  onLaneShift,
  onTouchInput,
}: TrackCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchesRef = useRef<Map<number, TouchTrackEntry>>(new Map());

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let cachedPixelW = 0;
    let cachedPixelH = 0;
    let cachedCssW = 0;
    let cachedCssH = 0;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextPixelW = Math.floor(width * dpr);
      const nextPixelH = Math.floor(height * dpr);

      // Avoid clearing/reallocating canvas buffer unless integer dimensions actually changed
      if (nextPixelW !== cachedPixelW || nextPixelH !== cachedPixelH) {
        cachedPixelW = nextPixelW;
        cachedPixelH = nextPixelH;
        canvas.width = nextPixelW;
        canvas.height = nextPixelH;
      }

      if (width !== cachedCssW || height !== cachedCssH) {
        cachedCssW = width;
        cachedCssH = height;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        registerCanvas(playerId, { canvas, width, height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);

    return () => {
      observer.disconnect();
      registerCanvas(playerId, { canvas: null, width: 0, height: 0 });
    };
  }, [playerId, registerCanvas]);

  const syncVerticalInputs = () => {
    if (!onTouchInput) return;
    let accelHeld = false;
    let brakeHeld = false;
    touchesRef.current.forEach((entry) => {
      if (entry.verticalState === 'accel') accelHeld = true;
      if (entry.verticalState === 'brake') brakeHeld = true;
    });
    onTouchInput(playerId, 'accelerate', accelHeld);
    onTouchInput(playerId, 'brake', brakeHeld);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      touchesRef.current.set(t.identifier, {
        startX: t.clientX,
        startY: t.clientY,
        verticalState: 'none',
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    e.preventDefault();
    let verticalChanged = false;

    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      const entry = touchesRef.current.get(t.identifier);
      if (!entry) continue;

      const dx = t.clientX - entry.startX;
      const dy = t.clientY - entry.startY;

      // Horizontal swipe → immediate lane shift (allows chaining multi-lane swipes smoothly)
      if (Math.abs(dx) >= SWIPE_HORIZONTAL_PX && Math.abs(dx) > Math.abs(dy) * 1.15) {
        onLaneShift?.(playerId, dx > 0 ? 1 : -1);
        entry.startX = t.clientX;
        entry.startY = t.clientY;
        continue;
      }

      // Vertical swipe → hold accelerate (up) or brake (down) for this specific touch identifier
      if (Math.abs(dy) >= SWIPE_VERTICAL_PX && Math.abs(dy) > Math.abs(dx) * 1.15) {
        const nextVert: TouchTrackEntry['verticalState'] = dy < 0 ? 'accel' : 'brake';
        if (entry.verticalState !== nextVert) {
          entry.verticalState = nextVert;
          verticalChanged = true;
        }
      }
    }

    if (verticalChanged) {
      syncVerticalInputs();
    }
  };

  const handleTouchEndOrCancel = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    e.preventDefault();
    let verticalChanged = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      const entry = touchesRef.current.get(t.identifier);
      if (entry) {
        if (entry.verticalState !== 'none') verticalChanged = true;
        touchesRef.current.delete(t.identifier);
      }
    }
    if (verticalChanged) {
      syncVerticalInputs();
    }
  };

  return (
    <div ref={containerRef} className={styles.container}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEndOrCancel}
        onTouchCancel={handleTouchEndOrCancel}
      />
    </div>
  );
}
