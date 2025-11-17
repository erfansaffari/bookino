import * as pdfjsLib from 'pdfjs-dist';
import ePub from 'epubjs';
import mammoth from 'mammoth';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface ParsedBook {
  content: string;
  title: string;
  author?: string;
}

/**
 * Parse PDF file and extract text content
 */
export async function parsePDF(file: File): Promise<ParsedBook> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const textPages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      textPages.push(pageText);
    }

    const content = textPages.join('\n\n');

    return {
      content,
      title: file.name.replace('.pdf', ''),
    };
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file. Please ensure it contains readable text.');
  }
}

/**
 * Parse EPUB file and extract text content
 */
export async function parseEPUB(file: File): Promise<ParsedBook> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const book = ePub(arrayBuffer);

    await book.ready;

    // Get metadata
    const metadata = await book.loaded.metadata;
    const title = metadata.title || file.name.replace('.epub', '');
    const author = metadata.creator;

    // Get all spine items (chapters)
    const spine: any = await book.loaded.spine;
    const textChapters: string[] = [];

    if (spine && Array.isArray(spine.items)) {
      for (const item of spine.items) {
        try {
          const doc: any = await book.load(item.href);
          const text = doc.textContent || '';
          if (text.trim()) {
            textChapters.push(text);
          }
        } catch (err) {
          console.warn(`Failed to load chapter ${item.href}:`, err);
        }
      }
    }

    const content = textChapters.join('\n\n');

    return {
      content,
      title,
      author,
    };
  } catch (error) {
    console.error('Error parsing EPUB:', error);
    throw new Error('Failed to parse EPUB file. Please ensure it is a valid EPUB.');
  }
}

/**
 * Parse DOCX file and extract text content
 */
export async function parseDOCX(file: File): Promise<ParsedBook> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });

    return {
      content: result.value,
      title: file.name.replace('.docx', ''),
    };
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error('Failed to parse DOCX file. Please ensure it is a valid Word document.');
  }
}

/**
 * Parse TXT file and extract text content
 */
export async function parseTXT(file: File): Promise<ParsedBook> {
  try {
    const text = await file.text();

    return {
      content: text,
      title: file.name.replace('.txt', ''),
    };
  } catch (error) {
    console.error('Error parsing TXT:', error);
    throw new Error('Failed to parse TXT file.');
  }
}

/**
 * Parse any supported book format
 */
export async function parseBook(file: File): Promise<ParsedBook> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'pdf':
      return parsePDF(file);
    case 'epub':
      return parseEPUB(file);
    case 'docx':
      return parseDOCX(file);
    case 'txt':
      return parseTXT(file);
    default:
      throw new Error(
        `Unsupported file format: ${extension}. Supported formats: PDF, EPUB, DOCX, TXT`
      );
  }
}

/**
 * Validate file format
 */
export function isValidBookFormat(file: File): boolean {
  const extension = file.name.split('.').pop()?.toLowerCase();
  return ['pdf', 'epub', 'docx', 'txt'].includes(extension || '');
}
