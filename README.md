# Packt incident management

This repository contains the incident management app from the iJS Munich AI Engineering workshop, based on [solution-unit-3 at fae6bcf](https://github.com/Soverius-AI/workshop-2026-10-26/commit/fae6bcf17e1b7ce5eb231b3f75b4e291bf9578eb). It includes the Angular app in the Soverius blue theme, the facility service and SQLite historian, and the Mastra agent and CopilotKit integration.

## Run with Docker

Copy `.env.example` to `.env`. For the workshop's local Gemma model, allow 30 GB of free disk space and run:

```sh
docker compose run --rm download-models
docker compose up llama mastra incident-backend incident
```

Open [Incident management](http://localhost:4300/) or [Mastra Studio](http://localhost:4211/). Gemma loads on the first model request.

To use an existing OpenAI-compatible model server, set `LLM_DOCKER_BASE_URL`, `LLM_MODEL` and `LLM_API_KEY` in `.env`. Run `docker compose up mastra incident-backend incident`.

The RAG chat at `/?unit=2` uses the separately running iJS Explorer MCP server. Configure `RAG_MCP_DOCKER_URL` and `RAG_SERVICE_TOKEN` to use that view.

## Run on the host

Use Node 24 and pnpm 11. Set `LLM_BASE_URL`, `LLM_MODEL` and any provider key in `.env`, then run:

```sh
pnpm install --frozen-lockfile
npm ci --prefix workshop/exercises
pnpm dev
```

Open [Incident management](http://localhost:4300/).
