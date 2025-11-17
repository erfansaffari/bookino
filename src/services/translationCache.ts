import type { TranslationCache } from '../types';

/**
 * Generate a simple hash for caching translations
 * @param text - Selected text
 * @param context - Context text
 * @returns Hash string
 */
function generateHash(text: string, context: string): string {
  const combined = `${text.toLowerCase().trim()}::${context.toLowerCase().trim()}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(36);
}

class TranslationCacheService {
  private cache: TranslationCache = {};
  private readonly STORAGE_KEY = 'bookino_translation_cache';
  private readonly MAX_CACHE_SIZE = 1000; // Maximum number of cached translations

  constructor() {
    this.loadFromStorage();
  }

  /**
   * Load cache from localStorage
   */
  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.cache = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load translation cache:', error);
      this.cache = {};
    }
  }

  /**
   * Save cache to localStorage
   */
  private saveToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.cache));
    } catch (error) {
      console.error('Failed to save translation cache:', error);
    }
  }

  /**
   * Get a cached translation
   * @param text - Selected text
   * @param context - Context text
   * @returns Cached translation or null
   */
  get(text: string, context: string): string | null {
    const hash = generateHash(text, context);
    return this.cache[hash] || null;
  }

  /**
   * Set a translation in cache
   * @param text - Selected text
   * @param context - Context text
   * @param translation - Farsi translation
   */
  set(text: string, context: string, translation: string): void {
    const hash = generateHash(text, context);
    this.cache[hash] = translation;

    // Implement simple LRU: if cache is too large, remove oldest entries
    const keys = Object.keys(this.cache);
    if (keys.length > this.MAX_CACHE_SIZE) {
      const keysToRemove = keys.slice(0, keys.length - this.MAX_CACHE_SIZE);
      keysToRemove.forEach((key) => delete this.cache[key]);
    }

    this.saveToStorage();
  }

  /**
   * Check if a translation is cached
   * @param text - Selected text
   * @param context - Context text
   * @returns true if cached, false otherwise
   */
  has(text: string, context: string): boolean {
    const hash = generateHash(text, context);
    return hash in this.cache;
  }

  /**
   * Clear all cached translations
   */
  clear(): void {
    this.cache = {};
    this.saveToStorage();
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; maxSize: number } {
    return {
      size: Object.keys(this.cache).length,
      maxSize: this.MAX_CACHE_SIZE,
    };
  }
}

// Export singleton instance
export const translationCache = new TranslationCacheService();
