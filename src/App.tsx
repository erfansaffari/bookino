import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Header } from './components/Header';
import { BookUploader } from './components/BookUploader';
import { BookReader } from './components/BookReader';
import { VocabularyPanel } from './components/VocabularyPanel';
import { SettingsPanel } from './components/SettingsPanel';

function App() {
  const {
    currentBook,
    loadBooks,
    loadSettings,
    isVocabularyOpen,
    isSettingsOpen,
    closeAllPanels,
  } = useStore();

  // Load data on mount
  useEffect(() => {
    loadBooks();
    loadSettings();
  }, [loadBooks, loadSettings]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Toggle translations with 't' key
      if (e.key === 't' && currentBook) {
        const { settings, updateSettings } = useStore.getState();
        updateSettings({ showTranslations: !settings.showTranslations });
      }

      // Close panels with Escape
      if (e.key === 'Escape') {
        closeAllPanels();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentBook, closeAllPanels]);

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden">
          {currentBook ? <BookReader /> : <BookUploader />}
        </div>

        {/* Right Sidebar - Vocabulary */}
        {isVocabularyOpen && (
          <div className="w-96 border-l border-gray-200 dark:border-gray-700 overflow-hidden">
            <VocabularyPanel />
          </div>
        )}

        {/* Right Sidebar - Settings */}
        {isSettingsOpen && (
          <div className="w-96 border-l border-gray-200 dark:border-gray-700 overflow-hidden">
            <SettingsPanel />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
