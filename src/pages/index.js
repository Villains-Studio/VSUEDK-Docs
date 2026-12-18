import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

const sections = [
  ['01', 'Getting started', 'Enable the right plugins for your Unreal project and establish a clean baseline.', '/docs/'],
  ['02', 'Plugin directory', 'Browse framework components by domain, including the bundled third-party SDK.', '/docs/plugins/'],
  ['03', 'Versions & compatibility', 'Pick the documentation baseline that matches your Unreal project.', '/docs/versions/'],
];

export default function Home() {
  return (
    <Layout description="Documentation, plugin directory, and integration examples for VSUEDK.">
      <main className="portal">
        <section className="portalHero">
          <div className="portalEyebrow">Unreal Engine framework</div>
          <h1><span>VSUEDK</span>{' '}<span>Documentation</span></h1>
          <p>The Villain Studio Unreal Engine Development Kit: setup instructions, plugin references, and practical examples.</p>
          <div className="portalLinks">
            <Link className="button button--primary button--lg" to="/docs/">Get started</Link>
            <Link className="button button--outline button--primary button--lg" to="/docs/plugins/">Browse plugins</Link>
          </div>
        </section>
        <section className="portalIndex" aria-labelledby="portal-index-title">
          <h2 className="portalIndexLabel" id="portal-index-title">Documentation index</h2>
          {sections.map(([n, title, text, to]) => (
            <Link className="portalRow" key={n} to={to}>
              <span className="portalNumber" aria-hidden="true">{n}</span><h3>{title}</h3><p>{text}</p><span className="portalRowArrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </section>
      </main>
    </Layout>
  );
}
