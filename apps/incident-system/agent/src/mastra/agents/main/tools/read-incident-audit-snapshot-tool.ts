import { createTool } from "@mastra/core/tools";
import {
  facilityDashboardSchema,
  incidentAuditSnapshotSchema,
} from "@packt-workshop/contracts";
import { z } from "zod";

const temperatures = new Set([
  "cooling-air-temperature",
  "cooling-supply-air-temperature",
  "cooling-product-surface-temperature",
  "packaging-air-temperature",
]);

export function createReadIncidentAuditSnapshotTool(facilityBaseUrl: string) {
  return createTool({
    id: "read_incident_audit_snapshot",
    description:
      "Read the incident reference, capture time and current temperature evidence for the cooling tunnel audit. Pass the result as the snapshot argument to open_incident_audit.",
    inputSchema: z.object({}),
    outputSchema: incidentAuditSnapshotSchema,
    execute: async () => {
      const response = await fetch(new URL("/api/dashboard", facilityBaseUrl), {
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok)
        throw new Error("Could not read the facility snapshot.");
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
      if (!incidentReading) {
        throw new Error("The cooling tunnel reading is unavailable.");
      }
      return {
        incidentId:
          incidentReading.alarmId ??
          `cooling-tunnel/${incidentReading.observedAt.slice(0, 10)}`,
        capturedAt: dashboard.generatedAt,
        readings,
      };
    },
  });
}
