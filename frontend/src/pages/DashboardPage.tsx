import { useState } from 'react';
import { matchesSlice, type Slice } from '../components/dashboard/ActivityBreakdown';
import { Link } from 'react-router-dom';
import { AlertTriangle, ChevronRight, FolderGit2, RefreshCw } from 'lucide-react';
import { StatsOverview, needsAttention } from '../components/dashboard/StatsOverview';
import { RecentInvestigations } from '../components/dashboard/RecentInvestigations';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { VerdictBadge } from '../components/shared/VerdictBadge';
import { useInvestigationIndex } from '../hooks/useInvestigationIndex';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const index = useInvestigationIndex();
  const { openPersonaModal, isAuthenticated } = useAuth();
  const [verdictFilter, setVerdictFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selection,select]=useState<Slice|null>(null);
  const matches=index.items.filter(item=>matchesSlice(item,selection));
  const attention = index.items.filter(item=>needsAttention(item)||item.verdict==='INSUFFICIENT_EVIDENCE');
  const failures = index.sources.filter(source=>source.resource.message);
  const forbidden = failures.some(({resource})=>resource.status === 'forbidden');
  return <div className="triage-workspace">
    <div className="ops-header"><div><h2>Investigation overview</h2>
      <p>Review recent failures and the evidence behind each verdict.</p>
    </div><button className="shell-secondary" onClick={index.retry} disabled={index.isLoading}>
      <RefreshCw size={15} className={index.isLoading?'animate-spin':''}/> Refresh
    </button></div>
    {index.isLoading && <LoadingSpinner label="Loading investigation records…"/>}
    {failures.length>0 && <section className="ops-unavailable" role="alert">
      <FolderGit2 size={26}/><h3>{forbidden && !isAuthenticated?'Sign in to view investigations':'Investigation data unavailable'}</h3>
      {forbidden && !isAuthenticated && <button className="work-action" onClick={openPersonaModal}>Sign in</button>}
      {failures.map(({label,resource})=><div key={label}><span>{label}</span> <span>{resource.message}</span>
        <button className="shell-secondary" onClick={resource.retry}>Retry {label.toLowerCase()}</button></div>)}
    </section>}
    {!index.incomplete && <StatsOverview selection={selection} select={select} authoritativeItems={index.items} hideFlaggedSection activeVerdictFilter={verdictFilter} onSelectVerdictFilter={setVerdictFilter}/>}
    {attention.length>0 && <details className="ops-attention"><summary><AlertTriangle size={16}/>
      <strong>Needs attention</strong><span>{attention.length} to review</span><ChevronRight size={16}/></summary>
      {attention.map(item=><Link key={item.investigationId} to={`/investigations/${item.investigationId}`}>
        <span>{item.serviceName} · <code>{item.investigationId.slice(0,8)}</code></span><VerdictBadge verdict={item.verdict} size="sm"/><span>Review dossier</span></Link>)}
    </details>}
    {selection && <button className="shell-secondary slice-clear" onClick={()=>select(null)}>
      {selection.group} · {selection.value} ({matches.length}) × Clear filter
    </button>}
    {!!matches.length && <RecentInvestigations authoritativeItems={matches} verdictFilter={verdictFilter}
      onVerdictFilterChange={setVerdictFilter} searchQuery={searchQuery} onSearchQueryChange={setSearchQuery}/>}
    {!index.incomplete && !index.items.length && <div className="ops-empty"><FolderGit2 size={28}/>
      <h3>No investigations recorded yet</h3><p>Start with a Git repository and a failure log or stack trace.</p>
      <Link className="work-action" to="/new">Start first investigation</Link></div>}
    <details className="triage-guide"><summary>Investigation methods</summary>
      <p>Don't just tell developers that something broke — prove where, when, and why it occurred with deterministic code-level correlation.</p>
    </details>
  </div>;
}
