const STORAGE_KEY = "wordHistory";
const MAX_ITEMS = 50;

export interface WordHistoryItem {
  word: string;
  description: string;
  language: string;
  timestamp: number;
  completion: string;
}

// History lives in the visitor's browser. Storage can be unavailable or full
// (private browsing, blocked site data); lookups must keep working if so.

export function getHistory(): WordHistoryItem[] {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

/** Adds an item at the top, replacing an earlier lookup of the same word. */
export function saveToHistory(item: WordHistoryItem): void {
  const others = getHistory().filter(
    ({ word, language }) =>
      word.toLowerCase() !== item.word.toLowerCase() || language !== item.language
  );
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([item, ...others].slice(0, MAX_ITEMS))
    );
  } catch (error) {
    console.warn("Could not save history:", error);
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Could not clear history:", error);
  }
}
