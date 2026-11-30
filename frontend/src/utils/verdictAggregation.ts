import type {
  HypothesisResponse,
  InvestigationAgentReport,
  InvestigationResponse,
} from '../api/types';

/**
 * A normalized, authoritative investigation record unified across
 * deterministic telemetry and autonomous AI agent reports.
 */
export interface AuthoritativeInvestigationItem {
  investigationId: string;
  serviceName: string;
  environment: string;
  /**
   * Authoritative verdict for this investigation:
   * - 'CONFIRMED' (agent or deterministic verified proof)
   * - 'PROBABLE' (candidate contributing change with strong overlap)
   * - 'INSUFFICIENT_EVIDENCE' (inconclusive / abstention)
   * - 'FAILED' (execution failure)
   * - 'REPORT_PENDING' (deterministic completed, agent report not yet run)
   */
  verdict: 'CONFIRMED' | 'PROBABLE' | 'INSUFFICIENT_EVIDENCE' | 'FAILED' | 'REPORT_PENDING' | string;
  commitsAnalyzed?: number;
  errorsDetected?: number;
  hypothesesCount?: number;
  claimsCount?: number;
  evidenceSufficient?: boolean;
  topHypothesis?: HypothesisResponse | null;
  /**
   * Primary root-cause description:
   * 1. Authoritative AI Agent Report: primarySuspectedRootCause
   * 2. Deterministic top hypothesis: summary
   * 3. Neutral status description (never fabricated)
   */
  primaryRootCause?: string;
  startedAt?: string;
  completedAt?: string | null;
  hasAgentReport: boolean;
  report?: InvestigationAgentReport | null;
  rawInvestigation?: InvestigationResponse | null;
}

export function candidateScoreFor(report?: InvestigationAgentReport | null, top?: HypothesisResponse | null, ranked?: HypothesisResponse) {
  for (const candidate of [report?.deterministicConfidenceBreakdown?.normalizedScore,
    top?.confidenceScore, top?.confidenceBreakdown?.normalizedScore, top?.breakdown?.normalizedScore,
    ranked?.confidenceBreakdown?.normalizedScore, ranked?.breakdown?.normalizedScore, ranked?.confidenceScore]) {
    if (typeof candidate === 'number' && Number.isFinite(candidate)) return candidate;
  }
  return undefined;
}

export interface VerdictMetrics {
  totalAnalyzed: number;
  confirmedCount: number;
  probableCount: number;
  insufficientCount: number;
  failedCount: number;
  pendingReportCount: number;
  totalHypotheses?: number;
  totalErrors?: number;
  totalCommits?: number;
}

/**
 * Merges raw deterministic investigations and agent reports by investigationId,
 * preventing double-counting and determining the authoritative verdict for each investigation.
 */
export function buildAuthoritativeInvestigations(
  investigations: InvestigationResponse[] = [],
  agentReports: InvestigationAgentReport[] = []
): AuthoritativeInvestigationItem[] {
  const reportsByInvId = new Map<string, InvestigationAgentReport>();
  for (const report of agentReports || []) {
    if (report && report.investigationId) {
      reportsByInvId.set(report.investigationId, report);
    }
  }

  const invsById = new Map<string, InvestigationResponse>();
  for (const inv of investigations || []) {
    if (inv && inv.investigationId) {
      invsById.set(inv.investigationId, inv);
    }
  }

  // Deduplicate: each unique investigation ID is evaluated exactly once
  const allIds = Array.from(new Set([
    ...Array.from(invsById.keys()),
    ...Array.from(reportsByInvId.keys()),
  ]));

  return allIds.map((id) => {
    const report = reportsByInvId.get(id);
    const inv = invsById.get(id);

    let verdict: string;

    // Check if deterministic execution failed
    if (inv && (inv.status === 'FAILED' || inv.status === 'ERROR')) {
      verdict = 'FAILED';
    } else if (report && report.finalStatus) {
      verdict = report.finalStatus.trim().toUpperCase();
    } else if (inv) {
      // Deterministic investigation with no AI agent report
      if (inv.status === 'INSUFFICIENT_EVIDENCE' || inv.evidenceSufficient === false) {
        verdict = 'INSUFFICIENT_EVIDENCE';
      } else if (inv.status === 'COMPLETED') {
        verdict = 'REPORT_PENDING';
      } else {
        verdict = (inv.status || 'UNKNOWN').toUpperCase();
      }
    } else {
      verdict = 'UNKNOWN';
    }

    // Determine authoritative primary root cause description without fabricating hypotheses
    const primaryRootCause =
      report?.primarySuspectedRootCause ||
      inv?.topHypothesis?.summary ||
      undefined;

    return {
      investigationId: id,
      serviceName: inv?.serviceName || 'unknown-service',
      environment: inv?.environment || 'Unknown',
      verdict,
      commitsAnalyzed: inv?.commitsAnalyzed,
      errorsDetected: inv?.errorsDetected,
      hypothesesCount: inv?.hypothesesCount,
      claimsCount: inv?.claimsCount ?? report?.validatedClaims?.length,
      evidenceSufficient: inv?.evidenceSufficient,
      topHypothesis: inv?.topHypothesis || null,
      primaryRootCause,
      startedAt: inv?.startedAt || report?.generatedAt || undefined,
      completedAt: inv?.completedAt || report?.generatedAt || undefined,
      hasAgentReport: !!report,
      report: report || null,
      rawInvestigation: inv || null,
    };
  });
}

/**
 * Calculates aggregated verdict and telemetry metrics from authoritative investigation items.
 * Guarantees:
 * - Confirmed count includes only CONFIRMED.
 * - Probable count includes only PROBABLE.
 * - Insufficient count includes INSUFFICIENT_EVIDENCE.
 * - Missing reports and failed investigations are handled explicitly.
 * - No duplicate reports or investigations are counted twice.
 */
export function calculateVerdictMetrics(
  items: AuthoritativeInvestigationItem[]
): VerdictMetrics {
  let confirmedCount = 0;
  let probableCount = 0;
  let insufficientCount = 0;
  let failedCount = 0;
  let pendingReportCount = 0;
  let totalHypotheses = 0;
  let totalErrors = 0;
  let totalCommits = 0;

  for (const item of items) {
    totalHypotheses += item.hypothesesCount || 0;
    totalErrors += item.errorsDetected || 0;
    totalCommits += item.commitsAnalyzed || 0;

    switch (item.verdict) {
      case 'CONFIRMED':
        confirmedCount++;
        break;
      case 'PROBABLE':
        probableCount++;
        break;
      case 'INSUFFICIENT_EVIDENCE':
        insufficientCount++;
        break;
      case 'FAILED':
        failedCount++;
        break;
      case 'REPORT_PENDING':
        pendingReportCount++;
        break;
      default:
        break;
    }
  }

  return {
    totalAnalyzed: items.length,
    confirmedCount,
    probableCount,
    insufficientCount,
    failedCount,
    pendingReportCount,
    totalHypotheses: items.every(item => item.hypothesesCount != null) ? totalHypotheses : undefined,
    totalErrors: items.every(item => item.errorsDetected != null) ? totalErrors : undefined,
    totalCommits: items.every(item => item.commitsAnalyzed != null) ? totalCommits : undefined,
  };
}
