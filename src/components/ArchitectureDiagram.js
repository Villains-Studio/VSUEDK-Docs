import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Graph, layout} from '@dagrejs/dagre';
import styles from './ArchitectureDiagram.module.css';
import {blueprintMemberTarget} from './blueprintOwners';

const stylesByRelation = {
  extends: 'triangle', implements: 'triangle',
  owns: 'diamond', uses: 'arrow', dependency: 'arrow',
  association: 'arrow', wire: 'arrow',
};

function labelLines(label, max = 26) {
  const lines = [];
  for (const word of label.split(/\s+/)) {
    const last = lines[lines.length-1];
    if (last && last.length + word.length + 1 <= max) lines[lines.length-1] = last + ' ' + word;
    else lines.push(word);
  }
  return lines;
}
function makeLayout(items, edges, direction, extracted) {
  const graph = new Graph({multigraph:true}).setGraph({
    rankdir:direction, ranksep:direction==='TB' ? 100 : 138,
    nodesep:54, edgesep:26, marginx:32, marginy:24,
  }).setDefaultEdgeLabel(()=>({}));
  for (const item of items) {
    const w = Math.max(184, 34+item.name.length*8.3);
    graph.setNode(item.id,{width:w,height:extracted ? 66 : 82});
  }
  edges.forEach(([from,relation,to],i) => {
    if (!graph.hasNode(from) || !graph.hasNode(to)) return;
    const lines=labelLines(relation);
    graph.setEdge(from,to,{
      lines, width:Math.max(...lines.map(line=>line.length),0)*6.7+16,
      height:lines.length*14+12, labelpos:'c', labeloffset:8,
    },String(i));
  });
  layout(graph);
  return graph;
}

const access = {
  public: ['+', 'Public'], protected: ['#', 'Protected'], private: ['−', 'Private'],
};

function MemberList({members, kind, title, owner, blueprint}) {
  const values = members.filter(m => m.kind===kind);
  return <section className={styles.compartment}>
    <h4>{title} <small>{values.length}</small></h4>
    {values.length ? <ul>
      {values.map((m,i) => {
        const target = blueprintMemberTarget(owner,m.name,blueprint);
        const [symbol,label] = access[m.visibility] || ['','Unspecified'];
        return <li key={i}>
          <span className={styles.access} title={label} aria-label={label}>{symbol}</span>
          <div>{target ? <a href={'#'+target} className={styles.memberLink}><code>{m.name}</code><span> Blueprint details</span></a>
            : <code>{m.name}</code>}{m.type && <code>{': '+m.type}</code>}{m.note && <small>{m.note}</small>}</div>
        </li>;
      })}
    </ul> : <p>No verified {title.toLowerCase()} listed.</p>}
  </section>;
}

