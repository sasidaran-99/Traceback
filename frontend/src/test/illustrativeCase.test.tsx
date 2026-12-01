import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProductPreview } from '../components/landing/ProductPreview';
import { TraceDiagram } from '../components/landing/TraceDiagram';

describe('Illustrative investigation', () => {
  it('supports keyboard stage selection and replay from the final report', () => {
    render(<TraceDiagram/>);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Inspect Report' }), { key: 'Enter' });
    expect(screen.getByRole('heading', { name: 'Qualify the conclusion' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Replay sequence' }));
    expect(screen.getByRole('heading', { name: 'Trace the change' })).toBeVisible();
  });

  it('opens the source behind an evidence connection', () => {
    render(<ProductPreview/>);
    fireEvent.click(screen.getByRole('button', { name: /Network probe/ }));
    expect(screen.getByText(/A successful probe weakens/)).toBeVisible();
    expect(screen.queryByText(/repository limit fell/)).toBeNull();
  });
});
