import React, {useMemo, useState} from 'react';
import BlueprintGraph from './BlueprintGraph';
import ArchitectureDiagram from './ArchitectureDiagram';
import styles from './BlueprintNodeCatalog.module.css';

const pinNames = {exec: 'Execution', object: 'Object', bool: 'Boolean'};
const kindNames = {call: 'Call', pure: 'Pure', event: 'Event'};
const PAGE = 8;

function Pins({label, values}) {
  return <div className={styles.pinColumn}>
    <div className={styles.pinHeading}>{label}</div>
    {values.length ? <ul>
      {values.map(([name, value, kind = 'value'], i) => <li key={i}>
        <span className={styles.pin} data-type={kind} aria-hidden="true"/>
        <div><strong>{name}</strong><small>{value || pinNames[kind] || 'Value'}</small></div>
      </li>)}
    </ul> : <span className={styles.empty}>None</span>}
  </div>;
}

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
      <p className={styles.legend}>Call nodes perform an action. Pure nodes provide values. Events are implemented or bound in your Blueprint. The diagrams show the verified API pins, not clipboard exports.</p>
      {!hits.length && <p>No matching nodes. Try the class name or another action.</p>}
      <div className={styles.deck}>
        {hits.slice(0, limit).map((node, i) => {
          const kind = node.kind || 'call';
          return <article className={styles.card} key={i} data-kind={kind}>
            <div className={styles.nodeTitle}>
              <span>{kindNames[kind]}</span><h3>{node.name}</h3>
            </div>
            {node.owner && <div className={styles.owner}>{node.owner}</div>}
            <div className={styles.pins}>
              <Pins label="Inputs" values={node.inputs || []}/>
              <Pins label="Outputs" values={node.outputs || []}/>
            </div>
            {node.note && <p className={styles.usage}>{node.note}</p>}
          </article>;
        })}
      </div>
      {limit < hits.length && <button className={styles.more} type="button" onClick={() => setLimit(n => n + PAGE)}>
        Show {Math.min(PAGE, hits.length-limit)} more nodes
      </button>}
    </>}
  </div>;
}
