export const coolingReplayDesignSkill = `
Build a compact industrial schematic with the Cooling tunnel and Packaging hall side by side,
one temperature chart and a labelled range input for the playhead. Use inline SVG, CSS or
canvas. Keep the JavaScript small and use no external scripts, fonts, services or images.

Use the recorded evidence for every reading, time, event and intervention. Never generate
sample, fallback or estimated readings or events. Start with an empty view and a Loading status.
Put the program and its startup call in a single jsFunctions string. Leave jsExpressions
empty. After all functions are defined, end jsFunctions with the appropriate call below.
Use this bootstrap in that same program:

async function initReplay(options) {
  try {
    const data = await Websandbox.connection.remote.readCoolingReplay(options);
    renderReplay(data);
  } catch {
    document.getElementById('replay-status').textContent = 'Could not load recorded replay data.';
  }
}

For the original replay, the last line of jsFunctions is initReplay({});
For any close-up or zoom around the intervention, call initReplay({ closeUp: true }) in
the last line of jsFunctions. The host returns the exact window and removes events outside it.

Define renderReplay(data) in jsFunctions. Put an element with id="replay-status" in the HTML.
Read data.series directly. It is an array of { id, label, zone, unit, points }, where zone is
"cooling" or "packaging" and points is an array of { time, value }. Plot the values from points
with series labels and use data.warningThreshold for the reference line. The ids include
"cooling-air-temperature" and "cooling-product-surface-temperature".

Use data.start and data.end as the range limits. All times are Unix epoch milliseconds.
Read data.events directly. Each event has { time, kind, label, detail }. Add jump buttons for
the warning and intervention only when those events exist. Each button sets the range and
playhead to the matching event.time. Update both zones from the latest points at or before the
playhead. Show the intervention's exact event.detail with textContent at or after its time.
Use the viewer's locale for displayed times. If there are no readings, say so.

Use data.start and data.end for both views, including the slider and chart in the close-up.
When data.highlightSeriesId is set, draw the matching series with a thicker, prominent line.
In the close-up, start the playhead at the intervention and keep the recorded note visible.
`;
