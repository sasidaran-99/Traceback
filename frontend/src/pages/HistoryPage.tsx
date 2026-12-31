import { candidateScoreFor } from '../utils/verdictAggregation';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Search,
  Filter,
  ExternalLink,
  RefreshCw,
  Clock,
  AlertCircle,
  X,
  ShieldCheck,
  Cpu,
  Layers,
  Server,
} from 'lucide-react';
import { useInvestigationIndex } from '../hooks/useInvestigationIndex';
import { VerdictBadge } from '../components/shared/VerdictBadge';
import { TechnicalChip } from '../components/shared/TechnicalChip';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { formatDate, formatConfidence } from '../utils/formatters';

export const HistoryPage: React.FC = () => {
  const index = useInvestigationIndex();
  const { isLoading } = index;
  const error = index.sources.some(({resource})=>!!resource.message);



  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [expanded,setExpanded]=useState<string|null>(null);
  const [verdictFilter, setVerdictFilter] = useState('ALL');
  const [envFilter, setEnvFilter] = useState('ALL');

  // Selected row for contextual inspector
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchHistory = index.retry;
  const items = index.items;
  // Unique environments
  const environments = React.useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => {
      if (i.environment) set.add(i.environment);
    });
    return Array.from(set);
  }, [items]);

  // Filtered investigations
  const filtered = React.useMemo(() => {
    return items.filter((inv) => {
      const matchesSearch =
        searchTerm.trim() === '' ||
        inv.investigationId.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        inv.serviceName.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        (inv.primaryRootCause && inv.primaryRootCause.toLowerCase().includes(searchTerm.trim().toLowerCase())) ||
        (inv.topHypothesis?.summary && inv.topHypothesis.summary.toLowerCase().includes(searchTerm.trim().toLowerCase()));

      const matchesVerdict =
        verdictFilter === 'ALL' ||
        inv.verdict === verdictFilter ||
        (verdictFilter === 'PENDING' && (inv.verdict === 'REPORT_PENDING' || inv.verdict === 'PENDING'));

      const matchesEnv = envFilter === 'ALL' || inv.environment === envFilter;

      return matchesSearch && matchesVerdict && matchesEnv;
    });
  }, [items, searchTerm, verdictFilter, envFilter]);

  const selectedItem = React.useMemo(() => {
    if (!selectedId) return null;
    return items.find((i) => i.investigationId === selectedId) || null;
  }, [items, selectedId]);

  const filterTabs = [
    { id: 'ALL', label: 'All' },
    { id: 'CONFIRMED', label: 'Confirmed' },
    { id: 'PROBABLE', label: 'Probable' },
    { id: 'INSUFFICIENT_EVIDENCE', label: 'Insufficient Evidence' },
    { id: 'PENDING', label: 'Pending' },
    { id: 'FAILED', label: 'Failed' },
  ];

  return (
    <div className="archive-workspace space-y-4 font-sans select-none">
      {/* Compact Operational Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#1F262E]">
        <div>
          <h2 className="text-base font-mono font-bold text-ink flex items-center gap-2">
            <History className="w-4 h-4 text-link" />
            Investigation Archive
          </h2>
          <p className="text-xs text-muted mt-0.5 font-sans">
            Complete persistent record of autonomous forensic investigations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-secondary">
            {isLoading || error && !items.length ? 'Awaiting registry data' : <>{index.incomplete ? 'Available' : 'Showing'} <strong className="text-ink">{filtered.length}</strong> of {items.length} records</>}
          </span>
          <button
            onClick={fetchHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-surface hover:bg-raised text-xs font-mono text-secondary hover:text-ink transition-colors"
            title="Sync records with database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-lg border border-line bg-surface">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, service name, or summary keyword..." aria-label="Search investigation archive"
            className="w-full pl-8 pr-3 py-1.5 rounded-md border border-line bg-canvas font-mono text-xs text-ink placeholder:text-muted focus:outline-none focus:border-[#7FA3C4]"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2 text-muted hover:text-ink"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Environment Filter */}
        {environments.length > 1 && (
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <Filter className="w-3.5 h-3.5 text-muted" />
            <select
              aria-label="Environment" value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-md border border-line bg-canvas text-xs font-mono text-secondary focus:outline-none focus:border-[#7FA3C4]"
            >
              <option value="ALL">All Environments</option>
              {environments.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Verdict Filter Chips */}
        <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
          {filterTabs.map((tab) => (
            <button
              key={tab.id} aria-pressed={verdictFilter===tab.id}
              onClick={() => setVerdictFilter(tab.id)}
              className={`px-2.5 py-1 rounded-md transition-colors text-xs ${
                verdictFilter === tab.id
                  ? 'bg-raised text-ink border border-[#7FA3C4]/50 font-medium'
                  : 'text-secondary hover:text-ink hover:bg-raised/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {index.sources.filter(s=>s.resource.message).map(({label,resource})=><div role="alert" className="resource-note" key={label}>{label} {resource.status}. {resource.message} <button onClick={resource.retry}>Retry {label.toLowerCase()}</button></div>)}
      {/* Content */}
      {isLoading ? (
        <div className="py-12">
          <LoadingSpinner label="Fetching investigations from backend registry..." />
        </div>
      ) : error && !items.length ? (
        <div className="p-3.5 rounded-lg border border-[#C86A6A]/30 bg-surface text-xs text-[#C86A6A] flex items-center gap-2 border-l-[3px] border-l-[#C86A6A]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Archive data unavailable</span>
        </div>
      ) : !items.length && !index.incomplete ? (
        <div className="ops-empty"><History size={26}/><h3>No archived investigations</h3>
          <p>Completed investigations and their recorded verdicts appear here.</p>
          <Link className="work-action" to="/new">Start an investigation</Link></div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-lg border border-line bg-surface text-center text-muted text-xs space-y-2">
          <p className="font-mono text-secondary">No investigations match your active filter criteria.</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setVerdictFilter('ALL');
              setEnvFilter('ALL');
            }}
            className="text-xs font-mono text-link underline hover:text-ink"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Table Container - Takes full width or 8 cols if inspector is open */}
          <div className={selectedItem ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <div className="rounded-lg border border-line bg-surface overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="case-list w-full text-left text-xs">
                  <thead className="bg-[#0E1216] border-b border-line text-muted font-mono uppercase text-[11px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4 font-semibold">Investigation ID</th>
                      <th className="py-2.5 px-4 font-semibold">Service</th>
                      <th className="py-2.5 px-4 font-semibold">Environment</th>
                      <th className="py-2.5 px-4 font-semibold">Status / Verdict</th>
                      <th className="py-2.5 px-4 font-semibold">Commits / Errors</th>
                      <th className="py-2.5 px-4 font-semibold">Leading Root-Cause Hypothesis</th>
                      <th className="py-2.5 px-4 font-semibold">
                        <span
                          className="cursor-help border-b border-dotted border-line"
                          title="Deterministic ranking score based on heuristic formula (S = T + O + A - C, not a statistical probability)"
                        >
                          Candidate Score
                        </span>
                      </th>
                      <th className="py-2.5 px-4 font-semibold">Updated</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Dossier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F262E] text-ink font-mono">
                    {filtered.map((inv) => {
                      const rootCause =
                        inv.primaryRootCause ||
                        inv.report?.primarySuspectedRootCause ||
                        inv.topHypothesis?.summary ||
                        'No cause recorded';

                      const cleanRootCause = rootCause.replace(/^[A-Z_]+:\s*/, '');

                      const candidateScore = candidateScoreFor(inv.report, inv.topHypothesis);

                      const updatedTime = inv.completedAt || inv.startedAt;
                      const isSelected = selectedId === inv.investigationId;

                      return (
                        <tr
                          key={inv.investigationId}
                          tabIndex={0} aria-label={'Preview investigation '+inv.investigationId}
                          onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setSelectedId(isSelected ? null : inv.investigationId); } }}
                          onClick={() => setSelectedId(isSelected ? null : inv.investigationId)}
                          className={`transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-raised border-l-2 border-l-[#7FA3C4]'
                              : 'hover:bg-raised/60'
                          }`}
                        >
                          {/* ID */}
                          <td data-label="Case" className="py-2.5 px-4">
                            <TechnicalChip
                              value={inv.investigationId}
                              truncateLength={8}
                              variant="code"
                            />
                          </td>

                          {/* Service */}
                          <td data-label="Service" className="py-2.5 px-4 font-semibold text-ink font-sans">
                            {inv.serviceName}
                          </td>

                          {/* Environment */}
                          <td data-label="Environment" className="py-2.5 px-4 text-secondary capitalize font-mono text-[11px]">
                            {inv.environment}
                          </td>

                          {/* Status / Verdict */}
                          <td data-label="Verdict" className="py-2.5 px-4">
                            <VerdictBadge
                              verdict={inv.verdict}
                              size="sm"
                            />
                          </td>

                          {/* Commits / Errors */}
                          <td data-label="Analyzed" className="py-2.5 px-4 text-secondary text-[11px]">
                            <span className="tabular-nums">{inv.commitsAnalyzed ?? '—'} commits</span>
                            <span className="text-muted block tabular-nums">{inv.errorsDetected ?? '—'} errors</span>
                          </td>

                          {/* Leading Root-Cause */}
                          <td data-label="Suspected cause" className="py-2.5 px-4 max-w-sm">
                            <p
                              className={expanded===inv.investigationId?'text-secondary text-xs':'line-clamp-2 text-secondary font-sans text-xs leading-snug'}
                              title={cleanRootCause}
                            >
                              {cleanRootCause}
                            </p>
                            {cleanRootCause.length>80 && <button className="text-link" aria-expanded={expanded===inv.investigationId}
                              onClick={event=>{event.stopPropagation();setExpanded(expanded===inv.investigationId?null:inv.investigationId);}}>
                              {expanded===inv.investigationId?'Show less':'Show full'}
                            </button>}
                          </td>

                          {/* Candidate Score */}
                          <td data-label="Heuristic score" className="py-2.5 px-4 font-mono text-xs">
                            {candidateScore !== undefined ? (
                              <span
                                className={`font-bold text-xs block tabular-nums ${
                                  candidateScore >= 0.7
                                    ? 'text-[#4FA88A]'
                                    : candidateScore >= 0.4
                                    ? 'text-link'
                                    : 'text-muted'
                                }`}
                                title={`Heuristic candidate score: ${formatConfidence(candidateScore)} (deterministic ranking metric S = T + O + A - C, not a statistical probability)`}
                              >
                                {formatConfidence(candidateScore)}
                              </span>
                            ) : (
                              <span
                                className="text-muted text-xs italic font-mono block"
                                title={inv.verdict === 'INSUFFICIENT_EVIDENCE' ? 'Telemetry insufficient to compute candidate score' : 'No deterministic candidate score recorded'}
                              >
                                Unscored
                              </span>
                            )}
                          </td>

                          {/* Date */}
                          <td data-label="Updated" className="py-2.5 px-4 text-muted text-[11px] whitespace-nowrap" title={formatDate(updatedTime)}>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-muted" />
                              {formatDate(updatedTime)}
                            </span>
                          </td>

                          {/* Dossier Link */}
                          <td data-label="Dossier" className="py-2.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <Link
                              to={`/investigations/${inv.investigationId}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-raised hover:bg-[#222B35] text-xs font-mono text-link hover:text-ink border border-line transition-colors"
                              title="Open full investigation dossier"
                            >
                              <span>Dossier</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Selected Row Inspector Panel (Desktop 4 cols) */}
          {selectedItem && (
            <div className="lg:col-span-4 p-4 rounded-lg border border-line bg-surface space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1F262E]">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-link" />
                  <span className="text-xs font-mono font-semibold text-ink">
                    Record Inspector
                  </span>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="text-muted hover:text-ink p-0.5 rounded"
                  title="Close inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs font-sans">
                <div>
                  <span className="text-[11px] font-mono text-muted uppercase tracking-wider block mb-1">
                    Investigation ID
                  </span>
                  <div className="font-mono text-xs text-ink break-all bg-canvas p-2 rounded border border-[#1F262E]">
                    {selectedItem.investigationId}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 rounded bg-canvas border border-[#1F262E]">
                    <span className="text-[10px] text-muted block">Service</span>
                    <span className="text-ink font-semibold flex items-center gap-1 mt-0.5">
                      <Server className="w-3 h-3 text-link" />
                      {selectedItem.serviceName}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-canvas border border-[#1F262E]">
                    <span className="text-[10px] text-muted block">Environment</span>
                    <span className="text-ink capitalize flex items-center gap-1 mt-0.5">
                      <Layers className="w-3 h-3 text-link" />
                      {selectedItem.environment}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-mono text-muted uppercase tracking-wider block mb-1">
                    Grounding Verdict
                  </span>
                  <div className="flex items-center gap-2">
                    <VerdictBadge verdict={selectedItem.verdict} size="md" />
                    {selectedItem.verdict === 'CONFIRMED' && (
                      <span className="text-[11px] font-mono text-[#4FA88A] flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Deterministic causal proof
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-mono text-muted uppercase tracking-wider block mb-1">
                    Suspected Root Cause
                  </span>
                  <p className="text-xs text-secondary bg-canvas p-2.5 rounded border border-[#1F262E] leading-relaxed">
                    {selectedItem.primaryRootCause ||
                      selectedItem.report?.primarySuspectedRootCause ||
                      selectedItem.topHypothesis?.summary ||
                      'Inconclusive telemetry / Honest abstention'}
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    to={`/investigations/${selectedItem.investigationId}`}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-[#3A6C96] hover:bg-[#457CAB] text-white text-xs font-mono font-medium transition-colors shadow-xs"
                  >
                    <span>Open Full Case File Dossier</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
