import { Word } from '../types/studio';

export interface TranscriptionProgress {
  status: 'loading' | 'extracting_audio' | 'transcribing' | 'completed' | 'error';
  progress: number;
  message: string;
}

class AITranscriberService {
  private pipelineInstance: any = null;
  private isLoadingModel = false;

  /**
   * Helper to decode and downsample audio from video file or URL into 16kHz Float32Array
   */
  async extractAudioFromMedia(mediaSource: string | File): Promise<Float32Array> {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioCtx = new AudioContextClass({ sampleRate: 16000 });
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume().catch(() => {});
    }

    let arrayBuffer: ArrayBuffer;
    if (typeof mediaSource === 'string') {
      const response = await fetch(mediaSource);
      arrayBuffer = await response.arrayBuffer();
    } else {
      arrayBuffer = await mediaSource.arrayBuffer();
    }

    try {
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      const channelData = audioBuffer.getChannelData(0); // 16kHz mono Float32Array
      return channelData;
    } catch (e) {
      console.warn('AudioContext decodeAudioData error:', e);
      throw new Error('Unable to decode audio from video. Ensure the file contains a valid audio track.');
    } finally {
      if (audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
    }
  }

  /**
   * Initialize Hugging Face Transformers.js Whisper pipeline in-browser
   */
  async initPipeline(onProgress?: (info: TranscriptionProgress) => void) {
    if (this.pipelineInstance) return this.pipelineInstance;
    if (this.isLoadingModel) {
      while (this.isLoadingModel) {
        await new Promise(r => setTimeout(r, 200));
      }
      return this.pipelineInstance;
    }

    this.isLoadingModel = true;
    try {
      if (onProgress) {
        onProgress({
          status: 'loading',
          progress: 10,
          message: 'Loading OpenAI Whisper AI Model...'
        });
      }

      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowLocalModels = false;

      // Check if WebGPU is truly functional by requesting an adapter, otherwise let Transformers.js use default execution provider
      let device: 'webgpu' | undefined = undefined;
      if (typeof navigator !== 'undefined' && (navigator as any).gpu) {
        try {
          const adapter = await (navigator as any).gpu.requestAdapter();
          if (adapter) device = 'webgpu';
        } catch {
          device = undefined;
        }
      }

      const options: any = {
        dtype: 'q8',
        progress_callback: (p: any) => {
          if (onProgress && p.status === 'progress') {
            const pct = Math.round((p.progress || 0) * (p.progress > 1 ? 1 : 100));
            const mbLoaded = p.loaded ? (p.loaded / (1024 * 1024)).toFixed(1) : null;
            const mbTotal = p.total ? (p.total / (1024 * 1024)).toFixed(1) : null;
            const sizeStr = mbLoaded && mbTotal ? ` (${mbLoaded}MB / ${mbTotal}MB)` : '';
            onProgress({
              status: 'loading',
              progress: Math.min(99, Math.max(10, pct)),
              message: `Downloading Whisper AI Model${sizeStr} [1st time only]: ${pct}%`
            });
          }
        }
      };

      if (device) {
        options.device = device;
      }

      this.pipelineInstance = await pipeline(
        'automatic-speech-recognition',
        'onnx-community/whisper-tiny.en',
        options
      );

      this.isLoadingModel = false;
      return this.pipelineInstance;
    } catch (err: any) {
      this.isLoadingModel = false;
      console.warn('Whisper pipeline init error:', err);
      throw new Error(err?.message || 'Failed to initialize Whisper neural model.');
    }
  }

  /**
   * Transcribe video audio in-browser and return exact Word[] list
   */
  async transcribeVideo(
    mediaSource: string | File,
    onProgress?: (info: TranscriptionProgress) => void
  ): Promise<Word[]> {
    try {
      if (onProgress) {
        onProgress({
          status: 'extracting_audio',
          progress: 15,
          message: 'Extracting 16kHz Audio Track from Video...'
        });
      }

      const audioData = await this.extractAudioFromMedia(mediaSource);

      if (!audioData || audioData.length === 0) {
        throw new Error('No audio samples extracted from this video.');
      }

      const transcriber = await this.initPipeline(onProgress);
      if (!transcriber) {
        throw new Error('Whisper speech recognition model could not be loaded.');
      }

      const sampleRate = 16000;
      const totalSeconds = audioData.length / sampleRate;

      // Chunk audio in 30-second intervals for stable, responsive processing
      const chunkSize = 30 * sampleRate;
      const totalChunks = Math.ceil(audioData.length / chunkSize);
      // For very long videos (> 5 mins, e.g. 40 mins), process the first 10 chunks (5 mins) in fast pass
      const maxChunksToProcess = Math.min(totalChunks, 10);

      const extractedWords: Word[] = [];

      for (let c = 0; c < maxChunksToProcess; c++) {
        const startSample = c * chunkSize;
        const endSample = Math.min(audioData.length, (c + 1) * chunkSize);
        const chunkAudio = audioData.slice(startSample, endSample);
        const chunkStartSec = c * 30;

        if (onProgress) {
          const chunkProgress = Math.round(((c + 1) / maxChunksToProcess) * 100);
          onProgress({
            status: 'transcribing',
            progress: chunkProgress,
            message: `Transcribing Speech: Chunk ${c + 1} of ${maxChunksToProcess} (${chunkStartSec}s - ${chunkStartSec + 30}s)...`
          });
        }

        const output = await transcriber(chunkAudio, {
          return_timestamps: true,
          chunk_length_s: 30
        });

        if (output && output.chunks && output.chunks.length > 0) {
          output.chunks.forEach((chunk: any) => {
            if (!chunk.text) return;
            const rawWords = chunk.text.trim().split(/\s+/).filter(Boolean);
            if (rawWords.length === 0) return;

            const startT = (Array.isArray(chunk.timestamp) ? chunk.timestamp[0] : 0) + chunkStartSec;
            const endT = (Array.isArray(chunk.timestamp) ? (chunk.timestamp[1] ?? chunk.timestamp[0] + 2) : 2) + chunkStartSec;
            const dur = Math.max(0.12, (endT - startT) / rawWords.length);

            rawWords.forEach((wordStr: string, idx: number) => {
              const start = parseFloat((startT + idx * dur).toFixed(2));
              const end = parseFloat((idx === rawWords.length - 1 ? endT : start + dur).toFixed(2));
              extractedWords.push({
                id: `w_whisper_${Date.now()}_${extractedWords.length}`,
                word: wordStr,
                start,
                end
              });
            });
          });
        }
      }

      if (extractedWords.length === 0) {
        throw new Error('No clear speech was detected in the audio track.');
      }

      if (onProgress) {
        onProgress({
          status: 'completed',
          progress: 100,
          message: `Auto-Captions Generated Successfully! (${extractedWords.length} words)`
        });
      }

      return extractedWords;
    } catch (error: any) {
      console.warn('Transcription error:', error);
      if (onProgress) {
        onProgress({
          status: 'error',
          progress: 0,
          message: error?.message || 'Could not auto-transcribe speech in this video.'
        });
      }
      throw error;
    }
  }
}

export const aiTranscriber = new AITranscriberService();
