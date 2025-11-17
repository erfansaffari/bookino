import type { GeminiRequest, GeminiResponse } from '../types';

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

export class GeminiAPIError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'GeminiAPIError';
    this.statusCode = statusCode;
  }
}

/**
 * Translate text to Farsi using Gemini AI
 * @param selectedText - The text to translate
 * @param context - Surrounding paragraph for context
 * @param apiKey - User's Gemini API key
 * @returns Farsi translation
 */
export async function translateWithGemini(
  selectedText: string,
  context: string,
  apiKey: string
): Promise<string> {
  if (!apiKey) {
    throw new GeminiAPIError('Gemini API key is required. Please set it in Settings.');
  }

  if (!selectedText || !selectedText.trim()) {
    throw new GeminiAPIError('No text selected for translation');
  }

  const prompt = `You are a translation assistant for English learners who speak Farsi (Persian). Translate the following English text to Farsi, considering the context provided. Provide a natural, context-aware translation that captures the meaning and nuance.

Selected text: "${selectedText}"
Context: "${context}"

Provide ONLY the Farsi translation, nothing else. Do not include explanations, transliterations, or the original English text.`;

  const requestBody: GeminiRequest = {
    contents: [
      {
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],
  };

  try {
    const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new GeminiAPIError(
          'Invalid API key. Please check your Gemini API key in Settings.',
          response.status
        );
      }
      if (response.status === 429) {
        throw new GeminiAPIError(
          'Rate limit exceeded. Please try again in a moment.',
          response.status
        );
      }
      throw new GeminiAPIError(
        `Translation failed: ${response.statusText}`,
        response.status
      );
    }

    const data: GeminiResponse = await response.json();

    if (!data.candidates || !data.candidates[0]?.content?.parts[0]?.text) {
      throw new GeminiAPIError('Invalid response from Gemini API');
    }

    const translation = data.candidates[0].content.parts[0].text.trim();
    return translation;
  } catch (error) {
    if (error instanceof GeminiAPIError) {
      throw error;
    }
    if (error instanceof Error) {
      throw new GeminiAPIError(`Network error: ${error.message}`);
    }
    throw new GeminiAPIError('An unexpected error occurred during translation');
  }
}

export interface ApiKeyValidationResult {
  isValid: boolean;
  error?: string;
  errorType?: 'invalid_key' | 'network_error' | 'rate_limit' | 'server_error' | 'unknown';
}

/**
 * Validate Gemini API key with detailed error reporting
 * @param apiKey - API key to validate
 * @returns Validation result with detailed error information
 */
export async function validateApiKey(apiKey: string): Promise<ApiKeyValidationResult> {
  try {
    await translateWithGemini('Hello', 'Hello world', apiKey);
    return { isValid: true };
  } catch (error) {
    if (error instanceof GeminiAPIError) {
      // Check for specific error types based on status code
      if (error.statusCode === 401 || error.statusCode === 403) {
        return {
          isValid: false,
          error: 'Invalid API key. Please check your key and try again.',
          errorType: 'invalid_key',
        };
      }
      if (error.statusCode === 429) {
        return {
          isValid: false,
          error: 'Rate limit exceeded. Please wait a moment and try again.',
          errorType: 'rate_limit',
        };
      }
      if (error.statusCode && error.statusCode >= 500) {
        return {
          isValid: false,
          error: 'Gemini API service is temporarily unavailable. Please try again later.',
          errorType: 'server_error',
        };
      }
      // Check if it's a network error
      if (error.message.includes('Network error')) {
        return {
          isValid: false,
          error: 'Network connection failed. Please check your internet connection and try again.',
          errorType: 'network_error',
        };
      }
    }

    // Generic error fallback
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Failed to validate API key. Please try again.',
      errorType: 'unknown',
    };
  }
}
