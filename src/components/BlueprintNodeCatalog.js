import React, {useMemo, useState} from 'react';
import BlueprintGraph from './BlueprintGraph';
import BlueprintNode from './BlueprintNode';
import ArchitectureDiagram from './ArchitectureDiagram';
import styles from './BlueprintNodeCatalog.module.css';

const PAGE = 8;

export default function BlueprintNodeCatalog({data}) {
  const {nodes = [], flow, coverage, actual = []} = data;
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const hits = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return nodes.filter(n => {
      const haystack = [n.name, n.owner, n.kind, n.note].join(' ').toLowerCase();
      return words.every(w => haystack.includes(w));
    });
  }, [nodes, query]);
  return <div className={styles.catalog}>
    {coverage && <p className={styles.coverage}>{coverage}</p>}
    {actual.map((graph, index) => <ArchitectureDiagram key={index} data={graph} diagramId={"blueprint-extracted-" + index}/>)} {flow && <BlueprintGraph {...flow}/>}
    {nodes.length > 0 && <>
      <div className={styles.controls}>
        <label>Find a Blueprint node
          <input type="search" value={query} placeholder="Node, class, or action"
            onChange={event => {setQuery(event.target.value); setLimit(PAGE);}}/>
        </label>
        <span role="status">{hits.length} of {nodes.length} nodes</span>
      </div>
      <p className={styles.legend}>Call nodes perform an action. Pure nodes provide values. Events are implemented or bound in your Blueprint. Tap or select a node to open its explanation and pin details. Diagrams are not clipboard exports.</p>
      {!hits.length && <p>No matching nodes. Try the class name or another action.</p>}
      <div className={styles.deck}>
        {hits.slice(0, limit).map((node, i) => <BlueprintNode node={node} key={(node.owner || "") + node.name + i}/>)}
      </div>
      {limit < hits.length && <button className={styles.more} type="button" onClick={() => setLimit(n => n + PAGE)}>
        Show {Math.min(PAGE, hits.length-limit)} more nodes
      </button>}
    </>}
  </div>;
}
