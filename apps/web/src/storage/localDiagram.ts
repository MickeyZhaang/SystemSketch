import { parse, emptyDiagram } from '../model/diagram';
import type { Document } from '../model/diagram';

const storageKey = 'systemsketch';

export function loadDiagram() {
  try {
    const raw = localStorage.getItem(storageKey);
    return {
      document: raw === null ? emptyDiagram() : parse(raw),
      error: null,
    };
  } catch {
    return {
      document: emptyDiagram(),
      error: 'Could not restore the saved diagram.',
    };
  }
}

export function saveDiagram(document: Document) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(document));
    return null;
  } catch {
    return 'Could not save changes in this browser.';
  }
}
