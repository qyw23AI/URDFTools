import assert from 'node:assert/strict';
import test from 'node:test';
import { coincidentHitPartNames } from '../../apps/web/src/cadSelection.ts';

test('a click selects all CAD parts sharing the same front surface depth', () => {
  const hits = [
    {distance: 1.25, object: {name: 'part1'}},
    {distance: 1.250001, object: {name: 'part2'}},
    {distance: 1.2500005, object: {name: 'part1'}},
    {distance: 1.253, object: {name: 'behind'}}
  ];
  assert.deepEqual(coincidentHitPartNames(hits, 0.00001), ['part1', 'part2']);
});

test('nearby but deeper CAD parts remain unselected', () => {
  const hits = [
    {distance: 2, object: {name: 'front'}},
    {distance: 2.001, object: {name: 'behind'}}
  ];
  assert.deepEqual(coincidentHitPartNames(hits, 0.00001), ['front']);
});
