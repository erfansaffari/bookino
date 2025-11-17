# Bookino - AI-Powered Reading App for English Learners

Bookino is a web-based reading application designed for English learners (specifically Farsi speakers) featuring AI-powered inline translations using Google Gemini AI.

![Bookino](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4-blue)

## Features

### Core Features

- **Multi-Format Book Support**: Upload and read PDF, EPUB, DOCX, and TXT files
- **AI-Powered Inline Translation**:
  - Select any English text and get instant Farsi translations
  - Translations appear directly below the selected text (not in popups)
  - Context-aware translations using Google Gemini AI
  - Automatic translation caching to reduce API calls
- **Vocabulary Building**:
  - Save words from translations to your personal vocabulary list
  - Difficulty levels (مبتدی، متوسط، پیشرفته)
  - Flashcard mode for practice
  - Export vocabulary to CSV
- **Customizable Reading Experience**:
  - Adjustable font size (14-24px)
  - Font family options (Serif/Sans-serif)
  - Multiple themes (Light/Dark/Sepia)
  - Adjustable line height
  - Reading progress tracking
- **Keyboard Shortcuts**:
  - `t` - Toggle translations on/off
  - `Esc` - Close sidebar panels
  - `←` `→` - Navigate flashcards
  - `Space/Enter` - Flip flashcard

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS v4
- **File Parsing**:
  - PDF.js for PDF files
  - EPUB.js for EPUB files
  - Mammoth.js for DOCX files
- **AI Translation**: Google Gemini API (gemini-pro model)
- **Storage**:
  - IndexedDB (via localforage) for books, translations, and vocabulary
  - LocalStorage for settings and translation cache
- **State Management**: Zustand
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Google Gemini API key (get it from [Google AI Studio](https://makersuite.google.com/app/apikey))

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/bookino.git
   cd bookino
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Setting Up Gemini API

1. Get your free Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Open Bookino and click the **Settings** button in the header
3. Paste your API key in the "Gemini API Key" field
4. Click "Save & Validate" to verify your key

**Important**: Your API key is stored locally in your browser and never sent to any server except Google's Gemini API.

## Usage Guide

### Uploading a Book

1. On the home screen, drag and drop a book file (PDF, EPUB, DOCX, or TXT)
2. Or click "Choose File" to select a file from your computer
3. The book will be processed and opened automatically

### Translating Text

1. Select any English text in the book
2. Click the "Translate to Farsi" button that appears
3. The translation will appear directly below the selected text
4. Click the **×** button to remove a translation
5. Click the **💾** button to save the word to your vocabulary

### Managing Vocabulary

1. Click **Vocabulary** in the header to open your word list
2. Search for specific words using the search bar
3. Filter by difficulty level (مبتدی، متوسط، پیشرفته)
4. Click **Flashcards** to practice with flashcard mode
5. Click **Export CSV** to download your vocabulary list

### Customizing Reading Settings

1. Click **Settings** in the header
2. Adjust:
   - Font size and family
   - Line height
   - Theme (Light/Dark/Sepia)
   - Show/Hide translations toggle

## Project Structure

```
bookino/
├── src/
│   ├── components/         # React components
│   │   ├── BookUploader.tsx
│   │   ├── BookReader.tsx
│   │   ├── InlineTranslation.tsx
│   │   ├── VocabularyPanel.tsx
│   │   ├── SettingsPanel.tsx
│   │   ├── FlashcardView.tsx
│   │   └── Header.tsx
│   ├── services/           # Business logic services
│   │   ├── geminiAPI.ts    # Gemini AI integration
│   │   ├── bookParser.ts   # Book file parsing
│   │   ├── translationCache.ts
│   │   └── storage.ts      # IndexedDB operations
│   ├── hooks/              # Custom React hooks
│   │   ├── useTextSelection.ts
│   │   ├── useTranslation.ts
│   │   └── useVocabulary.ts
│   ├── store/              # Zustand state management
│   │   └── useStore.ts
│   ├── types/              # TypeScript types
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory. You can serve them with any static file server.

## Features in Detail

### Inline Translation System

The inline translation system is the core feature of Bookino:

1. **Text Selection Detection**: Uses `window.getSelection()` to capture user selections
2. **Context Extraction**: Automatically extracts surrounding text for context-aware translation
3. **API Call**: Sends selected text + context to Gemini AI
4. **Caching**: Stores translations locally to avoid duplicate API calls
5. **DOM Insertion**: Inserts translation directly into the document under the original text
6. **Persistence**: Saves translations to IndexedDB for future sessions

### Translation Caching

To minimize API costs and improve performance:
- All translations are cached using a hash of (text + context)
- Cache is stored in localStorage
- Maximum 1000 cached translations (LRU eviction)
- Cache persists across sessions

### Data Storage

- **IndexedDB**: Books, translations, vocabulary items
- **LocalStorage**: Settings, translation cache
- All data stays on your device - nothing is sent to any server except the Gemini API

## Browser Compatibility

Bookino works best on modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Privacy & Security

- Your Gemini API key is stored only in your browser's localStorage
- No data is sent to any server except Google's Gemini API for translations
- All books and vocabulary are stored locally on your device
- No analytics or tracking

## Troubleshooting

### Translations not working
- Ensure you've entered a valid Gemini API key in Settings
- Check your internet connection
- Verify your API key hasn't exceeded its quota

### Book upload fails
- Ensure the file is in a supported format (PDF, EPUB, DOCX, TXT)
- For PDFs, ensure they contain selectable text (not scanned images)
- Try a smaller file if the upload times out

### Performance issues
- Clear old books you no longer read
- Clear translation cache (Settings → Clear Cache)
- Use Chrome/Edge for best performance with large PDFs

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- [Google Gemini AI](https://ai.google.dev/) for the translation API
- [PDF.js](https://mozilla.github.io/pdf.js/) for PDF rendering
- [EPUB.js](https://github.com/futurepress/epub.js/) for EPUB parsing
- [Mammoth.js](https://github.com/mwilliamson/mammoth.js) for DOCX parsing
- [Vazir Font](https://github.com/rastikerdar/vazir-font) for beautiful Farsi typography

## Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

Made with ❤️ for English learners
