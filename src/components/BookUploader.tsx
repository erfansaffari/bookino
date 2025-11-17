import { useState, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { parseBook, isValidBookFormat } from '../services/bookParser';
import type { Book } from '../types';

export function BookUploader() {
  const { addBook, selectBook, books } = useStore();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      if (!isValidBookFormat(file)) {
        setError('Invalid file format. Supported formats: PDF, EPUB, DOCX, TXT');
        return;
      }

      setIsUploading(true);

      try {
        const parsed = await parseBook(file);

        // Validate that the book has actual content
        if (!parsed.content || parsed.content.trim().length === 0) {
          throw new Error('The book file appears to be empty or could not be read. Please try a different file.');
        }

        // Validate content has reasonable length
        if (parsed.content.trim().length < 100) {
          throw new Error('The book content seems too short. Please ensure the file contains readable text.');
        }

        const book: Book = {
          id: `book_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          title: parsed.title,
          author: parsed.author,
          format: file.name.split('.').pop()?.toLowerCase() as Book['format'],
          file: null, // We don't store the file, just the content
          content: parsed.content,
          dateAdded: Date.now(),
          progress: 0,
        };

        console.log(`Uploading book: ${book.title} (${book.content.length} characters)`);

        await addBook(book);
        await selectBook(book.id);
      } catch (err) {
        console.error('Book upload error:', err);
        setError(err instanceof Error ? err.message : 'Failed to upload book');
      } finally {
        setIsUploading(false);
      }
    },
    [addBook, selectBook]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleBookSelect = useCallback(
    (bookId: string) => {
      selectBook(bookId);
    },
    [selectBook]
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-2xl w-full space-y-8">
        {/* Upload Area */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
          }`}
        >
          {isUploading ? (
            <div className="space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto" />
              <p className="text-gray-600 dark:text-gray-400">Processing book...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-6xl">📖</div>
              <div>
                <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                  Drop your book here
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  or click to browse
                </p>
              </div>
              <div className="text-xs text-gray-400 dark:text-gray-500">
                Supported formats: PDF, EPUB, DOCX, TXT
              </div>
              <input
                type="file"
                onChange={handleFileInput}
                accept=".pdf,.epub,.docx,.txt"
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-block px-6 py-3 bg-blue-500 text-white rounded-lg cursor-pointer hover:bg-blue-600 transition-colors"
              >
                Choose File
              </label>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Recent Books */}
        {books.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Your Books
            </h2>
            <div className="grid gap-3">
              {books.slice(0, 10).map((book) => (
                <button
                  key={book.id}
                  onClick={() => handleBookSelect(book.id)}
                  className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {book.title}
                    </h3>
                    {book.author && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        by {book.author}
                      </p>
                    )}
                    <div className="flex items-center space-x-3 mt-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        {book.format}
                      </span>
                      {book.progress > 0 && (
                        <span className="text-xs text-blue-500">
                          {book.progress.toFixed(0)}% complete
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-gray-400">→</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
