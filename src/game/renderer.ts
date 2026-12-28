import { drawStyledCar, roundRectPath } from './carRenderer';
import {
  BASE_SPEED,
  BASE_VISIBLE_METERS,
  BLINK_FREQUENCY_HZ,
  BUFF_POP_DURATION,
  LANE_COUNT,
  MAX_SPEED,
  PLAYER_LENGTH_METERS,
  PLAYER_SCREEN_Y_RATIO,
  PLAYER_WIDTH_RATIO,
  SHAKE_DURATION,
} from './constants';
import type {
  GameDifficulty,
  GamePhase,
  MysteryBox,
  Obstacle,
  PlayerState,
  RaceDistance,
  Season,
  TimeOfDay,
} from '../types/game';

interface SeasonPalette {
  groundA: string;
  groundB: string;
  asphaltEdge: string;
  asphaltCenter: string;
  curbA: string;
  curbB: string;
  treeOuterA: string;
  treeOuterB: string;
  treeInnerA: string;
  treeInnerB: string;
  treeExtra?: string;
}

const SEASON_PALETTES: Record<Season, SeasonPalette> = {
  spring: {
    groundA: '#1d6f54',
    groundB: '#165e46',
    asphaltEdge: '#202634',
    asphaltCenter: '#2a3344',
    curbA: '#f472b6',
    curbB: '#fff1f2',
    treeOuterA: '#ec4899',
    treeOuterB: '#f472b6',
    treeInnerA: '#fbcfe8',
    treeInnerB: '#fff1f2',
    treeExtra: '#fda4af',
  },
  summer: {
    groundA: '#1b7a4b',
    groundB: '#15673e',
    asphaltEdge: '#272c36',
    asphaltCenter: '#333b49',
    curbA: '#ef4444',
    curbB: '#fef9c3',
    treeOuterA: '#15803d',
    treeOuterB: '#166534',
    treeInnerA: '#22c55e',
    treeInnerB: '#4ade80',
  },
  autumn: {
    groundA: '#6b5a27',
    groundB: '#594a1f',
    asphaltEdge: '#242022',
    asphaltCenter: '#302b2e',
    curbA: '#f97316',
    curbB: '#fef3c7',
    treeOuterA: '#d97706',
    treeOuterB: '#c2410c',
    treeInnerA: '#fbbf24',
    treeInnerB: '#fb923c',
  },
  winter: {
    groundA: '#cbd5e1',
    groundB: '#dbeafe',
    asphaltEdge: '#1e293b',
    asphaltCenter: '#2b394d',
    curbA: '#38bdf8',
    curbB: '#f8fafc',
    treeOuterA: '#94a3b8',
    treeOuterB: '#64748b',
    treeInnerA: '#f1f5f9',
    treeInnerB: '#ffffff',
  },
};

interface RoadMetrics {
  width: number;
  height: number;
  roadX: number;
  roadWidth: number;
  laneWidth: number;
  curbWidth: number;
  pxPerMeter: number;
  playerY: number;
}

function computeRoadMetrics(width: number, height: number): RoadMetrics {
  const maxRoadWidth = 440;
  const minRoadWidth = Math.min(width - 24, 240);
  const roadWidth = Math.max(minRoadWidth, Math.min(maxRoadWidth, width * 0.72));
  const roadX = (width - roadWidth) / 2;
  const laneWidth = roadWidth / LANE_COUNT;
  const curbWidth = Math.max(8, Math.min(16, laneWidth * 0.11));
  const pxPerMeter = height / BASE_VISIBLE_METERS;
  const playerY = height * PLAYER_SCREEN_Y_RATIO;

  return {
    width,
    height,
    roadX,
    roadWidth,
    laneWidth,
    curbWidth,
    pxPerMeter,
    playerY,
  };
}

function laneCenterX(metrics: RoadMetrics, lane: number): number {
  return metrics.roadX + (lane + 0.5) * metrics.laneWidth;
}

function worldToScreenY(metrics: RoadMetrics, playerDistance: number, targetDistance: number): number {
  return metrics.playerY - (targetDistance - playerDistance) * metrics.pxPerMeter;
}

type RoadZone = 'seasonal' | 'bridge' | 'highway';

function isSummerBridge(meter: number): boolean {
  const cycle = ((meter % 200) + 200) % 200;
  return cycle >= 60 && cycle < 140;
}

/** Determine terrain zone by world meter & chosen race distance (1000m / 2000m / 3000m) */
function getRoadZone(meter: number, raceDistance: RaceDistance, season: Season): RoadZone {
  if (raceDistance === 2000) {
    if (meter >= 1000) return 'highway';
  } else if (raceDistance === 3000) {
    if (meter >= 2000) return 'highway';
    if (meter >= 1000) return 'bridge';
  }
  if (season === 'summer' && isSummerBridge(meter)) {
    return 'bridge';
  }
  return 'seasonal';
}

