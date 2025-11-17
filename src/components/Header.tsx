import { useStore } from '../store/useStore';

export function Header() {
  const { currentBook, closeBook, toggleVocabulary, toggleSettings, isVocabularyOpen, isSettingsOpen } = useStore();

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Bookino
          </h1>
          {currentBook && (
            <div className="flex items-center space-x-3">
              <span className="text-gray-400">|</span>
              <div>
                <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {currentBook.title}
                </h2>
                {currentBook.author && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    by {currentBook.author}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {currentBook && (
            <>
              <button
                onClick={toggleVocabulary}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isVocabularyOpen
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
                title="Vocabulary List"
              >
                📚 Vocabulary
              </button>
            </>
          )}

          <button
            onClick={toggleSettings}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isSettingsOpen
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            }`}
            title="Settings"
          >
            ⚙️ Settings
          </button>

          {currentBook && (
            <button
              onClick={closeBook}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
              title="Close Book"
            >
              ✕ Close Book
            </button>
          )}
        </div>
      </div>

      {currentBook && currentBook.progress > 0 && (
        <div className="mt-3">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${currentBook.progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {currentBook.progress.toFixed(1)}% complete
          </p>
        </div>
      )}
    </header>
  );
}
