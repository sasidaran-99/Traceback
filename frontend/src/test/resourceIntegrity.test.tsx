import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { VerdictBadge } from '../components/shared/VerdictBadge';
import { useResource } from '../hooks/useResource';
import { ApiError } from '../api/client';
import { buildAuthoritativeInvestigations } from '../utils/verdictAggregation';
import type { InvestigationResponse } from '../api/types';

describe('Investigation resource integrity', () => {
  it('ignores a response from a previous case after navigation', async () => {
    let finish!: (result: string[]) => void;
    const first = () => new Promise<string[]>(resolve => { finish = resolve; });
    const second = async () => ['case B'];
    const view = renderHook(({ load }) => useResource(load), { initialProps: { load: first } });
    await waitFor(() => expect(finish).toBeTypeOf('function'));
    view.rerender({ load: second });
    await waitFor(() => expect(view.result.current.data).toEqual(['case B']));
    await act(async () => finish(['case A']));
    expect(view.result.current.data).toEqual(['case B']);
  });
  it('preserves proposed and rejected hypothesis states independently of investigation verdicts', () => {
    const view = render(<VerdictBadge verdict="PROPOSED" />);
    expect(screen.getByText('PROPOSED')).toBeInTheDocument();
    view.rerender(<VerdictBadge verdict="REJECTED" />);
    expect(screen.getByText('REJECTED')).toBeInTheDocument();
  });
  it('keeps successful evidence when a separate read is forbidden and retries only the failed read', async () => {
    const evidence = vi.fn(async () => ['E-1']);
    const claims = vi.fn().mockRejectedValueOnce(new ApiError('Access denied', 403)).mockResolvedValueOnce([]);
    const view = renderHook(() => ({ evidence: useResource(evidence), claims: useResource(claims) }));
    await waitFor(() => expect(view.result.current.claims.status).toBe('forbidden'));
    expect(view.result.current.claims.data).toBeUndefined();
    expect(view.result.current.evidence.data).toEqual(['E-1']);
    await act(() => view.result.current.claims.retry());
    expect(view.result.current.claims.status).toBe('empty');
    expect(evidence).toHaveBeenCalledTimes(1);
  });
  it('preserves zero hypotheses and unknown environments regardless of commit count', () => {
    const record = { investigationId: 'A', commitsAnalyzed: 12, hypothesesCount: 0 } as InvestigationResponse;
    expect(buildAuthoritativeInvestigations([record])[0]).toMatchObject({ hypothesesCount: 0, environment: 'Unknown' });
  });
});
