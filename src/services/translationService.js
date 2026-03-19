// Translation Service using MyMemory Translation API (free, no API key required)
// Supports 10+ languages with automatic language detection

const MYMEMORY_API = 'https://api.mymemory.translated.net/get';

// Supported languages with metadata
export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'zh', name: 'Mandarin', nativeName: '中文', flag: '🇨🇳' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇧🇷' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
];

/**
 * Translate text from source language to target language
 * @param {string} text - Text to translate
 * @param {string} sourceLang - Source language code (e.g., 'en')
 * @param {string} targetLang - Target language code (e.g., 'hi')
 * @returns {Promise<{translatedText: string, match: number}>}
 */
export async function translateText(text, sourceLang, targetLang) {
  if (!text || !text.trim()) {
    return { translatedText: '', match: 1 };
  }

  // If source and target are the same, return original text
  if (sourceLang === targetLang) {
    return { translatedText: text, match: 1 };
  }

  try {
    const langPair = `${sourceLang}|${targetLang}`;
    const url = `${MYMEMORY_API}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langPair)}`;

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Translation API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.responseStatus === 200 && data.responseData) {
      return {
        translatedText: data.responseData.translatedText,
        match: data.responseData.match || 0.85,
      };
    } else {
      throw new Error(data.responseDetails || 'Translation failed');
    }
  } catch (error) {
    console.error('Translation error:', error);
    // Fallback: return original text with low confidence
    return {
      translatedText: `[Translation unavailable] ${text}`,
      match: 0,
    };
  }
}

/**
 * Detect the language of the given text
 * Uses a heuristic approach based on character ranges + API detection
 * @param {string} text - Text to detect language for
 * @returns {Promise<string>} - Detected language code
 */
export async function detectLanguage(text) {
  if (!text || !text.trim()) return 'en';

  // Character range-based detection for fast, offline detection
  const charDetection = detectByCharacterRange(text);
  if (charDetection) return charDetection;

  // Fallback to API-based detection
  try {
    const url = `${MYMEMORY_API}?q=${encodeURIComponent(text)}&langpair=autodetect|en`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.responseData && data.responseData.detectedLanguage) {
      return data.responseData.detectedLanguage;
    }
  } catch (error) {
    console.error('Language detection error:', error);
  }

  return 'en'; // Default to English
}

/**
 * Detect language based on character ranges (fast, no API needed)
 */
function detectByCharacterRange(text) {
  const cleaned = text.replace(/[\s\d\p{P}]/gu, '');
  if (!cleaned) return null;

  // Hindi/Devanagari
  if (/[\u0900-\u097F]/.test(cleaned)) return 'hi';
  // Telugu
  if (/[\u0C00-\u0C7F]/.test(cleaned)) return 'te';
  // Tamil
  if (/[\u0B80-\u0BFF]/.test(cleaned)) return 'ta';
  // Arabic
  if (/[\u0600-\u06FF]/.test(cleaned)) return 'ar';
  // Chinese
  if (/[\u4E00-\u9FFF]/.test(cleaned)) return 'zh';
  // Japanese (Hiragana + Katakana)
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(cleaned)) return 'ja';
  // Korean
  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(cleaned)) return 'ko';
  // Russian/Cyrillic
  if (/[\u0400-\u04FF]/.test(cleaned)) return 'ru';

  return null; // Can't determine from characters alone
}

/**
 * Get language name from code
 */
export function getLanguageName(code) {
  const lang = LANGUAGES.find(l => l.code === code);
  return lang ? lang.name : code;
}

/**
 * Get language flag from code
 */
export function getLanguageFlag(code) {
  const lang = LANGUAGES.find(l => l.code === code);
  return lang ? lang.flag : '🌐';
}
