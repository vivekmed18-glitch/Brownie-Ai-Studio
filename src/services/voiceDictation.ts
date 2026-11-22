import { Word } from '../types/studio';

export interface DictationCallback {
  onResult: (words: Word[]) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

class VoiceDictationService {
  private recognition: any = null;
  private isListening = false;
  private mediaStream: MediaStream | null = null;

  isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }

  async startDictation(callbacks: DictationCallback) {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      callbacks.onError('Web Speech API is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
      return;
    }

    if (this.isListening) return;

    // 1. Explicitly prompt user for microphone access if needed
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (permErr: any) {
      if (permErr.name === 'NotAllowedError' || permErr.name === 'PermissionDeniedError') {
        callbacks.onError('Microphone permission blocked. Please click the lock icon in your browser address bar and enable "Microphone".');
        return;
      }
      console.warn('Microphone permission check notice:', permErr);
    }

    // 2. Create fresh SpeechRecognition instance
    try {
      this.recognition = new SpeechRecognitionClass();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      let accumulatedWords: Word[] = [];

      this.recognition.onstart = () => {
        this.isListening = true;
      };

      this.recognition.onresult = (event: any) => {
        const results = event.results;
        const newWords: Word[] = [];
        let timeOffset = 0.2;

        for (let i = 0; i < results.length; i++) {
          const transcript = results[i][0]?.transcript?.trim();
          if (!transcript) continue;
          const rawTokens = transcript.split(/\s+/).filter(Boolean);

          rawTokens.forEach((token: string, idx: number) => {
            const duration = Math.max(0.25, Math.min(0.6, token.length * 0.05));
            const start = parseFloat(timeOffset.toFixed(2));
            const end = parseFloat((timeOffset + duration).toFixed(2));
            timeOffset += duration + 0.05;

            newWords.push({
              id: `w_dictation_${i}_${idx}_${Date.now()}`,
              word: token,
              start,
              end
            });
          });
        }

        if (newWords.length > 0) {
          accumulatedWords = newWords;
          callbacks.onResult(accumulatedWords);
        }
      };

      this.recognition.onerror = (event: any) => {
        const errType = event.error || 'speech-error';
        if (errType === 'not-allowed') {
          callbacks.onError('Microphone permission is blocked. Please allow microphone access in your browser.');
        } else if (errType === 'no-speech') {
          // Normal timeout if user hasn't spoken yet
        } else if (errType === 'network') {
          callbacks.onError('Network connection error while contacting speech services.');
        } else {
          callbacks.onError(`Speech recognition error: ${errType}`);
        }
        this.stopDictation();
      };

      this.recognition.onend = () => {
        this.stopDictation();
        callbacks.onEnd();
      };

      this.recognition.start();
    } catch (err: any) {
      callbacks.onError('Failed to start speech recognition: ' + (err.message || 'Unknown error'));
      this.stopDictation();
    }
  }

  stopDictation() {
    this.isListening = false;
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
      this.recognition = null;
    }
  }
}

export const voiceDictation = new VoiceDictationService();
