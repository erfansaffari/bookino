import { useState, useCallback } from 'react';
import { useVocabulary } from '../hooks/useVocabulary';
import type { VocabularyItem } from '../types';

interface FlashcardViewProps {
  vocabulary: VocabularyItem[];
}

export function FlashcardView({ vocabulary }: FlashcardViewProps) {
  const { reviewWord } = useVocabulary();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = vocabulary[currentIndex];

  const handleNext = useCallback(() => {
    if (currentIndex < vocabulary.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);

      // Mark as reviewed
      if (currentCard) {
        reviewWord(currentCard.id);
      }
    }
  }, [currentIndex, vocabulary.length, currentCard, reviewWord]);

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  const handleFlip = useCallback(() => {
    setIsFlipped(!isFlipped);
  }, [isFlipped]);

  const handleKeyPress = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevious();
      }
    },
    [handleFlip, handleNext, handlePrevious]
  );

  // Add keyboard listeners
  useState(() => {
    window.addEventListener('keydown', handleKeyPress as any);
    return () => window.removeEventListener('keydown', handleKeyPress as any);
  });

  if (vocabulary.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500 dark:text-gray-400">
          No vocabulary items to practice
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center flex-1 p-8 bg-gray-50 dark:bg-gray-900">
      {/* Progress */}
      <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Card {currentIndex + 1} of {vocabulary.length}
      </div>

      {/* Flashcard */}
      <div
        onClick={handleFlip}
        className="w-full max-w-md h-64 cursor-pointer perspective-1000"
      >
        <div
          className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0)',
          }}
        >
          {/* Front (English) */}
          <div
            className="absolute w-full h-full flex flex-col items-center justify-center p-8 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-xl shadow-lg backface-hidden"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div className="text-3xl font-bold text-gray-900 dark:text-white text-center">
              {currentCard.english}
            </div>
            <div className="text-sm text-gray-400 mt-4">Click to reveal translation</div>
          </div>

          {/* Back (Farsi) */}
          <div
            className="absolute w-full h-full flex flex-col items-center justify-center p-8 bg-blue-500 text-white rounded-xl shadow-lg backface-hidden"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <div
              className="text-3xl font-bold text-center font-farsi"
              dir="rtl"
            >
              {currentCard.farsi}
            </div>
            <div className="text-sm mt-4 opacity-90">
              {currentCard.difficulty}
            </div>
            {currentCard.context && (
              <div className="text-sm mt-4 text-center italic opacity-75 max-w-sm line-clamp-3">
                "{currentCard.context}"
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center space-x-4 mt-8">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600"
        >
          ← Previous
        </button>

        <button
          onClick={handleFlip}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          {isFlipped ? 'Flip Back' : 'Reveal'}
        </button>

        <button
          onClick={handleNext}
          disabled={currentIndex === vocabulary.length - 1}
          className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 dark:hover:bg-gray-600"
        >
          Next →
        </button>
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="text-xs text-gray-400 dark:text-gray-500 mt-4">
        Use ← → to navigate, Space/Enter to flip
      </div>
    </div>
  );
}
