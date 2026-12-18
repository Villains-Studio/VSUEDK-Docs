import React from 'react';
import {catalogOwners, inheritedOwnerTargets, ownerAnchor} from './blueprintOwners';
import styles from './DesignerTypes.module.css';

function Glyph({type}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    {type==='actor' ? <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9"/> : <path d="M4 5h16v6H4zM7 14h10v5H7zM12 11v3"/>}
  </svg>;
}
const groups=[
  ['actor','Actors','Start here for objects placed or spawned in a level. Abstract bases need a concrete subclass.'],
  ['component','Actor Components','Start here for functionality owned by an Actor. Check the guide for how each component is added.'],
];

export default function DesignerTypes({data, blueprint}) {
  const types = data.designerTypes || [];
  if (!types.length) return null;
  const owners = catalogOwners(blueprint);
  const roles = new Map((data.items || []).map(x => [x.name,x.role]));
  return <section className={styles.group} aria-labelledby="actors-and-components">
    <h2 id="actors-and-components" className={styles.title}>Actors and components</h2>
    <div className={styles.columns}>
      {groups.map(([category,title,description]) => {
        const entries=types.filter(item=>item.category===category);
        return entries.length > 0 && <div className={styles.box} key={category}>
          <div className={styles.heading}><Glyph type={category}/><h3>{title}</h3><span>{entries.length}</span></div>
          <p>{description}</p>
          <ul>{entries.map(({name,role},i) => {
            const direct = owners.has(name);
            const inherited = inheritedOwnerTargets(name, data, owners);
            const jump = owner => window.dispatchEvent(new CustomEvent('vsuedk-blueprint-owner',{detail:owner}));
            return <li key={i}>
              <strong><code>{name}</code></strong>
              {(role || roles.get(name)) && <small>{role || roles.get(name)}</small>}
              {direct && <a className={styles.nodeLink} href={'#'+ownerAnchor(name)} onClick={()=>jump(name)}>View Blueprint nodes</a>}
              {inherited.map(parent => <a key={parent} className={styles.nodeLink} href={'#'+ownerAnchor(parent)}
                onClick={()=>jump(parent)}>Base or interface nodes: {parent}</a>)}
              {!direct && !inherited.length && <small>No Blueprint nodes verified here.</small>}
            </li>;
          })}</ul>
        </div>;
      })}
    </div>
  </section>;
}
