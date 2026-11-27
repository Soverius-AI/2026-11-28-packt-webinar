import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideCopilotChatLabels, provideCopilotKit } from '@copilotkit/angular';

import { provideMCPApps } from '@copilotkit/angular/mcp-apps';
import { createAngularCatalog } from '@copilotkit/angular/a2ui';

import { investigationActivityType, investigationProgressSchema } from '@packt-workshop/contracts';
import { InvestigationProgressCard } from './domains/facility/feat-dashboard/agent/investigation-progress-card';

import { MetricReading, metricReadingDefinitions } from './domains/facility/feat-dashboard/metric-reading';

import { coolingReplayDesignSkill, readCoolingReplay } from './cooling-replay';

import { routes } from './app.routes';

const facilityCatalog = createAngularCatalog(
  metricReadingDefinitions,
  { MetricReading },
  { catalogId: 'copilotkit://facility-metrics', includeBasicCatalog: true },
);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes),
    provideCopilotKit({
      runtimeUrl: '/api/copilotkit',
      a2ui: { catalog: facilityCatalog, includeSchema: true },
      openGenerativeUI: {
        designSkill: coolingReplayDesignSkill,
        sandboxFunctions: [readCoolingReplay],
      },
      renderActivityMessages: [
        {
          activityType: investigationActivityType,
          content: investigationProgressSchema,
          component: InvestigationProgressCard,
        },
      ],
    }),
    provideMCPApps(),
    provideCopilotChatLabels({
      chatInputPlaceholder: 'Ask about this view or its history…',
      welcomeMessageText: 'Ask me to adjust this view or query the read-only historian.',
      chatDisclaimerText:
        'Chat can propose an alarm, but only the operator can approve the audited action.',
    }),
  ],
};
