import { useMemo, useState } from 'react';
import { GitFork, ChevronRight } from 'lucide-react';
import type { InvestigationClaim, HypothesisResponse, EvidenceItem } from '../../api/types';

export function EvidenceRelationships({claims,hypotheses,evidence,onSelect}:{
  claims:InvestigationClaim[]; hypotheses:HypothesisResponse[]; evidence:EvidenceItem[]; onSelect:(id:string)=>void;
}) {
  const [open,setOpen] = useState(false);
  const [selection,setSelection]=useState('');
  const records=useMemo(()=>[
    ...claims.map(c=>({id:'claim-'+c.claimId,label:c.statement,kind:'Claim',supports:c.supportingEvidenceIds,against:c.contradictingEvidenceIds})),
    ...hypotheses.map((h,i)=>({id:'hyp-'+(h.id??h.hypothesisId??i),label:h.summary,kind:'Hypothesis',supports:h.supportingEvidenceIds,against:h.contradictingEvidenceIds}))
  ].filter(r=>r.supports?.length || r.against?.length),[claims,hypotheses]);
  if (!records.length) return null;
  const record=records.find(r=>r.id===selection)??records[0];
  return <details className="relations" onToggle={e=>setOpen(e.currentTarget.open)}><summary><GitFork size={16}/> Evidence relationships <span>{records.length} linked records</span></summary>
    {open && <><label>Trace a relationship<select value={record.id} onChange={e=>setSelection(e.target.value)}>{records.map(r=><option key={r.id} value={r.id}>{r.kind} · {r.label}</option>)}</select></label>
    <p>{record.label}</p>
    {[{name:'Supports',ids:record.supports},{name:'Contradicts',ids:record.against}].map(group=>group.ids?.length ? <div className="relation-lane" key={group.name}><strong>{group.name}</strong>
      {group.ids.map((id,i)=><button key={id+i} onClick={()=>onSelect(id)}><ChevronRight size={14}/><code>{id}</code><span>{evidence.find(e=>e.evidenceId===id)?.evidenceType??'Unresolved reference'}</span></button>)}</div>:null)}
    </>}
  </details>;
}
