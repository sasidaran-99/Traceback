import './dossier.css';
import { Modal } from '../components/shared/Modal';
import { EvidenceRelationships } from '../components/evidence/EvidenceRelationships';
import React, { useCallback, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  GitBranch,
  ShieldCheck,
  FileText,
  Clock,
  Globe,
  Terminal,
  AlertCircle,
  Copy,
  Check,
  ChevronRight,
  FolderOpen,
  Server,
  Layers,
  Cpu,
  Wrench,
} from 'lucide-react';
import { HypothesesList } from '../components/investigation/HypothesesList';
import { ConfidenceBreakdownView } from '../components/investigation/ConfidenceBreakdownView';
import { ClaimValidationTable } from '../components/investigation/ClaimValidationTable';
import { ExternalResearchList } from '../components/investigation/ExternalResearchList';
import { AgentAuditTrail } from '../components/investigation/AgentAuditTrail';
import { EvidenceExplorer } from '../components/evidence/EvidenceExplorer';
import { ChronologicalTimeline } from '../components/timeline/ChronologicalTimeline';
import { AiReasoningPanel } from '../components/investigation/AiReasoningPanel';
import { ContextualInspector, type InspectorSelection } from '../components/investigation/ContextualInspector';
import { RemediationOperationsList } from '../components/remediation/RemediationOperationsList';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { StatusPill } from '../components/shared/StatusPill';
import { Badge } from '../components/shared/Badge';
import { formatDate } from '../utils/formatters';
import { investigationApi } from '../api/investigationApi';
import { useResource } from '../hooks/useResource';
import { buildAuthoritativeInvestigations, candidateScoreFor } from '../utils/verdictAggregation';

export const InvestigationDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  return <CaseFile key={id} id={id} />;
};

function useCaseResource<T>(load: (id: string) => Promise<T>, id: string) {
  return useResource(useCallback(() => load(id), [id, load]));
}

