import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataTable, type Column } from './DataTable';

interface Row { name: string; score: number }
const rows: Row[] = [{ name: 'beta', score: 2 }, { name: 'alpha', score: 3 }, { name: 'gamma', score: 1 }];
const columns: Column<Row>[] = [
  { key: 'name', header: 'Name', sortValue: (r) => r.name },
  { key: 'score', header: 'Score', sortValue: (r) => r.score, align: 'right' },
];
const order = () => within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row').map((r) => r.textContent);

describe('DataTable', () => {
  it('renders a captioned table', () => {
    render(<DataTable caption="Scores" columns={columns} rows={rows} rowKey={(r) => r.name} />);
    expect(screen.getByRole('table', { name: 'Scores' })).toBeInTheDocument();
  });
  it('sorts ascending, descending, then resets', async () => {
    render(<DataTable caption="Scores" columns={columns} rows={rows} rowKey={(r) => r.name} />);
    const head = screen.getByRole('columnheader', { name: /score/i });
    await userEvent.click(within(head).getByRole('button'));
    expect(order()).toEqual(['gamma1', 'beta2', 'alpha3']);
    expect(head).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(within(head).getByRole('button'));
    expect(order()).toEqual(['alpha3', 'beta2', 'gamma1']);
    await userEvent.click(within(head).getByRole('button'));
    expect(order()).toEqual(['beta2', 'alpha3', 'gamma1']);
  });
  it('activates rows with the keyboard', async () => {
    let picked = '';
    render(<DataTable caption="Scores" columns={columns} rows={rows} rowKey={(r) => r.name} onRowClick={(r) => (picked = r.name)} />);
    const first = within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row')[0];
    first.focus();
    await userEvent.keyboard('{Enter}');
    expect(picked).toBe('beta');
  });
  it('shows the empty message', () => {
    render(<DataTable caption="Scores" columns={columns} rows={[]} rowKey={(r) => r.name} emptyMessage="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
