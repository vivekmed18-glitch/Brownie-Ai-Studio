import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSnappedPositionY,
  clampPositionY,
  getPositionPresetLabel,
  SNAP_PRESETS
} from '../src/services/captionPositioning';

describe('P3: Direct Canvas Caption Drag & Snap Engine', () => {
  it('should clamp positionY within safe bounds (10% to 90%)', () => {
    assert.equal(clampPositionY(5), 10);
    assert.equal(clampPositionY(95), 90);
    assert.equal(clampPositionY(-20), 10);
    assert.equal(clampPositionY(70), 70);
  });

  it('should snap to standard preset positions within threshold', () => {
    // Snap to Top (20%)
    const topNear = calculateSnappedPositionY(21.5);
    assert.equal(topNear.positionY, 20);
    assert.equal(topNear.snappedTo, 20);

    // Snap to Center (50%)
    const centerNear = calculateSnappedPositionY(48.5);
    assert.equal(centerNear.positionY, 50);
    assert.equal(centerNear.snappedTo, 50);

    // Snap to Lower Third (70%)
    const lowerThirdNear = calculateSnappedPositionY(72.0);
    assert.equal(lowerThirdNear.positionY, 70);
    assert.equal(lowerThirdNear.snappedTo, 70);

    // Snap to Bottom (85%)
    const bottomNear = calculateSnappedPositionY(83.5);
    assert.equal(bottomNear.positionY, 85);
    assert.equal(bottomNear.snappedTo, 85);
  });

  it('should remain at custom position when outside snap threshold', () => {
    const custom = calculateSnappedPositionY(35.0);
    assert.equal(custom.positionY, 35.0);
    assert.equal(custom.snappedTo, null);

    const custom2 = calculateSnappedPositionY(61.0);
    assert.equal(custom2.positionY, 61.0);
    assert.equal(custom2.snappedTo, null);
  });

  it('should format clean preset labels for UI hints', () => {
    assert.equal(getPositionPresetLabel(20), 'Top (20%)');
    assert.equal(getPositionPresetLabel(50), 'Center (50%)');
    assert.equal(getPositionPresetLabel(70), 'Lower Third (70%)');
    assert.equal(getPositionPresetLabel(85), 'Bottom (85%)');
    assert.equal(getPositionPresetLabel(42), 'Custom (42%)');
  });

  it('should expose standard SNAP_PRESETS array for quick buttons', () => {
    assert.equal(Array.isArray(SNAP_PRESETS), true);
    assert.equal(SNAP_PRESETS.length >= 3, true);
    assert.deepEqual(SNAP_PRESETS.map(p => p.value), [20, 50, 70, 85]);
  });
});
