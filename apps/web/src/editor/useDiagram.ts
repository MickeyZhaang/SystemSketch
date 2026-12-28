import { useCallback, useEffect, useState } from 'react';
import type { Document } from '../model/diagram';
import { emptyDiagram } from '../model/diagram';
import { loadDiagram, saveDiagram } from '../storage/localDiagram';

export function useDiagram() {
  const [initial] = useState(loadDiagram);
  const [document, setDocument] = useState(initial.document);
  const [error, setError] = useState(initial.error);
  const [storageEnabled, setStorageEnabled] = useState(!initial.error);
  const commit = useCallback((update: (previous: Document) => Document) => {
    setDocument((previous) => {
      const next = update(previous);
      return JSON.stringify(previous) === JSON.stringify(next)
        ? previous
        : next;
    });
  }, []);
  const retrySave = useCallback(() => {
    const failure = saveDiagram(document);
    setError(failure);
    if (!failure) setStorageEnabled(true);
  }, [document]);
  useEffect(() => {
    if (storageEnabled) setError(saveDiagram(document));
  }, [document, storageEnabled]);
  const rename = useCallback(
    (name: string) => commit((previous) => ({ ...previous, name })),
    [commit],
  );
  const create = useCallback(() => {
    const next = emptyDiagram();
    commit(() => next);
  }, [commit]);
  return {
    document,
    commit,
    rename,
    create,
    error,
    recoveryRequired: !storageEnabled,
    retrySave,
  };
}
