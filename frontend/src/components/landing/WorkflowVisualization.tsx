import React from 'react';
import {
  Terminal,
  GitCommit,
  Hash,
  Sparkles,
  CheckCircle2,
  ArrowDown,
} from 'lucide-react';

export const WorkflowVisualization: React.FC = () => {
  return (
    <div className="rounded-xl border border-line bg-surface shadow-xl overflow-hidden font-mono text-xs">
      {/* Terminal Title Bar */}
      <div className="px-4 py-2.5 bg-[#0E1216] border-b border-[#1F262E] flex items-center justify-between select-none">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#6B7585]/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#6B7585]/40" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#6B7585]/20" />
          <span className="text-[11px] text-secondary ml-2 font-medium">
            traceback-orchestrator.pipeline
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-raised border border-line text-[10px] text-link">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7FA3C4]" />
          <span>FORENSIC PIPELINE</span>
        </div>
      </div>

      {/* Pipeline Content: Stack Trace -> Git Changes -> Evidence Correlation -> AI Reasoning -> Investigation Verdict */}
      <div className="p-5 space-y-3 bg-canvas/70">
        {/* Step 1: Stack Trace */}
        <div className="p-3 rounded-lg border border-line bg-surface space-y-1.5 transition-all duration-300 hover:border-[#7FA3C4]/60 hover:bg-raised/60">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-link font-semibold flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              1. Stack Trace Ingestion
            </span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-raised text-secondary border border-line">
              Java Exception
            </span>
          </div>
          <div className="text-[11px] text-ink bg-canvas p-2 rounded border border-[#1F262E] overflow-x-auto">
            <span className="text-[#C86A6A]">NullPointerException</span>: Cannot invoke <span className="text-link">Customer.getId()</span> because &quot;customer&quot; is null
            <div className="text-muted text-[10px] mt-0.5">
              &gt; at com.example.OrderProcessingService.processOrder(OrderProcessingService.java:42)
            </div>
          </div>
        </div>

        {/* Connector */}
        <div className="flex justify-center -my-1 text-link/50 animate-pulse">
          <ArrowDown className="w-3.5 h-3.5" />
        </div>

        {/* Step 2: Git Changes */}
        <div className="p-3 rounded-lg border border-line bg-surface space-y-1.5 transition-all duration-300 hover:border-[#7FA3C4]/60 hover:bg-raised/60">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-link font-semibold flex items-center gap-1.5">
              <GitCommit className="w-3.5 h-3.5" />
              2. Git Changes Correlation
            </span>
            <span className="text-[10px] text-[#4FA88A] font-semibold">
              Overlap: Line 42 Match
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] bg-canvas p-2 rounded border border-[#1F262E]">
            <div className="flex items-center gap-2 truncate">
              <span className="text-ink font-bold">c1a89b3</span>
              <span className="text-secondary truncate">
                Refactor customer validation in OrderProcessingService
              </span>
            </div>
            <span className="text-[10px] text-muted shrink-0 ml-2">12m prior</span>
          </div>
        </div>

        {/* Connector */}
        <div className="flex justify-center -my-1 text-link/50 animate-pulse">
          <ArrowDown className="w-3.5 h-3.5" />
        </div>

        {/* Step 3: Evidence Correlation */}
        <div className="p-3 rounded-lg border border-line bg-surface space-y-1.5 transition-all duration-300 hover:border-[#7FA3C4]/60 hover:bg-raised/60">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-link font-semibold flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" />
              3. Evidence Correlation
            </span>
            <span className="text-[10px] text-secondary">
              5 Telemetry Items
            </span>
          </div>
          <div className="text-[10px] text-secondary bg-canvas p-2 rounded border border-[#1F262E] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-link">EVD-GIT-c1a89b3</span>
              <span className="text-muted font-mono">SHA-256: d23bba4c443e...</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-link">EVD-STACK-ROOT</span>
              <span className="text-muted font-mono">SHA-256: 8fa901c0b321...</span>
            </div>
          </div>
        </div>

        {/* Connector */}
        <div className="flex justify-center -my-1 text-link/50 animate-pulse">
          <ArrowDown className="w-3.5 h-3.5" />
        </div>

        {/* Step 4: AI Reasoning */}
        <div className="p-3 rounded-lg border border-line bg-surface space-y-1.5 transition-all duration-300 hover:border-[#7FA3C4]/60 hover:bg-raised/60">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-link font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              4. AI-Assisted Reasoning
            </span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-raised text-link border border-line">
              Gemini Flash via Bifrost
            </span>
          </div>
          <div className="text-[10px] text-secondary bg-canvas p-2 rounded border border-[#1F262E] leading-relaxed">
            Commit <code className="text-ink">c1a89b3</code> removed null validation for <code className="text-link">Customer</code> object, causing downstream dereference exception on line 42.
          </div>
        </div>

        {/* Connector */}
        <div className="flex justify-center -my-1 text-link/50 animate-pulse">
          <ArrowDown className="w-3.5 h-3.5" />
        </div>

        {/* Step 5: Investigation Verdict */}
        <div className="p-3 rounded-lg border border-[#4FA88A]/60 bg-surface flex items-center justify-between shadow-[0_0_12px_rgba(79,168,138,0.12)] transition-all duration-300 hover:border-[#4FA88A]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4FA88A]" />
            <div>
              <div className="text-[11px] font-bold text-ink">
                5. Investigation Verdict: CONFIRMED
              </div>
              <div className="text-[10px] text-muted">
                Heuristic Formula: S = T + O + A − C = 85.0 pts
              </div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[#4FA88A]/40 text-[#4FA88A] bg-[#4FA88A]/10 font-semibold">
            GROUNDED
          </span>
        </div>
      </div>
    </div>
  );
};
