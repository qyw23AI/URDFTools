export type CadTreeLink = {name: string};
export type CadTreeJoint = {name: string; parent: string; child: string};

export function availableCadParents(links: readonly CadTreeLink[], joints: readonly CadTreeJoint[], child: string): string[] {
  const descendants = new Set([child]);
  const pending = [child];
  while (pending.length) {
    const parent = pending.pop()!;
    for (const joint of joints) if (joint.parent === parent && !descendants.has(joint.child)) {
      descendants.add(joint.child);
      pending.push(joint.child);
    }
  }
  return links.map(link => link.name).filter(name => !descendants.has(name));
}

export function replaceCadParent<J extends CadTreeJoint>(
  links: readonly CadTreeLink[], joints: readonly J[], child: string, parent: string,
  makeJoint: (name: string) => J
): {joints: J[]; newJointIndex: number} {
  const oldJoint = joints.find(joint => joint.child === child);
  if (!oldJoint) throw new Error(`${child} 是根 Link，不能拖到其它 Link 下面`);
  if (!availableCadParents(links, joints, child).includes(parent))
    throw new Error(`不能把 ${child} 放到 ${parent} 下面：目标不存在或会形成循环`);
  if (oldJoint.parent === parent) throw new Error(`${child} 已连接到 ${parent}`);
  const remaining = joints.filter(joint => joint.child !== child);
  const occupied = new Set([...links.map(link => link.name), ...remaining.map(joint => joint.name)]);
  const base = `${child}_joint`;
  let name = base;
  for (let suffix = 2; occupied.has(name); suffix++) name = `${base}_${suffix}`;
  return {joints: [...remaining, makeJoint(name)], newJointIndex: remaining.length};
}
