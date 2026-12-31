-- Schema at V4 for empty databases. Historical recovery DML in V3/V4 belongs
-- only to the original dataset. Keep the versioned scripts checksum-stable.

CREATE TABLE events (
    id UUID PRIMARY KEY,
    event_type VARCHAR(64) NOT NULL,
    source VARCHAR(64) NOT NULL,
    service_name VARCHAR(128) NOT NULL,
    environment VARCHAR(64) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    entity_id VARCHAR(256) NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_service_env_time ON events (service_name, environment, timestamp DESC);
CREATE INDEX idx_events_entity_id ON events (entity_id);
CREATE INDEX idx_events_event_type ON events (event_type);
CREATE INDEX idx_events_timestamp ON events (timestamp DESC);

CREATE TABLE incidents (
    id UUID PRIMARY KEY,
    incident_key VARCHAR(64) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    service_name VARCHAR(128) NOT NULL,
    environment VARCHAR(64) NOT NULL,
    severity VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    resolved_at TIMESTAMP WITH TIME ZONE,
    triggering_event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_incidents_service_env ON incidents (service_name, environment);
CREATE INDEX idx_incidents_status ON incidents (status);
CREATE INDEX idx_incidents_started_at ON incidents (started_at DESC);

CREATE TABLE event_relationships (
    id UUID PRIMARY KEY,
    source_event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    target_event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    relationship_type VARCHAR(64) NOT NULL,
    category VARCHAR(32) NOT NULL,
    confidence_weight DOUBLE PRECISION NOT NULL,
    explanation TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rel_source ON event_relationships (source_event_id);
CREATE INDEX idx_rel_target ON event_relationships (target_event_id);
CREATE INDEX idx_rel_category ON event_relationships (category);
CREATE INDEX idx_rel_type ON event_relationships (relationship_type);

CREATE TABLE hypotheses (
    id UUID PRIMARY KEY,
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    candidate_event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    rank INT NOT NULL,
    confidence_score DOUBLE PRECISION NOT NULL,
    status VARCHAR(32) NOT NULL,
    summary TEXT NOT NULL,
    verification_plan TEXT,
    counter_evidence TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_hypotheses_incident ON hypotheses (incident_id);
CREATE INDEX idx_hypotheses_candidate ON hypotheses (candidate_event_id);

CREATE TABLE investigations (
    id UUID PRIMARY KEY,
    mode VARCHAR(64) NOT NULL,
    service_name VARCHAR(128) NOT NULL,
    environment VARCHAR(64) NOT NULL,
    repository_path TEXT,
    status VARCHAR(32) NOT NULL,
    summary TEXT,
    verdict VARCHAR(64),
    confidence_score DOUBLE PRECISION,
    report_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_investigations_service_env ON investigations (service_name, environment);
CREATE INDEX idx_investigations_status ON investigations (status);
CREATE INDEX idx_investigations_created_at ON investigations (created_at DESC);
CREATE INDEX idx_investigations_mode ON investigations (mode);

CREATE TABLE investigation_evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evidence_id VARCHAR(128) NOT NULL,
    CONSTRAINT uq_inv_evd_investigation_evidence UNIQUE (investigation_id, evidence_id),
    investigation_id UUID NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
    evidence_type VARCHAR(64) NOT NULL,
    source VARCHAR(64) NOT NULL,
    original_reference TEXT,
    summary TEXT NOT NULL,
    payload JSONB,
    integrity_hash VARCHAR(128) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inv_evd_inv_id ON investigation_evidence (investigation_id);
CREATE INDEX idx_inv_evd_type ON investigation_evidence (evidence_type);
CREATE INDEX idx_inv_evd_source ON investigation_evidence (source);

CREATE TABLE investigation_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id VARCHAR(128) NOT NULL,
    CONSTRAINT uq_inv_clm_investigation_claim UNIQUE (investigation_id, claim_id),
    investigation_id UUID NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
    statement TEXT NOT NULL,
    claim_type VARCHAR(64) NOT NULL,
    validation_status VARCHAR(32) NOT NULL,
    supporting_evidence_ids JSONB,
    contradicting_evidence_ids JSONB,
    validation_explanation TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inv_claims_inv_id ON investigation_claims (investigation_id);
CREATE INDEX idx_inv_claims_status ON investigation_claims (validation_status);
CREATE INDEX idx_inv_claims_type ON investigation_claims (claim_type);

CREATE TABLE investigation_agent_reports (
    report_id VARCHAR(64) PRIMARY KEY,
    investigation_id UUID NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
    verdict VARCHAR(64) NOT NULL,
    executive_summary TEXT,
    ai_reasoning_summary TEXT,
    primary_suspected_root_cause TEXT,
    supporting_evidence_ids JSONB,
    contradictory_evidence_ids JSONB,
    confidence_breakdown JSONB,
    validated_claims JSONB,
    recommended_verification_steps JSONB,
    remaining_uncertainties JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inv_agent_reports_inv_id ON investigation_agent_reports (investigation_id);

CREATE TABLE investigation_agent_steps (
    id UUID PRIMARY KEY,
    investigation_id UUID NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
    step_number INT NOT NULL,
    step_name VARCHAR(128) NOT NULL,
    status VARCHAR(32) NOT NULL,
    rationale TEXT,
    findings JSONB,
    duration BIGINT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inv_agent_steps_inv_id ON investigation_agent_steps (investigation_id);
CREATE INDEX idx_inv_agent_steps_num ON investigation_agent_steps (investigation_id, step_number);

CREATE TABLE investigation_timeline_events (
    id UUID PRIMARY KEY,
    investigation_id UUID NOT NULL REFERENCES investigations(id) ON DELETE CASCADE,
    event_type VARCHAR(64) NOT NULL,
    source VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    evidence_ids JSONB,
    payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inv_timeline_inv_id ON investigation_timeline_events (investigation_id);
CREATE INDEX idx_inv_timeline_time ON investigation_timeline_events (investigation_id, timestamp DESC);
CREATE INDEX idx_inv_evd_scoped ON investigation_evidence (investigation_id, evidence_id);
CREATE INDEX idx_inv_clm_scoped ON investigation_claims (investigation_id, claim_id);
