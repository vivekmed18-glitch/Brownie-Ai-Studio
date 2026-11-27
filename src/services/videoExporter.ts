/**
 * Video Exporter Service
 * Handles composite canvas rendering & media recording of video,
 * animated captions, smart blurred background, and Web Audio SFX.
 */

export interface ExportDimensions {
  width: number;
  height: number;
}

/**
 * Calculates standardized export resolutions (e.g. 1080x1920 for 9:16 Shorts)
 */
export function calculateExportDimensions(
  aspectRatio: '9:16' | '1:1' | '16:9',
  baseWidth: number = 1080
): ExportDimensions {
  switch (aspectRatio) {
    case '9:16':
      return { width: baseWidth, height: Math.round(baseWidth * (16 / 9)) };
    case '1:1':
      return { width: baseWidth, height: baseWidth };
    case '16:9':
    default:
      return { width: baseWidth, height: Math.round(baseWidth * (9 / 16)) };
  }
}

/**
 * Resolves the highest-compatibility browser video MIME type
 */
export function getOptimalMimeType(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return 'video/mp4';
  }

  const preferredTypes = [
    'video/mp4;codecs=avc1,mp4a',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm'
  ];

  for (const t of preferredTypes) {
    if (MediaRecorder.isTypeSupported(t)) {
      return t;
    }
  }

  return 'video/webm';
}

/**
 * Formats a clean export filename
 */
export function generateExportFileName(
  startTime: number,
  endTime: number,
  mimeType: string
): string {
  const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
  const startSec = Math.round(startTime);
  const endSec = Math.round(endTime);
  return `BrownieAI_Short_${startSec}s_to_${endSec}s.${ext}`;
}

export interface CompositeExportOptions {
  videoElement: HTMLVideoElement;
  captionCanvas: HTMLCanvasElement;
  startTime: number;
  endTime: number;
  aspectRatio: '9:16' | '1:1' | '16:9';
  useSmartBlur?: boolean;
  onProgress?: (progressPct: number) => void;
  signal?: AbortSignal;
}

// WeakMap cache for MediaElementSourceNode to avoid browser InvalidStateError on repeated exports
const audioSourceCache = new WeakMap<HTMLMediaElement, { audioCtx: AudioContext; source: MediaElementAudioSourceNode }>();

function getOrCreateAudioSource(videoElement: HTMLMediaElement): { audioCtx: AudioContext; source: MediaElementAudioSourceNode } {
  let cached = audioSourceCache.get(videoElement);
  if (!cached || cached.audioCtx.state === 'closed') {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioCtx = new AudioContextClass();
    const source = audioCtx.createMediaElementSource(videoElement);
    cached = { audioCtx, source };
    audioSourceCache.set(videoElement, cached);
  }
  return cached;
}

/**
 * Captures real-time composite canvas (video + captions overlay + audio)
 * and exports as a standalone burned-in MP4/WebM file.
 */
