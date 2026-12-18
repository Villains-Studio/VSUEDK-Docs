import React from 'react';
import BlueprintNode from './BlueprintNode';
import styles from './BlueprintGraph.module.css';

export default function BlueprintGraph({title, nodes, caption}) {
  return <figure className={styles.graph} aria-label={title}>
    <div className={styles.graphHeader}><span>Blueprint example</span><strong>{title}</strong></div>
    <ol className={styles.flow}>
      {nodes.map((node, i) => <li className={styles.step} key={i}>
        {node.link && <span className={styles.edge}><span aria-hidden="true">→</span>{node.link}</span>}
        <BlueprintNode node={node} compact/>
      </li>)}
    </ol>
    <figcaption>{caption} Choose a node for usage details. This is an illustrative graph, not a clipboard export.</figcaption>
  </figure>;
}
