/**
 * Caption Positioning & Snap Engine
 * Lightweight, zero-dependency helper for interactive canvas dragging and snap-to-grid alignment.
 */

export interface SnapPreset {
  label: string;
  value: number; // percentage from top (0-100)
  description: string;
}

export const SNAP_PRESETS: readonly SnapPreset[] = [
  { label: 'Top (20%)', value: 20, description: 'High hook position, best for face close-ups & reactions' },
  { label: 'Center (50%)', value: 50, description: 'Direct center focus, maximum visual impact' },
  { label: 'Lower Third (70%)', value: 70, description: 'Standard broadcast subtitle position' },
  { label: 'Bottom (85%)', value: 85, description: 'Low footer position, keeps center clear' }
] as const;

export const DEFAULT_SNAP_THRESHOLD = 3.5; // Snap if within ±3.5%
export const MIN_POSITION_Y = 10; // Keep at least 10% from top edge
export const MAX_POSITION_Y = 90; // Keep at least 10% from bottom edge

/**
 * Clamps raw percentage between min and max bounds to prevent captions from clipping outside viewport
 */
export function clampPositionY(percent: number, min = MIN_POSITION_Y, max = MAX_POSITION_Y): number {
  if (isNaN(percent)) return 70;
  return Math.min(Math.max(percent, min), max);
}

/**
 * Calculates snapped Y position given a raw percentage from top.
 * Snaps to standard presets if within threshold.
 */
export function calculateSnappedPositionY(
  rawPercent: number,
  snapPoints: number[] = SNAP_PRESETS.map(p => p.value),
  threshold = DEFAULT_SNAP_THRESHOLD
): { positionY: number; snappedTo: number | null } {
  const clamped = clampPositionY(rawPercent);

  for (const snap of snapPoints) {
    if (Math.abs(clamped - snap) <= threshold) {
      return { positionY: snap, snappedTo: snap };
    }
  }

  // Rounded to 1 decimal place if custom
  return { positionY: Math.round(clamped * 10) / 10, snappedTo: null };
}

/**
 * Returns a human-friendly label for current position percentage
 */
export function getPositionPresetLabel(positionY: number): string {
  const match = SNAP_PRESETS.find(p => Math.abs(p.value - positionY) < 1.0);
  if (match) {
    return match.label;
  }
  return `Custom (${Math.round(positionY)}%)`;
}
