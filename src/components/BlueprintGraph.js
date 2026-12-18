import React from 'react';
import styles from './BlueprintGraph.module.css';

function Pins({pins = [], direction}) {
  if (!pins.length) return null;
  return (
    <ul className={styles.pins} aria-label={direction}>
      {pins.map(([name, value, kind = 'value']) => (
        <li key={name}>
          <span className={styles.pinDot} data-kind={kind} aria-hidden="true"/>
          <span>{name}{value && <small>{value}</small>}</span>
        </li>
      ))}
    </ul>
  );
}

export default function BlueprintGraph({title, nodes, caption}) {
  return (
    <figure className={styles.graph} aria-label={title}>
      <div className={styles.graphHeader}><span>Blueprint example</span><strong>{title}</strong></div>
      <ol className={styles.flow}>
        {nodes.map(({name, kind = 'call', inputs, outputs, link, note}) => (
          <li className={styles.step} key={name}>
            {link && <span className={styles.edge}><span aria-hidden="true">→</span>{link}</span>}
            <article className={styles.node} data-kind={kind} aria-label={name}>
              <h4>{name}</h4>
              <Pins pins={inputs} direction="Input pins"/>
              <Pins pins={outputs} direction="Output pins"/>
              {note && <p className={styles.note}>{note}</p>}
            </article>
          </li>
        ))}
      </ol>
      <figcaption>{caption} Node diagrams are illustrative, not paste-ready exports.</figcaption>
    </figure>
  );
}
