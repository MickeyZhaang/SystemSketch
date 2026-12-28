type ConnectionDrop = {
  isValid: boolean | null;
  fromNode: { id: string } | null;
  fromHandle: { type: string } | null;
  toNode: unknown;
  toHandle: unknown;
};

export function sourceForConnectionMenu(
  state: ConnectionDrop,
  distance: number,
): string | null {
  if (
    state.isValid === true ||
    state.fromHandle?.type !== 'source' ||
    state.toNode ||
    state.toHandle ||
    distance < 8
  )
    return null;
  return state.fromNode?.id ?? null;
}
