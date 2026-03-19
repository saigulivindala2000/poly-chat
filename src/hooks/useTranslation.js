import { useState, useCallback } from 'react';
import { translateText, detectLanguage } from '../services/translationService';

/**
 * Custom hook for translation functionality
 * Provides translate and detect functions with loading state management
 */
export function useTranslation() {
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState(null);

  const translate = useCallback(async (text, sourceLang, targetLang) => {
    setIsTranslating(true);
    setError(null);

    try {
      const result = await translateText(text, sourceLang, targetLang);
      setIsTranslating(false);
      return result;
    } catch (err) {
      setError(err.message);
      setIsTranslating(false);
      return { translatedText: text, match: 0 };
    }
  }, []);

  const detect = useCallback(async (text) => {
    try {
      return await detectLanguage(text);
    } catch (err) {
      setError(err.message);
      return 'en';
    }
  }, []);

  return {
    translate,
    detect,
    isTranslating,
    error,
    clearError: () => setError(null),
  };
}
