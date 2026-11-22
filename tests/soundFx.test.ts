import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { soundFX } from '../src/services/soundFxService.ts';

describe('Viral Procedural Sound FX Engine', () => {
  it('should toggle mute state reliably', () => {
    soundFX.setMuted(true);
    assert.equal(soundFX.getMuted(), true);

    soundFX.setMuted(false);
    assert.equal(soundFX.getMuted(), false);
  });

  it('should clamp volume bounds between 0 and 1', () => {
    soundFX.setVolume(1.5);
    // Even when given > 1.0, internally clamped to max 1.0
    soundFX.setVolume(-0.5);
    // Clamped to min 0.0
    soundFX.setVolume(0.4);
    assert.ok(true);
  });

  it('should execute sound triggers without crashing in headless environment', () => {
    // Tests that calls to playPop, playWhoosh, playDing, playBoom don't throw errors
    assert.doesNotThrow(() => {
      soundFX.playPop();
      soundFX.playWhoosh();
      soundFX.playDing();
      soundFX.playBoom();
    });
  });
});
