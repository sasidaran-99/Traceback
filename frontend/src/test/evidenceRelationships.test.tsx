import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EvidenceRelationships } from '../components/evidence/EvidenceRelationships';
import type { EvidenceItem, HypothesisResponse } from '../api/types';

const inventory: EvidenceItem[] = [
  { evidenceId: 'log', evidenceType: 'LOG_ERROR', source: 'logs', summary: 'Timeout' },
  { evidenceId: 'diff', evidenceType: 'CONFIG_DIFF', source: 'git', summary: 'Changed setting' },
];
const candidate: HypothesisResponse = {
  id: 'h1', rank: 1, summary: 'Pool exhaustion', status: 'PROPOSED', confidenceScore: .6,
  supportingEvidenceIds: ['diff', 'diff'], contradictingEvidenceIds: ['log'],
  evidenceIds: ['diff', 'historical-ref'],
};

describe('evidence relationship map', () => {
  it('preserves polarity and unresolved references and opens the selected original record', async () => {
    const onSelect = vi.fn();
    render(<EvidenceRelationships claims={[]} hypotheses={[candidate]} evidence={inventory} onSelect={onSelect} selectedId="log"/>);
    fireEvent.click(screen.getByText('Evidence relationships'));
    const contradiction = await screen.findByRole('button', { name: /Contradicts log/i });
    expect(contradiction).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('button', { name: /Supports diff/i })).toHaveLength(1);
    expect(screen.getByRole('button', { name: /References historical-ref Unresolved reference/i })).toBeVisible();
    fireEvent.click(contradiction);
    expect(onSelect).toHaveBeenCalledWith('log');
  });

  it('offers every connection in a large record and resets pagination when switching origins', async () => {
    const large = {...candidate, id:'large', summary:'Batch edits', supportingEvidenceIds:['a','b','c','d','e','f'], contradictingEvidenceIds:[], evidenceIds:[]};
    render(<EvidenceRelationships claims={[]} hypotheses={[large,candidate]} evidence={inventory} onSelect={vi.fn()}/>);
    fireEvent.click(screen.getByText('Evidence relationships'));
    fireEvent.click(await screen.findByRole('button', {name:'Next connections'}));
    expect(screen.getByRole('button', {name:/Supports f Unresolved reference/i})).toBeVisible();
    fireEvent.change(screen.getByRole('combobox'), {target:{value:'hyp-h1'}});
    expect(screen.getByRole('button', {name:/Supports diff/i})).toBeVisible();
    expect(screen.queryByRole('button', {name:'Previous connections'})).toBeNull();
  });

  it('omits the graph when a case contains no recorded relationships', () => {
    render(<EvidenceRelationships claims={[]} hypotheses={[]} evidence={inventory} onSelect={vi.fn()}/>);
    expect(screen.queryByText('Evidence relationships')).toBeNull();
  });
});