export default function ArchitectureDiagram({data, diagramId, blueprint}) {
  const {kind = 'class', caption, items, edges, memberCoverage} = data;
  const [selectedId, setSelectedId] = useState('');
  const [direction, setDirection] = useState('LR');
  const [zoom, setZoom] = useState(1);
  const panel = useRef(null);
  const canvas = useRef(null);
  const extracted = kind === 'extracted';
  const graph = useMemo(() => makeLayout(items, edges, direction, extracted),[items,edges,direction,extracted]);
  useEffect(() => {
    if (window.matchMedia('(max-width: 640px)').matches) setDirection('TB');
  },[]);
  if (!items.length) return null;
  const selected = items.find(item => item.id === selectedId);
  const expandedId = diagramId + '-inspector';
  const related = selected ? edges.filter(([from,,to]) => from===selected.id || to===selected.id) : [];
  function choose(id) {
    const next = id===selectedId ? '' : id;
    setSelectedId(next);
    if (next) requestAnimationFrame(() => {
      const current = panel.current;
      if (current && current.getBoundingClientRect().top > window.innerHeight - 80)
        current.scrollIntoView({block:'nearest'});
    });
  }
  const title = kind === 'extracted' ? 'Extracted Blueprint graph' : kind === 'asset' ? 'Asset relationship diagram' : 'UML class overview';
  const {width,height}=graph.graph();
  const names = new Map(items.map(item=>[item.id,item.name]));
  const clamp = n => Math.max(.35,Math.min(1.7,n));
  function fit() {
    if (canvas.current && width) setZoom(clamp(Math.min(1,(canvas.current.clientWidth-14)/width)));
  }
  return <figure className={styles.diagram}>
    <figcaption className={styles.caption}><b>{title}</b>{caption && <p>{caption}</p>}</figcaption>
    <div className={styles.toolbar} role="group" aria-label="Diagram controls">
      <button type="button" onClick={()=>setZoom(n=>clamp(n-.15))} disabled={zoom<=.35} aria-label="Zoom out">−</button>
      <span aria-live="polite">{Math.round(zoom*100)}%</span>
      <button type="button" onClick={()=>setZoom(n=>clamp(n+.15))} disabled={zoom>=1.7} aria-label="Zoom in">+</button>
      <button type="button" onClick={fit}>Fit width</button>
      <button type="button" onClick={()=>setZoom(1)}>100%</button>
      <label>Layout <select value={direction} onChange={event=>{setDirection(event.target.value); setZoom(1);}}>
        <option value="LR">Horizontal</option><option value="TB">Vertical</option>
      </select></label>
    </div>
    <div ref={canvas} className={styles.canvas} data-blueprint={extracted || undefined} tabIndex={0} role="region" aria-label={title + ', scrollable'}>
      <svg viewBox={'0 0 ' + width + ' ' + height} width={Math.ceil(width*zoom)} height={Math.ceil(height*zoom)} role="group" aria-label="Selectable diagram nodes">
        <defs>
          <marker id={diagramId+'-triangle'} markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M1 1 L10 6 L1 11 Z" className={styles.outline}/>
          </marker>
          <marker id={diagramId+'-arrow'} markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M2 2 L9 6 L2 10" className={styles.wire}/>
          </marker>
          <marker id={diagramId+'-diamond'} markerWidth="18" markerHeight="12" refX="2" refY="6" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
            <path d="M2 6 L8 2 L14 6 L8 10 Z" className={styles.fill}/>
          </marker>
        </defs>
        {edges.map(([from, relation, to, type = 'association'], i) => {
          const edge = graph.edge({v:from,w:to,name:String(i)});
          if (!edge || !edge.points) return null;
          const path=edge.points.map(({x,y},p)=>(p ? 'L' : 'M')+' '+x+' '+y).join(' ');
          return <g key={i}>
            <path d={path} className={styles.wire} data-type={type}
              markerStart={type==='owns' ? 'url(#'+diagramId+'-diamond)' : undefined}
              markerEnd={type==='owns' ? undefined : 'url(#'+diagramId+'-'+(stylesByRelation[type] || 'arrow')+')'}/>
            {Number.isFinite(edge.x) && <g aria-hidden="true">
              <rect x={edge.x-edge.width/2} y={edge.y-edge.height/2}
                width={edge.width} height={edge.height} rx="3" className={styles.edgeBacking}/>
              <text className={styles.edgeLabel} textAnchor="middle">
                {edge.lines.map((line,n)=><tspan key={n} x={edge.x} y={edge.y+(n-(edge.lines.length-1)/2)*14+4}>{line}</tspan>)}
              </text>
            </g>}
          </g>;
        })}
        {items.map(item => {
          const {x,y,width:boxW,height:boxH}=graph.node(item.id);
          const pressed = item.id === selectedId;
          const props = item.members?.filter(m => m.kind==='property').length ?? 0;
          const methods = item.members?.filter(m => m.kind==='method').length ?? 0;
          const chooseKey = (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              choose(item.id);
            }
          };
          return <g key={item.id} tabIndex={0} role="button" aria-label={'Inspect '+item.name}
            aria-pressed={pressed} aria-controls={expandedId} data-selected={pressed} data-node-kind={item.kind}
            className={styles.pick} onClick={() => choose(item.id)} onKeyDown={chooseKey}>
            <rect x={x-boxW/2} y={y-boxH/2} width={boxW} height={boxH} rx="2" className={styles.box}/>
            {extracted && <rect x={x-boxW/2+1} y={y-boxH/2+1} width={boxW-2} height="23" rx="1" className={styles.blueprintHeader}/>}
            <text x={x} y={y-10} textAnchor="middle" className={styles.stereotype}>{item.kind}</text>
            <text x={x} y={y+(extracted ? 11 : 5)} textAnchor="middle" className={styles.name}>{item.name}</text>
            {!extracted && <>
              <line x1={x-boxW/2} x2={x+boxW/2} y1={y+13} y2={y+13} className={styles.compartmentLine}/>
              <text x={x} y={y+27} textAnchor="middle" className={styles.memberCount}>
                {item.members ? props+' properties  ·  '+methods+' operations' : 'Select to inspect'}
              </text>
            </>}
          </g>;
        })}
      </svg>
    </div>
    <div className={styles.index}>
      {memberCoverage && <p className={styles.help}>{memberCoverage}</p>}
      <p className={styles.help}>{extracted ? 'Select a node to inspect its role and connected pins.' : 'Select a box to inspect its properties, operations and relationships.'}</p>
      <ul className={styles.types} aria-label="Diagram components">
        {items.map(({id,name}) => <li key={id}><button type="button" className={styles.itemChoice}
          aria-expanded={selectedId===id} aria-controls={expandedId} onClick={() => choose(id)}>{name}</button></li>)}
      </ul>
      <div className={styles.inspector} id={expandedId} ref={panel} hidden={!selected}>
        {selected && <>
          <h3>{selected.name}</h3>
          {selected.role && <p>{selected.role}</p>}
          {selected.members?.length ? <div className={styles.members}>
            <MemberList members={selected.members} owner={selected.name} blueprint={blueprint} kind="property" title="Properties"/>
            <MemberList members={selected.members} owner={selected.name} blueprint={blueprint} kind="method" title="Operations"/>
          </div> : !extracted && <p className={styles.help}>No verified native member list for this item.</p>}
          {related.length > 0 && <section><h4>{extracted ? 'Connected pins' : 'Relationships'}</h4>
            <ul>{related.map(([from,relation,to],i) => <li key={i}>
              <b>{names.get(from)}</b> {relation} <b>{names.get(to)}</b>
            </li>)}</ul>
          </section>}
        </>}
      </div>
      {edges.length > 0 && <details className={styles.relationList}>
        <summary>Relationship list and legend</summary>
        {!extracted && <p>Hollow triangle: generalization or realization (dashed). Filled diamond: composition. Dashed open arrow: dependency.</p>}
        <ol className={styles.edges} aria-label="Diagram relationships">
          {edges.map(([from, relation, to],i) => <li key={i}><b>{names.get(from)}</b> {relation} <b>{names.get(to)}</b></li>)}
        </ol>
      </details>}
    </div>
  </figure>;
}
