import { beforeEach, expect, it } from 'vitest';
import { loadDiagram, saveDiagram } from './localDiagram';
import { exampleDiagram } from '../model/diagram.fixture';

beforeEach(() => localStorage.clear());

it('starts with an empty canvas when no diagram is saved', () => {
  const result = loadDiagram();
  expect(result.error).toBeNull();
  expect(result.document.nodes).toEqual([]);
  expect(result.document.edges).toEqual([]);
});

it('restores saved work without replacing it with an empty diagram', () => {
  const saved = exampleDiagram();
  saveDiagram(saved);
  expect(loadDiagram().document).toEqual(saved);
});

it('falls back to an empty canvas without overwriting a corrupt save', () => {
  localStorage.setItem('systemsketch', 'broken');
  const result = loadDiagram();
  expect(result.error).not.toBeNull();
  expect(result.document.nodes).toEqual([]);
  expect(result.document.edges).toEqual([]);
  expect(localStorage.getItem('systemsketch')).toBe('broken');
});
