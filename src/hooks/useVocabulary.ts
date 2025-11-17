import { useState, useEffect, useCallback } from 'react';
import {
  getAllVocabulary,
  saveVocabularyItem,
  deleteVocabularyItem,
  updateVocabularyReview,
} from '../services/storage';
import type { VocabularyItem } from '../types';

interface UseVocabularyResult {
  vocabulary: VocabularyItem[];
  addWord: (word: Omit<VocabularyItem, 'id' | 'dateAdded' | 'reviewCount'>) => Promise<void>;
  removeWord: (id: string) => Promise<void>;
  reviewWord: (id: string) => Promise<void>;
  searchVocabulary: (query: string) => VocabularyItem[];
  exportToCSV: () => string;
  isLoading: boolean;
}

/**
 * Custom hook for vocabulary management
 */
export function useVocabulary(): UseVocabularyResult {
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load vocabulary on mount
  useEffect(() => {
    loadVocabulary();
  }, []);

  const loadVocabulary = async () => {
    setIsLoading(true);
    try {
      const items = await getAllVocabulary();
      setVocabulary(items);
    } catch (error) {
      console.error('Failed to load vocabulary:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addWord = useCallback(
    async (word: Omit<VocabularyItem, 'id' | 'dateAdded' | 'reviewCount'>) => {
      const newWord: VocabularyItem = {
        ...word,
        id: `vocab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        dateAdded: Date.now(),
        reviewCount: 0,
      };

      await saveVocabularyItem(newWord);
      setVocabulary((prev) => [newWord, ...prev]);
    },
    []
  );

  const removeWord = useCallback(async (id: string) => {
    await deleteVocabularyItem(id);
    setVocabulary((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const reviewWord = useCallback(async (id: string) => {
    await updateVocabularyReview(id);
    setVocabulary((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              reviewCount: item.reviewCount + 1,
              lastReviewed: Date.now(),
            }
          : item
      )
    );
  }, []);

  const searchVocabulary = useCallback(
    (query: string): VocabularyItem[] => {
      if (!query.trim()) {
        return vocabulary;
      }

      const lowerQuery = query.toLowerCase();
      return vocabulary.filter(
        (item) =>
          item.english.toLowerCase().includes(lowerQuery) ||
          item.farsi.includes(query) ||
          item.context.toLowerCase().includes(lowerQuery)
      );
    },
    [vocabulary]
  );

  const exportToCSV = useCallback((): string => {
    const headers = ['English', 'Farsi', 'Context', 'Difficulty', 'Date Added', 'Review Count'];
    const rows = vocabulary.map((item) => [
      item.english,
      item.farsi,
      item.context,
      item.difficulty,
      new Date(item.dateAdded).toLocaleDateString(),
      item.reviewCount.toString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    return csvContent;
  }, [vocabulary]);

  return {
    vocabulary,
    addWord,
    removeWord,
    reviewWord,
    searchVocabulary,
    exportToCSV,
    isLoading,
  };
}
