const MAX_SAFE_IDR = Number.MAX_SAFE_INTEGER;

/**
 * Formats an integer number with Indonesian thousand separators (e.g. 150000 -> "150.000").
 */
export function formatIDRDigits(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '0';
  }
  const rounded = Math.abs(Math.round(amount));
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Formats a numeric Rupiah value cleanly across Android/iOS without ICU locale inconsistencies.
 * Examples:
 * - 150000 -> "Rp 150.000"
 * - -50000 -> "-Rp 50.000"
 * - 0 -> "Rp 0"
 */
export function formatIDR(amount: number): string {
  if (!Number.isFinite(amount)) {
    return 'Rp 0';
  }

  const rounded = Math.round(amount);
  if (rounded === 0) {
    return 'Rp 0';
  }

  const formatted = formatIDRDigits(rounded);
  return rounded < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Strips all non-digit characters and parses into a pure non-negative integer.
 * Examples:
 * - "Rp 150.000" -> 150000
 * - "" -> 0
 */
export function parseIDR(raw: string): number {
  if (!raw) {
    return 0;
  }

  const digitsOnly = raw.replace(/\D/g, '');
  if (digitsOnly.length === 0) {
    return 0;
  }

  const parsed = Number.parseInt(digitsOnly, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }

  return parsed > MAX_SAFE_IDR ? MAX_SAFE_IDR : parsed;
}

/**
 * Formats a percentage value using Indonesian decimal comma notation.
 * Examples:
 * - 35 -> "35%"
 * - 12.4 -> "12,4%"
 * - -5.26 -> "-5,3%"
 */
export function formatPercent(value: number, maxDecimals: number = 1): string {
  if (!Number.isFinite(value)) {
    return '0%';
  }

  const safeDecimals = Math.max(0, Math.min(4, Math.trunc(maxDecimals)));
  const factor = 10 ** safeDecimals;
  const rounded = Math.round(value * factor) / factor;

  if (Object.is(rounded, -0) || rounded === 0) {
    return '0%';
  }

  if (Number.isInteger(rounded)) {
    return `${rounded}%`;
  }

  const fixed = rounded.toFixed(safeDecimals).replace(/\.?0+$/, '');
  return `${fixed.replace('.', ',')}%`;
}
