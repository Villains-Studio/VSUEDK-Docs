import React, {useRef, useState} from 'react';
import styles from './ArchitectureDiagram.module.css';

const stylesByRelation = {
  extends: 'triangle', implements: 'triangle',
  owns: 'diamond', uses: 'arrow', dependency: 'arrow',
  association: 'arrow', wire: 'arrow',
};

const access = {
  public: ['+', 'Public'], protected: ['#', 'Protected'], private: ['−', 'Private'],
};

function MemberList({members, kind, title}) {
  const values = members.filter(m => m.kind===kind);
  return <section className={styles.compartment}>
    <h4>{title} <small>{values.length}</small></h4>
    {values.length ? <ul>
      {values.map((m,i) => {
        const [symbol,label] = access[m.visibility] || ['','Unspecified'];
        return <li key={i}>
          <span className={styles.access} title={label} aria-label={label}>{symbol}</span>
          <div><code>{m.name}{m.type && ': '+m.type}</code>{m.note && <small>{m.note}</small>}</div>
        </li>;
      })}
    </ul> : <p>No verified {title.toLowerCase()} listed.</p>}
  </section>;
}

export default function ArchitectureDiagram({data, diagramId}) {
  const {kind = 'class', caption, items, edges, memberCoverage} = data;
  const [selectedId, setSelectedId] = useState('');
  const panel = useRef(null);
  if (!items.length) return null;
  const selected = items.find(item => item.id === selectedId);
  const expandedId = diagramId + '-inspector';
  const extracted = kind === 'extracted';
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
  const columns = Math.min(3, items.length);
  const xStep = 296;
  const yStep = 126;
  const width = columns * xStep;
  const height = Math.ceil(items.length / columns) * yStep;
  const coords = new Map(items.map((item, i) => [item.id, {
    x: (i % columns) * xStep + xStep / 2, y: Math.floor(i / columns) * yStep + yStep / 2,
    ...item,
  }]));
  const boxW = 224;
  const boxH = extracted ? 58 : 70;
  const short = (s, n) => s && s.length > n ? s.slice(0, n - 1) + '…' : s;
  return <figure className={styles.diagram}>
    <figcaption className={styles.caption}><b>{title}</b>{caption && <p>{caption}</p>}</figcaption>
    <div className={styles.canvas} data-blueprint={extracted || undefined} tabIndex={0} role="region" aria-label={title + ', scrollable'}>
      <svg viewBox={'0 0 ' + width + ' ' + height} style={{minWidth: columns * 220 + 'px'}} role="group" aria-label="Selectable diagram nodes">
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
          const a = coords.get(from), b = coords.get(to);
          if (!a || !b || a.id===b.id) return null;
          const sameRow = a.y === b.y;
          const positive = sameRow ? Math.sign(b.x-a.x) : Math.sign(b.y-a.y);
          const ax = a.x + (sameRow ? positive * boxW / 2 : 0);
          const ay = a.y + (sameRow ? 0 : positive * boxH / 2);
          const bx = b.x - (sameRow ? positive * boxW / 2 : 0);
          const by = b.y - (sameRow ? 0 : positive * boxH / 2);
          const offset = (i % 3 - 1) * 9;
          const line = sameRow
            ? ['M', ax, ay, 'C', ax + 18*positive, ay+offset, bx-18*positive, by+offset, bx, by].join(' ')
            : ['M', ax, ay, 'C', ax, (ay+by)/2+offset, bx, (ay+by)/2+offset, bx, by].join(' ');
          return <g key={i}>
            <path d={line} className={styles.wire} data-type={type}
              markerStart={type==='owns' ? 'url(#'+diagramId+'-diamond)' : undefined}
              markerEnd={type==='owns' ? undefined : 'url(#'+diagramId+'-'+(stylesByRelation[type] || 'arrow')+')'}/>
            <text x={(ax+bx)/2} y={(ay+by)/2-5+offset} className={styles.edgeNumber} textAnchor="middle">{i+1}</text>
          </g>;
        })}
        {items.map(item => {
          const {x,y}=coords.get(item.id);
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
            <text x={x} y={y-10} textAnchor="middle" className={styles.stereotype}>{short(item.kind, 24)}</text>
            <text x={x} y={y+(extracted ? 11 : 5)} textAnchor="middle" className={styles.name}>{short(item.name, 29)}</text>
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
            <MemberList members={selected.members} kind="property" title="Properties"/>
            <MemberList members={selected.members} kind="method" title="Operations"/>
          </div> : !extracted && <p className={styles.help}>No verified native member list for this item.</p>}
          {related.length > 0 && <section><h4>{extracted ? 'Connected pins' : 'Relationships'}</h4>
            <ul>{related.map(([from,relation,to],i) => <li key={i}>
              <b>{coords.get(from)?.name}</b> {relation} <b>{coords.get(to)?.name}</b>
            </li>)}</ul>
          </section>}
        </>}
      </div>
      {edges.length > 0 && <ol className={styles.edges} aria-label="Diagram relationships">
        {edges.map(([from, relation, to],i) => <li key={i}><b>{coords.get(from)?.name}</b> {relation} <b>{coords.get(to)?.name}</b></li>)}
      </ol>}
    </div>
  </figure>;
}
