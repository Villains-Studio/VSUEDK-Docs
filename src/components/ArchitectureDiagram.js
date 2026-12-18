import React from 'react';
import styles from './ArchitectureDiagram.module.css';

const stylesByRelation = {
  extends: 'triangle', implements: 'triangle',
  owns: 'diamond', uses: 'arrow', dependency: 'arrow',
  association: 'arrow', wire: 'arrow',
};

export default function ArchitectureDiagram({data, diagramId}) {
  const {kind = 'class', caption, items, edges} = data;
  if (!items.length) return null;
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
  const boxH = 58;
  const short = (s, n) => s && s.length > n ? s.slice(0, n - 1) + '…' : s;
  return <figure className={styles.diagram}>
    <figcaption className={styles.caption}><b>{title}</b>{caption && <p>{caption}</p>}</figcaption>
    <div className={styles.canvas} tabIndex={0} role="region" aria-label={title + ', scrollable'}>
      <svg viewBox={'0 0 ' + width + ' ' + height} style={{minWidth: columns * 220 + 'px'}} aria-hidden="true">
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
          return <g key={item.id}>
            <rect x={x-boxW/2} y={y-boxH/2} width={boxW} height={boxH} rx="2" className={styles.box}/>
            <text x={x} y={y-10} textAnchor="middle" className={styles.stereotype}>{short(item.kind, 24)}</text>
            <text x={x} y={y+11} textAnchor="middle" className={styles.name}>{short(item.name, 29)}</text>
          </g>;
        })}
      </svg>
    </div>
    <div className={styles.index}>
      <ul className={styles.types} aria-label="Diagram components">
        {items.map(({id,name,role}) => <li key={id}><strong>{name}</strong>{role && <span>{role}</span>}</li>)}
      </ul>
      {edges.length > 0 && <ol className={styles.edges} aria-label="Diagram relationships">
        {edges.map(([from, relation, to],i) => <li key={i}><b>{coords.get(from)?.name}</b> {relation} <b>{coords.get(to)?.name}</b></li>)}
      </ol>}
    </div>
  </figure>;
}
