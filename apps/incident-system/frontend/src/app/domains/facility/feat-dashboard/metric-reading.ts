import { Component, input } from '@angular/core';
import type { A2UICatalogDefinitions, A2UIProps } from '@copilotkit/angular/a2ui';
import { z } from 'zod';

export const metricReadingDefinitions = {
  MetricReading: {
    props: z.object({
      label: z.string(),
      value: z.string(),
      unit: z.string().optional(),
      condition: z.enum(['normal', 'warning', 'critical', 'unavailable']),
    }),
  },
} satisfies A2UICatalogDefinitions;

@Component({
  selector: 'app-metric-reading',
  template: `
    <article>
      <strong>{{ props().label }}</strong>
      <span class="value">{{ props().value }} {{ props().unit }}</span>
      <span class="condition" [attr.data-condition]="props().condition">
        {{ props().condition }}
      </span>
    </article>
  `,
  styles: `
    article {
      display: grid;
      gap: 6px;
      padding: 14px;
      border: 1px solid var(--so-border);
      border-radius: 10px;
      background: var(--so-surface-soft);
    }
    .value {
      font-size: 1.6rem;
      font-weight: 700;
      color: var(--so-brand);
    }
    .condition {
      justify-self: start;
      font-size: 0.8rem;
      text-transform: capitalize;
    }
    .condition[data-condition='warning'] { color: #8f400e; }
    .condition[data-condition='critical'] { color: #a31b1b; }
  `,
})
export class MetricReading {
  readonly props = input.required<A2UIProps<typeof metricReadingDefinitions, 'MetricReading'>>();
}
