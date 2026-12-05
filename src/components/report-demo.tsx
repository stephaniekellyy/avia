'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';

/**
 * Barrier / damage report, demo version. Submits to local state only; the
 * ticketing workflow and the automatic facility status update arrive in
 * Phase 2.
 */
export function ReportDemo({
  zones,
  labels,
}: {
  zones: string[];
  labels: {
    whatLabel: string;
    whatPlaceholder: string;
    locationLabel: string;
    severityLabel: string;
    severities: { low: string; medium: string; high: string };
    submit: string;
    submitted: string;
    submittedBody: string;
    another: string;
  };
}) {
  const [done, setDone] = React.useState(false);
  const [ticket, setTicket] = React.useState('');

  if (done) {
    return (
      <Card>
        <CardTitle>{labels.submitted}</CardTitle>
        <CardBody>
          <div role="status" aria-live="polite">
            <StatusBadge tone="success" label={`${labels.submitted} - ${ticket}`} />
          </div>
          <p className="mt-3 text-base">{labels.submittedBody}</p>
          <Button className="mt-4" variant="secondary" onClick={() => setDone(false)}>
            {labels.another}
          </Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        setTicket(`TKT-${Math.floor(1000 + Math.random() * 9000)}`);
        setDone(true);
      }}
    >
      <div>
        <label htmlFor="what" className="block font-semibold">
          {labels.whatLabel}
        </label>
        <textarea
          id="what"
          required
          rows={3}
          placeholder={labels.whatPlaceholder}
          className="mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base sm:max-w-lg"
        />
      </div>

      <div>
        <label htmlFor="report-zone" className="block font-semibold">
          {labels.locationLabel}
        </label>
        <select
          id="report-zone"
          className="target mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base sm:max-w-sm"
        >
          {zones.map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="severity" className="block font-semibold">
          {labels.severityLabel}
        </label>
        <select
          id="severity"
          className="target mt-1 w-full rounded-card border border-border bg-white px-3 py-2 text-base sm:max-w-sm"
        >
          <option value="low">{labels.severities.low}</option>
          <option value="medium">{labels.severities.medium}</option>
          <option value="high">{labels.severities.high}</option>
        </select>
      </div>

      <Button type="submit" size="large" className="w-full sm:w-auto">
        {labels.submit}
      </Button>
    </form>
  );
}
