import { useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, FileText, GitFork } from 'lucide-react';
import type { InvestigationClaim, HypothesisResponse, EvidenceItem } from '../../api/types';

type Relation = 'Supports' | 'Contradicts' | 'References';
type Edge = { id: string; relation: Relation };

function evidenceEdges(supports?: string[], against?: string[], references?: string[]): Edge[] {
  const edges: Edge[] = [];
  const append = (ids: string[] | undefined, relation: Relation) => {
    for (const id of new Set(ids)) {
      if (id) edges.push({ id, relation });
    }
  };
  append(supports, 'Supports');
  append(against, 'Contradicts');
  const classified = new Set(edges.map(edge => edge.id));
  append(references?.filter(id => !classified.has(id)), 'References');
  return edges;
}

const pageSize = 5;

export function EvidenceRelationships({claims, hypotheses, evidence, selectedId, onSelect, inspectClaim, inspectHypothesis}: {
  claims: InvestigationClaim[];
  hypotheses: HypothesisResponse[];
  evidence: EvidenceItem[];
  selectedId?: string;
  inspectClaim?: (claim: InvestigationClaim)=>void;
  inspectHypothesis?: (hypothesis: HypothesisResponse)=>void;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState('');
  const [page, setPage] = useState(0);
  const [hovered, setHovered] = useState('');
  const inventory = useMemo(() => new Map(evidence.map(item => [item.evidenceId, item])), [evidence]);
  const records = useMemo(() => [
    ...claims.map(c => ({
      key: 'claim-' + c.claimId, id: c.claimId, label: c.statement, kind: 'Claim', status:c.status, inspect:inspectClaim && (()=>inspectClaim(c)),
      edges: evidenceEdges(c.supportingEvidenceIds, c.contradictingEvidenceIds),
    })),
    ...hypotheses.map((h, i) => ({
      key: 'hyp-' + (h.id ?? h.hypothesisId ?? i), id: h.id ?? h.hypothesisId,
      label: h.summary, kind: 'Hypothesis', status:h.status, inspect:inspectHypothesis && (()=>inspectHypothesis(h)),
      edges: evidenceEdges(h.supportingEvidenceIds, h.contradictingEvidenceIds, h.evidenceIds),
    })),
  ].filter(record => record.edges.length), [claims, hypotheses, inspectClaim, inspectHypothesis]);
  const record = records.find(r => r.key === selection) ?? records[0];
  if (!record) return null;

  const pages = Math.ceil(record.edges.length / pageSize);
  const currentPage = Math.min(page, pages - 1);
  const start = currentPage * pageSize;
  const visible = record.edges.slice(start, start + pageSize);
  const active = hovered || selectedId;

  return <details className="relations evidence-map" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><GitFork size={18}/> Evidence relationships <span>{records.length} linked {records.length === 1 ? 'record' : 'records'}</span><ChevronDown className="map-caret" size={16}/></summary>
    {open && <div className="map-interior">
      <label className="map-picker">Trace a relationship
        <select value={record.key} onChange={event => {setSelection(event.target.value); setPage(0); setHovered('');}}>
          {records.map(r => <option key={r.key} value={r.key}>{r.kind} · {r.label}</option>)}
        </select>
      </label>
      <div className="edge-summary">{(['Supports','Contradicts','References'] as const).map(relation=>
        <span key={relation} data-relation={relation}>{relation} · {record.edges.filter(edge=>edge.relation===relation).length}</span>
      )}</div>
      <div className="map-canvas" key={record.key + '-' + currentPage}>
        <div className="map-origin"><GitFork size={18}/><strong>{record.kind}</strong>{record.id && <code>{record.id}</code>}<p>{record.label}</p>
          {record.status && <small>{record.status.replace(/_/g,' ')}</small>}
          {record.inspect && <button type="button" onClick={record.inspect}>Inspect {record.kind.toLowerCase()} →</button>}
        </div>
        <svg className="map-wires" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
          {visible.map(({id, relation}, i) => {
            const y = 100 * (i + .5) / visible.length;
            return <path key={relation + id} data-relation={relation} data-lit={id === active}
              vectorEffect="non-scaling-stroke" d={'M0 50 C50 50 50 ' + y + ' 100 ' + y}/>;
          })}
        </svg>
        <div className="relation-lane map-targets">
          {visible.map(({id, relation}) => {
            const item = inventory.get(id);
            return <button key={relation + id} type="button" data-relation={relation} data-lit={id === active}
              aria-pressed={id === selectedId} onMouseEnter={() => setHovered(id)} onMouseLeave={() => setHovered('')}
              onFocus={() => setHovered(id)} onBlur={() => setHovered('')} onClick={() => onSelect(id)}>
              <small>{relation}</small><code>{id}</code><span><FileText size={12}/>{item?.evidenceType?.replace(/_/g, ' ') ?? 'Unresolved reference'}</span>
            </button>;
          })}
        </div>
      </div>
      {pages > 1 && <div className="map-pagination"><span>{start + 1}–{start + visible.length} of {record.edges.length} connections</span>
        <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} aria-label="Previous connections"><ChevronLeft size={16}/></button>
        <button type="button" disabled={currentPage + 1 === pages} onClick={() => setPage(currentPage + 1)} aria-label="Next connections"><ChevronRight size={16}/></button>
      </div>}
    </div>}
  </details>;
}
