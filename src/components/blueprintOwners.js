export const unnamedOwner = 'Other Blueprint nodes';
export function nodeOwner(node) { return typeof node?.owner === "string" && node.owner ? node.owner : unnamedOwner; }
export function extractedOwner(graph) { return graph.owner || graph.caption?.split(' \u00b7 ')[0] || unnamedOwner; }
export function ownerAnchor(name) {
  return 'blueprint-owner-' + String(name ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
export function catalogOwners(data) {
  return new Set([...(data?.nodes || []).map(nodeOwner), ...(data?.actual || []).map(extractedOwner)]);
}
export function inheritedOwnerTargets(name, data, owners) {
  const names = new Map((data.items || []).map(item => [item.id,item.name]));
  const first = (data.items || []).find(item => item.name===name);
  if (!first) return [];
  const found = new Set(), visited = new Set([first.id]), queue = [first.id];
  while (queue.length) {
    const current = queue.shift();
    for (const [from,,to,kind] of data.edges || []) {
      if (from!==current || !['extends','implements'].includes(kind) || visited.has(to)) continue;
      visited.add(to);
      const target = names.get(to);
      if (target) {
        if (owners.has(target)) found.add(target);
        else if (kind==='implements' && /^[IU][A-Z]/.test(target) && owners.has(target.slice(1))) found.add(target.slice(1));
      }
      queue.push(to);
    }
  }
  return Array.from(found);
}
// Keep a stable target even when filtering or expanding one owner's catalog.
export function nodeAnchor(owner,index) { return ownerAnchor(owner)+'-node-'+index; }
const keyName = name => name.replace(/[^A-Za-z0-9]/g,'').toLowerCase();
const aliases = {UActorPool:{ReceiveAcquireActor:'Acquire Actor'}};

export function blueprintMemberTarget(owner, signature, data) {
  const match=signature?.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  if (!match) return '';
  const token=match[1];
  const known=aliases[owner]?.[token] || token;
  const exact=[];
  (data?.nodes || []).forEach((node,index) => {
    if (node.owner===owner && keyName(node.name)===keyName(known))
      exact.push(index);
  });
  return exact.length===1 ? nodeAnchor(owner,exact[0]) : '';
}
