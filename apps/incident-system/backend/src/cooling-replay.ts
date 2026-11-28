import { z } from "zod";
import type { FacilityRepository } from "./repository.js";

const seriesDefinitions = [
  {
    id: "cooling-air-temperature",
    label: "Cooling tunnel air",
    zone: "cooling",
  },
  {
    id: "cooling-supply-air-temperature",
    label: "Supply air",
    zone: "cooling",
  },
  {
    id: "cooling-product-surface-temperature",
    label: "Product surface",
    zone: "cooling",
  },
  {
    id: "packaging-air-temperature",
    label: "Packaging hall air",
    zone: "packaging",
  },
] as const;

const auditReportSchema = z.object({
  incidentId: z.string(),
  actionAt: z.iso.datetime(),
  action: z.string(),
  observations: z.string(),
});

async function readLatestAuditReport() {
  const auditMcpUrl =
    process.env["AUDIT_MCP_URL"] ??
    `http://127.0.0.1:${process.env["AUDIT_PORT"] ?? "3108"}/mcp`;
  try {
    const response = await fetch(new URL("/reports/latest", auditMcpUrl), {
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return { auditServiceAvailable: false, report: null };
    const result = auditReportSchema
      .nullable()
      .safeParse(await response.json());
    return result.success
      ? { auditServiceAvailable: true, report: result.data }
      : { auditServiceAvailable: false, report: null };
  } catch {
    return { auditServiceAvailable: false, report: null };
  }
}

const minute = 60_000;
const hour = 60 * minute;
const warningThreshold = 18;

export async function getCoolingReplay(
  repository: FacilityRepository,
  closeUp = false,
) {
  const { auditServiceAvailable, report } = await readLatestAuditReport();
  const now = Date.now();
  const reportTime = report ? Date.parse(report.actionAt) : now;
  const hasRecentReport =
    report !== null && reportTime >= now - 6 * 24 * hour && reportTime <= now;
  const anchor = hasRecentReport ? reportTime : now;
  const startOfSearch = anchor - 24 * hour;
  const showCloseUp = closeUp && hasRecentReport;
  const end = Math.min(now, anchor + (showCloseUp ? 5 * minute : hour));
  const historyHours = Math.ceil((now - startOfSearch) / hour);
  const histories = seriesDefinitions.map((definition) => {
    const history = repository.getHistory(definition.id, historyHours);
    return {
      ...definition,
      unit: history.metric.unit,
      points: history.readings.flatMap(({ recordedAt, numericValue }) => {
        const time = Date.parse(recordedAt);
        return numericValue === null || time < startOfSearch || time > end
          ? []
          : [{ time, value: numericValue }];
      }),
    };
  });

  const coolingPoints = histories[0]?.points ?? [];
  const warning = coolingPoints.findLast((point, index) => {
    const previous = coolingPoints[index - 1];
    return (
      point.time <= anchor &&
      point.value > warningThreshold &&
      previous !== undefined &&
      previous.value <= warningThreshold
    );
  });
  const start = showCloseUp
    ? anchor - 5 * minute
    : Math.max(startOfSearch, (warning?.time ?? anchor) - 45 * minute);
  const activeAlarm = repository
    .getDashboard()
    .rooms.flatMap((room) => room.metrics)
    .find((metric) => metric.id === "cooling-air-temperature")?.activeAlarm;
  const approval = repository
    .getAlarmApprovalAudit()
    .entries.find(
      (entry) =>
        entry.metricId === "cooling-air-temperature" &&
        entry.outcome === "executed" &&
        Date.parse(entry.decidedAt) >= start &&
        Date.parse(entry.decidedAt) <= end,
    );
  const alarmTime = activeAlarm
    ? Date.parse(activeAlarm.raisedAt)
    : approval
      ? Date.parse(approval.decidedAt)
      : null;
  const events = [];
  if (warning && warning.time >= start) {
    events.push({
      time: warning.time,
      kind: "warning",
      label: "Cooling air crossed 18 °C",
      detail: "",
    });
  }
  if (alarmTime !== null && alarmTime >= start && alarmTime <= end) {
    events.push({
      time: alarmTime,
      kind: "alarm",
      label: "Alarm raised",
      detail: "",
    });
  }
  if (hasRecentReport) {
    events.push({
      time: reportTime,
      kind: "intervention",
      label: "Operator intervention",
      detail: [report.action, report.observations].filter(Boolean).join("\n"),
    });
  }

  return {
    incidentId: hasRecentReport ? report.incidentId : null,
    start,
    end,
    warningThreshold,
    highlightSeriesId: showCloseUp
      ? "cooling-product-surface-temperature"
      : null,
    auditServiceAvailable,
    events: events.sort((first, second) => first.time - second.time),
    series: histories.map((series) => ({
      ...series,
      points: series.points.filter((point) => point.time >= start),
    })),
  };
}
