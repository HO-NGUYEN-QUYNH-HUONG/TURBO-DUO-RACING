import type { CarModelId } from '../types/game';

export interface CarDrawOptions {
  model: CarModelId;
  color: string;
  colorLight: string;
  colorDark: string;
  width: number;
  height: number;
  /** Front wheel steering angle in radians (used in racing) */
  steerAngle?: number;
  /** Braking intensifies taillight glow */
  isBraking?: boolean;
  /** Optional driver badge text on roof ('1', '2', 'B') */
  badge?: string;
  /** Outline override (e.g. nitro/blink flash) */
  outlineColor?: string;
  outlineWidth?: number;
  /** Layer mode for 2.5D turntable depth rendering */
  layer?: 'all' | 'shadow' | 'wheels' | 'body' | 'cabin';
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ww: number,
  wh: number,
  steer = 0,
  rimColor = '#475569',
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (steer !== 0) ctx.rotate(steer);
  ctx.fillStyle = '#090d16';
  roundRectPath(ctx, -ww / 2, -wh / 2, ww, wh, 2.5);
  ctx.fill();
  ctx.fillStyle = rimColor;
  ctx.fillRect(-ww * 0.25, -wh * 0.28, ww * 0.5, wh * 0.56);
  ctx.restore();
}

/** Draw one of 4 distinct vehicle silhouettes (centered at 0,0, pointing UP) */
export function drawStyledCar(ctx: CanvasRenderingContext2D, opts: CarDrawOptions): void {
  const {
    model,
    color,
    colorLight,
    colorDark,
    width: w,
    height: h,
    steerAngle = 0,
    isBraking = false,
    badge,
    outlineColor = 'rgba(255, 255, 255, 0.45)',
    outlineWidth = 1.5,
    layer = 'all',
  } = opts;

  const drawShadow = layer === 'all' || layer === 'shadow';
  const drawWheels = layer === 'all' || layer === 'wheels';
  const drawBody = layer === 'all' || layer === 'body';
  const drawCabin = layer === 'all' || layer === 'cabin';

  const bodyGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  bodyGrad.addColorStop(0, colorDark);
  bodyGrad.addColorStop(0.5, colorLight);
  bodyGrad.addColorStop(1, colorDark);

  const windGrad = ctx.createLinearGradient(0, -h * 0.28, 0, -h * 0.04);
  windGrad.addColorStop(0, '#0f172a');
  windGrad.addColorStop(1, '#334155');

  if (model === 'formula') {
    // ===== SIÊU XE FORMULA (Open-wheel F1) =====
    if (drawShadow) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(3, 5, w * 0.52, h * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (drawWheels) {
      // Exposed wide slick F1 tires
      drawWheel(ctx, -w * 0.46, -h * 0.25, w * 0.2, h * 0.19, steerAngle * 0.34, '#64748b');
      drawWheel(ctx, w * 0.46, -h * 0.25, w * 0.2, h * 0.19, steerAngle * 0.34, '#64748b');
      drawWheel(ctx, -w * 0.48, h * 0.26, w * 0.24, h * 0.21, 0, '#64748b');
      drawWheel(ctx, w * 0.48, h * 0.26, w * 0.24, h * 0.21, 0, '#64748b');
    }

    if (drawBody) {
      // Suspension arms
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = Math.max(2, w * 0.06);
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, -h * 0.25);
      ctx.lineTo(w * 0.42, -h * 0.25);
      ctx.moveTo(-w * 0.44, h * 0.26);
      ctx.lineTo(w * 0.44, h * 0.26);
      ctx.stroke();

      // Wide front wing
      ctx.fillStyle = '#0f172a';
      roundRectPath(ctx, -w * 0.52, -h * 0.49, w * 1.04, h * 0.09, 3);
      ctx.fill();
      ctx.fillStyle = colorLight;
      ctx.fillRect(-w * 0.48, -h * 0.47, w * 0.96, h * 0.035);

      // Sculpted sidepods & narrow nose cone
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.48);
      ctx.lineTo(w * 0.12, -h * 0.22);
      ctx.lineTo(w * 0.34, -h * 0.08);
      ctx.lineTo(w * 0.36, h * 0.18);
      ctx.lineTo(w * 0.19, h * 0.34);
      ctx.lineTo(-w * 0.19, h * 0.34);
      ctx.lineTo(-w * 0.36, h * 0.18);
      ctx.lineTo(-w * 0.34, -h * 0.08);
      ctx.lineTo(-w * 0.12, -h * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = outlineWidth;
      ctx.stroke();

      // Sidepod intakes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-w * 0.31, -h * 0.06, w * 0.12, h * 0.06);
      ctx.fillRect(w * 0.19, -h * 0.06, w * 0.12, h * 0.06);

      // Center racing stripe on nose
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(-w * 0.035, -h * 0.42, w * 0.07, h * 0.24);

      // Rear rain/brake LED
      if (isBraking) {
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = isBraking ? '#ff3b30' : '#b91c1c';
      ctx.fillRect(-w * 0.07, h * 0.43, w * 0.14, 4);
      ctx.shadowBlur = 0;
    }

    if (drawCabin) {
      // Narrow cockpit tub
      ctx.fillStyle = '#0f172a';
      roundRectPath(ctx, -w * 0.14, -h * 0.11, w * 0.28, h * 0.27, w * 0.12);
      ctx.fill();

      // Halo + driver helmet
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(1.5, w * 0.035);
      ctx.beginPath();
      ctx.arc(0, -h * 0.01, w * 0.11, Math.PI, 0);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, h * 0.02, w * 0.095, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, h * 0.005, w * 0.07, Math.PI, 0);
      ctx.fill();

      // High rear wing
      ctx.fillStyle = '#0f172a';
      roundRectPath(ctx, -w * 0.46, h * 0.36, w * 0.92, h * 0.12, 3);
      ctx.fill();
      ctx.fillStyle = colorLight;
      ctx.fillRect(-w * 0.43, h * 0.38, w * 0.86, h * 0.045);

      if (badge) {
        ctx.fillStyle = colorDark;
        ctx.font = `900 ${Math.round(Math.max(8, w * 0.18))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, 0, -h * 0.28);
      }
    }
    return;
  }

  if (model === 'muscle') {
    // ===== XE CƠ BẮP (Muscle) =====
    if (drawShadow) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
      roundRectPath(ctx, -w * 0.52 + 4, -h / 2 + 6, w * 1.04, h, w * 0.14);
      ctx.fill();
    }

    if (drawWheels) {
      const ww = Math.max(5, w * 0.17);
      const wh = h * 0.21;
      drawWheel(ctx, -w * 0.48, -h * 0.25, ww, wh, steerAngle * 0.3);
      drawWheel(ctx, w * 0.48, -h * 0.25, ww, wh, steerAngle * 0.3);
      drawWheel(ctx, -w * 0.5, h * 0.24, ww * 1.15, wh * 1.06);
      drawWheel(ctx, w * 0.5, h * 0.24, ww * 1.15, wh * 1.06);
    }

    if (drawBody) {
      ctx.fillStyle = bodyGrad;
      roundRectPath(ctx, -w * 0.52, -h / 2, w * 1.04, h, w * 0.15);
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = outlineWidth;
      ctx.stroke();

      // Thick dual muscle stripes
      ctx.fillStyle = '#0f172a';
      const sw = w * 0.13;
      const gap = w * 0.05;
      ctx.fillRect(-gap / 2 - sw, -h / 2 + 2, sw, h - 4);
      ctx.fillRect(gap / 2, -h / 2 + 2, sw, h - 4);

      // Bold metallic hood scoop / blower
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, -w * 0.16, -h * 0.38, w * 0.32, h * 0.13, 3);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-w * 0.12, -h * 0.36, w * 0.24, h * 0.03);

      // Dual round-ish headlights
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(-w * 0.42, -h / 2 + 2, w * 0.2, 4.5);
      ctx.fillRect(w * 0.22, -h / 2 + 2, w * 0.2, 4.5);

      // Wide triple-bar muscle taillights
      if (isBraking) {
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = isBraking ? '#ff3b30' : '#b91c1c';
      ctx.fillRect(-w * 0.44, h / 2 - 5, w * 0.3, 4.5);
      ctx.fillRect(w * 0.14, h / 2 - 5, w * 0.3, 4.5);
      ctx.shadowBlur = 0;

      // Ducktail lip spoiler
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-w * 0.5, h * 0.38, w, h * 0.07);
    }

    if (drawCabin) {
      // Windshield
      ctx.fillStyle = windGrad;
      roundRectPath(ctx, -w * 0.39, -h * 0.17, w * 0.78, h * 0.16, w * 0.08);
      ctx.fill();

      // Sloped fastback rear louvers
      ctx.fillStyle = '#0f172a';
      roundRectPath(ctx, -w * 0.37, h * 0.16, w * 0.74, h * 0.16, w * 0.06);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const ly = h * (0.195 + i * 0.042);
        ctx.beginPath();
        ctx.moveTo(-w * 0.33, ly);
        ctx.lineTo(w * 0.33, ly);
        ctx.stroke();
      }

      // Roof cabin
      ctx.fillStyle = color;
      roundRectPath(ctx, -w * 0.38, -h * 0.02, w * 0.76, h * 0.2, w * 0.09);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      const sw = w * 0.13;
      const gap = w * 0.05;
      ctx.fillRect(-gap / 2 - sw, -h * 0.02, sw, h * 0.2);
      ctx.fillRect(gap / 2, -h * 0.02, sw, h * 0.2);

      if (badge) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.font = `900 ${Math.round(Math.max(10, w * 0.24))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, 0, h * 0.08);
      }
    }
    return;
  }

  if (model === 'suv') {
    // ===== XE ĐỊA HÌNH (SUV) =====
    if (drawShadow) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      roundRectPath(ctx, -w * 0.54 + 5, -h * 0.5 + 8, w * 1.08, h * 1.02, w * 0.18);
      ctx.fill();
    }

    if (drawWheels) {
      const ww = Math.max(6, w * 0.19);
      const wh = h * 0.22;
      drawWheel(ctx, -w * 0.5, -h * 0.26, ww, wh, steerAngle * 0.28, '#94a3b8');
      drawWheel(ctx, w * 0.5, -h * 0.26, ww, wh, steerAngle * 0.28, '#94a3b8');
      drawWheel(ctx, -w * 0.5, h * 0.23, ww, wh, 0, '#94a3b8');
      drawWheel(ctx, w * 0.5, h * 0.23, ww, wh, 0, '#94a3b8');
    }

    if (drawBody) {
      // Rugged front bull bar
      ctx.fillStyle = '#0f172a';
      roundRectPath(ctx, -w * 0.42, -h * 0.52, w * 0.84, h * 0.06, 3);
      ctx.fill();

      // Rear-mounted spare tire
      ctx.fillStyle = '#090d16';
      roundRectPath(ctx, -w * 0.17, h * 0.46, w * 0.34, h * 0.075, 4);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tall boxy SUV body
      ctx.fillStyle = bodyGrad;
      roundRectPath(ctx, -w * 0.54, -h * 0.48, w * 1.08, h * 0.96, w * 0.18);
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = outlineWidth;
      ctx.stroke();

      // Hood accent lines
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-w * 0.32, -h * 0.44);
      ctx.lineTo(-w * 0.32, -h * 0.22);
      ctx.moveTo(w * 0.32, -h * 0.44);
      ctx.lineTo(w * 0.32, -h * 0.22);
      ctx.stroke();

      // LED headlights
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(-w * 0.44, -h * 0.47, w * 0.22, 5);
      ctx.fillRect(w * 0.22, -h * 0.47, w * 0.22, 5);

      // Taillights
      if (isBraking) {
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = isBraking ? '#ff3b30' : '#b91c1c';
      ctx.fillRect(-w * 0.44, h * 0.43, w * 0.18, 4.5);
      ctx.fillRect(w * 0.26, h * 0.43, w * 0.18, 4.5);
      ctx.shadowBlur = 0;
    }

    if (drawCabin) {
      // Wide upright windshield
      ctx.fillStyle = windGrad;
      roundRectPath(ctx, -w * 0.42, -h * 0.24, w * 0.84, h * 0.15, w * 0.08);
      ctx.fill();

      // Extended SUV roof
      ctx.fillStyle = color;
      roundRectPath(ctx, -w * 0.44, -h * 0.09, w * 0.88, h * 0.48, w * 0.12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Roof rack bars
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(2, w * 0.055);
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, -h * 0.03);
      ctx.lineTo(-w * 0.34, h * 0.33);
      ctx.moveTo(w * 0.34, -h * 0.03);
      ctx.lineTo(w * 0.34, h * 0.33);
      ctx.stroke();

      ctx.lineWidth = Math.max(1.5, w * 0.04);
      [0.03, 0.15, 0.27].forEach((py) => {
        ctx.beginPath();
        ctx.moveTo(-w * 0.34, h * py);
        ctx.lineTo(w * 0.34, h * py);
        ctx.stroke();
      });

      // Roof LED light bar at front edge
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-w * 0.28, -h * 0.075, w * 0.56, 3);

      if (badge) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.font = `900 ${Math.round(Math.max(10, w * 0.24))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, 0, h * 0.14);
      }
    }
    return;
  }

  // ===== DEFAULT: XE THỂ THAO (Sport) =====
  if (drawShadow) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    roundRectPath(ctx, -w / 2 + 5, -h / 2 + 8, w, h, w * 0.24);
    ctx.fill();
  }

  if (drawWheels) {
    const ww = Math.max(5, w * 0.15);
    const wh = h * 0.2;
    drawWheel(ctx, -w / 2 + ww * 0.18, -h * 0.24, ww, wh, steerAngle * 0.32);
    drawWheel(ctx, w / 2 - ww * 0.18, -h * 0.24, ww, wh, steerAngle * 0.32);
    drawWheel(ctx, -w / 2 + ww * 0.18, h * 0.24, ww, wh);
    drawWheel(ctx, w / 2 - ww * 0.18, h * 0.24, ww, wh);
  }

  if (drawBody) {
    ctx.fillStyle = bodyGrad;
    roundRectPath(ctx, -w / 2, -h / 2, w, h, w * 0.26);
    ctx.fill();
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = outlineWidth;
    ctx.stroke();

    // Twin white racing stripes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    const stripeW = Math.max(2.5, w * 0.08);
    const stripeGap = w * 0.05;
    ctx.fillRect(-stripeGap / 2 - stripeW, -h / 2 + 2, stripeW, h - 4);
    ctx.fillRect(stripeGap / 2, -h / 2 + 2, stripeW, h - 4);

    // Side mirrors
    ctx.fillStyle = colorDark;
    ctx.fillRect(-w / 2 - 4, -h * 0.18, 5, 6);
    ctx.fillRect(w / 2 - 1, -h * 0.18, 5, 6);

    // Headlights
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-w * 0.38, -h / 2 + 2, w * 0.22, 4.5);
    ctx.fillRect(w * 0.16, -h / 2 + 2, w * 0.22, 4.5);

    // Taillights
    if (isBraking) {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = isBraking ? '#ff3b30' : '#b91c1c';
    ctx.fillRect(-w * 0.38, h / 2 - 4.5, w * 0.24, 4);
    ctx.fillRect(w * 0.14, h / 2 - 4.5, w * 0.24, 4);
    ctx.shadowBlur = 0;

    // Rear GT wing spoiler
    ctx.fillStyle = '#0f172a';
    roundRectPath(ctx, -w * 0.48, h * 0.35, w * 0.96, h * 0.09, 3);
    ctx.fill();
    ctx.fillStyle = colorLight;
    ctx.fillRect(-w * 0.45, h * 0.37, w * 0.9, h * 0.035);
  }

  if (drawCabin) {
    ctx.fillStyle = windGrad;
    roundRectPath(ctx, -w * 0.36, -h * 0.26, w * 0.72, h * 0.19, w * 0.12);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-w * 0.26, -h * 0.24);
    ctx.lineTo(-w * 0.08, -h * 0.24);
    ctx.lineTo(-w * 0.18, -h * 0.09);
    ctx.lineTo(-w * 0.3, -h * 0.09);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    roundRectPath(ctx, -w * 0.33, h * 0.14, w * 0.66, h * 0.12, w * 0.08);
    ctx.fill();

    ctx.fillStyle = color;
    roundRectPath(ctx, -w * 0.34, -h * 0.09, w * 0.68, h * 0.26, w * 0.14);
    ctx.fill();
    const stripeW = Math.max(2.5, w * 0.08);
    const stripeGap = w * 0.05;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(-stripeGap / 2 - stripeW, -h * 0.09, stripeW, h * 0.26);
    ctx.fillRect(stripeGap / 2, -h * 0.09, stripeW, h * 0.26);

    if (badge) {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = `900 ${Math.round(Math.max(10, w * 0.24))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge, 0, h * 0.035);
    }
  }
}

