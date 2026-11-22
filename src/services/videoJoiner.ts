/**
 * Client-side Multi-Clip Video Joiner Service
 * Merges multiple video files/clips into a single concatenated MP4/WebM video stream.
 * 100% in-browser, zero API cost.
 */
export async function joinMultipleVideoClips(
  clipUrls: string[],
  onProgress?: (pct: number, currentClip: number, totalClips: number) => void
): Promise<{ blob: Blob; fileName: string }> {
  if (!clipUrls || clipUrls.length === 0) {
    throw new Error('No video clips provided for joining.');
  }

  if (clipUrls.length === 1) {
    const res = await fetch(clipUrls[0]);
    const blob = await res.blob();
    return { blob, fileName: `BrownieAI_Single_Clip.mp4` };
  }

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas context not supported'));
      return;
    }

    const stream = canvas.captureStream(30);

    let mimeType = 'video/mp4;codecs=avc1,mp4a';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = MediaRecorder.isTypeSupported('video/mp4')
        ? 'video/mp4'
        : 'video/webm;codecs=vp9,opus';
    }

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch (e) {
      recorder = new MediaRecorder(stream);
    }

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const finalBlob = new Blob(chunks, { type: mimeType });
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      resolve({
        blob: finalBlob,
        fileName: `BrownieAI_Merged_${clipUrls.length}_Clips.${ext}`
      });
    };

    recorder.start(100);

    let clipIndex = 0;
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.playsInline = true;
    video.muted = true;

    const playNextClip = () => {
      if (clipIndex >= clipUrls.length) {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
        return;
      }

      video.src = clipUrls[clipIndex];
      video.load();

      video.onloadedmetadata = () => {
        video.play().catch(reject);
      };
    };

    let animationFrameId: number;

    const drawFrame = () => {
      if (video.readyState >= 2) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Aspect ratio cover math for vertical 9:16 container
        const vRatio = video.videoWidth / video.videoHeight;
        const cRatio = canvas.width / canvas.height;

        let drawW = canvas.width;
        let drawH = canvas.height;
        let drawX = 0;
        let drawY = 0;

        if (vRatio > cRatio) {
          drawW = canvas.height * vRatio;
          drawX = (canvas.width - drawW) / 2;
        } else {
          drawH = canvas.width / vRatio;
          drawY = (canvas.height - drawH) / 2;
        }

        ctx.drawImage(video, drawX, drawY, drawW, drawH);

        if (onProgress && video.duration > 0) {
          const overallPct = Math.round(
            ((clipIndex + video.currentTime / video.duration) / clipUrls.length) * 100
          );
          onProgress(overallPct, clipIndex + 1, clipUrls.length);
        }
      }

      if (clipIndex < clipUrls.length) {
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    };

    video.onended = () => {
      clipIndex++;
      if (clipIndex < clipUrls.length) {
        playNextClip();
      } else {
        cancelAnimationFrame(animationFrameId);
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
    };

    video.onerror = () => {
      clipIndex++;
      if (clipIndex < clipUrls.length) {
        playNextClip();
      } else {
        if (recorder.state !== 'inactive') recorder.stop();
      }
    };

    drawFrame();
    playNextClip();
  });
}
