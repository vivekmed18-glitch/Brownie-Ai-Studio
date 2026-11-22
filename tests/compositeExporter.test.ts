import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { 
  getOptimalMimeType, 
  generateExportFileName, 
  calculateExportDimensions 
} from '../src/services/videoExporter.ts';

describe('P0: Composite Video Exporter Engine', () => {
  describe('calculateExportDimensions()', () => {
    it('should calculate correct canvas dimensions for 9:16 vertical shorts', () => {
      const dim = calculateExportDimensions('9:16', 1080);
      assert.equal(dim.width, 1080);
      assert.equal(dim.height, 1920);
    });

    it('should calculate correct canvas dimensions for 1:1 square video', () => {
      const dim = calculateExportDimensions('1:1', 1080);
      assert.equal(dim.width, 1080);
      assert.equal(dim.height, 1080);
    });

    it('should calculate correct canvas dimensions for 16:9 widescreen video', () => {
      const dim = calculateExportDimensions('16:9', 1920);
      assert.equal(dim.width, 1920);
      assert.equal(dim.height, 1080);
    });
  });

  describe('generateExportFileName()', () => {
    it('should generate clean filename with time bounds and extension', () => {
      const name = generateExportFileName(0, 15.5, 'video/mp4');
      assert.equal(name, 'BrownieAI_Short_0s_to_16s.mp4');

      const webmName = generateExportFileName(12.3, 45.1, 'video/webm');
      assert.equal(webmName, 'BrownieAI_Short_12s_to_45s.webm');
    });
  });

  describe('getOptimalMimeType()', () => {
    it('should return a valid fallback MIME type in headless Node environments', () => {
      const mime = getOptimalMimeType();
      assert.ok(mime === 'video/mp4' || mime === 'video/webm');
    });
  });
});
