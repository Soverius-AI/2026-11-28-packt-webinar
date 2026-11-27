import { type SandboxFunction } from '@copilotkit/angular';
import { listRoomsToolSchema } from '@packt-workshop/contracts';

export const readCoolingReplay: SandboxFunction = {
  name: 'readCoolingReplay',
  description:
    'Read the cooling tunnel time window, historian temperature traces, and recorded alarm and audit events. Takes an empty object.',
  parameters: listRoomsToolSchema,
  handler: async () => {
    const response = await fetch('/api/incident-replay');
    if (!response.ok) throw new Error('The cooling incident replay data could not be loaded.');
    return response.json();
  },
};

export const coolingReplayDesignSkill = `
For the cooling tunnel incident replay, build a responsive interactive industrial schematic
with a prominent dark navy cooling tunnel and packaging hall side by side, a chart, and
a labelled timeline scrubber. Use an inline SVG schematic or CSS shapes. Use no external
scripts, fonts, services, or images. Keep generated interfaces for other requests simple.

Load evidence once inside the sandbox with:
const data = await Websandbox.connection.remote.readCoolingReplay({});
Define an async setup function in jsFunctions and invoke it in jsExpressions.
Show a readable loading and error state.

Data shape:
- start, end: Unix epoch milliseconds for the chart and range input.
- warningThreshold: cooling air threshold in °C.
- series: [{ id, label, zone: "cooling" or "packaging", unit, points: [{time, value}] }].
- events: [{time, kind: "warning", "alarm" or "intervention", label, detail}].
- incidentId: external reference when a report is in range, otherwise null.
- auditServiceAvailable: whether the audit system was reached.

Plot each measured series with a distinct colour and a legend, and show an 18 °C reference
line using warningThreshold. Draw a vertical playhead and event markers. Bind a keyboard-
accessible range input to the playhead and add clickable controls to jump to recorded events.
Update the schematic with the latest known sample at or before the selected time.
Show unavailable readings as unavailable. Emphasise the cooling zone when cooling air
exceeds the threshold. When on or after the intervention, show the operator's audit text
as plain text using textContent. All colours must have text labels. Label the drawing
as a schematic, and display times in the viewer's locale. If the operator requests an
intervention close-up, use the event time and clamp the view to the available range.
Only show events that are present in the supplied data.
`;
