import localforage from 'localforage';
import type { Book, Translation, VocabularyItem, AppSettings } from '../types';

// Configure localforage instances
const booksStore = localforage.createInstance({
  name: 'bookino',
  storeName: 'books',
});

const translationsStore = localforage.createInstance({
  name: 'bookino',
  storeName: 'translations',
});

const vocabularyStore = localforage.createInstance({
  name: 'bookino',
  storeName: 'vocabulary',
});

const settingsStore = localforage.createInstance({
  name: 'bookino',
  storeName: 'settings',
});

// Books
export const saveBook = async (book: Book): Promise<void> => {
  try {
    // Validate book has content
    if (!book.content || book.content.trim().length === 0) {
      throw new Error('Book content is empty or invalid');
    }

    await booksStore.setItem(book.id, book);

    // Verify the book was saved correctly by reading it back
    const savedBook = await booksStore.getItem<Book>(book.id);
    if (!savedBook || !savedBook.content) {
      throw new Error('Book was not saved correctly - content verification failed');
    }
  } catch (error) {
    console.error('Error saving book:', error);
    if (error instanceof Error && error.message.includes('quota')) {
      throw new Error('Storage quota exceeded. Please delete some books to free up space.');
    }
    throw error;
  }
};

export const getBook = async (id: string): Promise<Book | null> => {
  return await booksStore.getItem<Book>(id);
};

export const getAllBooks = async (): Promise<Book[]> => {
  try {
    const books: Book[] = [];
    await booksStore.iterate<Book, void>((book) => {
      // Only include books with valid content
      if (book && book.content && book.content.trim().length > 0) {
        books.push(book);
      } else {
        console.warn(`Book ${book?.id} has no content and will be skipped`);
      }
    });
    return books.sort((a, b) => b.dateAdded - a.dateAdded);
  } catch (error) {
    console.error('Error retrieving books:', error);
    return [];
  }
};

export const deleteBook = async (id: string): Promise<void> => {
  await booksStore.removeItem(id);
  // Also delete related translations
  const translations = await getTranslationsByBook(id);
  for (const translation of translations) {
    await deleteTranslation(translation.id);
  }
};

export const updateBookProgress = async (
  id: string,
  progress: number,
  currentPosition?: number
): Promise<void> => {
  const book = await getBook(id);
  if (book) {
    book.progress = progress;
    book.currentPosition = currentPosition;
    book.lastRead = Date.now();
    await saveBook(book);
  }
};

// Translations
export const saveTranslation = async (translation: Translation): Promise<void> => {
  await translationsStore.setItem(translation.id, translation);
};

export const getTranslation = async (id: string): Promise<Translation | null> => {
  return await translationsStore.getItem<Translation>(id);
};

export const getTranslationsByBook = async (bookId: string): Promise<Translation[]> => {
  const translations: Translation[] = [];
  await translationsStore.iterate<Translation, void>((translation) => {
    if (translation.bookId === bookId) {
      translations.push(translation);
    }
  });
  return translations.sort((a, b) => a.position - b.position);
};

export const deleteTranslation = async (id: string): Promise<void> => {
  await translationsStore.removeItem(id);
};

export const clearAllTranslations = async (bookId: string): Promise<void> => {
  const translations = await getTranslationsByBook(bookId);
  for (const translation of translations) {
    await deleteTranslation(translation.id);
  }
};

// Vocabulary
export const saveVocabularyItem = async (item: VocabularyItem): Promise<void> => {
  await vocabularyStore.setItem(item.id, item);
};

export const getVocabularyItem = async (id: string): Promise<VocabularyItem | null> => {
  return await vocabularyStore.getItem<VocabularyItem>(id);
};

export const getAllVocabulary = async (): Promise<VocabularyItem[]> => {
  const items: VocabularyItem[] = [];
  await vocabularyStore.iterate<VocabularyItem, void>((item) => {
    items.push(item);
  });
  return items.sort((a, b) => b.dateAdded - a.dateAdded);
};

export const deleteVocabularyItem = async (id: string): Promise<void> => {
  await vocabularyStore.removeItem(id);
};

export const updateVocabularyReview = async (id: string): Promise<void> => {
  const item = await getVocabularyItem(id);
  if (item) {
    item.reviewCount += 1;
    item.lastReviewed = Date.now();
    await saveVocabularyItem(item);
  }
};

// Settings
export const saveSettings = async (settings: AppSettings): Promise<void> => {
  await settingsStore.setItem('appSettings', settings);
};

export const getSettings = async (): Promise<AppSettings | null> => {
  return await settingsStore.getItem<AppSettings>('appSettings');
};

export const getDefaultSettings = (): AppSettings => ({
  fontSize: 16,
  fontFamily: 'serif',
  lineHeight: 1.6,
  theme: 'light',
  showTranslations: true,
  geminiApiKey: '',
});
