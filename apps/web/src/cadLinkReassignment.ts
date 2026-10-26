import type { Configuration } from './CadWizard';

export function partOwners(config: Configuration): Record<string, string> {
  return Object.fromEntries(config.links.flatMap(link => link.parts.map(part => [part, link.name])));
}

export function reassignLinkParts(config: Configuration, targetName: string, selectedParts: string[],
  allowRemovalFromOtherLinks: boolean): Configuration {
  const target = config.links.find(link => link.name === targetName);
  if (!target) throw new Error(`找不到 Link ${targetName}`);
  if (!selectedParts.length) throw new Error('请先选择新的 Link 构成');
  const owners = partOwners(config);
  const selected = new Set(selectedParts);
  const unchanged = target.parts.length === selected.size && target.parts.every(part => selected.has(part)) &&
    selectedParts.every(part => owners[part] === targetName);
  if (unchanged) throw new Error('所选零件与当前 Link 构成相同，无需修改');
  const foreign = selectedParts.filter(part => owners[part] && owners[part] !== targetName);
  if (foreign.length && !allowRemovalFromOtherLinks)
    throw new Error('请先确认将已分组零件从原 Link 移出');
  const emptied = config.links.filter(link => link.name !== targetName && link.parts.length > 0 &&
    link.parts.every(part => selected.has(part)));
  if (emptied.length) throw new Error(`${emptied.map(link => link.name).join('、')} 将没有零件；请为原 Link 保留至少一个零件`);
  const changed = new Set([targetName, ...foreign.map(part => owners[part])]);
  return {...config,
    links: config.links.map(link => link.name === targetName
      ? {...link, parts: [...selected]}
      : {...link, parts: link.parts.filter(part => !selected.has(part))}),
    joints: config.joints.map(joint => changed.has(joint.parent) || changed.has(joint.child)
      ? {...joint, confirmed: false, candidate_evidence: 'link_parts_changed_recheck'} : joint)};
}
