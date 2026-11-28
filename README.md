# Agentic Frontends with AG-UI and CopilotKit

Packt webinar · 28 November 2026

[Share feedback on the webinar and slides](https://soverius.ai/feedback/packt-webinar-2026-11-28)

This repository contains the incident management app from the iJS Munich AI Engineering workshop, based on [solution-unit-3 at fae6bcf](https://github.com/Soverius-AI/workshop-2026-10-26/commit/fae6bcf17e1b7ce5eb231b3f75b4e291bf9578eb). It includes the Angular app in the Soverius blue theme, the facility service and SQLite historian, and the Mastra agent and CopilotKit integration.

Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY`. Set `OPENROUTER_MODEL` to choose a different OpenRouter model that supports tool calls and structured output.

## Run on the host

Use Node 24 and pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Run with Docker

```sh
docker compose up --build
```

Open [Incident management](http://localhost:4300/) or [Mastra Studio](http://127.0.0.1:4211/).

## AG-UI — chat, frontend search and approval

Open the factory assistant. Ask “In one sentence, what does a cooling tunnel do in chocolate production?” to show a streamed reply from the Mastra agent through CopilotKit.

Ask “Search the facility metric catalogue for cooling temperature.” The registered frontend tool searches the catalogue already loaded in Angular and returns matching metric labels.

Ask “Propose raising an alarm for the Packaging hall air temperature so the operator can investigate.” Reject the first proposal. To show the decision that executes the action, ask again and select **Approve and raise alarm** in the demo. Leave the cooling tunnel warning available for the next chapter.

## A2UI — cooling tunnel triage

Open the incident assistant and enter “The cooling tunnel is running warm. Give me a triage view.” The agent reads the facility snapshot and arranges catalogue components in chat. Then ask “Put product surface temperature first and keep the other readings.” The operator can distinguish a sensor warning from an active alarm and see suggested checks below the readings.

## A2UI — Dynamic dashboard

Select **Dynamic** next to Snapshot and Reading log. Ask “Show the cooling tunnel triage in the Dynamic view.” The dashboard and chat read the same A2UI activity, with its surface mounted in the dashboard while Dynamic is selected. Switch to Snapshot to show the inline chat surface again.

## A2UI — Custom Angular catalogue entry

In **Dynamic**, ask “Show cooling-air and product surface temperature. Render each reading with MetricReading.” The catalogue keeps the Angular basic components and adds a Soverius-styled tile with a label, reading, unit and condition.

## MCP Apps — external audit report

The [Audit Trail application](apps/audit-trail/) owns the report form, MCP tools and SQLite database. Its server is in [audit-service.ts](apps/audit-trail/src/audit-service.ts) and its embedded view is in [incident-report.html](apps/audit-trail/ui/incident-report.html). The Incident Management agent reads the facility evidence and sends the snapshot to Audit Trail over MCP.

With `pnpm dev` running, start Audit Trail from the repository root with `pnpm dev:audit` in a second terminal. This builds the Audit Trail package and its shared contracts, then starts the service on port 3108. Docker Compose starts it from `apps/audit-trail/Dockerfile`.

Ask “Open an audit report for the cooling tunnel incident.” The agent calls `read_incident_audit_snapshot`, then passes that result to `open_incident_audit` to create the draft and prefill the form. Enter the intervention time and what you did, optionally add what you observed, then select **Submit audit report**. The form calls `submit_incident_audit` through the host using the draft ID and your entries.

## Open-Ended Generative UI — incident replay

After filing an external audit report, ask “Replay the cooling tunnel incident. Draw the cooling tunnel and packaging hall side by side, and let me scrub from the first warning to my intervention.” Drag the playhead across the warning and jump to the recorded operator action. Then ask “Zoom to five minutes either side of the intervention and highlight product surface temperature.”

CopilotKit renders the agent-generated UI in its sandbox. The sandbox's read-only function provides the historian readings and the audit event. It can also replay telemetry when no report has been filed.
