import { useRef, useEffect, useState, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { useTextSelection } from '../hooks/useTextSelection';
import { useTranslation } from '../hooks/useTranslation';
import { InlineTranslation } from './InlineTranslation';

export function BookReader() {
  const { currentBook, settings, translations, addTranslation } = useStore();
  const contentRef = useRef<HTMLDivElement>(null);
  const { selection, clearSelection } = useTextSelection(contentRef);
  const { translate, isTranslating, error } = useTranslation(settings.geminiApiKey);
  const [showTranslateButton, setShowTranslateButton] = useState(false);
  const [buttonPosition, setButtonPosition] = useState({ top: 0, left: 0 });

  // Handle text selection - show translate button
  useEffect(() => {
    if (selection && selection.rect) {
      setShowTranslateButton(true);
      setButtonPosition({
        top: selection.rect.bottom + window.scrollY + 5,
        left: selection.rect.left + window.scrollX,
      });
    } else {
      setShowTranslateButton(false);
    }
  }, [selection]);

  // Handle translation
  const handleTranslate = useCallback(async () => {
    if (!selection || !currentBook) return;

    if (!settings.geminiApiKey) {
      alert('Please set your Gemini API key in Settings first.');
      return;
    }

    try {
      const translation = await translate(
        selection.text,
        selection.context,
        currentBook.id
      );

      // Add translation to store (and IndexedDB)
      await addTranslation(translation);

      clearSelection();
      setShowTranslateButton(false);
    } catch (err) {
      console.error('Translation error:', err);
    }
  }, [selection, currentBook, settings.geminiApiKey, translate, addTranslation, clearSelection]);

  // Apply reader settings
  const readerStyles = {
    fontSize: `${settings.fontSize}px`,
    fontFamily: settings.fontFamily === 'serif' ? 'Georgia, serif' : 'Inter, sans-serif',
    lineHeight: settings.lineHeight,
  };

  const themeClasses = {
    light: 'bg-white text-gray-900',
    dark: 'bg-gray-900 text-gray-100',
    sepia: 'bg-amber-50 text-amber-900',
  };

  if (!currentBook) {
    return null;
  }

  return (
    <div className={`flex-1 overflow-y-auto ${themeClasses[settings.theme]}`}>
      <div className="max-w-4xl mx-auto px-8 py-12">
        {/* Book Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{currentBook.title}</h1>
          {currentBook.author && (
            <p className="text-lg text-gray-600 dark:text-gray-400">
              by {currentBook.author}
            </p>
          )}
        </div>

        {/* Book Content with Translations */}
        <div
          ref={contentRef}
          className="reader-content prose prose-lg max-w-none"
          style={readerStyles}
        >
          {currentBook.content.split('\n\n').map((paragraph, index) => {
            // Find translations for this paragraph
            const paragraphTranslations = translations.filter((t) =>
              paragraph.includes(t.originalText)
            );

            if (paragraphTranslations.length === 0 || !settings.showTranslations) {
              return (
                <p key={index} className="mb-4">
                  {paragraph}
                </p>
              );
            }

            // Render paragraph with inline translations
            return (
              <p key={index} className="mb-4">
                <InlineTranslation
                  text={paragraph}
                  translations={paragraphTranslations}
                />
              </p>
            );
          })}
        </div>

        {/* Translate Button */}
        {showTranslateButton && (
          <div
            className="fixed z-50"
            style={{
              top: `${buttonPosition.top}px`,
              left: `${buttonPosition.left}px`,
            }}
          >
            <button
              onClick={handleTranslate}
              disabled={isTranslating}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-600 disabled:bg-gray-400 transition-colors text-sm font-medium"
            >
              {isTranslating ? (
                <span className="flex items-center space-x-2">
                  <span className="animate-spin">⏳</span>
                  <span>Translating...</span>
                </span>
              ) : (
                '🌍 Translate to Farsi'
              )}
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg max-w-md">
            <p className="text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
