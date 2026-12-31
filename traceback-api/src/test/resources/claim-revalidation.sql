-- Synthetic inputs for the isolated claim_audit_fixture test schema.
-- Recreate the two supported claims and 15 unresolved references used by both suites.
INSERT INTO investigations (id, mode, service_name, environment, status)
VALUES ('7b9e9117-40da-47f6-a88b-32abc03dd059', 'WORKING_TREE_FORENSICS', 'audit-fixture', 'test', 'COMPLETED'),
       ('5c48eb24-a00e-435a-aff8-88879ea113fb', 'WORKING_TREE_FORENSICS', 'control-fixture', 'test', 'COMPLETED')
ON CONFLICT DO NOTHING;

WITH files AS (
    SELECT 'EVD-WT-MISSING-' || n AS eid, 'src/File' || n || '.java' AS path,
           'Tracked file missing ' || n AS summary
    FROM generate_series(1,79) n
)
INSERT INTO investigation_evidence (investigation_id,evidence_id,evidence_type,source,original_reference,summary,payload,integrity_hash)
SELECT i.id, eid, 'WORKING_TREE_CHANGE', 'WORKING_TREE', path, files.summary,
       jsonb_build_object('investigationId',i.id,'originatingInvestigationId',i.id,
                          'relativePath',path,'changeType','MISSING','stagingState','UNSTAGED'),
       encode(sha256(convert_to(eid || '|WORKING_TREE|' || path || '|' || files.summary, 'UTF8')), 'hex')
FROM files CROSS JOIN investigations i WHERE i.service_name='audit-fixture'
ON CONFLICT DO NOTHING;

INSERT INTO investigation_claims (investigation_id,claim_id,statement,claim_type,validation_status,supporting_evidence_ids,contradicting_evidence_ids)
SELECT investigation_id, cid, 'Working tree anomaly: 79 tracked files missing from disk.',
       'WORKING_TREE_ANOMALY','VALIDATION_ERROR',jsonb_agg(evidence_id ORDER BY evidence_id),'[]'
FROM investigation_evidence CROSS JOIN (VALUES ('CLM-WT-ANOMALY'),('CLAIM-AGENT-PRIMARY-7b9e9117')) AS claims(cid)
WHERE investigation_id='7b9e9117-40da-47f6-a88b-32abc03dd059'
GROUP BY investigation_id,cid
ON CONFLICT (investigation_id,claim_id) DO UPDATE SET validation_status='VALIDATION_ERROR';

INSERT INTO investigation_claims (investigation_id,claim_id,statement,claim_type,validation_status,supporting_evidence_ids,contradicting_evidence_ids)
SELECT '7b9e9117-40da-47f6-a88b-32abc03dd059', 'CLM-' || n, 'Candidate commit ' || n,
       'DETERMINISTIC_CORRELATION','UNSUPPORTED',jsonb_build_array('EVD-GIT-' || n),'[]'
FROM generate_series(1,15) n
ON CONFLICT (investigation_id,claim_id) DO UPDATE SET validation_status='UNSUPPORTED';

INSERT INTO investigation_claims (investigation_id,claim_id,statement,claim_type,validation_status)
VALUES ('5c48eb24-a00e-435a-aff8-88879ea113fb','CLM-WT-ANOMALY','Control claim','WORKING_TREE_ANOMALY','UNSUPPORTED')
ON CONFLICT DO NOTHING;

INSERT INTO investigation_agent_reports (report_id,investigation_id,verdict,validated_claims)
VALUES ('REP-e186d4fc','7b9e9117-40da-47f6-a88b-32abc03dd059','PROBABLE','[]'),
       ('REP-control','5c48eb24-a00e-435a-aff8-88879ea113fb','PROBABLE','[]')
ON CONFLICT DO NOTHING;
