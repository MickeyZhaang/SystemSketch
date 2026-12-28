import { expect, it } from 'vitest';
import { sourceForConnectionMenu } from './connectionDrop';

const drop = {
  isValid: false,
  fromNode: { id: 'client' },
  fromHandle: { type: 'source' },
  toNode: null,
  toHandle: null,
};

it('offers insertion only after an outgoing arrow ends in empty space', () => {
  expect(sourceForConnectionMenu(drop, 40)).toBe('client');
  expect(sourceForConnectionMenu(drop, 2)).toBeNull();
  expect(sourceForConnectionMenu({ ...drop, isValid: true }, 40)).toBeNull();
  expect(
    sourceForConnectionMenu({ ...drop, toNode: { id: 'server' } }, 40),
  ).toBeNull();
  expect(sourceForConnectionMenu({ ...drop, toHandle: {} }, 40)).toBeNull();
  expect(
    sourceForConnectionMenu({ ...drop, fromHandle: { type: 'target' } }, 40),
  ).toBeNull();
});
