package com.traceback.core.agent.bifrost;

import com.traceback.core.agent.AgentInvestigationStatus;
import com.traceback.core.agent.AgentInvestigationStep;
import com.traceback.core.agent.InvestigationAgent;
import com.traceback.core.agent.InvestigationAgentReport;
import com.traceback.core.agent.tavily.DefaultTavilyResearchService;
import com.traceback.core.agent.tavily.TavilyConfig;
import com.traceback.core.correlation.ConfidenceBreakdown;
import com.traceback.core.domain.Event;
import com.traceback.core.domain.EventSource;
import com.traceback.core.domain.EventType;
import com.traceback.core.domain.Hypothesis;
import com.traceback.core.domain.HypothesisStatus;
import com.traceback.core.domain.Incident;
import com.traceback.core.evidence.ConcreteEvidenceRegistry;
import com.traceback.core.evidence.EvidenceItem;
import com.traceback.core.evidence.EvidenceType;
import com.traceback.core.investigation.InvestigationMode;
import com.traceback.core.investigation.InvestigationResult;
import com.traceback.core.investigation.InvestigationService;
import com.traceback.core.stacktrace.ParsedException;
import com.traceback.core.stacktrace.StackTraceFrame;
import com.traceback.core.validation.ClaimValidationStatus;
import com.traceback.core.validation.DeterministicClaimValidator;
import com.traceback.core.validation.InvestigationClaim;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

/**
 * Phase 2.39: Real Live Bifrost to Google Gemini End-to-End Inference Verification.
 * Runs only when TRACEBACK_LIVE_BIFROST=true using the environment configuration.
 * Executes live inference against the configured model and validates response handling and agent report integration.
 * In-memory only: NO database writes to traceback_db or any other database.
 */
class Phase239RealLiveBifrostInferenceTest {

    @org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable(named = "TRACEBACK_LIVE_BIFROST", matches = "(?i)true")
    @Test
    @DisplayName("Live TraceBack -> Bifrost -> Google Gemini inference verification")
    void testRealLiveBifrostGeminiInference() throws Exception {
        BifrostConfig liveConfig = BifrostConfig.fromEnvironment();
        assertThat(liveConfig.apiKey()).as("Set BIFROST_API_KEY for live inference").isNotBlank();
        DefaultBifrostClient client = new DefaultBifrostClient(liveConfig);
        assertThat(client.isAvailable()).isTrue();

        // 3. Build in-memory investigation result with evidence
        ConcreteEvidenceRegistry registry = new ConcreteEvidenceRegistry();
        UUID invId = UUID.randomUUID();

        EvidenceItem item = EvidenceItem.create(
                "EVD-GIT-e791d4b",
                EvidenceType.COMMIT,
                "GIT",
                "e791d4b",
                Instant.now().minusSeconds(120),
                "Update payment timeout configuration to 100ms",
                Map.of("sha", "e791d4b")
        );
        registry.registerItem(item, invId);

        Event commitEvent = new Event(UUID.randomUUID(), EventType.COMMIT, EventSource.GITHUB,
                "payment-service", "prod", Instant.now().minusSeconds(120), "e791d4b", "{}");
        Incident incident = new Incident();
        incident.setId(invId);

        Hypothesis hyp = new Hypothesis(
                UUID.randomUUID(), incident, commitEvent, 1, 0.706,
                HypothesisStatus.INVESTIGATING,
                "Commit e791d4b reduced payment timeout causing SocketTimeoutException",
                "Review timeout configuration in payment-service",
                null
        );
        hyp.setSupportingEvidenceIds(List.of("EVD-GIT-e791d4b"));

        ConfidenceBreakdown breakdown = ConfidenceBreakdown.calculate(
                30.0, 30.0, 0.0, 0.0,
                List.of("Temporal correlation: commit within 2m of failure", "Path overlap: payment config"),
                Collections.emptyList()
        );

        InvestigationClaim claim = InvestigationClaim.create(
                "CLAIM-1", invId,
                "Commit e791d4b modified payment gateway timeout",
                List.of("EVD-GIT-e791d4b"),
                Collections.emptyList()
        );

        ParsedException pe = new ParsedException(
                "java.net.SocketTimeoutException",
                "Read timed out after 100ms",
                List.of(StackTraceFrame.of("com.traceback.PaymentClient", "charge", "PaymentClient.java", 88)),
                null
        );

        InvestigationResult invResult = new InvestigationResult(
                invId, "payment-service", "production",
                Instant.now().minusSeconds(60), Instant.now(), "COMPLETED",
                1, 1, pe, Collections.emptyList(), List.of(item), Collections.emptyList(),
                List.of(hyp), Map.of("e791d4b", List.of("EVD-GIT-e791d4b")),
                Collections.emptyMap(), Map.of("e791d4b", breakdown),
                List.of(claim), true, InvestigationMode.RUNTIME_FAILURE
        );

        // 4. Execute InvestigationAgent with real Bifrost client
        InvestigationAgent agent = new InvestigationAgent(
                client,
                new DefaultTavilyResearchService(TavilyConfig.fromEnvironment()),
                new DeterministicClaimValidator(),
                registry,
                mock(InvestigationService.class)
        );

        InvestigationAgentReport report = agent.investigate(invResult);


        // 5. Verify assertions on live response
        assertThat(report.finalStatus()).isEqualTo(AgentInvestigationStatus.PROBABLE);
        assertThat(report.aiReasoningSummary()).isNotBlank();

        AgentInvestigationStep bifrostStep = report.investigationSteps().stream()
                .filter(s -> "Bifrost AI Gateway Reasoning".equals(s.stepName()))
                .findFirst()
                .orElseThrow();

        String status = (String) bifrostStep.metadata().get("status");
        assertThat(status).as("Live inference must succeed independently of deterministic fallback")
                .isEqualTo("SUCCESS");
        assertThat(bifrostStep.metadata().get("model")).isEqualTo(liveConfig.model());
    }
}
