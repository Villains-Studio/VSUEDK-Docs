import React, {useEffect, useRef} from 'react';
import styles from './BlueprintNode.module.css';

const kinds = {call: 'Function', pure: 'Pure function', event: 'Event', standard: 'Unreal node'};
const pinNames = {exec: 'Execution', object: 'Object', bool: 'Boolean'};
const pinStyle = (type, hint = '') => {
  if (type !== 'value') return type;
  if (/vector|rotator|transform/i.test(hint)) return 'spatial';
  if (/float|double|integer|number|int\b/i.test(hint)) return 'number';
  if (/string|text|name/i.test(hint)) return 'text';
  return 'value';
};

function PinSide({values = [], side, wireIndex}) {
  if (!values.length) return <div/>;
  const direction = side === 'in' ? 'Input' : 'Output';
  return <ul className={styles.pinSide} data-side={side} aria-label={direction+' pins'}>
    {values.map(([name, hint, type = 'value'], i) => <li key={i}>
      <span className={styles.pin} data-type={pinStyle(type, hint)} data-bp-pin={wireIndex == null ? undefined : JSON.stringify([wireIndex,side,name])} aria-hidden="true"/>
      <span title={hint || pinNames[type]}>{name}</span>
    </li>)}
  </ul>;
}
function PinDetails({values = [], title}) {
  if (!values.length) return null;
  return <section><strong>{title}</strong><dl>
    {values.map(([name, hint, type = 'value'], i) => <React.Fragment key={i}>
      <dt>{name}</dt><dd>{hint || pinNames[type] || 'Value'}</dd>
    </React.Fragment>)}
  </dl></section>;
}

export default function BlueprintNode({node, compact = false, nodeId, reveal = false, wireIndex}) {
  const {name, owner, kind = 'call', inputs, outputs, note} = node;
  const ref = useRef(null);
  useEffect(() => { if (reveal && ref.current) ref.current.open = true; }, [reveal]);
  return <details id={nodeId} ref={ref} className={styles.node} data-kind={kind} data-compact={compact || undefined}>
    <summary className={styles.summary} aria-label={name + ', usage details'}>
      <div className={styles.title}>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          {kind==='event' ? <path d="M9 1 4 9h4l-1 6 6-9H9z" fill="currentColor"/>
            : kind==='pure' ? <><circle cx="8" cy="8" r="5" stroke="currentColor"/><circle cx="8" cy="8" r="2" fill="currentColor"/></>
            : <path d="m4 3 8 5-8 5z" fill="currentColor"/>}
        </svg>
        <span>{name}</span><i className={styles.chevron} aria-hidden="true"/>
      </div>
      {(owner || kinds[kind]) && <div className={styles.owner}>{owner || kinds[kind]}</div>}
      <div className={styles.pins}><PinSide values={inputs} side="in" wireIndex={wireIndex}/><PinSide values={outputs} side="out" wireIndex={wireIndex}/></div>
    </summary>
    <div className={styles.inspector}>
      <span className={styles.inspectorLabel}>How to use · {kinds[kind] || 'Blueprint node'}</span>
      {note && <p>{note}</p>}
      <PinDetails values={inputs} title="Inputs"/><PinDetails values={outputs} title="Outputs"/>
      {!note && !inputs?.length && !outputs?.length && <p>Follow this step in the illustrated workflow above.</p>}
    </div>
  </details>;
}
