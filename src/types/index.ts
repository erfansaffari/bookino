// Book types
export interface Book {
  id: string;
  title: string;
  author?: string;
  format: 'pdf' | 'epub' | 'docx' | 'txt';
  file: File | null;
  content: string;
  dateAdded: number;
  lastRead?: number;
  progress: number; // 0-100
  currentPosition?: number;
}

// Translation types
export interface Translation {
  id: string;
  bookId: string;
  originalText: string;
  translatedText: string;
  context: string;
  position: number;
  timestamp: number;
}

export interface TranslationCache {
  [key: string]: string; // hash -> translation
}

// Vocabulary types
export interface VocabularyItem {
  id: string;
  english: string;
  farsi: string;
  context: string;
  bookId: string;
  bookTitle: string;
  difficulty: 'مبتدی' | 'متوسط' | 'پیشرفته';
  dateAdded: number;
  reviewCount: number;
  lastReviewed?: number;
}

// Settings types
export interface ReaderSettings {
  fontSize: number; // 14-24px
  fontFamily: 'serif' | 'sans-serif';
  lineHeight: number; // 1.4-2.0
  theme: 'light' | 'dark' | 'sepia';
  showTranslations: boolean;
}

export interface AppSettings extends ReaderSettings {
  geminiApiKey: string;
}

// Reading statistics
export interface ReadingStats {
  totalBooksRead: number;
  totalTimeReading: number; // in minutes
  totalWordsTranslated: number;
  vocabularySize: number;
  booksInProgress: number;
}

// Gemini API types
export interface GeminiRequest {
  contents: {
    parts: {
      text: string;
    }[];
  }[];
}

export interface GeminiResponse {
  candidates: {
    content: {
      parts: {
        text: string;
      }[];
    };
  }[];
}

// UI State types
export interface SelectionInfo {
  text: string;
  context: string;
  range: Range | null;
  rect: DOMRect | null;
}
