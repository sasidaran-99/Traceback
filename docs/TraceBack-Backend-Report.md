# TraceBack 2.0 backend verification

**926 passed · 0 failed · 4 skipped** across backend and frontend suites. Two investigations retained all 118 evidence ID and hash pairs after restarting Java. Live AI availability remains unverified.

Local working tree based on `a97f890` · Windows 11 · Java 21.0.12 · Maven 3.9.14 · PostgreSQL 18.3

## Findings and fixes

| Problem | Effect | Change |
|---|---|---|
| V4 inserts historical claims for absent parent investigations | A fresh install rolled back at V4 line 459 with a foreign-key violation. | Added a schema-only Flyway baseline `B4__investigation_schema.sql` for fresh databases. B4 and V5–V7 applied successfully. Existing V1–V7 scripts are unchanged. |
| Evidence could be written before its investigation | A child insert could fail even when the API appeared successful. | Stage evidence in memory for each run. Save and flush the parent first in the persistence transaction. Publish cached evidence and rehydrate it without redundant database writes. |
| Bifrost test embedded a fallback credential and accepted inference failure | Tests could contact a real provider and mask an outage. The gateway returned HTTP 503 during the initial run. | Removed the credential from two tests. Live testing requires explicit opt-in, configured credentials and a successful response. The provider outage is unresolved. |
| Hypothesis summaries omitted matched source files | Two assertions failed and reviewers had to inspect rule details. | Include the existing stack-overlap explanation in the summary. Scores and verdict thresholds are unchanged. |
| API tests used anonymous requests or unauthorized temporary repositories | HTTP 401 and 403 prevented scenarios from running. | Set a mock operator for the protected scenarios and allow the JVM temporary directory in the test profile only. |
| PostgreSQL checks assumed port 5432 and schema V5 | Checks could skip an available database or reject a current schema. | Read the configured host and port and verify V7. |
| Missing Git histories and claim fixtures | Scenario, repeatability and audit checks depended on local data. | Generate temporary Git histories and seed synthetic claims in a separate test schema. These checks exercise controlled scenarios. They do not validate a production dataset. |

## Verification results

| Suite | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Core | 483 | 0 | 4 |
| Ingestion | 2 | 0 | 0 |
| API | 251 | 0 | 0 |
| Backend total | 736 | 0 | 4 |
| Frontend across 25 files | 190 | 0 | 0 |

Maven completed successfully in 4 minutes 13 seconds. The four skips were the opt-in live Bifrost call, two symlink checks unavailable in this Windows environment and a repository-specific check requiring `TACITIQ_REPO_PATH`. Tavily connectivity was not tested.

**Browser check passed.** Headless Chrome used the production frontend build and real local Java API with PostgreSQL. Sign-in initially returned 401 because development authentication was disabled. Enabling `traceback.security.dev-auth.enabled=true` on the loopback-only local profile allowed sign-in. The HikariCP example ran against this checkout. Submission and all eight detail requests returned 200. The evidence tab displayed 95 registered records and 18 claims for investigation `3d7abc6a` with no browser errors. The anonymous registry request before login correctly returned 401. The earlier preview also logged expired tokens. Sign in again if the session expires. The temporary services and database were removed after testing.

## Persistence after restart

The local API used development authentication and a disposable database named `restart_test`. Telemetry was synthetic. Git history came from this checkout. External inference and research credentials were disabled for these checks. The restart comparison preceded the final change to summary wording.

| Measurement | Runtime failure | Working tree |
|---|---:|---:|
| Investigation ID prefix | `0f5462f3` | `fe85ddd8` |
| Verdict before and after | Probable | Insufficient evidence |
| Commits examined | 18 | 3 |
| Errors detected | 1 | 0 |
| Evidence records | 73 | 45 |
| Hypotheses | 18 | 4 |
| Claims | 19 | 3 |
| Timeline entries | 34 | 4 |
| Audit steps | 5 | 5 |
| Changed evidence ID and hash pairs | 0 | 0 |
| Unresolved timeline references | 0 | 0 |

- Both submissions returned `persistedDurable=true`. A duplicate reused its investigation ID. Reanalysis by ID kept the same parent. Latest report IDs survived restart.
- All 118 scoped keys were unique and had 64-character hashes. The check compared stored pairs across reads without independently recomputing every hash. All 25 distinct runtime and three working-tree evidence references checked in claims and latest reports resolved. Direct lookups returned matching hashes.
- Health returned UP. Anonymous registry access returned 401, an empty submission returned 400 and an unknown investigation returned 404. These responses were expected.
- Replaying the original V1–V4 path on another empty database reproduced the failure. The new baseline path matched the preview migration path across 427 column, index and constraint signatures excluding Flyway history. This comparison does not certify historical data.

## Remaining actions

1. **Rotate the embedded Bifrost key if it was issued.** Removing it from the working tree leaves Git history intact. Check gateway routing, provider availability, quota and the replacement credential. Set `TRACEBACK_LIVE_BIFROST=true` and `BIFROST_API_KEY` only for an intentional live check. Run `mvn -pl traceback-core -Dtest=Phase239RealLiveBifrostInferenceTest test` and require a successful response.
2. **Use standard migrations for new installations.** The earlier local preview used a different V4 file. Keep that database paired with its original migration location. Avoid checksum repair or database resets based on this report.
3. **Handle databases stalled at V1–V3 separately.** B4 applies only to clean installs. For an empty failed installation, provision a separate empty database and verify the new path. For a populated database, back it up and inspect `flyway_schema_history` and missing parent records on a copy before planning recovery. Never invent parent investigations to force V4 through.
4. **Audit older investigations if evidence is missing.** Compare referenced IDs against the scoped registry and original sources. The new write order cannot recover historical omissions.
5. **Repeat verification on a dedicated PostgreSQL test instance.** Use `traceback_test_db` with `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_TEST_NAME=traceback_test_db`. Run `mvn test` from the repository and `npm test` under `frontend`. Confirm the PostgreSQL tests executed. Use Docker or the concurrency suite’s local PostgreSQL option. Run symlink tests where link creation is permitted and provide the expected checkout for the repository-specific check.

Changes are local. No existing application database was migrated or reset. No deployment, commit, production access change, API contract change or dependency update was made.
