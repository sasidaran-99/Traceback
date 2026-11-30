import { useMemo } from 'react';
import { investigationApi } from '../api/investigationApi';
import { buildAuthoritativeInvestigations } from '../utils/verdictAggregation';
import { useResource } from './useResource';

export function useInvestigationIndex() {
  const records = useResource(investigationApi.getAllInvestigations);
  const reports = useResource(investigationApi.getAllAgentReports);
  const items = useMemo(() => buildAuthoritativeInvestigations(records.data, reports.data).map(item =>
    !reports.data && item.verdict === 'REPORT_PENDING' ? { ...item, verdict: 'UNKNOWN' } : item
  ), [records.data, reports.data]);
  const sources = [{ label: 'Investigation registry', resource: records }, { label: 'Agent reports', resource: reports }];
  const incomplete = !records.data || !reports.data;
  return { records, reports, items, incomplete, sources, isLoading: incomplete && !items.length &&
    sources.some(({resource}) => resource.status === 'loading'), retry: () => { void records.retry(); void reports.retry(); } };
}
