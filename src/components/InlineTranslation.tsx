import React, { useCallback } from 'react';
import { useStore } from '../store/useStore';
import { useVocabulary } from '../hooks/useVocabulary';
import type { Translation } from '../types';

interface InlineTranslationProps {
  text: string;
  translations: Translation[];
}

export function InlineTranslation({ text, translations }: InlineTranslationProps) {
  const { removeTranslation, currentBook } = useStore();
  const { addWord } = useVocabulary();

  const handleRemoveTranslation = useCallback(
    (translationId: string) => {
      removeTranslation(translationId);
    },
    [removeTranslation]
  );

  const handleSaveToVocabulary = useCallback(
    async (translation: Translation) => {
      if (!currentBook) return;

      await addWord({
        english: translation.originalText,
        farsi: translation.translatedText,
        context: translation.context,
        bookId: currentBook.id,
        bookTitle: currentBook.title,
        difficulty: 'متوسط', // Default to medium difficulty
      });

      alert('Added to vocabulary!');
    },
    [addWord, currentBook]
  );

  if (translations.length === 0) {
    return <>{text}</>;
  }

  // Build a map of text positions to translations
  const translationMap = new Map<number, Translation>();
  translations.forEach((translation) => {
    const index = text.indexOf(translation.originalText);
    if (index !== -1) {
      translationMap.set(index, translation);
    }
  });

  // Sort by position
  const sortedPositions = Array.from(translationMap.keys()).sort((a, b) => a - b);

  // Build the JSX with inline translations
  const elements: React.ReactElement[] = [];
  let currentIndex = 0;

  sortedPositions.forEach((position, idx) => {
    const translation = translationMap.get(position)!;

    // Add text before the translation
    if (position > currentIndex) {
      elements.push(
        <span key={`text-${idx}`}>{text.substring(currentIndex, position)}</span>
      );
    }

    // Add the translated text with inline translation
    const originalText = translation.originalText;
    const endPosition = position + originalText.length;

    elements.push(
      <span key={`translation-${translation.id}`} className="translation-wrapper">
        <span className="font-medium text-gray-900 dark:text-gray-100">
          {originalText}
        </span>
        <span className="inline-translation">
          {translation.translatedText}
          <button
            onClick={() => handleRemoveTranslation(translation.id)}
            className="remove-translation-btn"
            title="Remove translation"
          >
            ✕
          </button>
          <button
            onClick={() => handleSaveToVocabulary(translation)}
            className="ml-2 text-blue-500 hover:text-blue-600 cursor-pointer text-xs"
            title="Save to vocabulary"
          >
            💾
          </button>
        </span>
      </span>
    );

    currentIndex = endPosition;
  });

  // Add remaining text
  if (currentIndex < text.length) {
    elements.push(
      <span key="text-end">{text.substring(currentIndex)}</span>
    );
  }

  return <>{elements}</>;
}
