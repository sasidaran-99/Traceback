import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Reconstruction, Scoring } from '../components/landing/Showcase';
import { ActivityBreakdown, matchesSlice } from '../components/dashboard/ActivityBreakdown';

describe('Investigation inspection',()=>{
  it('updates example scoring when the later change is removed',()=>{
    render(<Scoring/>);
    expect(screen.getByText('40 / 85 → 0.47')).toBeVisible();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByText('65 / 85 → 0.76')).toBeVisible();
  });
  it('changes the source with the event',()=>{
    render(<Reconstruction/>);
    fireEvent.click(screen.getByRole('button',{name:/Runtime failure/}));
    expect(screen.getByText(/PoolTimeout: acquire/)).toBeVisible();
    expect(screen.queryByText(/revision unknown/)).toBeNull();
  });
  it('groups exact service names and skips missing dates',()=>{
    const items=['api','api-worker'].map((serviceName,i)=>({
      serviceName,environment:'test',investigationId:String(i),verdict:'PENDING',hasAgentReport:false,
      startedAt:i?undefined:'2026-01-01T01:00:00+05:30'
    }));
    const select=vi.fn();
    render(<ActivityBreakdown items={items} selection={null} select={select}/>);
    expect(screen.getAllByRole('button')).toHaveLength(3);
    fireEvent.click(screen.getByText('2025-12-31'));
    expect(select).toHaveBeenCalledWith({group:'Started (UTC)',value:'2025-12-31'});
    expect(items.filter(item=>matchesSlice(item,{group:'Service',value:'api'}))).toEqual([items[0]]);
  });
});
