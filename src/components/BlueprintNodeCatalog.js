import React, {useEffect, useMemo, useState} from 'react';
import BlueprintGraph from './BlueprintGraph';
import BlueprintNode from './BlueprintNode';
import ArchitectureDiagram from './ArchitectureDiagram';
import ownerRoleData from '@site/src/data/blueprint-owner-roles.json';
import flowWires from '@site/src/data/blueprint-flow-wires.json';
import extractedWires from '@site/src/data/blueprint-extracted-wires.json';
import {nodeOwner, extractedOwner, ownerAnchor, nodeAnchor, catalogOwners} from './blueprintOwners';
import styles from './BlueprintNodeCatalog.module.css';

const PAGE = 8;
const types = {actor: 'Actor', component: 'Actor Component'};
const nodeSections = [
  ['call', 'Functions with execution pins'],
  ['pure', 'Pure functions'],
  ['event', 'Events and event bindings'],
];
const nodeKind = node => ['pure','event'].includes(node.kind) ? node.kind : 'call';

function OwnerGroup({owner, role, category, matching, graphs, expanded, setExpanded, focusNode, indexes, extractedSamples}) {
  const target = ownerAnchor(owner);

  return <section id={target} className={styles.ownerGroup} aria-labelledby={target+'-title'}>
    <h3 id={target+'-title'} className={styles.ownerHeading}>
      <button type="button" className={styles.ownerButton} aria-expanded={expanded}
        aria-controls={target+'-content'} onClick={() => setExpanded(!expanded)}>
        <span className={styles.groupChevron} aria-hidden="true">{expanded ? '▾' : '▸'}</span>
        <span className={styles.groupName}>{owner}</span>
        {category && <span className={styles.groupKind}>{types[category]}</span>}
        <span className={styles.groupCount}>{matching.length ? matching.length+' nodes' : graphs.length+' verified graph'+(graphs.length===1 ? '' : 's')}</span>
      </button>
    </h3>
    {role && <p className={styles.groupRole}>{role}</p>}
    <div id={target+'-content'} hidden={!expanded} className={styles.groupContent}>
      {expanded && <>
        {graphs.map(({graph,index}) => extractedSamples[index]
          ? <BlueprintGraph key={index} {...extractedSamples[index]} extracted/>
          : <ArchitectureDiagram key={index} data={graph} diagramId={target+'-graph-'+index}/>)}
        {nodeSections.map(([kind,label]) => <NodeKindSection key={kind} kind={kind} label={label}
          owner={owner} nodes={matching.filter(node=>nodeKind(node)===kind)} indexes={indexes} focusNode={focusNode}/>)}
      </>}
    </div>
  </section>;
}

function NodeKindSection({label,owner,nodes,indexes,focusNode}) {
  const [limit,setLimit]=useState(PAGE);
  if (!nodes.length) return null;
  const targetIndex=nodes.findIndex(node=>nodeAnchor(owner,indexes.get(node))===focusNode);
  const visible=Math.max(limit,targetIndex+1);
  return <section className={styles.kindSection}>
    <h4>{label} <small>{nodes.length}</small></h4>
    <div className={styles.deck}>
      {nodes.slice(0,visible).map(node=>{
        const anchor=nodeAnchor(owner,indexes.get(node));
        return <BlueprintNode node={node} key={anchor} nodeId={anchor} reveal={anchor===focusNode}/>;
      })}
    </div>
    {visible<nodes.length && <button className={styles.more} type="button" onClick={()=>setLimit(visible+PAGE)}>
      Show {Math.min(PAGE,nodes.length-visible)} more in this group
    </button>}
  </section>;
}

