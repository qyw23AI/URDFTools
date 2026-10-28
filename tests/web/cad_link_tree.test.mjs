import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { availableCadParents, replaceCadParent } from '../../apps/web/src/cadLinkTree.ts';
import { CAD_LINK_PRESETS } from '../../apps/web/src/cadLinkPresets.ts';

function movableChildLinks(path) {
  const xml = readFileSync(new URL(path, import.meta.url), 'utf8');
  return [...xml.matchAll(/<joint\b([^>]*)>([\s\S]*?)<\/joint>/g)]
    .filter(([, attributes]) => /type="(?:revolute|continuous|prismatic)"/.test(attributes))
    .map(([, , body]) => body.match(/<child\b[^>]*link="([^"]+)"/)?.[1])
    .filter(Boolean);
}

test('quick Link names follow the bundled A1 and G1 reference URDFs', () => {
  const [eight, twelve, humanoid] = CAD_LINK_PRESETS;
  const a1 = movableChildLinks('../fixtures/S06/a1_description/a1.urdf');
  const g1 = movableChildLinks('../fixtures/S06/reference_models/g1_description/g1_29dof.urdf');
  assert.equal(eight.names.length, 8);
  assert.deepEqual(eight.names, a1.filter(name => !name.endsWith('_hip')));
  assert.deepEqual(twelve.names, a1);
  assert.equal(humanoid.names.length, 29);
  assert.deepEqual(humanoid.names, g1);
});

test('moving a Link replaces only its incoming Joint and preserves descendants', () => {
  const links = ['base_link', 'a', 'b', 'c'].map(name => ({name}));
  const joints = [
    {name: 'a_joint', parent: 'base_link', child: 'a', confirmed: true},
    {name: 'b_joint', parent: 'a', child: 'b', confirmed: true},
    {name: 'c_joint', parent: 'base_link', child: 'c', confirmed: true}
  ];
  assert.deepEqual(availableCadParents(links, joints, 'a'), ['base_link', 'c']);
  const result = replaceCadParent(links, joints, 'a', 'c', name =>
    ({name, parent: 'c', child: 'a', confirmed: false}));
  assert.equal(result.joints.length, 3);
  assert.deepEqual(result.joints[result.newJointIndex],
    {name: 'a_joint', parent: 'c', child: 'a', confirmed: false});
  assert.deepEqual(result.joints.find(joint => joint.child === 'b'), joints[1]);
  assert.throws(() => replaceCadParent(links, joints, 'a', 'b', () => joints[0]), /循环/);
  assert.throws(() => replaceCadParent(links, joints, 'base_link', 'c', () => joints[0]), /根 Link/);
});

test('new incoming Joint name remains unique after a parent change', () => {
  const links = ['base_link', 'a', 'c'].map(name => ({name}));
  const joints = [
    {name: 'old_joint', parent: 'base_link', child: 'a'},
    {name: 'a_joint', parent: 'base_link', child: 'c'}
  ];
  const result = replaceCadParent(links, joints, 'a', 'c', name => ({name, parent: 'c', child: 'a'}));
  assert.equal(result.joints[result.newJointIndex].name, 'a_joint_2');
});