function drawScenery(
  ctx: CanvasRenderingContext2D,
  metrics: RoadMetrics,
  scrollDistance: number,
  palette: SeasonPalette,
  season: Season,
  raceDistance: RaceDistance,
  elapsedTime: number,
): void {
  const { width, height, roadX, roadWidth, curbWidth, pxPerMeter } = metrics;

  ctx.fillStyle = palette.groundA;
  ctx.fillRect(0, 0, width, height);

  const stripeMeters = 8;
  const startMeter = Math.floor(scrollDistance / stripeMeters) * stripeMeters - stripeMeters * 2;
  const endMeter = scrollDistance + BASE_VISIBLE_METERS + stripeMeters * 2;

  for (let m = startMeter; m < endMeter; m += stripeMeters) {
    const idx = Math.floor(m / stripeMeters);
    const yBottom = worldToScreenY(metrics, scrollDistance, m);
    const yTop = worldToScreenY(metrics, scrollDistance, m + stripeMeters);
    const segH = yBottom - yTop + 1;
    const zone = getRoadZone(m, raceDistance, season);

    if (zone === 'bridge') {
      // Sparkling blue river/bay water on both sides of the bridge
      const waterGrad = ctx.createLinearGradient(0, yTop, width, yTop);
      waterGrad.addColorStop(0, '#0284c7');
      waterGrad.addColorStop(0.5, '#0ea5e9');
      waterGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, yTop, width, segH);

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.lineWidth = 2;
      for (let w = 0; w < 3; w++) {
        const rippleShift = ((elapsedTime * 28 + idx * 19 + w * 41) % 70) - 35;
        const ry = yTop + segH * (0.28 + w * 0.25);
        const leftMax = Math.max(0, roadX - curbWidth - 20);
        if (leftMax > 24) {
          const lx = Math.max(8, leftMax * 0.5 + rippleShift * 0.4);
          ctx.beginPath();
          ctx.moveTo(lx - 14, ry);
          ctx.quadraticCurveTo(lx, ry - 4, lx + 14, ry);
          ctx.stroke();
        }
        const rightStart = roadX + roadWidth + curbWidth + 20;
        if (width - rightStart > 24) {
          const rx = Math.min(width - 8, rightStart + (width - rightStart) * 0.5 - rippleShift * 0.4);
          ctx.beginPath();
          ctx.moveTo(rx - 14, ry);
          ctx.quadraticCurveTo(rx, ry - 4, rx + 14, ry);
          ctx.stroke();
        }
      }
      continue;
    }

    if (zone === 'highway') {
      // Modern urban expressway concrete & tech shoulder
      ctx.fillStyle = idx % 2 === 0 ? '#0f172a' : '#162033';
      ctx.fillRect(0, yTop, width, segH);
      continue;
    }

    if (idx % 2 === 0) {
      ctx.fillStyle = palette.groundB;
      ctx.fillRect(0, yTop, width, segH);
    }
  }

  // Spring blossom petals lying lightly along grassy seasonal shoulders
  if (season === 'spring') {
    const petalStep = 10;
    const spStart = Math.floor(scrollDistance / petalStep) * petalStep - petalStep;
    const spEnd = scrollDistance + BASE_VISIBLE_METERS + petalStep;
    ctx.fillStyle = 'rgba(251, 207, 232, 0.55)';
    for (let m = spStart; m < spEnd; m += petalStep) {
      if (getRoadZone(m, raceDistance, season) !== 'seasonal') continue;
      const y = worldToScreenY(metrics, scrollDistance, m);
      const pxL = roadX - curbWidth - 14 - ((Math.abs(m) * 13) % 24);
      const pxR = roadX + roadWidth + curbWidth + 14 + ((Math.abs(m) * 17) % 24);
      if (pxL > 4) {
        ctx.beginPath();
        ctx.arc(pxL, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (pxR < width - 4) {
        ctx.beginPath();
        ctx.arc(pxR, y + 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const propStep = season === 'spring' ? 11 : 14;
  const pStart = Math.floor(scrollDistance / propStep) * propStep - propStep;
  const pEnd = scrollDistance + BASE_VISIBLE_METERS + propStep;

  for (let m = pStart; m < pEnd; m += propStep) {
    const zone = getRoadZone(m, raceDistance, season);
    if (zone === 'bridge') continue;

    const y = worldToScreenY(metrics, scrollDistance, m);
    const leftEdge = roadX - curbWidth;
    const rightEdge = roadX + roadWidth + curbWidth;

    if (zone === 'highway') {
      // Modern LED beacon poles & glowing roadside markers
      const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 5 + m * 0.25);
      const ledColor = idxParity(m, propStep) ? '#22d3ee' : '#fbbf24';
      const positions: number[] = [];
      if (leftEdge > 18) positions.push(leftEdge - 14);
      if (width - rightEdge > 18) positions.push(rightEdge + 14);

      positions.forEach((bx) => {
        // Pole base
        ctx.fillStyle = '#334155';
        ctx.fillRect(bx - 3, y - 3, 6, 6);
        // LED beacon halo
        const glow = ctx.createRadialGradient(bx, y, 2, bx, y, 18);
        glow.addColorStop(0, ledColor);
        glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.save();
        ctx.globalAlpha = 0.4 + pulse * 0.45;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(bx, y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // LED core dot
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bx, y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Occasional horizontal LED chevron sign board on outer shoulder
      if (Math.floor(m / propStep) % 3 === 0 && leftEdge > 46) {
        ctx.fillStyle = '#0f172a';
        roundRectPath(ctx, leftEdge - 42, y - 16, 26, 32, 4);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = '900 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('▲', leftEdge - 29, y - 4);
        ctx.fillText('▲', leftEdge - 29, y + 6);
      }
      continue;
    }

    const seed = Math.abs(Math.sin(m * 12.9898) * 43758.5453) % 1;
    if (leftEdge > 30) {
      const tx = leftEdge - 24 - seed * Math.min(36, Math.max(0, leftEdge - 48));
      drawTree(ctx, tx, y, 13 + seed * 7, idxParity(m, propStep), palette, season);
    }
    if (width - rightEdge > 30) {
      const tx = rightEdge + 24 + (1 - seed) * Math.min(36, Math.max(0, width - rightEdge - 48));
      drawTree(ctx, tx, y + pxPerMeter * 3, 13 + (1 - seed) * 7, !idxParity(m, propStep), palette, season);
    }
  }
}

function idxParity(m: number, step: number): boolean {
  return Math.floor(m / step) % 2 === 0;
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alt: boolean,
  palette: SeasonPalette,
  season: Season,
): void {
  if (season === 'winter') {
    // Snow-covered layered evergreen pine tree
    ctx.fillStyle = 'rgba(30, 41, 59, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x + 5, y + 6, radius, radius * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark pine needles outer star
    ctx.fillStyle = alt ? '#1e3a3a' : '#14532d';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? radius * 1.08 : radius * 0.66;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Thick white snow cap layer
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.35;
      const r = i % 2 === 0 ? radius * 0.82 : radius * 0.48;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 1, y - 1, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + 5, y + 6, radius, radius * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = alt ? palette.treeOuterA : palette.treeOuterB;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = alt ? palette.treeInnerA : palette.treeInnerB;
  ctx.beginPath();
  ctx.arc(x - radius * 0.24, y - radius * 0.22, radius * 0.56, 0, Math.PI * 2);
  ctx.fill();

  if (season === 'spring' && palette.treeExtra) {
    ctx.fillStyle = palette.treeExtra;
    ctx.beginPath();
    ctx.arc(x + radius * 0.3, y + radius * 0.18, radius * 0.34, 0, Math.PI * 2);
    ctx.arc(x + radius * 0.18, y - radius * 0.34, radius * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRoad(
  ctx: CanvasRenderingContext2D,
  metrics: RoadMetrics,
  scrollDistance: number,
  playerAccent: string,
  raceDistance: RaceDistance,
  palette: SeasonPalette,
  season: Season,
  isPreview = false,
): void {
  const { roadX, roadWidth, laneWidth, curbWidth, height, pxPerMeter } = metrics;

  ctx.fillStyle = season === 'winter' ? 'rgba(51, 65, 85, 0.28)' : 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(roadX - curbWidth - 6, 0, roadWidth + curbWidth * 2 + 12, height);

  const asphaltGrad = ctx.createLinearGradient(roadX, 0, roadX + roadWidth, 0);
  asphaltGrad.addColorStop(0, palette.asphaltEdge);
  asphaltGrad.addColorStop(0.5, palette.asphaltCenter);
  asphaltGrad.addColorStop(1, palette.asphaltEdge);
  ctx.fillStyle = asphaltGrad;
  ctx.fillRect(roadX, 0, roadWidth, height);

  // Winter icy sheen patch along edges
  if (season === 'winter') {
    const frostLeft = ctx.createLinearGradient(roadX, 0, roadX + 42, 0);
    frostLeft.addColorStop(0, 'rgba(224, 242, 254, 0.25)');
    frostLeft.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = frostLeft;
    ctx.fillRect(roadX, 0, 42, height);

    const frostRight = ctx.createLinearGradient(roadX + roadWidth - 42, 0, roadX + roadWidth, 0);
    frostRight.addColorStop(0, 'rgba(224, 242, 254, 0)');
    frostRight.addColorStop(1, 'rgba(224, 242, 254, 0.25)');
    ctx.fillStyle = frostRight;
    ctx.fillRect(roadX + roadWidth - 42, 0, 42, height);
  }

  // Skip rapid 4m alternating asphalt band strobe during Track Preview for smooth viewing
  if (!isPreview) {
    const bandStep = 4;
    const bandStart = Math.floor(scrollDistance / bandStep) * bandStep - bandStep * 2;
    const bandEnd = scrollDistance + BASE_VISIBLE_METERS + bandStep * 2;
    for (let m = bandStart; m < bandEnd; m += bandStep) {
      const idx = Math.floor(m / bandStep);
      if (idx % 2 === 0) {
        const yBottom = worldToScreenY(metrics, scrollDistance, m);
        const yTop = worldToScreenY(metrics, scrollDistance, m + bandStep);
        ctx.fillStyle = season === 'summer' ? 'rgba(254, 240, 138, 0.03)' : 'rgba(255, 255, 255, 0.018)';
        ctx.fillRect(roadX, yTop, roadWidth, yBottom - yTop + 1);
      }
    }
  }

  const curbStep = 3.2;
  const curbStart = Math.floor(scrollDistance / curbStep) * curbStep - curbStep * 2;
  const curbEnd = scrollDistance + BASE_VISIBLE_METERS + curbStep * 2;

  for (let m = curbStart; m < curbEnd; m += curbStep) {
    const idx = Math.floor(m / curbStep);
    const yBottom = worldToScreenY(metrics, scrollDistance, m);
    const yTop = worldToScreenY(metrics, scrollDistance, m + curbStep);
    const segH = yBottom - yTop + 1;
    const zone = getRoadZone(m, raceDistance, season);

    if (zone === 'bridge') {
      // Steel/concrete bridge guardrail & evenly spaced posts over river/bay
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(roadX - curbWidth - 2, yTop, curbWidth + 2, segH);
      ctx.fillRect(roadX + roadWidth, yTop, curbWidth + 2, segH);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(roadX - curbWidth - 2, yTop, 4, segH);
      ctx.fillRect(roadX + roadWidth + curbWidth - 2, yTop, 4, segH);
      ctx.fillStyle = '#334155';
      ctx.fillRect(roadX - curbWidth - 3, yTop + 2, curbWidth + 4, 6);
      ctx.fillRect(roadX + roadWidth - 1, yTop + 2, curbWidth + 4, 6);
      continue;
    }

    if (zone === 'highway') {
      // Sleek metallic highway barrier with glowing cyan/amber reflector strips
      ctx.fillStyle = '#64748b';
      ctx.fillRect(roadX - curbWidth - 1, yTop, curbWidth + 1, segH);
      ctx.fillRect(roadX + roadWidth, yTop, curbWidth + 1, segH);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(roadX - curbWidth + 2, yTop, 3, segH);
      ctx.fillRect(roadX + roadWidth + curbWidth - 5, yTop, 3, segH);
      ctx.fillStyle = idx % 2 === 0 ? '#22d3ee' : '#fbbf24';
      ctx.fillRect(roadX - 4, yTop + segH * 0.25, 3, segH * 0.5);
      ctx.fillRect(roadX + roadWidth + 1, yTop + segH * 0.25, 3, segH * 0.5);
      continue;
    }

    ctx.fillStyle = idx % 2 === 0 ? palette.curbA : palette.curbB;
    ctx.fillRect(roadX - curbWidth, yTop, curbWidth, segH);
    ctx.fillRect(roadX + roadWidth, yTop, curbWidth, segH);
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fillRect(roadX + 3, 0, 4, height);
  ctx.fillRect(roadX + roadWidth - 7, 0, 4, height);

  const dashPeriod = 6.5;
  const dashLen = 3.2;
  const dashStart = Math.floor(scrollDistance / dashPeriod) * dashPeriod - dashPeriod;
  const dashEnd = scrollDistance + BASE_VISIBLE_METERS + dashPeriod;
  const dashW = Math.max(3, laneWidth * 0.045);

  for (let lane = 1; lane < LANE_COUNT; lane++) {
    const lx = roadX + lane * laneWidth - dashW / 2;
    for (let m = dashStart; m < dashEnd; m += dashPeriod) {
      const yBottom = worldToScreenY(metrics, scrollDistance, m);
      const yTop = worldToScreenY(metrics, scrollDistance, m + dashLen);
      const isHighway = getRoadZone(m, raceDistance, season) === 'highway';
      if (isHighway) {
        ctx.save();
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(lx, yTop, dashW, yBottom - yTop);
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
        ctx.fillRect(lx, yTop, dashW, yBottom - yTop);
      }
    }
  }

  // Painted zone transition banners for 2000m & 3000m races
  const zoneMarks: Array<{ meter: number; label: string; color: string }> =
    raceDistance === 2000
      ? [{ meter: 1000, label: '⚡ CAO TỐC HIỆN ĐẠI', color: '#22d3ee' }]
      : raceDistance === 3000
        ? [
            { meter: 1000, label: '🌊 CẦU LỚN VƯỢT SÔNG', color: '#38bdf8' },
            { meter: 2000, label: '⚡ ĐẠI LỘ CAO TỐC', color: '#fde047' },
          ]
        : [];

  for (const mark of zoneMarks) {
    const y = worldToScreenY(metrics, scrollDistance, mark.meter);
    if (y < -60 || y > height + 60) continue;
    ctx.save();
    ctx.fillStyle = '#0f172a';
    roundRectPath(ctx, roadX - curbWidth, y - 16, roadWidth + curbWidth * 2, 24, 6);
    ctx.fill();
    ctx.strokeStyle = mark.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = mark.color;
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mark.label, roadX + roadWidth / 2, y - 4);
    ctx.restore();
  }

  const markerStep = raceDistance >= 2000 ? 200 : 100;
  for (let marker = markerStep; marker < raceDistance; marker += markerStep) {
    const y = worldToScreenY(metrics, scrollDistance, marker);
    if (y < -60 || y > height + 60) continue;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(roadX + 12, y);
    ctx.lineTo(roadX + roadWidth - 12, y);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.font = `800 ${Math.round(Math.max(18, laneWidth * 0.24))}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${marker}m`, roadX + roadWidth / 2, y - pxPerMeter * 1.4);
    ctx.restore();
  }

  const startY = worldToScreenY(metrics, scrollDistance, 0);
  if (startY > -40 && startY < height + 40) {
    drawCheckeredLine(ctx, roadX, startY - 8, roadWidth, 16, 12);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('START', roadX + roadWidth / 2, startY + 26);
    ctx.restore();
  }

  const finishY = worldToScreenY(metrics, scrollDistance, raceDistance);
  if (finishY > -80 && finishY < height + 80) {
    drawCheckeredLine(ctx, roadX, finishY - 14, roadWidth, 28, 12);
    ctx.save();
    ctx.fillStyle = playerAccent;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(roadX, finishY - 22, roadWidth, 44);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0f172a';
    roundRectPath(ctx, roadX - curbWidth, finishY - 36, roadWidth + curbWidth * 2, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`FINISH • ${raceDistance}m`, roadX + roadWidth / 2, finishY - 25);
    ctx.restore();
  }
}

function drawCheckeredLine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  cols: number,
): void {
  const rows = 2;
  const cw = width / cols;
  const ch = height / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#0f172a';
      ctx.fillRect(x + c * cw, y + r * ch, cw + 0.5, ch + 0.5);
    }
  }
}

function drawMysteryBox(
  ctx: CanvasRenderingContext2D,
  metrics: RoadMetrics,
  playerDistance: number,
  box: MysteryBox,
  elapsedTime: number,
  isNight: boolean,
): void {
  if (box.collected) return;
  const y = worldToScreenY(metrics, playerDistance, box.distance);
  if (y < -60 || y > metrics.height + 60) return;

  const x = laneCenterX(metrics, box.lane);
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 6 + box.phase);
  const bob = Math.sin(elapsedTime * 4.5 + box.phase) * 3;
  const size = Math.max(30, Math.min(46, metrics.laneWidth * 0.42));

  ctx.save();
  ctx.translate(x, y + bob);

  // Outer gold/purple radiant aura (brighter & wider at Night!)
  const auraRadius = size * ((isNight ? 1.38 : 0.95) + pulse * 0.28);
  const auraGrad = ctx.createRadialGradient(0, 0, size * 0.22, 0, 0, auraRadius);
  auraGrad.addColorStop(0, isNight ? 'rgba(253, 224, 71, 0.85)' : 'rgba(250, 204, 21, 0.55)');
  auraGrad.addColorStop(0.5, isNight ? 'rgba(192, 132, 252, 0.55)' : 'rgba(168, 85, 247, 0.35)');
  auraGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  // Subtle rotating diamond sparkle ring
  ctx.save();
  ctx.rotate(elapsedTime * 1.6 + box.phase);
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.45 + pulse * 0.4})`;
  ctx.lineWidth = 2;
  const r = size * 0.68;
  ctx.strokeRect(-r / 2, -r / 2, r, r);
  ctx.restore();

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, size * 0.56 - bob * 0.6, size * 0.48, size * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Box body gradient (purple -> rich violet)
  const boxGrad = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  boxGrad.addColorStop(0, '#c084fc');
  boxGrad.addColorStop(0.5, '#7e22ce');
  boxGrad.addColorStop(1, '#581c87');
  ctx.fillStyle = boxGrad;
  roundRectPath(ctx, -size / 2, -size / 2, size, size, size * 0.24);
  ctx.fill();

  // Bright gold border
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Glossy corner highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  roundRectPath(ctx, -size * 0.38, -size * 0.38, size * 0.76, size * 0.26, size * 0.1);
  ctx.fill();

  // Question mark symbol
  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 8;
  ctx.font = `900 ${Math.round(size * 0.62)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 0, 2);
  ctx.shadowBlur = 0;

  ctx.restore();
}

function drawObstacleCar(
  ctx: CanvasRenderingContext2D,
  metrics: RoadMetrics,
  playerDistance: number,
  obs: Obstacle,
  isNight: boolean,
): void {
  const y = worldToScreenY(metrics, playerDistance, obs.distance);
  const h = obs.lengthMeters * metrics.pxPerMeter;
  const w = obs.widthRatio * metrics.laneWidth;

  if (y < -h - 30 || y > metrics.height + h + 30) return;

  const x = laneCenterX(metrics, obs.lane + obs.hitOffsetX);

  ctx.save();
  ctx.translate(x, y);
  if (obs.hit) {
    ctx.rotate(obs.hitSpin);
    ctx.globalAlpha = 0.45;
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  roundRectPath(ctx, -w / 2 + 4, -h / 2 + 6, w, h, w * 0.22);
  ctx.fill();

  const wheelW = Math.max(4, w * 0.14);
  const wheelH = h * 0.19;
  ctx.fillStyle = '#090d16';
  const wyFront = -h * 0.32;
  const wyRear = h * 0.15;
  ctx.fillRect(-w / 2 - wheelW * 0.28, wyFront, wheelW, wheelH);
  ctx.fillRect(w / 2 - wheelW * 0.72, wyFront, wheelW, wheelH);
  ctx.fillRect(-w / 2 - wheelW * 0.28, wyRear, wheelW, wheelH);
  ctx.fillRect(w / 2 - wheelW * 0.72, wyRear, wheelW, wheelH);

  ctx.fillStyle = obs.bodyColor;
  roundRectPath(ctx, -w / 2, -h / 2, w, h, w * 0.24);
  ctx.fill();
  ctx.strokeStyle = obs.accentColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (obs.kind === 'van') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    roundRectPath(ctx, -w * 0.4, -h * 0.32, w * 0.8, h * 0.68, w * 0.12);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    roundRectPath(ctx, -w * 0.37, -h * 0.42, w * 0.74, h * 0.15, w * 0.08);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, h * 0.38);
    ctx.lineTo(w * 0.36, h * 0.38);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1e293b';
    roundRectPath(ctx, -w * 0.36, -h * 0.26, w * 0.72, h * 0.18, w * 0.1);
    ctx.fill();

    roundRectPath(ctx, -w * 0.33, h * 0.15, w * 0.66, h * 0.13, w * 0.08);
    ctx.fill();

    ctx.fillStyle = obs.bodyColor;
    roundRectPath(ctx, -w * 0.34, -h * 0.1, w * 0.68, h * 0.27, w * 0.12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (obs.kind === 'taxi') {
      ctx.fillStyle = '#0f172a';
      roundRectPath(ctx, -w * 0.2, -h * 0.02, w * 0.4, h * 0.08, 3);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-w * 0.12, -h * 0.005, w * 0.24, h * 0.05);
    }
  }

  // Obstacle headlight beam cone in Night mode
  if (isNight && !obs.hit) {
    const beamLen = h * 1.15;
    const beamGrad = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 - beamLen);
    beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.34)');
    beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.32, -h / 2 + 2);
    ctx.lineTo(-w * 0.62, -h / 2 - beamLen);
    ctx.lineTo(w * 0.62, -h / 2 - beamLen);
    ctx.lineTo(w * 0.32, -h / 2 + 2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(-w * 0.38, -h / 2 + 2, w * 0.22, 4);
  ctx.fillRect(w * 0.16, -h / 2 + 2, w * 0.22, 4);

  if (isNight) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 10;
  }
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-w * 0.38, h / 2 - 5, w * 0.22, 4);
  ctx.fillRect(w * 0.16, h / 2 - 5, w * 0.22, 4);
  ctx.shadowBlur = 0;

  ctx.restore();
}

