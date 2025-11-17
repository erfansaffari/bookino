import { useState, useEffect, useCallback } from 'react';
import type { SelectionInfo } from '../types';

/**
 * Custom hook to detect and manage text selection
 * @param containerRef - Reference to the container element where selection should be detected
 * @returns Selection info and clear function
 */
export function useTextSelection(containerRef: React.RefObject<HTMLElement | null>) {
  const [selection, setSelection] = useState<SelectionInfo | null>(null);

  const handleSelectionChange = useCallback(() => {
    const windowSelection = window.getSelection();

    if (!windowSelection || windowSelection.isCollapsed || !containerRef.current) {
      setSelection(null);
      return;
    }

    const selectedText = windowSelection.toString().trim();
    if (!selectedText) {
      setSelection(null);
      return;
    }

    // Check if selection is within our container
    const range = windowSelection.getRangeAt(0);
    const container = containerRef.current;

    if (!container.contains(range.commonAncestorContainer)) {
      setSelection(null);
      return;
    }

    // Get surrounding context (the parent paragraph or nearby text)
    const context = getContext(range, container);

    // Get position info for displaying translation
    const rect = range.getBoundingClientRect();

    setSelection({
      text: selectedText,
      context,
      range,
      rect,
    });
  }, [containerRef]);

  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange);
    document.addEventListener('mouseup', handleSelectionChange);

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      document.removeEventListener('mouseup', handleSelectionChange);
    };
  }, [handleSelectionChange]);

  const clearSelection = useCallback(() => {
    window.getSelection()?.removeAllRanges();
    setSelection(null);
  }, []);

  return { selection, clearSelection };
}

/**
 * Get surrounding context for better translation
 */
function getContext(range: Range, container: HTMLElement): string {
  const ancestor = range.commonAncestorContainer;

  // Try to find the parent paragraph or container
  let contextNode: Node | null = ancestor;

  // Traverse up to find a suitable context container (p, div, section, etc.)
  while (contextNode && contextNode !== container) {
    if (
      contextNode.nodeType === Node.ELEMENT_NODE &&
      ['P', 'DIV', 'SECTION', 'ARTICLE'].includes((contextNode as Element).tagName)
    ) {
      break;
    }
    contextNode = contextNode.parentNode;
  }

  // If we found a good context node, use its text content
  if (contextNode && contextNode !== container) {
    return (contextNode.textContent || '').trim();
  }

  // Otherwise, try to get nearby text (500 characters around selection)
  const fullText = container.textContent || '';
  const selectedText = range.toString();
  const startIndex = fullText.indexOf(selectedText);

  if (startIndex !== -1) {
    const contextStart = Math.max(0, startIndex - 250);
    const contextEnd = Math.min(fullText.length, startIndex + selectedText.length + 250);
    return fullText.substring(contextStart, contextEnd).trim();
  }

  // Fallback: return the selected text itself
  return selectedText;
}