/**
 * Draw an extruded 2.5D spinning preview of the selected car for the 360° Garage Canvas!
 * Uses stacked vertical elevation layers + perspective squash for smooth 2.5D depth.
 */
export function drawCar25DPreview(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angleRad: number,
  model: CarModelId,
  color: string,
  colorLight: string,
  colorDark: string,
): void {
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const compact = height < 175;
  const cy = height / 2 + (compact ? 6 : 12);

  // Radial studio spotlight background
  const spotGrad = ctx.createRadialGradient(cx, cy - 8, 12, cx, cy, Math.max(width, height) * 0.56);
  spotGrad.addColorStop(0, `${colorLight}36`);
  spotGrad.addColorStop(0.55, `${color}14`);
  spotGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, width, height);

  // Rotating 2.5D turntable ring platform (scales to both width & height)
  const platformRx = Math.min(width * 0.4, height * 0.58, 138);
  const platformRy = platformRx * 0.46;

  ctx.save();
  ctx.translate(cx, cy + (compact ? 14 : 20));
  // Outer bevel
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath();
  ctx.ellipse(0, compact ? 7 : 10, platformRx, platformRy, 0, 0, Math.PI * 2);
  ctx.fill();

  const plateGrad = ctx.createLinearGradient(-platformRx, 0, platformRx, 0);
  plateGrad.addColorStop(0, '#0f172a');
  plateGrad.addColorStop(0.5, '#1e293b');
  plateGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = plateGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, platformRx, platformRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `${colorLight}88`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner tick ring rotating with car
  ctx.save();
  ctx.scale(1, platformRy / platformRx);
  ctx.rotate(angleRad);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 14]);
  ctx.beginPath();
  ctx.arc(0, 0, platformRx * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  ctx.restore();

  // 2.5D perspective transform: scale cleanly by both width and height so mobile preview never clips
  const carW = Math.min(width * 0.28, height * 0.34, 86);
  const carH = carW * (model === 'formula' ? 2.15 : model === 'suv' ? 1.95 : 1.92);
  const tiltY = 0.64;
  const layerScale = compact ? 0.72 : 1;

  // Soft ground shadow directly under car
  ctx.save();
  ctx.translate(cx, cy + (compact ? 11 : 16));
  ctx.scale(1, tiltY);
  ctx.rotate(angleRad);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  roundRectPath(ctx, -carW * 0.58, -carH * 0.52, carW * 1.16, carH * 1.04, carW * 0.3);
  ctx.fill();
  ctx.restore();

  // Stacked extrusion layers to create genuine 2.5D volume as car spins 360°
  const baseLayers = [
    { dy: 11 * layerScale, layer: 'wheels' as const },
    { dy: 8 * layerScale, layer: 'body' as const, tint: true },
    { dy: 5 * layerScale, layer: 'body' as const, tint: true },
    { dy: 2 * layerScale, layer: 'body' as const, tint: true },
    { dy: 0, layer: 'body' as const, tint: false },
    { dy: -5 * layerScale, layer: 'cabin' as const },
    { dy: -8 * layerScale, layer: 'cabin' as const },
  ];

  baseLayers.forEach(({ dy, layer, tint }) => {
    ctx.save();
    ctx.translate(cx, cy + dy);
    ctx.scale(1, tiltY);
    ctx.rotate(angleRad);
    drawStyledCar(ctx, {
      model,
      color: tint ? colorDark : color,
      colorLight: tint ? color : colorLight,
      colorDark: tint ? '#0f172a' : colorDark,
      width: carW,
      height: carH,
      layer,
      outlineColor: tint ? 'rgba(15, 23, 42, 0.5)' : 'rgba(255, 255, 255, 0.6)',
      outlineWidth: tint ? 1.2 : 1.8,
    });
    ctx.restore();
  });
}
