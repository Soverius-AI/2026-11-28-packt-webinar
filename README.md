# Packt incident management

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

Open [Incident management](http://localhost:4300/) or [Mastra Studio](http://localhost:4211/).
