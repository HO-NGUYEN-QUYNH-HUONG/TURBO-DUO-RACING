import { useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import type { PlayerId } from '../../types/game';
import styles from './TouchControls.module.css';

interface TouchControlsProps {
  playerId: PlayerId;
  accentColor: string;
  visible: boolean;
  onLaneShift: (playerId: PlayerId, delta: -1 | 1) => void;
  onTouchInput: (playerId: PlayerId, key: 'accelerate' | 'brake', active: boolean) => void;
}

type ControlButtonKey = 'left' | 'right' | 'accel' | 'brake';

/**
 * Multi-touch arcade controls using TouchEvent.changedTouches keyed strictly by touch.identifier
 * so both players can press and hold buttons simultaneously on the same screen without locking.
 */
export function TouchControls({
  playerId,
  accentColor,
  visible,
  onLaneShift,
  onTouchInput,
}: TouchControlsProps) {
  const activeIdsRef = useRef<Record<ControlButtonKey, Set<number>>>({
    left: new Set<number>(),
    right: new Set<number>(),
    accel: new Set<number>(),
    brake: new Set<number>(),
  });

  const [pressed, setPressed] = useState<Record<ControlButtonKey, boolean>>({
    left: false,
    right: false,
    accel: false,
    brake: false,
  });

  if (!visible) return null;

  const setBtnPressed = (btn: ControlButtonKey, isDown: boolean) => {
    setPressed((prev) => (prev[btn] === isDown ? prev : { ...prev, [btn]: isDown }));
  };

  const handleLaneStart = (
    e: React.TouchEvent<HTMLButtonElement>,
    btn: 'left' | 'right',
    delta: -1 | 1,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const set = activeIdsRef.current[btn];
    let fired = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const id = e.changedTouches[i].identifier;
      if (!set.has(id)) {
        set.add(id);
        if (!fired) {
          onLaneShift(playerId, delta);
          fired = true;
        }
      }
    }
    setBtnPressed(btn, set.size > 0);
  };

  const handleLaneEnd = (e: React.TouchEvent<HTMLButtonElement>, btn: 'left' | 'right') => {
    e.preventDefault();
    e.stopPropagation();
    const set = activeIdsRef.current[btn];
    for (let i = 0; i < e.changedTouches.length; i++) {
      set.delete(e.changedTouches[i].identifier);
    }
    setBtnPressed(btn, set.size > 0);
  };

  const handleHoldStart = (
    e: React.TouchEvent<HTMLButtonElement>,
    btn: 'accel' | 'brake',
    key: 'accelerate' | 'brake',
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const set = activeIdsRef.current[btn];
    const wasEmpty = set.size === 0;
    for (let i = 0; i < e.changedTouches.length; i++) {
      set.add(e.changedTouches[i].identifier);
    }
    if (wasEmpty && set.size > 0) {
      onTouchInput(playerId, key, true);
    }
    setBtnPressed(btn, set.size > 0);
  };

  const handleHoldEnd = (
    e: React.TouchEvent<HTMLButtonElement>,
    btn: 'accel' | 'brake',
    key: 'accelerate' | 'brake',
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const set = activeIdsRef.current[btn];
    for (let i = 0; i < e.changedTouches.length; i++) {
      set.delete(e.changedTouches[i].identifier);
    }
    if (set.size === 0) {
      onTouchInput(playerId, key, false);
    }
    setBtnPressed(btn, set.size > 0);
  };

  const styleVars = {
    '--touch-accent': accentColor,
  } as React.CSSProperties;

  return (
    <div className={styles.controlsWrap} style={styleVars}>
      {/* Left Cluster: Lane Shift (Left / Right) */}
      <div className={styles.cluster}>
        <button
          type="button"
          className={`${styles.btn} ${pressed.left ? styles.btnPressed : ''}`}
          aria-label="Chuyển làn trái"
          onTouchStart={(e) => handleLaneStart(e, 'left', -1)}
          onTouchEnd={(e) => handleLaneEnd(e, 'left')}
          onTouchCancel={(e) => handleLaneEnd(e, 'left')}
        >
          <ChevronLeft className={styles.icon} />
        </button>
        <button
          type="button"
          className={`${styles.btn} ${pressed.right ? styles.btnPressed : ''}`}
          aria-label="Chuyển làn phải"
          onTouchStart={(e) => handleLaneStart(e, 'right', 1)}
          onTouchEnd={(e) => handleLaneEnd(e, 'right')}
          onTouchCancel={(e) => handleLaneEnd(e, 'right')}
        >
          <ChevronRight className={styles.icon} />
        </button>
      </div>

      {/* Right Cluster: Brake / Accelerate */}
      <div className={styles.clusterColumn}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnAccel} ${pressed.accel ? styles.btnAccelPressed : ''}`}
          aria-label="Tăng tốc"
          onTouchStart={(e) => handleHoldStart(e, 'accel', 'accelerate')}
          onTouchEnd={(e) => handleHoldEnd(e, 'accel', 'accelerate')}
          onTouchCancel={(e) => handleHoldEnd(e, 'accel', 'accelerate')}
        >
          <ChevronUp className={styles.icon} />
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnBrake} ${pressed.brake ? styles.btnBrakePressed : ''}`}
          aria-label="Giảm tốc / Phanh"
          onTouchStart={(e) => handleHoldStart(e, 'brake', 'brake')}
          onTouchEnd={(e) => handleHoldEnd(e, 'brake', 'brake')}
          onTouchCancel={(e) => handleHoldEnd(e, 'brake', 'brake')}
        >
          <ChevronDown className={styles.icon} />
        </button>
      </div>
    </div>
  );
}
