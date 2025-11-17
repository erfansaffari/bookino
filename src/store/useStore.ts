import { create } from 'zustand';
import type { Book, Translation, AppSettings } from '../types';
import {
  getAllBooks,
  saveBook,
  deleteBook as deleteBookFromStorage,
  getTranslationsByBook,
  saveTranslation,
  deleteTranslation,
  getSettings,
  saveSettings,
  getDefaultSettings,
} from '../services/storage';

interface AppState {
  // Books
  books: Book[];
  currentBook: Book | null;
  loadBooks: () => Promise<void>;
  addBook: (book: Book) => Promise<void>;
  selectBook: (bookId: string) => Promise<void>;
  deleteBook: (bookId: string) => Promise<void>;
  closeBook: () => void;

  // Translations
  translations: Translation[];
  loadTranslations: (bookId: string) => Promise<void>;
  addTranslation: (translation: Translation) => Promise<void>;
  removeTranslation: (translationId: string) => Promise<void>;

  // Settings
  settings: AppSettings;
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;

  // UI State
  isVocabularyOpen: boolean;
  isSettingsOpen: boolean;
  toggleVocabulary: () => void;
  toggleSettings: () => void;
  closeAllPanels: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  books: [],
  currentBook: null,
  translations: [],
  settings: getDefaultSettings(),
  isVocabularyOpen: false,
  isSettingsOpen: false,

  // Books actions
  loadBooks: async () => {
    const books = await getAllBooks();
    set({ books });
  },

  addBook: async (book: Book) => {
    await saveBook(book);
    set((state) => ({
      books: [book, ...state.books],
    }));
  },

  selectBook: async (bookId: string) => {
    const book = get().books.find((b) => b.id === bookId);
    if (book) {
      set({ currentBook: book });
      await get().loadTranslations(bookId);
    }
  },

  deleteBook: async (bookId: string) => {
    await deleteBookFromStorage(bookId);
    set((state) => ({
      books: state.books.filter((b) => b.id !== bookId),
      currentBook: state.currentBook?.id === bookId ? null : state.currentBook,
      translations: state.currentBook?.id === bookId ? [] : state.translations,
    }));
  },

  closeBook: () => {
    set({ currentBook: null, translations: [] });
  },

  // Translations actions
  loadTranslations: async (bookId: string) => {
    const translations = await getTranslationsByBook(bookId);
    set({ translations });
  },

  addTranslation: async (translation: Translation) => {
    await saveTranslation(translation);
    set((state) => ({
      translations: [...state.translations, translation],
    }));
  },

  removeTranslation: async (translationId: string) => {
    await deleteTranslation(translationId);
    set((state) => ({
      translations: state.translations.filter((t) => t.id !== translationId),
    }));
  },

  // Settings actions
  loadSettings: async () => {
    const settings = (await getSettings()) || getDefaultSettings();
    set({ settings });
  },

  updateSettings: async (newSettings: Partial<AppSettings>) => {
    const updatedSettings = { ...get().settings, ...newSettings };
    await saveSettings(updatedSettings);
    set({ settings: updatedSettings });
  },

  // UI actions
  toggleVocabulary: () => {
    set((state) => ({
      isVocabularyOpen: !state.isVocabularyOpen,
      isSettingsOpen: false,
    }));
  },

  toggleSettings: () => {
    set((state) => ({
      isSettingsOpen: !state.isSettingsOpen,
      isVocabularyOpen: false,
    }));
  },

  closeAllPanels: () => {
    set({
      isVocabularyOpen: false,
      isSettingsOpen: false,
    });
  },
}));
