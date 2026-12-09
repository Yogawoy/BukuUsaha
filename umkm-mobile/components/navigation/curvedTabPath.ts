export const TAB_BAR_HORIZONTAL_MARGIN = 16;
export const TAB_BAR_HEIGHT = 70;
export const TAB_BAR_CORNER_RADIUS = 24;
export const NOTCH_HALF_WIDTH = 58;
export const NOTCH_DEPTH = 44;
export const NOTCH_CP1_OFFSET = 32;
export const NOTCH_CP2_OFFSET = 30;
export const FAB_DIAMETER = 56;
export const FAB_RADIUS = FAB_DIAMETER / 2;
export const FAB_TOP_OFFSET = -22;

export interface CurvedPathMetrics {
  barWidth: number;
  barHeight: number;
  centerX: number;
  cornerRadius: number;
  notchHalfWidth: number;
  notchDepth: number;
  notchStartX: number;
  notchEndX: number;
  leftCp1X: number;
  leftCp2X: number;
  rightCp1X: number;
  rightCp2X: number;
  path: string;
}

function roundCoord(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Generates a smooth, C1-continuous SVG path for the floating white tab bar
 * with a symmetric cubic Bezier U-notch centered at barWidth / 2 and
 * quadratic Bezier outer corners (R = 24, H = 70).
 */
export function generateCurvedTabBarPath(
  screenWidth: number,
  barHeight: number = TAB_BAR_HEIGHT
): CurvedPathMetrics {
  const safeScreenWidth =
    Number.isFinite(screenWidth) && screenWidth > 0 ? screenWidth : 390;
  const barWidth = Math.max(
    196,
    roundCoord(safeScreenWidth - TAB_BAR_HORIZONTAL_MARGIN * 2)
  );
  const H = Math.max(56, roundCoord(barHeight));
  const R = Math.min(TAB_BAR_CORNER_RADIUS, roundCoord(H / 2));
  const cx = roundCoord(barWidth / 2);

  const notchHalf = NOTCH_HALF_WIDTH;
  const notchDepth = NOTCH_DEPTH;

  const notchStartX = roundCoord(cx - notchHalf);
  const notchEndX = roundCoord(cx + notchHalf);

  const leftCp1X = roundCoord(cx - NOTCH_CP1_OFFSET);
  const leftCp2X = roundCoord(cx - NOTCH_CP2_OFFSET);
  const rightCp1X = roundCoord(cx + NOTCH_CP2_OFFSET);
  const rightCp2X = roundCoord(cx + NOTCH_CP1_OFFSET);

  const rightShoulderX = roundCoord(barWidth - R);
  const bottomStraightEndY = roundCoord(H - R);

  const path = [
    `M ${R}, 0`,
    `L ${notchStartX}, 0`,
    `C ${leftCp1X}, 0 ${leftCp2X}, ${notchDepth} ${cx}, ${notchDepth}`,
    `C ${rightCp1X}, ${notchDepth} ${rightCp2X}, 0 ${notchEndX}, 0`,
    `L ${rightShoulderX}, 0`,
    `Q ${barWidth}, 0 ${barWidth}, ${R}`,
    `L ${barWidth}, ${bottomStraightEndY}`,
    `Q ${barWidth}, ${H} ${rightShoulderX}, ${H}`,
    `L ${R}, ${H}`,
    `Q 0, ${H} 0, ${bottomStraightEndY}`,
    `L 0, ${R}`,
    `Q 0, 0 ${R}, 0`,
    'Z',
  ].join(' ');

  return {
    barWidth,
    barHeight: H,
    centerX: cx,
    cornerRadius: R,
    notchHalfWidth: notchHalf,
    notchDepth,
    notchStartX,
    notchEndX,
    leftCp1X,
    leftCp2X,
    rightCp1X,
    rightCp2X,
    path,
  };
}
