import React from 'react';
import styles from './GuideJumpLinks.module.css';

function Glyph({type}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    {type==='designer' ? <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9"/> : type==='blueprint' ? <><rect x="3" y="4" width="7" height="6" rx="1"/><rect x="14" y="14" width="7" height="6" rx="1"/><path d="M10 7h3a3 3 0 0 1 3 3v4"/></> : <><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="7" height="5" rx="1"/><rect x="15" y="16" width="7" height="5" rx="1"/><path d="M12 8v4M5.5 16v-4h13v4"/></>}
  </svg>;
}
const links = [
  {type:'blueprint',target:'#blueprint-node-reference',name:'Blueprint',description:'Nodes, pins and usage flows'},
  {type:'uml',target:'#uml-and-architecture',name:'Architecture',description:'UML and dependencies'},
];
export default function GuideJumpLinks({designerTypes = []}) {
  const visible = designerTypes.length ? [
    {type:'designer',target:'#actors-and-components',name:'Actors and components',description:'What to place or attach'}, ...links,
  ] : links;
  return <nav className={styles.jump} aria-label="On this plugin page">
    {visible.map(({type,target,name,description}) => <a key={type} href={target}>
      <Glyph type={type}/><span><b>{name}</b><small>{description}</small></span><i aria-hidden="true">↓</i>
    </a>)}
  </nav>;
}
