// Web Vibration API haptic feedback for 3D HCP spatial navigation

import { CellType } from './hcp';

export type VibrationPattern = number | readonly number[];

export const HAPTIC_PATTERNS = {
  /** Crisp single tactile pulse when clicking/jumping to a 4-vertex Tetrahedron */
  tetrahedronJump: [16] as readonly number[],
  /** Distinct double-pulse resonance when clicking/jumping to a 6-vertex Octahedron */
  octahedronJump: [18, 28, 26] as readonly number[],
  /** Short confirmation cadence when resetting to origin or changing harmonic mode */
  modeShift: [10] as readonly number[],
  /** Recording start/stop tactile cue */
  recordToggle: [12, 22, 12] as readonly number[],
} as const;

export type VibrateInvoker = (pattern: number | number[]) => boolean;

export function isVibrationSupported(
  nav: { vibrate?: unknown } | undefined = typeof navigator !== 'undefined'
    ? navigator
    : undefined
): boolean {
  return Boolean(nav && typeof nav.vibrate === 'function');
}

export function getCellJumpVibrationPattern(
  cellType: CellType
): readonly number[] {
  return cellType === 'octahedron'
    ? HAPTIC_PATTERNS.octahedronJump
    : HAPTIC_PATTERNS.tetrahedronJump;
}

/**
 * Triggers a Vibration API pattern safely when enabled and supported.
 * Returns true if the pattern was dispatched to the vibration invoker.
 */
export function triggerHapticPattern(
  pattern: VibrationPattern,
  enabled: boolean,
  invoker?: VibrateInvoker
): boolean {
  if (!enabled) return false;

  const vibrateFn: VibrateInvoker | null =
    invoker ??
    (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
      ? (p) => navigator.vibrate(p)
      : null);

  if (!vibrateFn) return false;

  try {
    const normalized = Array.isArray(pattern) ? [...pattern] : pattern;
    return Boolean(vibrateFn(normalized as number | number[]));
  } catch {
    return false;
  }
}

/**
 * Triggers the distinct physical vibration pattern for navigating to an adjacent
 * Tetrahedron or Octahedron cell in the 3D HCP lattice.
 */
export function triggerCellJumpHaptic(
  cellType: CellType,
  enabled: boolean,
  invoker?: VibrateInvoker
): boolean {
  return triggerHapticPattern(
    getCellJumpVibrationPattern(cellType),
    enabled,
    invoker
  );
}
