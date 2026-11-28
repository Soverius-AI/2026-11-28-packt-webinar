import { type SandboxFunction } from '@copilotkit/angular';
import { z } from 'zod';

const replayOptions = z.object({ closeUp: z.boolean().optional() }).default({});

export const readCoolingReplay: SandboxFunction = {
  name: 'readCoolingReplay',
  description:
    'Read recorded replay data. Pass { closeUp: true } for the five-minute window on each side of the intervention.',
  parameters: replayOptions,
  handler: async (args) => {
    const { closeUp } = replayOptions.parse(args);
    const response = await fetch(
      closeUp ? '/api/incident-replay?window=intervention' : '/api/incident-replay',
    );
    if (!response.ok) throw new Error('The cooling incident replay data could not be loaded.');
    return response.json();
  },
};

export { coolingReplayDesignSkill } from '@packt-workshop/contracts';
