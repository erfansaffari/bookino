import { useState, useCallback } from 'react';
import { translateWithGemini, GeminiAPIError } from '../services/geminiAPI';
import { translationCache } from '../services/translationCache';
import type { Translation } from '../types';

interface UseTranslationResult {
  translate: (text: string, context: string, bookId: string) => Promise<Translation>;
  isTranslating: boolean;
  error: string | null;
  clearError: () => void;
}

/**
 * Custom hook for translation functionality
 * @param apiKey - Gemini API key
 * @returns Translation functions and state
 */
export function useTranslation(apiKey: string): UseTranslationResult {
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const translate = useCallback(
    async (text: string, context: string, bookId: string): Promise<Translation> => {
      setIsTranslating(true);
      setError(null);

      try {
        // Check cache first
        const cached = translationCache.get(text, context);

        let translatedText: string;

        if (cached) {
          translatedText = cached;
        } else {
          // Call Gemini API
          translatedText = await translateWithGemini(text, context, apiKey);

          // Cache the result
          translationCache.set(text, context, translatedText);
        }

        // Create translation object
        const translation: Translation = {
          id: `trans_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          bookId,
          originalText: text,
          translatedText,
          context,
          position: 0, // Will be set by the component
          timestamp: Date.now(),
        };

        return translation;
      } catch (err) {
        const errorMessage =
          err instanceof GeminiAPIError
            ? err.message
            : 'An unexpected error occurred during translation';
        setError(errorMessage);
        throw err;
      } finally {
        setIsTranslating(false);
      }
    },
    [apiKey]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    translate,
    isTranslating,
    error,
    clearError,
  };
}
