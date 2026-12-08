export const TAB_BAR_HORIZONTAL_MARGIN = 16;
export const TAB_BAR_HEIGHT = 66;
export const TAB_BAR_CORNER_RADIUS = 24;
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
 * with a symmetric cubic Bezier U-notch centered at barWidth / 2.
 */
export function generateCurvedTabBarPath(
  screenWidth: number,
  barHeight: number = TAB_BAR_HEIGHT
): CurvedPathMetrics {
  const safeScreenWidth =
    Number.isFinite(screenWidth) && screenWidth > 0 ? screenWidth : 390;
  const barWidth = Math.max(
    248,
    roundCoord(safeScreenWidth - TAB_BAR_HORIZONTAL_MARGIN * 2)
  );
  const h = Math.max(56, roundCoord(barHeight));
  const r = Math.min(TAB_BAR_CORNER_RADIUS, roundCoord(h / 2));
  const cx = roundCoord(barWidth / 2);

  const maxHalfWidth = Math.max(44, cx - r - 12);
  const notchHalfWidth = roundCoord(Math.min(60, maxHalfWidth));
  const notchDepth = 42;

  const scale = notchHalfWidth / 60;
  const c1Offset = roundCoord(40 * scale);
  const c2Offset = roundCoord(30 * scale);

  const notchStartX = roundCoord(cx - notchHalfWidth);
  const notchEndX = roundCoord(cx + notchHalfWidth);

  const leftCp1X = roundCoord(cx - c1Offset);
  const leftCp2X = roundCoord(cx - c2Offset);
  const rightCp1X = roundCoord(cx + c2Offset);
  const rightCp2X = roundCoord(cx + c1Offset);

  const rightEdge = barWidth;
  const bottomEdge = h;

  const path = [
    `M ${r} 0`,
    `L ${notchStartX} 0`,
    `C ${leftCp1X} 0 ${leftCp2X} ${notchDepth} ${cx} ${notchDepth}`,
    `C ${rightCp1X} ${notchDepth} ${rightCp2X} 0 ${notchEndX} 0`,
    `L ${roundCoord(rightEdge - r)} 0`,
    `A ${r} ${r} 0 0 1 ${rightEdge} ${r}`,
    `L ${rightEdge} ${roundCoord(bottomEdge - r)}`,
    `A ${r} ${r} 0 0 1 ${roundCoord(rightEdge - r)} ${bottomEdge}`,
    `L ${r} ${bottomEdge}`,
    `A ${r} ${r} 0 0 1 0 ${roundCoord(bottomEdge - r)}`,
    `L 0 ${r}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    'Z',
  ].join(' ');

  return {
    barWidth,
    barHeight: h,
    centerX: cx,
    cornerRadius: r,
    notchHalfWidth,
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
