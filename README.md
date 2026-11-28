# Packt incident management · Part 0

The Angular dashboard sends one question to `POST /api/chat`. The endpoint uses the OpenAI JavaScript SDK against OpenRouter and returns the assistant's reply as `{ "message": "…" }`. The request carries only the question.

Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY`.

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

Open [Incident management for Part 0](http://localhost:4301/) and ask “In one sentence, what does a cooling tunnel do in chocolate production?”

The [route](apps/incident-system/backend/src/server.ts) handles the HTTP request. The [SDK call](apps/incident-system/backend/src/chat.ts) sends the question and extracts the text. The [Angular panel](apps/incident-system/frontend/src/app/domains/facility/feat-dashboard/plain-chat.ts) displays the reply.

Continue on `demo/live-coding-start` and ask the same question at [the AG-UI dashboard](http://localhost:4300/) to introduce CopilotKit and Mastra.
