import { useMemo } from 'react';
import { ActivityBreakdown, type Slice } from './ActivityBreakdown';
import { Link } from 'react-router-dom';
import { Activity, Bug, GitPullRequest, ShieldCheck } from 'lucide-react';
import type { InvestigationAgentReport, InvestigationResponse } from '../../api/types';
import { buildAuthoritativeInvestigations, calculateVerdictMetrics, type AuthoritativeInvestigationItem, type VerdictMetrics } from '../../utils/verdictAggregation';

interface StatsOverviewProps {
  selection?: Slice|null;
  select?: (slice:Slice|null)=>void;
  investigations?: InvestigationResponse[];
  agentReports?: InvestigationAgentReport[];
  authoritativeItems?: AuthoritativeInvestigationItem[];
  metrics?: VerdictMetrics;
  hideFlaggedSection?: boolean;
  activeVerdictFilter?: string;
  onSelectVerdictFilter?: (filter: string) => void;
}

export function needsAttention(item: AuthoritativeInvestigationItem) {
  return ['FAILED', 'PENDING', 'REPORT_PENDING'].includes(item.verdict) ||
    (item.verdict === 'CONFIRMED' && item.claimsCount === 0 && item.report?.supportingEvidenceIds?.length === 0);
}

const verdictTypes: Record<string, [string,string]> = {
  CONFIRMED: ['Confirmed', '#bbeb7c'],
  PROBABLE: ['Probable', '#e6bd79'],
  INSUFFICIENT_EVIDENCE: ['Insufficient', '#aab1c4'],
  PENDING: ['Pending', '#7cafa9'],
  FAILED: ['Failed', '#e18d84'],
};

export function StatsOverview({authoritativeItems, investigations, agentReports, metrics, hideFlaggedSection,
  selection=null, select, activeVerdictFilter, onSelectVerdictFilter}: StatsOverviewProps) {
  const items = useMemo(() => authoritativeItems ?? buildAuthoritativeInvestigations(investigations, agentReports),
    [authoritativeItems, investigations, agentReports]);
  const totals = metrics ?? calculateVerdictMetrics(items);
  const counts = new Map<string, number>();
  for (const item of items) {
    const verdict = item.verdict === 'REPORT_PENDING' ? 'PENDING' : item.verdict;
    counts.set(verdict, (counts.get(verdict) ?? 0) + 1);
  }
  const distribution = Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b));
  let position = 0;
  const segments = distribution.map(([verdict, count]) => {
    const start = position;
    position += count * 100 / items.length;
    return `${verdictTypes[verdict]?.[1] ?? '#88978b'} ${start}% ${position}%`;
  });
  const split = [totals.probableCount && `${totals.probableCount} Probable`, totals.insufficientCount && `${totals.insufficientCount} Insufficient`].filter(Boolean).join(' | ');
  const tiles = [
    {title:'Investigations', value:totals.totalAnalyzed, note:`${totals.totalAnalyzed} persisted record${totals.totalAnalyzed === 1 ? '' : 's'}`, icon:Activity},
    {title:'Errors diagnosed', value:totals.totalErrors ?? '—', note:'Across recorded runs', icon:Bug},
    {title:'Changes examined', value:totals.totalCommits ?? '—', note:'Commits analyzed', icon:GitPullRequest},
    {title:'Root-cause verdicts', value:`${totals.confirmedCount} Confirmed`, note:split || 'Evidence-backed conclusions', icon:ShieldCheck},
  ];
  const flagged = hideFlaggedSection ? [] : items.filter(needsAttention);
  return <section className="ops-summary" aria-label="Operational summary">
    <div className="ops-tiles">{tiles.map(({title,value,note,icon:Icon})=><div className="ops-tile" key={title}>
      <div><Icon size={16}/><span>{title}</span></div><strong>{value}</strong><small>{note}</small>
    </div>)}</div>
    <div className="intelligence">
    <section className="ops-verdicts" aria-label="Verdict distribution">
      <div className="verdict-wheel" aria-hidden="true" style={{background: segments.length ? `conic-gradient(${segments.join(',')})` : 'var(--line)'}}/>
      <div><h3>Verdict distribution</h3><small>{items.length} evaluated</small></div>
      <div className="ops-legend">{distribution.map(([value,count])=>{
        const [label,color]=verdictTypes[value] ?? [value.replace(/_/g,' ').toLowerCase(),'#88978b'];
        return <button type="button" key={value} aria-pressed={activeVerdictFilter===value} disabled={!onSelectVerdictFilter}
          onClick={()=>onSelectVerdictFilter?.(activeVerdictFilter===value?'ALL':value)}>
          <i style={{background:color}}/>{label} <b>{count}</b></button>;
      })}</div>
    </section>
    {select && <ActivityBreakdown items={items} selection={selection} select={select}/>}
    </div>
    {flagged.length>0 && <details className="ops-attention"><summary>Flagged for Review ({flagged.length})</summary>
      {flagged.map(item=><Link to={`/investigations/${item.investigationId}`} key={item.investigationId}>{item.serviceName} · Inspect</Link>)}</details>}
  </section>;
}
