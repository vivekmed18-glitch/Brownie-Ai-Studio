import { Word } from '../types/studio';

export type SupportedLanguageCode = 'es' | 'fr' | 'de' | 'hi' | 'ja' | 'pt';

export interface LanguageOption {
  code: SupportedLanguageCode;
  label: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'es', label: 'Spanish (Español)', flag: '🇪🇸' },
  { code: 'fr', label: 'French (Français)', flag: '🇫🇷' },
  { code: 'de', label: 'German (Deutsch)', flag: '🇩🇪' },
  { code: 'hi', label: 'Hindi (हिंदी)', flag: '🇮🇳' },
  { code: 'ja', label: 'Japanese (日本語)', flag: '🇯🇵' },
  { code: 'pt', label: 'Portuguese (Português)', flag: '🇧🇷' }
];

// Offline multi-language vocabulary dictionary
const DICTIONARY: Record<SupportedLanguageCode, Record<string, string>> = {
  es: {
    hello: 'hola', hi: 'hola', world: 'mundo', this: 'este', is: 'es', secret: 'secreto',
    ai: 'IA', tool: 'herramienta', how: 'cómo', why: 'por qué', what: 'qué',
    video: 'video', views: 'vistas', stop: 'para', keyframing: 'animar', captions: 'subtítulos',
    forever: 'siempre', today: 'hoy', model: 'modelo', models: 'modelos', test: 'prueba',
    cyber: 'ciber', hack: 'hackear', money: 'dinero', cash: 'efectivo', million: 'millón',
    reach: 'alcanzar', reached: 'alcanzó', cluster: 'grupo', data: 'datos', safety: 'seguridad'
  },
  fr: {
    hello: 'bonjour', hi: 'salut', world: 'monde', this: 'ce', is: 'est', secret: 'secret',
    ai: 'IA', tool: 'outil', how: 'comment', why: 'pourquoi', what: 'quoi',
    video: 'vidéo', views: 'vues', stop: 'arrête', keyframing: 'animer', captions: 'sous-titres',
    forever: 'toujours', today: "aujourd'hui", model: 'modèle', models: 'modèles', test: 'test',
    cyber: 'cyber', hack: 'pirater', money: 'argent', cash: 'cash', million: 'million',
    reach: 'atteindre', reached: 'atteint', cluster: 'cluster', data: 'données', safety: 'sécurité'
  },
  de: {
    hello: 'hallo', hi: 'hallo', world: 'welt', this: 'dies', is: 'ist', secret: 'geheimnis',
    ai: 'KI', tool: 'werkzeug', how: 'wie', why: 'warum', what: 'was',
    video: 'video', views: 'aufrufe', stop: 'stopp', keyframing: 'animieren', captions: 'untertitel',
    forever: 'immer', today: 'heute', model: 'modell', models: 'modelle', test: 'test',
    cyber: 'cyber', hack: 'hacken', money: 'geld', cash: 'bargeld', million: 'million',
    reach: 'erreichen', reached: 'erreichte', cluster: 'cluster', data: 'daten', safety: 'sicherheit'
  },
  hi: {
    hello: 'नमस्ते', hi: 'नमस्ते', world: 'दुनिया', this: 'यह', is: 'है', secret: 'रहस्य',
    ai: 'एआई', tool: 'उपकरण', how: 'कैसे', why: 'क्यों', what: 'क्या',
    video: 'वीडियो', views: 'व्यूज़', stop: 'रुको', keyframing: 'कीफ़्रेम', captions: 'कैप्शन',
    forever: 'हमेशा', today: 'आज', model: 'मॉडल', models: 'मॉडल', test: 'परीक्षण',
    cyber: 'साइबर', hack: 'हैक', money: 'पैसा', cash: 'नकदी', million: 'दस लाख',
    reach: 'पहुंच', reached: 'पहुंचा', cluster: 'क्लस्टर', data: 'डेटा', safety: 'सुरक्षा'
  },
  ja: {
    hello: 'こんにちは', hi: 'やあ', world: '世界', this: 'これ', is: 'は', secret: '秘密',
    ai: 'AI', tool: 'ツール', how: 'どうやって', why: 'なぜ', what: '何',
    video: '動画', views: '再生回数', stop: 'やめて', keyframing: 'アニメ', captions: '字幕',
    forever: '永遠に', today: '今日', model: 'モデル', models: 'モデル', test: 'テスト',
    cyber: 'サイバー', hack: 'ハック', money: 'お金', cash: '現金', million: '百万',
    reach: '到達', reached: '到達した', cluster: 'クラスター', data: 'データ', safety: '安全性'
  },
  pt: {
    hello: 'olá', hi: 'oi', world: 'mundo', this: 'este', is: 'é', secret: 'segredo',
    ai: 'IA', tool: 'ferramenta', how: 'como', why: 'por que', what: 'o que',
    video: 'vídeo', views: 'visualizações', stop: 'pare', keyframing: 'animar', captions: 'legendas',
    forever: 'sempre', today: 'hoje', model: 'modelo', models: 'modelos', test: 'teste',
    cyber: 'ciber', hack: 'hackear', money: 'dinheiro', cash: 'grana', million: 'milhão',
    reach: 'alcançar', reached: 'alcançou', cluster: 'cluster', data: 'dados', safety: 'segurança'
  }
};

/**
 * Translates a list of Word objects while strictly preserving
 * word-level start and end timestamps so video playback sync remains 100% intact.
 */
export function translateWordList(
  words: Word[],
  targetLang: SupportedLanguageCode
): Word[] {
  if (!words || words.length === 0) return [];

  const langDict = DICTIONARY[targetLang] || DICTIONARY['es'];

  return words.map(w => {
    const rawClean = w.word.toLowerCase().replace(/[^a-z0-9]/g, '');
    const isUppercase = w.word === w.word.toUpperCase() && w.word.length > 1;
    const isCapitalized = /^[A-Z][a-z]/.test(w.word);

    let translatedWord = langDict[rawClean] || w.word;

    // Preserve casing
    if (isUppercase) {
      translatedWord = translatedWord.toUpperCase();
    } else if (isCapitalized && translatedWord.length > 0) {
      translatedWord = translatedWord.charAt(0).toUpperCase() + translatedWord.slice(1);
    }

    // Preserve punctuation
    const lastChar = w.word[w.word.length - 1];
    if (['.', ',', '!', '?', ':'].includes(lastChar) && !translatedWord.endsWith(lastChar)) {
      translatedWord += lastChar;
    }

    return {
      ...w,
      word: translatedWord
    };
  });
}
