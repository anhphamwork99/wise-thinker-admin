export type AdminTone = "amber" | "gray" | "green" | "indigo" | "red";

const TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatTimestamp(value: string | null | undefined, empty = "No data") {
  if (!value) {
    return empty;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return `${TIMESTAMP_FORMATTER.format(parsed)} UTC`;
}

export function getRequestStatusTone(statusCode: number): AdminTone {
  if (statusCode >= 500) {
    return "red";
  }
  if (statusCode >= 400) {
    return "amber";
  }
  return "green";
}

export function getRunStatusTone(status: string): AdminTone {
  if (status === "failed") {
    return "red";
  }
  if (status === "running" || status === "queued") {
    return "amber";
  }
  return "green";
}

export function getCatalogReleaseTone(status: string, isActive: boolean): AdminTone {
  if (isActive || status === "published") {
    return "green";
  }
  if (status === "rolled_back") {
    return "amber";
  }
  return "gray";
}

export function getErrorStatusTone(status: string): AdminTone {
  if (status === "fixed") {
    return "green";
  }
  if (status === "acknowledged" || status === "mitigated") {
    return "amber";
  }
  if (status === "ignored") {
    return "gray";
  }
  return "red";
}

export function getErrorSeverityTone(severity: string): AdminTone {
  if (severity === "critical" || severity === "high") {
    return "red";
  }
  if (severity === "medium") {
    return "amber";
  }
  return "gray";
}

export function getAlertStatusTone(status: string): AdminTone {
  if (status === "resolved") {
    return "green";
  }
  if (status === "acknowledged") {
    return "amber";
  }
  if (status === "ignored") {
    return "gray";
  }
  return "red";
}

export function getProviderSyncTone(status: string | null | undefined): AdminTone {
  if (status === "ok") {
    return "green";
  }
  if (status === "running") {
    return "indigo";
  }
  if (status === "failed") {
    return "red";
  }
  return "gray";
}

export function getSystemHealthTone(status: string): AdminTone {
  if (status === "healthy") {
    return "green";
  }
  if (status === "degraded") {
    return "amber";
  }
  return "red";
}

function normalizeForSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatWorkspaceReference(
  name: string | null | undefined,
  slug: string | null | undefined
) {
  if (!slug) {
    return null;
  }

  if (!name) {
    return slug;
  }

  return normalizeForSlug(name) === slug.toLowerCase() ? null : slug;
}

export function formatNodeIdentifier(nodeType: string | null | undefined, nodeId: string) {
  if (!nodeType) {
    return nodeId;
  }

  const prefix = `${nodeType}-`;
  if (!nodeId.startsWith(prefix)) {
    return nodeId;
  }

  const trimmed = nodeId.slice(prefix.length);
  return trimmed.length > 0 ? trimmed : nodeId;
}

export function formatModelIdentifier(
  provider: string | null | undefined,
  modelId: string | null | undefined
) {
  if (!modelId) {
    return null;
  }

  if (!provider) {
    return modelId;
  }

  const prefix = `${provider}/`;
  return modelId.startsWith(prefix) ? modelId.slice(prefix.length) : modelId;
}

export function formatJsonBlock(value: Record<string, unknown> | null | undefined) {
  if (!value || Object.keys(value).length === 0) {
    return null;
  }

  return JSON.stringify(value, null, 2);
}

export function formatFileSize(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return "n/a";
  }
  if (value < 1024) {
    return `${value} B`;
  }
  const units = ["KB", "MB", "GB", "TB"];
  let size = value / 1024;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}
