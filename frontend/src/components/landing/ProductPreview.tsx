import { useState } from 'react';
import { CheckCheck, FileDiff, GitCommitHorizontal, Network, Terminal } from 'lucide-react';

const records = [
  { id: 'EVD-01', icon: FileDiff, title: 'Connection pool limit', source: 'a18f32 · pool.yml', lines: ['− maxConnections: 20', '+ maxConnections: 4'], finding: 'The repository limit fell below the number of concurrent workers.' },
  { id: 'EVD-02', icon: Terminal, title: 'Acquisition timeout', source: 'runtime.log · 09:44:12', lines: ['PoolTimeout: acquire timed out', 'active=4  idle=0  waiting=12'], finding: 'All four connections were occupied when the request timed out.' },
  { id: 'EVD-03', icon: Network, title: 'Network probe', source: 'probe.log · 09:44:13', lines: ['connect: ok', 'round_trip_ms: 8'], finding: 'A successful probe weakens the competing network outage explanation.' },
  { id: 'CLAIM-01', icon: CheckCheck, title: 'Claim validation', source: 'EVD-01 + EVD-02', lines: ['Verified: limit changed in Git','Unresolved: deployed revision'], finding: 'Confirm the running configuration before attributing the timeout to this commit.' },
];
export function ProductPreview() {
  const [selected, setSelected] = useState(0);
  const record = records[selected];
  return <div className="sample-dossier">
    <header><span><GitCommitHorizontal size={18}/> Connection acquisition timeout</span><small>Example case</small></header>
    <div className="sample-body">
      <div className="sample-claim"><span className="case-label">Verdict · Probable</span><h3>A smaller pool likely exhausted available connections.</h3><p>Verify the pool limit in the running service.</p><details><summary>Review claim validation</summary><p><CheckCheck size={16}/> Two source records support pool exhaustion. A network probe weakens the outage explanation. Confirm the deployed revision to establish causation.</p></details></div>
      <div className="sample-evidence"><span className="case-label">Linked evidence</span>
        <div className="sample-nodes">{records.map(({id, icon:Icon, title}, i) => <button key={id} aria-pressed={selected === i} onClick={() => setSelected(i)}><Icon size={17}/><span>{title}</span><code>{id}</code></button>)}</div>
        </div><div className="sample-source" key={record.id} aria-live="polite"><div>{record.source}</div><pre>{record.lines.join('\n')}</pre><p>{record.finding}</p></div>
    </div>
  </div>;
}