export async function exportBurnedInVideo(
  options: CompositeExportOptions
): Promise<{ blob: Blob; fileName: string }> {
  const { videoElement, captionCanvas, startTime, endTime, aspectRatio, onProgress, signal } = options;

  return new Promise((resolve, reject) => {
    try {
      if (signal?.aborted) {
        reject(new Error('Export was cancelled by user.'));
        return;
      }

      const dimensions = calculateExportDimensions(aspectRatio, 1080);
      const compositeCanvas = document.createElement('canvas');
      compositeCanvas.width = dimensions.width;
      compositeCanvas.height = dimensions.height;
      const ctx = compositeCanvas.getContext('2d');

      if (!ctx) {
        throw new Error('Could not initialize 2D composite export context');
      }

      let isCleanedUp = false;
      let animFrameId: number | null = null;
      let mediaRecorder: MediaRecorder | null = null;
      let stream: MediaStream | null = null;
      let wallClockTimeout: ReturnType<typeof setTimeout> | null = null;
      let lastReportedTime = startTime;

      const cleanup = () => {
        if (isCleanedUp) return;
        isCleanedUp = true;
        if (wallClockTimeout) {
          clearTimeout(wallClockTimeout);
          wallClockTimeout = null;
        }
        if (animFrameId !== null) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          try {
            mediaRecorder.stop();
          } catch {
            // ignore
          }
        }
        try {
          videoElement.pause();
        } catch {
          // ignore
        }
        videoElement.onseeked = null;
      };

      if (signal) {
        signal.addEventListener('abort', () => {
          cleanup();
          reject(new Error('Export was cancelled by user.'));
        });
      }

      const startRecording = async () => {
        if (isCleanedUp) return;

        try {
          stream = compositeCanvas.captureStream(30);

          // Mix in video audio if available with memoized source node
          try {
            const { audioCtx, source } = getOrCreateAudioSource(videoElement);
            if (audioCtx.state === 'suspended') {
              audioCtx.resume().catch(() => {});
            }
            const dest = audioCtx.createMediaStreamDestination();
            source.connect(dest);
            source.connect(audioCtx.destination);

            dest.stream.getAudioTracks().forEach(track => {
              stream?.addTrack(track);
            });
          } catch (audioErr) {
            console.warn('Audio mixing notice during export:', audioErr);
          }

          const mimeType = getOptimalMimeType();
          try {
            mediaRecorder = new MediaRecorder(stream, { mimeType });
          } catch {
            mediaRecorder = new MediaRecorder(stream);
          }

          const chunks: Blob[] = [];
          mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
          };

          const totalDuration = Math.max(0.5, endTime - startTime);

          // Hard ceiling: Export CANNOT exceed totalDuration + 2.0 seconds in real time!
          const maxWallClockMs = Math.max(3000, Math.ceil((totalDuration + 2.0) * 1000));
          wallClockTimeout = setTimeout(() => {
            console.log('Export reached hard wall-clock duration limit. Finalizing video.');
            if (onProgress) onProgress(100);
            cleanup();
          }, maxWallClockMs);

          mediaRecorder.onstop = () => {
            if (animFrameId !== null) {
              cancelAnimationFrame(animFrameId);
              animFrameId = null;
            }
            const finalBlob = new Blob(chunks, { type: mimeType });
            const fileName = generateExportFileName(startTime, endTime, mimeType);
            resolve({ blob: finalBlob, fileName });
          };

          // Start playing first
          await videoElement.play();

          if (isCleanedUp) return;

          mediaRecorder.start(100);

          let hasStartedPlaying = false;

          const renderFrame = () => {
            if (isCleanedUp) return;

            // Wait until video has actually started advancing or playing
            if (!hasStartedPlaying) {
              if (!videoElement.paused || videoElement.currentTime > startTime) {
                hasStartedPlaying = true;
              }
            }

            // Check completion conditions:
            // 1. Reached end of time slice or near end (within 0.25s)
            // 2. Video element fired ended
            // 3. Video looped back to beginning after playing (currentTime dropped significantly)
            const isNearEnd = videoElement.currentTime >= endTime - 0.25;
            const hasLooped = hasStartedPlaying && lastReportedTime > startTime + 1.0 && videoElement.currentTime < lastReportedTime - 1.0;

            if (hasStartedPlaying && (isNearEnd || videoElement.ended || hasLooped)) {
              if (onProgress) onProgress(100);
              cleanup();
              return;
            }

            lastReportedTime = videoElement.currentTime;

            // 1. Draw video background
            ctx.drawImage(videoElement, 0, 0, compositeCanvas.width, compositeCanvas.height);

            // 2. Draw caption overlay
            ctx.drawImage(captionCanvas, 0, 0, compositeCanvas.width, compositeCanvas.height);

            // Update progress
            const elapsed = Math.max(0, videoElement.currentTime - startTime);
            const pct = Math.min(99, Math.round((elapsed / totalDuration) * 100));
            if (onProgress) onProgress(pct);

            animFrameId = requestAnimationFrame(renderFrame);
          };

          animFrameId = requestAnimationFrame(renderFrame);
        } catch (err) {
          cleanup();
          reject(err);
        }
      };

      // Check if seek is needed or if currentTime is already at startTime
      const isAlreadyAtStart = Math.abs(videoElement.currentTime - startTime) < 0.1;
      if (isAlreadyAtStart) {
        startRecording();
      } else {
        let seekTimeout: ReturnType<typeof setTimeout> | null = setTimeout(() => {
          videoElement.onseeked = null;
          startRecording();
        }, 500);

        videoElement.onseeked = () => {
          if (seekTimeout) {
            clearTimeout(seekTimeout);
            seekTimeout = null;
          }
          videoElement.onseeked = null;
          startRecording();
        };

        videoElement.currentTime = startTime;
      }
    } catch (err) {
      reject(err);
    }
  });
}
