import { useMemo, useState } from 'react';
import { Badge, type UDesignTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { MetricCard, type MetricTone } from '@/components/ui/metric-card';
import { ResponsiveCollection } from '@/components/ui/responsive-collection';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Metrics and collection, from registry parts (W2-35, Δ-117; it was a showcase imitation until
// wave 2, Δ-91): MetricCard, a search Field, ResponsiveCollection with a Table on a wide screen and
// cards on a phone, Badge for the status, and EmptyState when the search finds nothing.

interface WorkOrder {
  id: string;
  client: string;
  service: string;
  total: string;
  status: UDesignTone;
  statusLabel: string;
  entity: 1 | 2 | 3 | 4;
}

const WORK_ORDERS: WorkOrder[] = [
  { id: 'WO-1842', client: 'Atelier Montréal', service: 'Screen print', total: '$5,400', status: 'success', statusLabel: 'Ready', entity: 1 },
  { id: 'WO-1847', client: 'GlobalVision', service: 'Rush embroidery', total: '$12,850', status: 'warning', statusLabel: 'Attention', entity: 2 },
  { id: 'WO-1851', client: 'Studio Québec', service: 'Sublimation', total: '$1,200', status: 'progress', statusLabel: 'In progress', entity: 3 },
  { id: 'WO-1855', client: 'Northline Co.', service: 'Direct to film', total: '$3,640', status: 'danger', statusLabel: 'Blocked', entity: 4 },
];

const METRICS: { label: string; value: string; change: string; detail: string; tone: MetricTone }[] = [
  { label: 'Orders today', value: '148', change: '+12%', detail: 'from yesterday', tone: 'positive' },
  { label: 'Estimated volume', value: '$42,500', change: '0', detail: 'on plan', tone: 'neutral' },
  { label: 'Late orders', value: '7', change: '+2', detail: 'from yesterday', tone: 'negative' },
];

export function Dashboard() {
  const [search, setSearch] = useState('');
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return WORK_ORDERS;
    return WORK_ORDERS.filter((order) =>
      `${order.id} ${order.client} ${order.service}`.toLowerCase().includes(query),
    );
  }, [search]);

  return (
    <div className="preview-page">
      <header className="preview-heading dashboard-heading">
        <div>
          <p className="preview-kicker">Operations</p>
          <h1>Production dashboard</h1>
        </div>
        <Button>New work order</Button>
      </header>

      <section className="metric-grid" aria-label="Production metrics">
        {METRICS.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            change={metric.change}
            detail={metric.detail}
            tone={metric.tone}
            // More late orders is bad news going up: the arrow says which way, the tone whether it is good.
            trend={metric.tone === 'negative' ? 'up' : undefined}
          />
        ))}
      </section>

      <section className="collection-section" aria-labelledby="orders-heading">
        <div className="collection-toolbar">
          <div>
            <p className="section-index">Responsive collection</p>
            <h2 id="orders-heading">Active work orders</h2>
          </div>
          <Field className="search-field">
            <FieldLabel htmlFor="orders-search">Search orders</FieldLabel>
            <Input
              id="orders-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Client, service, or order"
            />
          </Field>
        </div>

        {filteredOrders.length > 0 ? (
          <ResponsiveCollection
            desktop={
              <Card>
                <Table scrollLabel="Work order table">
                  <TableCaption className="sr-only">Active work orders and current production state</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell><code>{order.id}</code></TableCell>
                        <TableCell><span className={`entity-label entity-${order.entity}`}>{order.client}</span></TableCell>
                        <TableCell>{order.service}</TableCell>
                        <TableCell numeric>{order.total}</TableCell>
                        <TableCell><Badge tone={order.status}>{order.statusLabel}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            }
            mobile={
              <ul className="collection-cards" aria-label="Active work orders">
                {filteredOrders.map((order) => (
                  <li key={order.id}>
                    <Card>
                      <CardContent className="collection-card p-[var(--space-4)]">
                        <div>
                          <code>{order.id}</code>
                          <Badge tone={order.status}>{order.statusLabel}</Badge>
                        </div>
                        <h3><span className={`entity-label entity-${order.entity}`}>{order.client}</span></h3>
                        <p>{order.service}</p>
                        <strong>{order.total}</strong>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            }
          />
        ) : (
          <EmptyState
            cause="no-results"
            title="No matching orders"
            description="Clear the search or try a client name."
            action={<Button variant="secondary" onClick={() => setSearch('')}>Clear search</Button>}
          />
        )}
      </section>
    </div>
  );
}
