import { BASE_URL } from '../api/client';
import React from 'react';
import { Link } from 'react-router-dom';
import { useHealth } from '../hooks/useHealth';
import {
  Server,
  ShieldCheck,
  Key,
  Cpu,
  Search,
  Database,
  Code,
  CheckCircle2,
  RefreshCw,
  Settings,
  ChevronRight,
  FolderGit2,
  Lock,
} from 'lucide-react';
import { Badge } from '../components/shared/Badge';

export const SettingsPage: React.FC = () => {
  const { isOnline, health, isChecking, error, checkHealth } = useHealth();
  const apiBaseUrl = BASE_URL || window.location.origin;

  return (
    <div className="settings-workspace space-y-6 max-w-5xl mx-auto font-sans">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-muted">
        <Link to="/" className="hover:text-link transition-colors flex items-center gap-1">
          <span>Platform</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#434D5C]" />
        <span className="text-ink font-medium">Settings</span>
      </nav>

      {/* Header */}
      <div className="pb-4 border-b border-line">
        <h1 className="text-xl sm:text-2xl font-mono font-bold text-ink flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-link" />
          System Settings &amp; Configuration
        </h1>
        <p className="text-xs sm:text-sm text-secondary mt-1.5 leading-relaxed font-sans">
          Review core engine runtime status, external AI research gateways, deterministic scoring parameters, and authorized repository paths.
        </p>
      </div>

      {/* 1. Spring Boot Backend Runtime Subsystem */}
      <div className="bg-surface border border-line rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1F262E]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-raised rounded-lg border border-line text-link">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink">Spring Boot Backend Runtime</h2>
              <p className="text-xs text-muted font-mono mt-0.5">
                Host: <code className="text-ink font-mono">{apiBaseUrl}</code>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => checkHealth()}
              disabled={isChecking}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-secondary hover:text-ink bg-raised hover:bg-[#222B35] border border-line rounded-lg transition-colors font-mono"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
              Check Health
            </button>
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-canvas border border-[#1F262E] font-mono text-xs">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-[#4FA88A]' : 'bg-[#C86A6A]'}`} />
              <span className="font-semibold text-ink">
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3.5 bg-canvas rounded-lg border border-[#1F262E]">
            <span className="text-muted block mb-1">Health Status</span>
            <span className="text-ink font-semibold">
              {health?.status || (error ? 'DOWN / UNREACHABLE' : 'CONNECTING...')}
            </span>
          </div>
          <div className="p-3.5 bg-canvas rounded-lg border border-[#1F262E]">
            <span className="text-muted block mb-1">Traceback Engine Version</span>
            <span className="text-ink font-semibold">{health?.version ?? 'Unavailable'}</span>
          </div>
          <div className="p-3.5 bg-canvas rounded-lg border border-[#1F262E]">
            <span className="text-muted block mb-1">Last Health Ping</span>
            <span className="text-secondary">
              {health?.timestamp ? new Date(health.timestamp).toLocaleTimeString() : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Core Subsystems & Integration Gateways Grid */}
      <div className="space-y-4">
        <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-muted">
          Architecture reference
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Bifrost AI Gateway - Neutral & Steel Blue */}
          <div className="bg-surface border border-line rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Key className="w-5 h-5 text-link" />
                <h3 className="text-sm font-semibold text-ink">Bifrost AI Gateway</h3>
              </div>
              <Badge variant="blue">Model gateway</Badge>
            </div>
            <p className="text-xs text-secondary leading-relaxed font-sans">
              Example deployment of an AI routing gateway (<code className="text-ink font-mono text-[11px]">http://localhost:8181/v1</code>) serving the Autonomous Agent. Authenticates via Virtual Key (<code className="text-ink font-mono text-[11px]">x-bf-vk</code>) with bounded retries and 180s timeout.
            </p>
            <div className="text-[11px] font-mono text-muted bg-canvas p-2.5 rounded-lg border border-[#1F262E] space-y-1">
              <div className="flex items-center justify-between">
                <span>Model / Provider:</span>
                <span className="text-link font-semibold">Configured by the backend</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Credentials:</span>
                <span className="text-[#4FA88A] flex items-center gap-1 font-semibold">
                  <Lock className="w-3 h-3" />
                  Server-managed
                </span>
              </div>
            </div>
          </div>

          {/* Deterministic Scoring Engine */}
          <div className="bg-surface border border-line rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-link" />
                <h3 className="text-sm font-semibold text-ink">Deterministic Scoring Engine</h3>
              </div>
              <Badge variant="neutral">Rule-Based</Badge>
            </div>
            <p className="text-xs text-secondary leading-relaxed font-sans">
              Executes JGit commit diffing, Java stack trace parsing, and structured log correlation. Operates deterministically without requiring external LLM availability.
            </p>
            <div className="text-[11px] font-mono text-muted bg-canvas p-2.5 rounded-lg border border-[#1F262E] space-y-1">
              <div className="flex items-center justify-between">
                <span>Scoring Formula:</span>
                <span className="text-ink font-semibold">S = T + O + A - C</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Normalization Scale:</span>
                <span className="text-secondary">Normalized = max(0, S) / 85.0</span>
              </div>
            </div>
          </div>

          {/* Technical Research Service */}
          <div className="bg-surface border border-line rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Search className="w-5 h-5 text-link" />
                <h3 className="text-sm font-semibold text-ink">Tavily Technical Research</h3>
              </div>
              <Badge variant="blue">Isolated Sandbox</Badge>
            </div>
            <p className="text-xs text-secondary leading-relaxed font-sans">
              External web search agent providing authoritative documentation, bug tracker analysis, and vendor advisories without contaminating local evidence checksums.
            </p>
            <div className="text-[11px] font-mono text-muted bg-canvas p-2.5 rounded-lg border border-[#1F262E] flex items-center justify-between">
              <span>Research Sandbox:</span>
              <span className="text-link font-semibold">Non-Evidence Isolated</span>
            </div>
          </div>

          {/* PostgreSQL 15 & Persistence */}
          <div className="bg-surface border border-line rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-[#4FA88A]" />
                <h3 className="text-sm font-semibold text-ink">PostgreSQL 15 &amp; Flyway</h3>
              </div>
              <Badge variant="green">Schema migrations</Badge>
            </div>
            <p className="text-xs text-secondary leading-relaxed font-sans">
              Relational event store maintaining events, relationships, incidents, and SHA-256 evidence registry records with JSONB metadata and indexing.
            </p>
            <div className="text-[11px] font-mono text-muted bg-canvas p-2.5 rounded-lg border border-[#1F262E] flex items-center justify-between">
              <span>Database Instance:</span>
              <span className="text-secondary font-semibold">Deployment-specific</span>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Security & Safety Architectural Boundaries */}
      <div className="bg-surface border border-line rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#4FA88A]">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="text-base font-semibold text-ink">Security Architecture &amp; Credentials Policy</h2>
        </div>
        <p className="text-xs text-secondary leading-relaxed font-sans">
          TraceBack enforces a zero-trust model between the web browser and external AI/search providers:
        </p>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-secondary font-sans">
          <li className="flex items-start gap-2.5 bg-canvas p-3.5 rounded-lg border border-[#1F262E]">
            <CheckCircle2 className="w-4 h-4 text-[#4FA88A] mt-0.5 shrink-0" />
            <span className="leading-relaxed"><strong className="text-ink">Zero Secret Leakage:</strong> Neither Bifrost virtual keys nor provider keys are ever transferred to or stored in client-side browser memory.</span>
          </li>
          <li className="flex items-start gap-2.5 bg-canvas p-3.5 rounded-lg border border-[#1F262E]">
            <CheckCircle2 className="w-4 h-4 text-[#4FA88A] mt-0.5 shrink-0" />
            <span className="leading-relaxed"><strong className="text-ink">Evidence Registry Integrity:</strong> All local evidence artifacts carry SHA-256 checksums verified by the backend ClaimValidator.</span>
          </li>
          <li className="flex items-start gap-2.5 bg-canvas p-3.5 rounded-lg border border-[#1F262E]">
            <CheckCircle2 className="w-4 h-4 text-[#4FA88A] mt-0.5 shrink-0" />
            <span className="leading-relaxed"><strong className="text-ink">External Finding Isolation:</strong> External web findings never receive evidence IDs and cannot artificially raise hypothesis confidence.</span>
          </li>
          <li className="flex items-start gap-2.5 bg-canvas p-3.5 rounded-lg border border-[#1F262E]">
            <CheckCircle2 className="w-4 h-4 text-[#4FA88A] mt-0.5 shrink-0" />
            <span className="leading-relaxed"><strong className="text-ink">Deterministic Fallback:</strong> If Bifrost or Tavily are unavailable, the engine falls back seamlessly to deterministic investigation.</span>
          </li>
        </ul>
      </div>

      {/* 4. Authorized Repository Roots */}
      <div className="bg-surface border border-line rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2.5 text-link">
          <FolderGit2 className="w-5 h-5" />
          <h2 className="text-base font-semibold text-ink">Authorized Repository Roots</h2>
        </div>
        <p className="text-xs text-secondary font-sans leading-relaxed">
          The backend Git collector enforces strict path boundaries. Only repositories located under configured authorized root directories may be inspected:
        </p>
        <div className="p-3 bg-canvas rounded-lg border border-[#1F262E] font-mono text-xs text-secondary">
          <code className="text-link">Set by the backend administrator</code>
        </div>
      </div>

      {/* REST reference stays accessible without overwhelming runtime status. */}
      <details className="api-reference bg-surface border border-line rounded-xl p-6 space-y-4"><summary>Backend REST API Reference</summary>
        <div className="flex items-center gap-2.5 text-ink">
          <Code className="w-5 h-5 text-link" />
          <h2 className="text-base font-semibold text-ink">Investigation endpoints</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">Endpoint</th>
                <th className="py-2.5 px-3 font-sans">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F262E] text-secondary">
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-[#4FA88A] font-bold">POST</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations <span className="text-muted font-sans text-[11px]">(alias: /analyze)</span></td>
                <td className="py-2.5 px-3 font-sans text-secondary">Trigger deterministic investigation</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations</td>
                <td className="py-2.5 px-3 font-sans text-secondary">List all past investigations</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/{'{id}'}</td>
                <td className="py-2.5 px-3 font-sans text-secondary">Fetch investigation detail &amp; hypotheses</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/{'{id}'}/timeline</td>
                <td className="py-2.5 px-3 font-sans text-secondary">Chronological timeline of commits and errors</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/{'{id}'}/evidence</td>
                <td className="py-2.5 px-3 font-sans text-secondary">Registered evidence items &amp; SHA-256 hashes</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/{'{id}'}/claims</td>
                <td className="py-2.5 px-3 font-sans text-secondary">Deterministic claim grounding results</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-[#4FA88A] font-bold">POST</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/agent <span className="text-muted font-sans text-[11px]">(alias: /agent/run)</span></td>
                <td className="py-2.5 px-3 font-sans text-secondary">Run autonomous AI investigation agent</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/agent</td>
                <td className="py-2.5 px-3 font-sans text-secondary">List all past AI agent reports</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/{'{id}'}/agent-report <span className="text-muted font-sans text-[11px]">(alias: /agent/{'{id}'})</span></td>
                <td className="py-2.5 px-3 font-sans text-secondary">Fetch AI agent report &amp; reasoning</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/{'{id}'}/research <span className="text-muted font-sans text-[11px]">(alias: /agent/{'{id}'}/research)</span></td>
                <td className="py-2.5 px-3 font-sans text-secondary">External Tavily technical research findings</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/investigations/{'{id}'}/agent-steps <span className="text-muted font-sans text-[11px]">(alias: /agent/{'{id}'}/audit)</span></td>
                <td className="py-2.5 px-3 font-sans text-secondary">Sequential autonomous agent audit trail</td>
              </tr>
              <tr className="hover:bg-raised transition-colors">
                <td className="py-2.5 px-3 text-link font-bold">GET</td>
                <td className="py-2.5 px-3 text-ink">/api/health</td>
                <td className="py-2.5 px-3 font-sans text-secondary">Engine health and status check</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};

export default SettingsPage;