export default function BlueprintNodeCatalog({data, architecture = {}, guideSlug}) {
  const {nodes = [], flow, coverage, actual = []} = data;
  const [query, setQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [kindFilter, setKindFilter] = useState('');
  const [open, setOpen] = useState({});
  const [focusNode,setFocusNode] = useState('');
  const indexes = useMemo(() => new Map((data.nodes || []).map((node,index)=>[node,index])),[data]);
  const ownerRoles = ownerRoleData[guideSlug];
  const owners = useMemo(() => Array.from(catalogOwners(data)).sort((a,b)=>a.localeCompare(b)),[data]);
  const category = useMemo(() => new Map((architecture.designerTypes || []).map(x=>[x.name,x.category])),[architecture]);
  const role = useMemo(() => new Map([
    ...Object.entries(ownerRoles || {}),
    ...(architecture.items || []).filter(x=>x.role).map(x=>[x.name,x.role]),
    ...(architecture.designerTypes || []).filter(x=>x.role).map(x=>[x.name,x.role]),
  ]),[architecture,ownerRoles]);
  useEffect(() => {
    function reveal(name, anchor) {
      if (typeof name !== 'string' || !owners.includes(name)) return;
      anchor = anchor || ownerAnchor(name);
      setQuery('');
      setKindFilter('');
      setOwnerFilter(name);
      setFocusNode(anchor.includes('-node-') ? anchor : '');
      setOpen(prev=>({...prev,[name]:true}));
      requestAnimationFrame(() => requestAnimationFrame(() =>
        document.getElementById(anchor)?.scrollIntoView({block:'start'})));
    }
    const fromHash = () => {
      const anchor = window.location.hash.slice(1);
      if (!anchor.startsWith('blueprint-owner-')) return;
      const group = owners.find(name => ownerAnchor(name)===anchor);
      if (group) return reveal(group,anchor);
      for (const [node,index] of indexes) {
        const owner=nodeOwner(node);
        if (nodeAnchor(owner,index)===anchor) return reveal(owner,anchor);
      }
    };
    const fromShortcut = event => reveal(event.detail);
    fromHash();
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('vsuedk-blueprint-owner', fromShortcut);
    return () => {
      window.removeEventListener('hashchange', fromHash);
      window.removeEventListener('vsuedk-blueprint-owner', fromShortcut);
    };
  },[owners,indexes]);
  const groups = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = text => words.every(w=>text.toLowerCase().includes(w));
    return owners.filter(owner => !ownerFilter || ownerFilter===owner).map(owner=>({
      owner,
      matching:nodes.filter(node=>nodeOwner(node)===owner && (!kindFilter || nodeKind(node)===kindFilter) && matches([node.name,owner,node.kind,node.note,role.get(owner)].join(' '))),
      graphs:kindFilter ? [] : actual.map((graph,index)=>({graph,index})).filter(({graph})=>extractedOwner(graph)===owner && matches([owner,graph.caption].join(' '))),
    })).filter(group=>group.matching.length || group.graphs.length);
  },[query,ownerFilter,kindFilter,owners,nodes,actual,role]);
  const hits = groups.reduce((sum,g)=>sum+g.matching.length,0);
  return <div className={styles.catalog}>
    {coverage && <p className={styles.coverage}>{coverage}</p>}
    {flow && <BlueprintGraph {...flow} connections={flowWires[guideSlug] || []}/>}
    {owners.length > 0 && <>
      <div className={styles.controls}>
        <label>Blueprint class
          <select value={ownerFilter} onChange={event => setOwnerFilter(event.target.value)}>
            <option value="">All classes</option>
            {owners.map(owner=><option key={owner} value={owner}>{owner}</option>)}
          </select>
        </label>
        {nodes.length > 0 && <label>Node type
          <select value={kindFilter} onChange={event=>setKindFilter(event.target.value)}>
            <option value="">All node types</option>
            {nodeSections.map(([kind,label])=><option key={kind} value={kind}>{label}</option>)}
          </select>
        </label>}
        <label>Find a Blueprint node
          <input type="search" value={query} placeholder="Node, class, or action"
            onChange={event => setQuery(event.target.value)}/>
        </label>
        <span role="status">{groups.length} {groups.length===1 ? 'class' : 'classes'} · {hits} nodes{actual.length ? ' + graph examples' : ''}</span>
      </div>
      <p className={styles.legend}>Start with a class, then select a node to open its explanation and pin details. Pure nodes provide values; events are implemented or bound in your Blueprint.</p>
      {!groups.length && <p>No matching nodes or graphs. Try another class or action.</p>}
      {groups.map(({owner,matching,graphs}) => <OwnerGroup key={owner} owner={owner}
        matching={matching} graphs={graphs} extractedSamples={extractedWires[guideSlug] || []} indexes={indexes} focusNode={focusNode} category={category.get(owner)} role={role.get(owner)}
        expanded={open[owner] ?? Boolean(query.trim() || ownerFilter || kindFilter || groups.length===1 || graphs.length)}
        setExpanded={expanded=>setOpen(prev=>({...prev,[owner]:expanded}))}/>)}
    </>}
  </div>;
}
