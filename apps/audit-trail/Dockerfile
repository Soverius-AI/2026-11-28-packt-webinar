FROM node:24-bookworm-slim
WORKDIR /app
RUN npm install --global pnpm@11.19.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/audit-trail/package.json apps/audit-trail/package.json
COPY apps/incident-system/frontend/package.json apps/incident-system/frontend/package.json
COPY apps/incident-system/backend/package.json apps/incident-system/backend/package.json
COPY apps/incident-system/agent/package.json apps/incident-system/agent/package.json
COPY packages/contracts/package.json packages/contracts/package.json
RUN pnpm --filter @packt-workshop/audit-trail... install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages/contracts packages/contracts
COPY apps/audit-trail apps/audit-trail
RUN pnpm --filter @packt-workshop/audit-trail... build && mkdir /data && chown node:node /data

USER node
ENV AUDIT_HOST=0.0.0.0 AUDIT_DATABASE_PATH=/data/audit.sqlite
EXPOSE 3108
CMD ["node", "apps/audit-trail/dist/audit-service.js"]