function drawPlayerCar(
  ctx: CanvasRenderingContext2D,
  metrics: RoadMetrics,
  player: PlayerState,
  elapsedTime: number,
  phase: GamePhase,
  isNight: boolean,
): void {
  const x = laneCenterX(metrics, player.visualLane);
  const y = metrics.playerY;
  const h = PLAYER_LENGTH_METERS * metrics.pxPerMeter;
  const w = PLAYER_WIDTH_RATIO * metrics.laneWidth;

  const isInvulnerable = player.invulnerableTimer > 0;
  const hasNitro = player.effects.nitroTimer > 0;
  const hasShield = player.effects.shieldTimer > 0;
  const isSlowed = player.effects.slowedTimer > 0;
  const isScrambled = player.effects.scrambledTimer > 0;

  const blinkOn = isInvulnerable
    ? Math.floor(player.invulnerableTimer * BLINK_FREQUENCY_HZ * 2) % 2 === 0
    : false;

  ctx.save();
  ctx.translate(x, y);

  // Slowed aura (indigo frost rings)
  if (isSlowed) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 10);
    ctx.save();
    const grad = ctx.createRadialGradient(0, 0, w * 0.25, 0, 0, h * 0.72);
    grad.addColorStop(0, 'rgba(99, 102, 241, 0)');
    grad.addColorStop(0.7, `rgba(129, 140, 248, ${0.22 + pulse * 0.15})`);
    grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.95, h * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Invulnerability post-crash ring
  if (isInvulnerable && !hasShield) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 22);
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.45 + pulse * 0.4})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.72 + pulse * 3, h * 0.62 + pulse * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.rotate(player.steerAngle * 0.19);

  // Exhaust flames: huge roaring jets for Nitro x1.8; compact orange/yellow sparks for active throttle
  const isAccelerating = player.input.accelerate && !player.input.brake && phase === 'racing';
  if (hasNitro) {
    const flicker = 0.8 + 0.4 * Math.sin(elapsedTime * 55);
    [-w * 0.22, w * 0.22].forEach((fx) => {
      const flameLen = h * (0.48 + 0.25 * flicker);
      const flameGrad = ctx.createLinearGradient(fx, h / 2, fx, h / 2 + flameLen);
      flameGrad.addColorStop(0, '#ffffff');
      flameGrad.addColorStop(0.25, '#fde047');
      flameGrad.addColorStop(0.65, '#f97316');
      flameGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(fx - w * 0.14, h / 2 - 2);
      ctx.quadraticCurveTo(fx, h / 2 + flameLen * 1.15, fx + w * 0.14, h / 2 - 2);
      ctx.closePath();
      ctx.fill();
    });
  } else if (isAccelerating) {
    const flicker = 0.7 + 0.45 * Math.sin(elapsedTime * 48);
    [-w * 0.22, w * 0.22].forEach((fx) => {
      const flameLen = h * (0.16 + 0.11 * flicker);
      const flameGrad = ctx.createLinearGradient(fx, h / 2, fx, h / 2 + flameLen);
      flameGrad.addColorStop(0, '#fef08a');
      flameGrad.addColorStop(0.55, '#fb923c');
      flameGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(fx - w * 0.085, h / 2 - 1);
      ctx.quadraticCurveTo(fx, h / 2 + flameLen * 1.1, fx + w * 0.085, h / 2 - 1);
      ctx.closePath();
      ctx.fill();
    });

    // Subtle wind streaks gliding along both sides of the car body (milder than Nitro!)
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
    ctx.lineWidth = 1.6;
    [-1, 1].forEach((side) => {
      for (let s = 0; s < 2; s++) {
        const shift = ((elapsedTime * 220 + s * 36) % (h * 1.1)) - h * 0.3;
        const wx = side * (w * 0.68 + s * 8);
        const wy = -h * 0.35 + shift;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx, wy + 16 + s * 8);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  if (blinkOn) {
    ctx.globalAlpha = 0.35;
  }

  // Headlight beams — bright wide cones at Night; subtle warm glow only during Day nitro
  if (isNight) {
    const beamLen = h * 2.25;
    const beamGrad = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 - beamLen);
    beamGrad.addColorStop(0, hasNitro ? 'rgba(254, 240, 138, 0.56)' : 'rgba(254, 249, 195, 0.46)');
    beamGrad.addColorStop(0.55, 'rgba(254, 249, 195, 0.16)');
    beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, -h / 2 + 2);
    ctx.lineTo(-w * 1.15, -h / 2 - beamLen);
    ctx.lineTo(w * 1.15, -h / 2 - beamLen);
    ctx.lineTo(w * 0.34, -h / 2 + 2);
    ctx.closePath();
    ctx.fill();
  } else if (hasNitro && phase === 'racing') {
    const beamLen = h * 1.25;
    const beamGrad = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 - beamLen);
    beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
    beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.32, -h / 2 + 2);
    ctx.lineTo(-w * 0.62, -h / 2 - beamLen);
    ctx.lineTo(w * 0.62, -h / 2 - beamLen);
    ctx.lineTo(w * 0.32, -h / 2 + 2);
    ctx.closePath();
    ctx.fill();
  }

  // Draw custom selected car model (Sport / Formula / Muscle / SUV)
  drawStyledCar(ctx, {
    model: player.carModel,
    color: player.color,
    colorLight: player.colorLight,
    colorDark: player.colorDark,
    width: w,
    height: h,
    steerAngle: player.steerAngle,
    isBraking: player.input.brake && !player.input.accelerate,
    badge: player.isBot ? 'B' : player.id === 'p1' ? '1' : '2',
    outlineColor: hasNitro ? '#fde047' : blinkOn ? '#fef08a' : 'rgba(255, 255, 255, 0.45)',
    outlineWidth: hasNitro || blinkOn ? 2.5 : 1.5,
  });

  // Active Shield energy dome
  if (hasShield) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 14);
    ctx.globalAlpha = 1;
    const domeGrad = ctx.createRadialGradient(0, 0, w * 0.18, 0, 0, h * 0.68);
    domeGrad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    domeGrad.addColorStop(0.75, `rgba(34, 211, 238, ${0.26 + pulse * 0.16})`);
    domeGrad.addColorStop(1, 'rgba(56, 189, 248, 0.65)');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.8 + pulse * 2.5, h * 0.65 + pulse * 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.restore();

  // Floating overhead status indicators (drawn unrotated for crisp readability)
  if (isScrambled) {
    const wobble = Math.sin(elapsedTime * 28) * 3.5;
    const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 20);
    const label = `⚠ NHIỄU SÓNG ${player.effects.scrambledTimer.toFixed(1)}s`;
    const subLabel = 'ĐẢO PHÍM: L ↔ R';

    ctx.save();
    ctx.translate(x + wobble, y - h * 0.84);
    ctx.shadowColor = 'rgba(250, 204, 21, 0.75)';
    ctx.shadowBlur = 8 + pulse * 8;
    ctx.fillStyle = 'rgba(109, 40, 217, 0.96)';
    roundRectPath(ctx, -68, -20, 136, 38, 12);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = pulse > 0.5 ? '#fde047' : '#f472b6';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -7);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 9.5px system-ui, sans-serif';
    ctx.fillText(subLabel, 0, 8);
    ctx.restore();
  } else if (isSlowed) {
    ctx.save();
    ctx.translate(x, y - h * 0.72);
    ctx.fillStyle = 'rgba(49, 46, 129, 0.92)';
    roundRectPath(ctx, -36, -12, 72, 22, 11);
    ctx.fill();
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#e0e7ff';
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❄ -40%', 0, -1);
    ctx.restore();
  }

  // Bot thinking badge directly above Bot's car (no modal interruption)
  if (player.isBot && player.botQuiz.active) {
    const dots = '.'.repeat(1 + (Math.floor(elapsedTime * 5) % 3));
    ctx.save();
    ctx.translate(x, y - h * (isScrambled || isSlowed ? 1.05 : 0.74));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    roundRectPath(ctx, -50, -12, 100, 22, 11);
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f5d0fe';
    ctx.font = '800 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`? Đang giải${dots}`, 0, -1);
    ctx.restore();
  }

  // Floating "+1 BUFF!" celebration text rising above the car
  if (player.buffPopTimer > 0) {
    const progress = 1 - player.buffPopTimer / BUFF_POP_DURATION;
    const riseY = y - h * 0.9 - progress * 46;
    const alpha = Math.min(1, player.buffPopTimer * 2.2);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, riseY);
    const scale = 1 + Math.sin(Math.min(1, progress * 3) * Math.PI) * 0.2;
    ctx.scale(scale, scale);
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeText('+1 BUFF!', 0, 0);
    ctx.fillStyle = '#fde047';
    ctx.fillText('+1 BUFF!', 0, 0);
    ctx.restore();
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, metrics: RoadMetrics, player: PlayerState): void {
  const originX = laneCenterX(metrics, player.visualLane);
  const originY = metrics.playerY;

  for (let i = 0; i < player.particles.length; i++) {
    const p = player.particles[i];
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.kind === 'confetti') {
      ctx.translate(originX + p.x, originY + p.y);
      ctx.rotate((p.x + p.y) * 0.05);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(originX + p.x, originY + p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  metrics: RoadMetrics,
  player: PlayerState,
  elapsedTime: number,
): void {
  const hasNitro = player.effects.nitroTimer > 0;
  if (player.speed <= BASE_SPEED + 2 && !hasNitro) return;
  const intensity = hasNitro
    ? 1
    : Math.min(1, (player.speed - BASE_SPEED) / (MAX_SPEED - BASE_SPEED));

  ctx.save();
  ctx.strokeStyle = hasNitro
    ? `rgba(253, 224, 71, ${0.28 * intensity})`
    : `rgba(255, 255, 255, ${0.14 * intensity})`;
  ctx.lineWidth = hasNitro ? 2.8 : 2;
  const count = Math.round((hasNitro ? 14 : 6) + intensity * 10);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const seed = (i * 37.3 + elapsedTime * (hasNitro ? 26 : 18)) % 1;
    const offset = metrics.roadWidth * 0.4 + ((i * 19) % 50);
    const x = metrics.width / 2 + side * offset;
    const y = ((seed * metrics.height * 1.4 + elapsedTime * (hasNitro ? 2100 : 1400)) % (metrics.height + 120)) - 60;
    const len = (hasNitro ? 65 : 35) + intensity * 70;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  count: number,
  elapsedTime: number,
  heavy: boolean,
): void {
  ctx.save();
  ctx.strokeStyle = heavy ? 'rgba(203, 213, 225, 0.5)' : 'rgba(224, 242, 254, 0.36)';
  ctx.lineWidth = heavy ? 1.8 : 1.25;
  const speedY = heavy ? 980 : 680;
  const slantX = heavy ? -18 : -10;
  const len = heavy ? 28 : 18;

  for (let i = 0; i < count; i++) {
    const seedX = ((i * 53.7) % 100) / 100;
    const seedY = ((i * 37.9) % 100) / 100;
    const x = (seedX * (width + 80) + elapsedTime * slantX * 14 + width * 4) % (width + 80) - 40;
    const y = (seedY * height + elapsedTime * (speedY + (i % 5) * 45)) % (height + 40) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + slantX, y + len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindStreaks(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsedTime: number,
  color: string,
  count: number,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < count; i++) {
    const seedY = ((i * 61.3) % 100) / 100;
    const speedX = 520 + (i % 4) * 90;
    const x = ((i * 97 + elapsedTime * speedX) % (width + 180)) - 90;
    const y = seedY * height + Math.sin(elapsedTime * 3 + i) * 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 68 + (i % 3) * 26, y + 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLightningFlash(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsedTime: number,
): void {
  // Periodic crisp lightning flash (~every 5.2s)
  const cycle = elapsedTime % 5.2;
  let alpha = 0;
  if (cycle > 4.4 && cycle < 4.52) alpha = 0.28;
  else if (cycle > 4.6 && cycle < 4.7) alpha = 0.22;
  if (alpha <= 0) return;

  ctx.save();
  ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawSeasonAtmosphere(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  season: Season,
  difficulty: GameDifficulty,
  isNight: boolean,
  elapsedTime: number,
  isPreview = false,
): void {
  if (season === 'summer') {
    if (!isNight && difficulty === 'easy') {
      // Bright clear sunlit rays
      const sunGrad = ctx.createRadialGradient(width * 0.2, -height * 0.05, 10, width * 0.2, height * 0.1, width * 0.85);
      sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.26)');
      sunGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.09)');
      sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);
    } else if (difficulty === 'medium') {
      // Passing summer rain shower
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.fillRect(0, 0, width, height);
      drawRain(ctx, width, height, 42, elapsedTime, false);
    } else if (difficulty === 'hard') {
      // Intense summer thunderstorm + lightning (skip flashing strobe in preview modal)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(0, 0, width, height);
      drawRain(ctx, width, height, isPreview ? 64 : 92, elapsedTime, true);
      if (!isPreview) {
        drawLightningFlash(ctx, width, height, elapsedTime);
      }
    }
    return;
  }

  if (season === 'spring') {
    // Easy: 14 gentle petals; Medium: 28; Hard: 56 swirling petals + strong wind streaks
    const count = difficulty === 'easy' ? 14 : difficulty === 'medium' ? 28 : 56;
    const windSpeed = difficulty === 'easy' ? 16 : difficulty === 'medium' ? 36 : 95;
    if (difficulty === 'hard' && !isPreview) {
      drawWindStreaks(ctx, width, height, elapsedTime, 'rgba(251, 207, 232, 0.24)', 9);
    }
    for (let i = 0; i < count; i++) {
      const seedX = ((i * 73.13) % 100) / 100;
      const seedY = ((i * 41.7) % 100) / 100;
      const speedY = (difficulty === 'hard' ? 88 : 48) + (i % 5) * 14;
      const sway = Math.sin(elapsedTime * (difficulty === 'hard' ? 3.5 : 1.9) + i * 1.4) * (difficulty === 'hard' ? 42 : 28);
      const x = (seedX * width + elapsedTime * windSpeed + sway + width * 3) % width;
      const y = (seedY * height + elapsedTime * speedY) % (height + 24) - 12;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(elapsedTime * (difficulty === 'hard' ? 3.8 : 1.8) + i);
      ctx.fillStyle = i % 3 === 0 ? '#fff1f2' : '#fbcfe8';
      ctx.globalAlpha = difficulty === 'easy' ? 0.72 : 0.88;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (season === 'autumn') {
    const count = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 28 : 44;
    const leafColors = ['#f59e0b', '#fb923c', '#ea580c', '#fde047'];
    const windSpeed = difficulty === 'easy' ? 26 : difficulty === 'medium' ? 68 : 135;

    if (!isPreview && difficulty === 'medium') {
      drawWindStreaks(ctx, width, height, elapsedTime, 'rgba(253, 224, 71, 0.14)', 5);
    } else if (difficulty === 'hard') {
      ctx.fillStyle = 'rgba(28, 20, 15, 0.28)';
      ctx.fillRect(0, 0, width, height);
      drawRain(ctx, width, height, isPreview ? 48 : 68, elapsedTime, true);
      if (!isPreview) {
        drawWindStreaks(ctx, width, height, elapsedTime, 'rgba(251, 146, 60, 0.22)', 9);
        drawLightningFlash(ctx, width, height, elapsedTime + 1.8);
      }
    }

    for (let i = 0; i < count; i++) {
      const seedX = ((i * 59.3) % 100) / 100;
      const seedY = ((i * 31.9) % 100) / 100;
      const speedX = windSpeed + (i % 4) * 18;
      const speedY = (difficulty === 'hard' ? 88 : 58) + (i % 5) * 16;
      const x = (seedX * width + elapsedTime * speedX + width * 3) % (width + 24) - 12;
      const y = (seedY * height + elapsedTime * speedY + Math.sin(elapsedTime * 2.5 + i) * 18) % (height + 24) - 12;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(elapsedTime * (difficulty === 'hard' ? 4.2 : 2.8) + i * 0.9);
      ctx.fillStyle = leafColors[i % leafColors.length];
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  // Winter: easy light snow, medium steady snow, hard heavy blizzard + mist
  const count = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 48 : 102;
  const mistHeight = difficulty === 'hard' ? height * 0.62 : height * 0.35;
  const frostGrad = ctx.createLinearGradient(0, 0, 0, mistHeight);
  frostGrad.addColorStop(0, difficulty === 'hard' ? 'rgba(226, 232, 240, 0.44)' : 'rgba(224, 242, 254, 0.22)');
  frostGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
  ctx.fillStyle = frostGrad;
  ctx.fillRect(0, 0, width, mistHeight);

  if (difficulty === 'hard' && !isPreview) {
    drawWindStreaks(ctx, width, height, elapsedTime, 'rgba(241, 245, 249, 0.22)', 10);
  }

  for (let i = 0; i < count; i++) {
    const seedX = ((i * 83.7) % 100) / 100;
    const seedY = ((i * 29.1) % 100) / 100;
    const speedY = (difficulty === 'hard' ? 145 : difficulty === 'medium' ? 85 : 52) + (i % 5) * 20;
    const sway = Math.sin(elapsedTime * 1.4 + i) * 18;
    const windX = difficulty === 'hard' ? -68 : difficulty === 'medium' ? -18 : -6;
    const x = (seedX * width + sway + elapsedTime * windX + width * 5) % width;
    const y = (seedY * height + elapsedTime * speedY) % (height + 16) - 8;
    const radius = (difficulty === 'hard' ? 2.1 : 1.6) + (i % 3) * 1.2;

    ctx.save();
    ctx.fillStyle = i % 4 === 0 ? '#e0f2fe' : '#ffffff';
    ctx.globalAlpha = difficulty === 'easy' ? 0.55 : 0.72 + (i % 3) * 0.08;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function renderPlayerViewport(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  player: PlayerState,
  elapsedTime: number,
  phase: GamePhase,
  raceDistance: RaceDistance,
  season: Season,
  difficulty: GameDifficulty,
  timeOfDay: TimeOfDay,
  isPreview = false,
): void {
  const metrics = computeRoadMetrics(width, height);
  const palette = SEASON_PALETTES[season];
  const isNight = timeOfDay === 'night';

  ctx.save();

  if (!isPreview && player.shakeTimer > 0) {
    const intensity = (player.shakeTimer / SHAKE_DURATION) * 14;
    const sx = (Math.random() - 0.5) * 2 * intensity;
    const sy = (Math.random() - 0.5) * 2 * intensity;
    ctx.translate(sx, sy);
  }

  const scrollDistance = phase === 'idle' ? elapsedTime * 16 : player.distance;

  drawScenery(ctx, metrics, scrollDistance, palette, season, raceDistance, elapsedTime);
  drawRoad(ctx, metrics, scrollDistance, player.colorLight, raceDistance, palette, season, isPreview);

  // Night atmospheric tint BELOW glowing headlights, cars & Mystery Boxes so beams pop vividly!
  if (isNight) {
    ctx.fillStyle = 'rgba(4, 10, 30, 0.54)';
    ctx.fillRect(0, 0, width, height);
  }

  if (phase !== 'idle') {
    for (let i = 0; i < player.mysteryBoxes.length; i++) {
      drawMysteryBox(ctx, metrics, player.distance, player.mysteryBoxes[i], elapsedTime, isNight);
    }
    for (let i = 0; i < player.obstacles.length; i++) {
      drawObstacleCar(ctx, metrics, player.distance, player.obstacles[i], isNight);
    }
  }

  drawParticles(ctx, metrics, player);
  drawPlayerCar(ctx, metrics, player, elapsedTime, phase, isNight);

  if (phase === 'racing' && !isPreview) {
    drawSpeedLines(ctx, metrics, player, elapsedTime);
  }

  // Seasonal weather scaled by difficulty (clear/breezy on Easy, storm/blizzard on Hard!)
  drawSeasonAtmosphere(ctx, width, height, season, difficulty, isNight, elapsedTime, isPreview);

  if (!isPreview && player.hitFlashTimer > 0) {
    const alpha = (player.hitFlashTimer / 0.25) * 0.34;
    ctx.fillStyle = `rgba(239, 68, 68, ${alpha})`;
    ctx.fillRect(0, 0, width, height);
  }

  // Subtle colored border glow for active Nitro / Scrambled (disabled in preview to avoid flashes)
  if (!isPreview && player.effects.nitroTimer > 0) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, width - 6, height - 6);
  } else if (!isPreview && player.effects.scrambledTimer > 0) {
    const pulse = 0.3 + 0.3 * Math.sin(elapsedTime * 18);
    ctx.strokeStyle = `rgba(192, 132, 252, ${pulse})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, width - 6, height - 6);
  }

  ctx.restore();

  const vignetteGrad = ctx.createLinearGradient(0, 0, width, 0);
  vignetteGrad.addColorStop(0, 'rgba(2, 6, 23, 0.35)');
  vignetteGrad.addColorStop(0.12, 'rgba(2, 6, 23, 0)');
  vignetteGrad.addColorStop(0.88, 'rgba(2, 6, 23, 0)');
  vignetteGrad.addColorStop(1, 'rgba(2, 6, 23, 0.35)');
  ctx.fillStyle = vignetteGrad;
  ctx.fillRect(0, 0, width, height);
}