const CaseFile = ({ id }: { id: string }) => {
  // Active Tab
  const [activeTab, setActiveTab] = useState<
    'overview' | 'hypotheses' | 'claims' | 'evidence' | 'timeline' | 'research' | 'audit' | 'remediations'
  >('overview');
  const [remediationCount, setRemediationCount] = useState<number | null>(null);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [evidenceFromMap, setEvidenceFromMap] = useState(false);
  const [previousSection, setPreviousSection] = useState<typeof activeTab>();
  const selectionLabels: Record<string, string> = { claims: 'SELECTED FROM CLAIM', hypotheses: 'SELECTED FROM HYPOTHESIS', timeline: 'SELECTED FROM TIMELINE' };
  const [selectedItem, setSelectedItem] = useState<InspectorSelection>(null);
  const [focusedInspector, setFocusedInspector] = useState(false);
  const inspect = (selection: InspectorSelection) => {
    setSelectedItem(selection);
    setFocusedInspector(typeof matchMedia === 'function' && matchMedia('(max-width: 1050px)').matches);
  };
  const [copiedId, setCopiedId] = useState(false);

  // Tab Strip Scroll State & Refs
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  const copyId = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSelectEvidence = (evidenceId: string, fromMap = false) => {
    setEvidenceFromMap(fromMap);
    if (activeTab !== 'evidence') setPreviousSection(activeTab);
    setFocusedInspector(false);
    setSelectedEvidenceId(evidenceId);
    setActiveTab('evidence');
    const found = evidenceItems.find((e) => e.evidenceId === evidenceId);
    if (found) {
      if (fromMap) inspect({ type: 'evidence', item: found });
      else setSelectedItem({ type: 'evidence', item: found });
    } else {
      setSelectedItem(null);
    }
  };

  const report = useCaseResource(investigationApi.getAgentReport, id);
  const registry = useCaseResource(investigationApi.getInvestigation, id);
  const hypothesesResource = useCaseResource(investigationApi.getHypotheses, id);
  const claimsResource = useCaseResource(investigationApi.getClaims, id);
  const evidence = useCaseResource(investigationApi.getEvidence, id);
  const timeline = useCaseResource(investigationApi.getTimeline, id);
  const research = useCaseResource(investigationApi.getResearchFindings, id);
  const audit = useCaseResource(investigationApi.getAgentSteps, id);
  const sections = {overview: report, hypotheses: hypothesesResource, claims: claimsResource, evidence, timeline, research, audit};
  const section = activeTab === 'remediations' ? undefined : sections[activeTab];
  const agentReport = report.data;
  const deterministicInfo = registry.data;
  const hypotheses = hypothesesResource.data ?? [];
  const claims = agentReport?.validatedClaims?.length ? agentReport.validatedClaims : claimsResource.data ?? [];
  const evidenceItems = evidence.data ?? [];
  const timelineEvents = timeline.data ?? [];
  const researchFindings = research.data?.length ? research.data : (agentReport?.externalResearchFindings ?? []).map(item =>
    typeof item === 'string' ? { title: item, snippet: item } : item);
  const agentSteps = audit.data?.length ? audit.data : agentReport?.investigationSteps ?? [];

  const notFound = registry.status === 'missing' && report.status === 'missing';
  const error = !agentReport && !deterministicInfo ? [registry.message, report.message].filter(Boolean).join(' · ') : '';
  const fetchAllData = () => { void registry.retry(); void report.retry(); };
  const hasFallback = activeTab === 'overview' && !!deterministicInfo || activeTab === 'claims' && claims.length > 0 ||
    activeTab === 'research' && researchFindings.length > 0 || activeTab === 'audit' && agentSteps.length > 0;
  const showSection = !section || !!section.data || hasFallback;
  const hasArtifacts = [hypotheses, claims, evidenceItems, timelineEvents, researchFindings, agentSteps].some(items => items.length > 0);
  const isLoading = !hasArtifacts && !agentReport && !deterministicInfo && (report.status === 'loading' || registry.status === 'loading');
  if (isLoading) {
    return (
      <div className="p-16 flex items-center justify-center font-sans">
        <LoadingSpinner label="Retrieving investigation dossier and evidence artifacts..." size="lg" />
      </div>
    );
  }

  if (!agentReport && !deterministicInfo && !hasArtifacts) {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-4 text-center font-sans">
        <div className="p-5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-300">
          <AlertCircle className="w-6 h-6 mx-auto mb-2 text-rose-400" />
          <h3 className="font-mono font-bold text-sm mb-1">{notFound ? 'Investigation Dossier Not Found' : 'Investigation dossier unavailable'}</h3>
          <p className="font-sans leading-relaxed">{notFound ? `No investigation with ID '${id}' found in database records.` : error}</p>
        </div>
        <div className="flex justify-center gap-3">
          <button
            onClick={fetchAllData}
            className="px-3.5 py-2 rounded-lg border border-line bg-surface text-xs font-mono text-secondary hover:text-ink transition-colors"
          >
            Retry Request
          </button>
          <Link
            to="/history"
            className="px-3.5 py-2 rounded-lg bg-[#3A6C96] text-white text-xs font-mono font-semibold hover:bg-[#457CAB] transition-colors"
          >
            Return to History
          </Link>
        </div>
      </div>
    );
  }

  // Derive display values
  const invId = id || agentReport?.investigationId || deterministicInfo?.investigationId || 'UNKNOWN';
  const service = deterministicInfo?.serviceName || 'Unknown service';
  const env = deterministicInfo?.environment || 'Unknown environment';
  const mode = deterministicInfo?.investigationMode;
  const item = buildAuthoritativeInvestigations(deterministicInfo ? [deterministicInfo] : [], agentReport ? [agentReport] : [])[0];
  const verdict = item?.verdict === 'REPORT_PENDING' && report.status !== 'missing' && !agentReport ? 'UNKNOWN' : item?.verdict ?? 'UNKNOWN';
  const summary = agentReport?.summary || deterministicInfo?.topHypothesis?.summary || 'No investigation summary recorded.';
  const primarySuspect = agentReport?.primarySuspectedRootCause || deterministicInfo?.topHypothesis?.summary;
  const createdAt = agentReport?.generatedAt || deterministicInfo?.startedAt;
  const isFallback = agentReport?.aiReasoningSummary?.includes('Deterministic fallback') || false;

  const supportingCount = agentReport?.supportingEvidenceIds?.length;
  const contradictoryCount = agentReport?.contradictoryEvidenceIds?.length;

  const breakdown =
    agentReport?.deterministicConfidenceBreakdown ||
    hypotheses[0]?.confidenceBreakdown ||
    deterministicInfo?.topHypothesis?.confidenceBreakdown ||
    null;

  // Real candidate score from deterministic breakdown or top hypothesis (NO fabricated 0.95/0.75 fallbacks)
  const candidateScore = candidateScoreFor(agentReport, deterministicInfo?.topHypothesis, hypotheses[0]);

  const getRootCauseBorderClass = (st: string) => {
    const norm = st.toUpperCase();
    if (norm === 'CONFIRMED' || norm === 'SUPPORTED') return 'border-l-[#4FA88A]';
    if (norm === 'PROBABLE' || norm === 'PARTIALLY_SUPPORTED' || norm === 'PROPOSED') return 'border-l-[#C9A24A]';
    return 'border-l-[#7C8796]';
  };

  const isSuspiciousLowEvidence =
    verdict.toUpperCase() === 'CONFIRMED' &&
    supportingCount === 0;

  const tabs = [
    { id: 'overview', label: 'AI Report & Overview', icon: Sparkles, count: undefined },
    { id: 'hypotheses', label: `Hypotheses (${hypothesesResource.data || hypotheses.length ? hypotheses.length : '—'})`, icon: GitBranch, count: hypotheses.length },
    { id: 'claims', label: `Claims (${claimsResource.data || claims.length ? claims.length : '—'})`, icon: ShieldCheck, count: claims.length },
    { id: 'evidence', label: `Evidence (${evidence.data || evidenceItems.length ? evidenceItems.length : '—'})`, icon: FileText, count: evidenceItems.length },
    { id: 'timeline', label: `Timeline (${timeline.data || timelineEvents.length ? timelineEvents.length : '—'})`, icon: Clock, count: timelineEvents.length },
    { id: 'research', label: `Research (${research.data || researchFindings.length ? researchFindings.length : '—'})`, icon: Globe, count: researchFindings.length },
    { id: 'audit', label: `Agent Steps (${audit.data || agentSteps.length ? agentSteps.length : '—'})`, icon: Terminal, count: agentSteps.length },
    { id: 'remediations', label: `Remediations (${remediationCount ?? '—'})`, icon: Wrench, count: remediationCount },
  ];

  const inspector = (<ContextualInspector
            selection={selectedItem}
            verdict={verdict}
            candidateScore={candidateScore}
            supportingCount={supportingCount}
            contradictoryCount={contradictoryCount}
            onSelectEvidence={handleSelectEvidence}
            onClearSelection={() => {setSelectedItem(null); setFocusedInspector(false);}}
          />);
  return (
    <div className="case-workspace space-y-4 font-sans">
      <header className="case-title">
        <div className="case-identity"><span className="case-symbol" aria-hidden="true"><GitBranch size={24}/></span>
          <div><p>Investigation dossier</p><h1>{service}</h1></div>
        </div><StatusPill status={verdict}/>
      </header>
      {/* Sticky Case File Context Strip (always visible while scrolling) */}
      <div className="case-metadata sticky top-0 z-10 bg-[#0E1216]/95 backdrop-blur-md border border-line p-3 rounded-lg shadow-sm flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Breadcrumb nav */}
          <div className="flex items-center gap-1.5 text-muted">
            <Link to="/history" className="hover:text-link transition-colors flex items-center gap-1">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Investigations</span>
            </Link>
            <ChevronRight className="w-3 h-3 text-[#2A323C]" />
          </div>

          {/* ID chip with copy button */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-surface border border-[#1F262E] text-secondary">
            <span className="text-muted">ID:</span>
            <span className="text-ink">{invId}</span>
            <button
              onClick={() => copyId(invId)}
              className="ml-0.5 text-muted hover:text-ink focus:outline-none"
              title="Copy Investigation ID"
            >
              {copiedId ? <Check className="w-3 h-3 text-[#4FA88A]" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>

          {/* Service & Environment */}
          <div className="flex items-center gap-1 text-ink px-2 py-0.5 rounded bg-raised border border-[#1F262E]">
            <Server className="w-3 h-3 text-link" />
            <span className="font-semibold">{service}</span>
          </div>

          <div className="flex items-center gap-1 text-secondary px-2 py-0.5 rounded bg-raised border border-[#1F262E]">
            <Layers className="w-3 h-3 text-muted" />
            <span className="capitalize">{env}</span>
          </div>

          {mode && (
            <Badge variant="blue" mono size="sm">
              {mode.replace(/_/g, ' ')}
            </Badge>
          )}
        </div>

        {/* Right side verdict & score in context strip */}
        <div className="flex items-center gap-2.5">
          {isFallback && (
            <span
              className="text-[10px] px-2 py-0.5 rounded bg-raised text-[#C9A24A] border border-line font-semibold"
              title="Generated using deterministic rules because Bifrost AI Gateway was offline or unconfigured"
            >
              DETERMINISTIC FALLBACK
            </span>
          )}

          {candidateScore !== undefined ? (
            <span
              className="text-xs text-link font-bold tabular-nums flex items-center gap-1"
              title="Deterministic ranking score based on heuristic formula (S = T + O + A - C, not a statistical probability)"
            >
              <span className="text-[10px] text-muted uppercase font-normal">Candidate Score:</span>
              <span>{(candidateScore * 100).toFixed(0)}%</span>
            </span>
          ) : (
            <span
              className="text-xs text-muted font-mono flex items-center gap-1 px-2 py-0.5 rounded bg-surface border border-[#1F262E]"
              title={verdict === 'INSUFFICIENT_EVIDENCE' ? 'Telemetry is insufficient to score candidate correlation' : 'No deterministic candidate score recorded'}
            >
              <span className="text-[10px] text-muted uppercase font-normal">Candidate Score:</span>
              <span className="text-secondary italic">
                {verdict === 'INSUFFICIENT_EVIDENCE' ? 'Telemetry Insufficient' : 'Unscored'}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* 3-ZONE FORENSIC CASE FILE WORKBENCH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ================= ZONE 1: Section Index (Left 2 cols) ================= */}
        <div className="lg:col-span-2 space-y-3">
          <div className="rounded-lg border border-line bg-surface p-2 space-y-1">
            <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-muted font-semibold border-b border-[#1F262E]">
              Case Sections
            </div>

            {/* Vertical Index Rail */}
            <div
              ref={tabsContainerRef}
              role="tablist"
              aria-label="Investigation Dossier Tabs"
              className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible py-1 select-none"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    id={'tab-'+tab.id}
                    aria-controls="case-panel"
                    tabIndex={isActive ? 0 : -1}
                    onKeyDown={event => {
                      const i = tabs.indexOf(tab);
                      const positions: Record<string, number> = { Home: 0, End: tabs.length-1, ArrowRight: i+1, ArrowDown: i+1, ArrowLeft: i-1, ArrowUp: i-1 };
                      if (!(event.key in positions)) return;
                      event.preventDefault();
                      const next = tabs[(positions[event.key]+tabs.length)%tabs.length].id as typeof activeTab;
                      setActiveTab(next);
                      document.getElementById('tab-'+next)?.focus();
                    }}
                    aria-selected={isActive}
                    data-active={isActive ? 'true' : 'false'}
                    data-tab-id={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs font-mono transition-all text-left whitespace-nowrap lg:whitespace-normal shrink-0 ${
                      isActive
                        ? 'bg-raised text-ink border-l-2 border-[#7FA3C4] font-semibold shadow-xs'
                        : 'text-secondary hover:text-ink hover:bg-raised/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-link' : 'text-muted'}`} />
                      <span className="truncate">{tab.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* ================= ZONE 2: Main Reading & Analysis Area (Center 7 cols) ================= */}
        <div className="lg:col-span-7 space-y-5">
          {/* Executive Case Summary & Primary Root Cause */}
          <div className="case-finding p-4 rounded-lg border border-line bg-surface space-y-3.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-muted font-semibold flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-link" />
                  Executive Diagnostic Summary
                </span>
                <span className="text-[10px] font-mono text-muted">
                  {formatDate(createdAt)}
                </span>
              </div>
              <p className="text-sm text-ink font-sans leading-relaxed">
                {summary}
              </p>
            </div>

            {primarySuspect && (
              <div className={`case-cause p-3.5 rounded-lg border-l-[3px] ${getRootCauseBorderClass(verdict)} border-t border-r border-b border-[#1F262E] bg-canvas space-y-1`}>
                <span className="text-xs font-mono uppercase tracking-wider text-ink font-bold block">
                  Primary Suspected Root Cause
                </span>
                <p className="text-xs font-mono text-secondary leading-relaxed">
                  {primarySuspect}
                </p>
              </div>
            )}

            {isSuspiciousLowEvidence && (
              <div className="p-3 rounded-lg border-l-[3px] border-l-[#C9A24A] border border-[#1F262E] bg-canvas text-xs text-secondary flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#C9A24A] shrink-0 mt-0.5" />
                <p className="leading-relaxed font-sans text-xs">
                  <strong className="font-semibold text-ink">Review Advisory:</strong> Investigation status is CONFIRMED with zero registered supporting evidence records. Verify telemetry pipeline ingestion.
                </p>
              </div>
            )}
          </div>

          {selectedItem && <a className="inspector-jump" href="#case-inspector">Inspect selected record ↓</a>}
          {registry.message && <div role="status" className="resource-note">Registry record {registry.status}. <button onClick={registry.retry}>Retry registry</button></div>}
          {section?.message && <div role="status" className="resource-note">{activeTab === 'overview' ? 'Agent report' : activeTab} {section.status}. {section.message} <button onClick={section.retry}>Retry section</button></div>}
          {section?.status === 'loading' && <LoadingSpinner label="Loading section…" />}
          {activeTab === 'evidence' && selectedEvidenceId && !evidenceItems.some(item => item.evidenceId === selectedEvidenceId) &&
            <p className="resource-note">Unresolved evidence reference <code>{selectedEvidenceId}</code></p>}
          {/* Dynamic Content Panels based on Active Tab */}
          {showSection && <div role="tabpanel" id="case-panel" aria-labelledby={'tab-'+activeTab} className="space-y-5">
            {/* Tab 1: Overview & AI Report */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                {agentReport && (
                  <AiReasoningPanel
                    report={agentReport}
                    claims={claims}
                    onSelectEvidence={handleSelectEvidence}
                  />
                )}

                {breakdown && (
                  <ConfidenceBreakdownView
                    breakdown={breakdown}
                    overallScore={candidateScore}
                  />
                )}
              </div>
            )}

            {/* Tab 2: Hypotheses */}
            {activeTab === 'hypotheses' && (
              <div className="space-y-5">
                <HypothesesList
                  hypotheses={hypotheses}
                  onSelectEvidence={handleSelectEvidence}
                  onInspectHypothesis={(h) => inspect({ type: 'hypothesis', item: h })}
                />
                {(hypotheses[0]?.confidenceBreakdown || agentReport?.deterministicConfidenceBreakdown) && (
                  <ConfidenceBreakdownView
                    breakdown={
                      hypotheses[0]?.confidenceBreakdown ||
                      agentReport?.deterministicConfidenceBreakdown
                    }
                    overallScore={hypotheses[0]?.confidenceScore}
                  />
                )}
              </div>
            )}

            {/* Tab 3: Claim Validation */}
            {activeTab === 'claims' && (
              <div className="space-y-5">
                <ClaimValidationTable
                  claims={claims}
                  onSelectEvidence={handleSelectEvidence}
                  onInspectClaim={(c) => inspect({ type: 'claim', item: c })}
                />
              </div>
            )}

            {/* Tab 4: Evidence Explorer */}
            {activeTab === 'evidence' && (
              <div className="space-y-5">
                 {previousSection && <button className="back-link" onClick={() => { setActiveTab(previousSection); setPreviousSection(undefined); }}>← Return to {previousSection}</button>}
                <EvidenceRelationships claims={claims} hypotheses={hypotheses} evidence={evidenceItems}
                  inspectClaim={item=>inspect({type:'claim',item})}
                  inspectHypothesis={item=>inspect({type:'hypothesis',item})}
                  selectedId={selectedEvidenceId ?? undefined} onSelect={id => handleSelectEvidence(id, true)} />
                <EvidenceExplorer
                  evidenceItems={evidenceItems}
                  initialSearchTerm=""
                  highlightedEvidenceId={selectedEvidenceId || undefined}
                  scrollToTarget={!evidenceFromMap}
                  targetLabel={evidenceFromMap ? 'SELECTED FROM MAP' : selectionLabels[previousSection ?? ''] ?? 'SELECTED EVIDENCE'}
                  onClearHighlight={() => {
                    setSelectedEvidenceId(null);
                    setSelectedItem(null);
                  }}
                  preserveInventory={true}
                  onInspectEvidence={(e) => inspect({ type: 'evidence', item: e })}
                />
              </div>
            )}

            {/* Tab 5: Timeline */}
            {activeTab === 'timeline' && (
              <div className="space-y-5">
                <ChronologicalTimeline
                  events={timelineEvents}
                  onSelectEvidence={handleSelectEvidence}
                  onInspectTimelineEvent={(evt) => inspect({ type: 'timeline', item: evt })}
                />
              </div>
            )}

            {/* Tab 6: External Technical Research */}
            {activeTab === 'research' && (
              <div className="space-y-5">
                <ExternalResearchList
                  findings={researchFindings}
                  sourceUrls={agentReport?.sourceUrls}
                />
              </div>
            )}

            {/* Tab 7: Agent Audit Trail */}
            {activeTab === 'audit' && (
              <div className="space-y-5">
                <AgentAuditTrail steps={agentSteps} />
              </div>
            )}

            {/* Tab 8: Remediation Operations Journal */}
            {activeTab === 'remediations' && (
              <div className="space-y-5">
                <RemediationOperationsList
                  investigationId={id || ''}
                  onCountChange={setRemediationCount}
                />
              </div>
            )}
          </div>}
        </div>

        {/* ================= ZONE 3: Contextual Inspector (Right 3 cols) ================= */}
        <div id="case-inspector" className="case-inspector lg:col-span-3 space-y-4 lg:sticky lg:top-16">
          {selectedItem && <a className="inspector-jump" href="#case-panel">↑ Return to records</a>}
          {focusedInspector && selectedItem ? <Modal label="Record inspector" onClose={() => setFocusedInspector(false)}>
            <div className="focused-inspector"><button className="back-link" onClick={() => setFocusedInspector(false)}>Return to records</button>{inspector}</div>
          </Modal> : inspector}
          <div className="p-3 rounded-lg border border-[#1F262E] bg-surface space-y-2 text-[11px] font-mono text-muted ">
            <div className="text-[10px] uppercase tracking-wider text-secondary font-semibold">
              Registry File
            </div>
            <div className="space-y-1 pt-1 border-t border-[#1F262E]">
              <div className="flex justify-between">
                <span>Opened:</span>
                <span className="text-secondary">{formatDate(createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Evidence:</span>
                <span className="text-secondary">{evidence.data?.length ?? '—'} registered</span>
              </div>
              <div className="flex justify-between">
                <span>Claims:</span>
                <span className="text-secondary">{claimsResource.data || claims.length ? claims.length : '—'} recorded</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
