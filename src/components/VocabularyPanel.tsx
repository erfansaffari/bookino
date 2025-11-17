import { useState, useMemo } from 'react';
import { useVocabulary } from '../hooks/useVocabulary';
import { FlashcardView } from './FlashcardView';
import type { VocabularyItem } from '../types';

export function VocabularyPanel() {
  const { vocabulary, removeWord, exportToCSV, searchVocabulary } = useVocabulary();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [showFlashcards, setShowFlashcards] = useState(false);

  const filteredVocabulary = useMemo(() => {
    let filtered = searchQuery ? searchVocabulary(searchQuery) : vocabulary;

    if (filterDifficulty !== 'all') {
      filtered = filtered.filter((item) => item.difficulty === filterDifficulty);
    }

    return filtered;
  }, [vocabulary, searchQuery, filterDifficulty, searchVocabulary]);

  const handleExport = () => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookino-vocabulary-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (showFlashcards) {
    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setShowFlashcards(false)}
            className="text-blue-500 hover:text-blue-600 text-sm font-medium"
          >
            ← Back to List
          </button>
        </div>
        <FlashcardView vocabulary={filteredVocabulary} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Vocabulary List
        </h2>

        {/* Search */}
        <input
          type="text"
          placeholder="Search words..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />

        {/* Filters */}
        <div className="flex items-center space-x-2 mt-3">
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
          >
            <option value="all">All Levels</option>
            <option value="مبتدی">مبتدی</option>
            <option value="متوسط">متوسط</option>
            <option value="پیشرفته">پیشرفته</option>
          </select>

          <button
            onClick={() => setShowFlashcards(true)}
            disabled={filteredVocabulary.length === 0}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 disabled:bg-gray-400"
          >
            🎴 Flashcards
          </button>

          <button
            onClick={handleExport}
            disabled={vocabulary.length === 0}
            className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:bg-gray-400"
          >
            📥 Export CSV
          </button>
        </div>

        <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          {filteredVocabulary.length} word{filteredVocabulary.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Vocabulary List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredVocabulary.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            {searchQuery || filterDifficulty !== 'all'
              ? 'No words match your search'
              : 'No saved words yet. Start reading and save words to build your vocabulary!'}
          </div>
        ) : (
          filteredVocabulary.map((item) => (
            <VocabularyCard key={item.id} item={item} onRemove={removeWord} />
          ))
        )}
      </div>
    </div>
  );
}

interface VocabularyCardProps {
  item: VocabularyItem;
  onRemove: (id: string) => void;
}

function VocabularyCard({ item, onRemove }: VocabularyCardProps) {
  const [showContext, setShowContext] = useState(false);

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-gray-900 dark:text-white">
              {item.english}
            </span>
            <span className="px-2 py-0.5 text-xs rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
              {item.difficulty}
            </span>
          </div>
          <div
            className="text-gray-600 dark:text-gray-300 mb-2 font-farsi"
            dir="rtl"
          >
            {item.farsi}
          </div>
          {showContext && (
            <div className="text-sm text-gray-500 dark:text-gray-400 italic mt-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
              "{item.context}"
            </div>
          )}
          <div className="flex items-center space-x-3 mt-2">
            <button
              onClick={() => setShowContext(!showContext)}
              className="text-xs text-blue-500 hover:text-blue-600"
            >
              {showContext ? 'Hide' : 'Show'} Context
            </button>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {item.bookTitle}
            </span>
            {item.reviewCount > 0 && (
              <>
                <span className="text-xs text-gray-400">•</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Reviewed {item.reviewCount}×
                </span>
              </>
            )}
          </div>
        </div>
        <button
          onClick={() => onRemove(item.id)}
          className="text-gray-400 hover:text-red-500 ml-2"
          title="Remove word"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
