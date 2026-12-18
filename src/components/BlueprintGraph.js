import React, {useEffect, useRef, useState} from 'react';
import BlueprintNode from './BlueprintNode';
import styles from './BlueprintGraph.module.css';

function wirePath(x1,y1,x2,y2,skip,bottom) {
  const d=Math.max(32,Math.min(96,(x2-x1)*.52));
  if (skip) {
    const turn=Math.min(34,Math.max(14,(x2-x1)*.09));
    const rail=bottom ? bottom : 15;
    return 'M '+x1+' '+y1+' C '+(x1+turn)+' '+y1+' '+(x1+turn)+' '+rail+' '+(x1+turn*2)+' '+rail
      +' L '+(x2-turn*2)+' '+rail+' C '+(x2-turn)+' '+rail+' '+(x2-turn)+' '+y2+' '+x2+' '+y2;
  }
  return 'M '+x1+' '+y1+' C '+(x1+d)+' '+y1+' '+(x2-d)+' '+y2+' '+x2+' '+y2;
}

export default function BlueprintGraph({title, nodes, caption, connections = [], extracted = false}) {
  const stage = useRef(null);
  const [lines,setLines] = useState([]);
  useEffect(() => {
    const root=stage.current;
    if (!root || !connections.length) return undefined;
    let frame;
    function calculate() {
      const area=root.getBoundingClientRect();
      const pins=new Map(Array.from(root.querySelectorAll('[data-bp-pin]')).map(pin=>[pin.dataset.bpPin,pin]));
      const next=connections.flatMap(([from,out,to,input],i)=>{
        const source=pins.get(JSON.stringify([from,'out',out])), dest=pins.get(JSON.stringify([to,'in',input]));
        if (!source || !dest) return [];
        const a=source.getBoundingClientRect(), b=dest.getBoundingClientRect();
        const kind=source.dataset.type || 'value';
        const skip=Math.abs(to-from)>1;
        return [{i,kind,d:wirePath(a.left+a.width/2-area.left,a.top+a.height/2-area.top,
          b.left+b.width/2-area.left,b.top+b.height/2-area.top,skip,skip && kind!=='exec' ? area.height-12 : 0)}];
      });
      setLines(next);
    }
    function refresh() {
      if (frame) cancelAnimationFrame(frame);
      frame=requestAnimationFrame(calculate);
    }
    const observer=new ResizeObserver(refresh);
    observer.observe(root);
    for(const step of root.querySelectorAll('[data-blueprint-step]')) observer.observe(step);
    window.addEventListener('resize',refresh);
    root.addEventListener('toggle',refresh,true);
    refresh();
    return () => { observer.disconnect(); window.removeEventListener('resize',refresh);
      root.removeEventListener('toggle',refresh,true); if (frame) cancelAnimationFrame(frame); };
  },[connections]);
  return <figure className={styles.graph} aria-label={title}>
    <div className={styles.graphHeader}><span>{extracted ? 'Extracted Blueprint graph' : 'Blueprint example'}</span><strong>{title}</strong></div>
    <div className={styles.canvas} tabIndex={0} role="region" aria-label={(extracted ? 'Extracted Blueprint graph' : 'Illustrative Blueprint graph')+', scrollable'}>
      <div className={styles.stage} ref={stage}>
        <svg className={styles.wires} aria-hidden="true">
          {lines.map(({i,kind,d})=><path key={i} d={d} data-kind={kind}/>)}
        </svg>
        <ol className={styles.flow}>
          {nodes.map((node,i)=><li className={styles.step} key={i} data-blueprint-step>
            {node.link && <span className={styles.edge}>{node.link}</span>}
            <BlueprintNode node={node} compact wireIndex={i}/>
          </li>)}
        </ol>
      </div>
    </div>
    <figcaption>{caption} Choose a node for usage details. {connections.length ? 'Scroll sideways to follow wires.' : ''}
      {!extracted && ' This is an illustrative graph, not a clipboard export.'}
      {connections.length>0 && <details className={styles.wireList}><summary>Pin connections</summary>
        <ul>{connections.map(([from,out,to,input],i)=><li key={i}><strong>{nodes[from]?.name}: {out}</strong> → <strong>{nodes[to]?.name}: {input}</strong></li>)}</ul>
      </details>}
    </figcaption>
  </figure>;
}
