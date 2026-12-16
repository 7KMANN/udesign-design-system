import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Charts and entities, from registry parts (W2-35, Δ-117; it was a showcase imitation until wave
// 2, Δ-91): two Cards hold the chart and its key. The bars and the entity chips stay this page's
// own drawing, on the data and entity roles; the design system ships no chart.

const SERIES = [
  { label: 'Screen print', value: 82, entity: 1 },
  { label: 'Embroidery', value: 68, entity: 2 },
  { label: 'Direct to film', value: 56, entity: 3 },
  { label: 'Sublimation', value: 44, entity: 4 },
  { label: 'Laser', value: 38, entity: 1 },
  { label: 'Finishing', value: 31, entity: 2 },
  { label: 'Packing', value: 24, entity: 3 },
  { label: 'Dispatch', value: 17, entity: 4 },
] as const;

export function Analytics() {
  return (
    <div className="preview-page">
      <header className="preview-heading">
        <div>
          <p className="preview-kicker">Data roles</p>
          <h1>Production analytics</h1>
        </div>
        <p>Eight ordered series remain readable through labels, values, and entity markers.</p>
      </header>

      <div className="analytics-grid">
        <Card className="chart-card">
          <CardHeader>
            <p className="section-index">Weekly output</p>
            <CardTitle as="h2">Completed units by process</CardTitle>
            <CardDescription>360 units this week</CardDescription>
          </CardHeader>

          <CardContent>
          <div className="bar-chart" role="img" aria-label="Completed units by process. Screen print leads at 82 units and dispatch is lowest at 17 units.">
            {SERIES.map((series, index) => (
              <div className="bar-row" key={series.label}>
                <span>{series.label}</span>
                <div className="bar-track" aria-hidden="true">
                  <div
                    className="bar-fill"
                    style={{ inlineSize: `${series.value}%`, backgroundColor: `var(--data-${index + 1})` }}
                  />
                </div>
                <strong>{series.value}</strong>
              </div>
            ))}
          </div>
          </CardContent>
        </Card>

        <Card className="legend-card">
          <CardHeader>
            <p className="section-index">Series key</p>
            <CardTitle as="h2">Data and entity roles</CardTitle>
          </CardHeader>
          <CardContent>
          <div className="series-legend">
            {SERIES.map((series, index) => (
              <div key={series.label}>
                <span className="series-swatch" style={{ backgroundColor: `var(--data-${index + 1})` }} aria-hidden="true" />
                <span>{series.label}</span>
                <code>data-{index + 1}</code>
              </div>
            ))}
          </div>
          {/* The chart's own tooltip (W4-31, Δ-212 proposed): drawn from --data-tooltip, so it reads as
              part of the chart; a control's name shows in the registry Tooltip, a popover surface. */}
          <figure className="chart-tooltip-figure">
            <div className="chart-tooltip" role="note" aria-label="The chart's tooltip">
              <strong>Embroidery</strong>
              <span>68 units</span>
            </div>
            <figcaption>The chart's own tooltip, drawn from --data-tooltip. A control's name shows in the registry Tooltip.</figcaption>
          </figure>
          </CardContent>
        </Card>
      </div>

      <section className="preview-section" aria-labelledby="entity-analytics-heading">
        <div className="section-heading">
          <div>
            <p className="section-index">Assignment</p>
            <h2 id="entity-analytics-heading">Entity families stay product-owned</h2>
          </div>
          <p>The numbered role does not imply the same business type in another application.</p>
        </div>
        <div className="entity-grid">
          {[1, 2, 3, 4].map((entity) => (
            <div className={`entity-chip entity-${entity}`} key={entity}>
              <span aria-hidden="true">{entity}</span>
              <strong>{['Client', 'Work order', 'Process', 'Shipment'][entity - 1]}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
