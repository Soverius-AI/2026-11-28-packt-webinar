import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { facilityDashboardSchema } from "@packt-workshop/contracts";
import { z } from "zod";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const environmentPath = resolve(root, "../../.env");
if (existsSync(environmentPath)) process.loadEnvFile(environmentPath);

const databasePath =
  process.env["AUDIT_DATABASE_PATH"] ?? resolve(root, "data/audit.sqlite");
const facilityUrl =
  process.env["FACILITY_BASE_URL"] ??
  `http://127.0.0.1:${process.env["FACILITY_PORT"] ?? "3101"}`;
const appUri = "ui://audit/incident-report.html";
const appType = "text/html;profile=mcp-app";
const appHtml = await readFile(
  resolve(root, "ui/incident-report.html"),
  "utf8",
);

mkdirSync(dirname(databasePath), { recursive: true });
const database = new DatabaseSync(databasePath);
database.exec(`
  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    prefill TEXT NOT NULL,
    action_at TEXT,
    action TEXT,
    observations TEXT,
    submitted_at TEXT
  )
`);
const findReport = database.prepare("SELECT * FROM reports WHERE id = ?");
const latestReport = database.prepare(
  "SELECT * FROM reports WHERE submitted_at IS NOT NULL ORDER BY submitted_at DESC, id DESC LIMIT 1",
);
const submitReport = database.prepare(`
  UPDATE reports SET action_at = ?, action = ?, observations = ?, submitted_at = ?
  WHERE id = ? AND submitted_at IS NULL
`);

const temperatures = new Set([
  "cooling-air-temperature",
  "cooling-supply-air-temperature",
  "cooling-product-surface-temperature",
  "packaging-air-temperature",
]);

function readReport(row: Record<string, unknown>) {
  return {
    id: String(row["id"]),
    ...(JSON.parse(String(row["prefill"])) as Awaited<
      ReturnType<typeof readPrefill>
    >),
    actionAt: row["action_at"],
    action: row["action"],
    observations: row["observations"],
    submittedAt: row["submitted_at"],
  };
}

async function readPrefill() {
  const response = await fetch(new URL("/api/dashboard", facilityUrl), {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Could not read the facility snapshot.");
  const dashboard = facilityDashboardSchema.parse(await response.json());
  const readings = dashboard.rooms.flatMap((room) =>
    room.metrics
      .filter((metric) => temperatures.has(metric.id))
      .map((metric) => ({
        id: metric.id,
        room: room.name,
        name: metric.name,
        value: metric.currentNumericValue,
        unit: metric.unit,
        condition: metric.condition,
        observedAt: metric.updatedAt,
        alarmId: metric.activeAlarm?.id ?? null,
      })),
  );
  const incidentReading = readings.find(
    (reading) => reading.id === "cooling-air-temperature",
  );
  if (!incidentReading)
    throw new Error("The cooling tunnel reading is unavailable.");
  return {
    incidentId:
      incidentReading.alarmId ??
      `cooling-tunnel/${incidentReading.observedAt.slice(0, 10)}`,
    capturedAt: dashboard.generatedAt,
    readings,
  };
}

export function createAuditMcp() {
  const server = new McpServer({
    name: "external-incident-audit",
    version: "1.0.0",
  });
  server.registerResource(
    "Incident audit report",
    appUri,
    { mimeType: appType },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: appType, text: appHtml }],
    }),
  );
  server.registerTool(
    "open_incident_audit",
    {
      description:
        "Open the external audit form for the cooling tunnel incident. Prefills the incident reference and facility evidence. Leaves the report for operator submission.",
      inputSchema: {},
      _meta: { ui: { resourceUri: appUri, visibility: ["model"] } },
    },
    async () => {
      const prefill = await readPrefill();
      const id = randomUUID();
      database
        .prepare("INSERT INTO reports (id, prefill) VALUES (?, ?)")
        .run(id, JSON.stringify(prefill));
      return {
        content: [
          { type: "text", text: "The audit draft is open for the operator." },
        ],
        structuredContent: { id, ...prefill },
      };
    },
  );
  server.registerTool(
    "submit_incident_audit",
    {
      description:
        "Submit the report after the operator adds their action and observations.",
      inputSchema: {
        id: z.uuid(),
        actionAt: z.iso.datetime(),
        action: z.string().trim().min(1).max(2000),
        observations: z.string().trim().max(2000),
      },
      _meta: { ui: { resourceUri: appUri, visibility: ["app"] } },
    },
    async ({ id, actionAt, action, observations }) => {
      if (Date.parse(actionAt) > Date.now())
        throw new Error("Choose an action time in the past.");
      const report = findReport.get(id);
      if (!report) throw new Error("Audit draft not found.");
      if (
        report["submitted_at"] !== null &&
        (report["action_at"] !== actionAt ||
          report["action"] !== action ||
          report["observations"] !== observations)
      ) {
        throw new Error("This audit report has already been submitted.");
      }
      submitReport.run(
        actionAt,
        action,
        observations,
        new Date().toISOString(),
        id,
      );
      return {
        content: [{ type: "text", text: "Audit report submitted." }],
        structuredContent: { id },
      };
    },
  );
  return server;
}

const server = createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/reports/latest") {
    const report = latestReport.get();
    response.writeHead(200, {
      "content-type": "application/json",
      "cache-control": "no-store",
    });
    response.end(JSON.stringify(report ? readReport(report) : null));
    return;
  }
  if (request.url !== "/mcp") {
    response.writeHead(404).end();
    return;
  }
  const transport = new StreamableHTTPServerTransport({
    enableJsonResponse: true,
  });
  const mcp = createAuditMcp();
  response.once("close", () => void mcp.close());
  try {
    // The SDK transport declares present-but-undefined callbacks where its interface uses optional callbacks.
    await mcp.connect(transport as Parameters<McpServer["connect"]>[0]);
    await transport.handleRequest(request, response);
  } catch {
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }
});

if (import.meta.main) {
  server.listen(
    Number(process.env["AUDIT_PORT"] ?? "3108"),
    process.env["AUDIT_HOST"] ?? "127.0.0.1",
  );
}
