import type { ReactNode } from "react";

import { Badge } from "@radix-ui/themes";

import {
  getAlertStatusTone,
  getCatalogReleaseTone,
  getErrorSeverityTone,
  getErrorStatusTone,
  getProviderSyncTone,
  getRequestStatusTone,
  getRunStatusTone,
  getSystemHealthTone,
  type AdminTone,
} from "@/lib/admin-presenters";

const COLOR_BY_TONE: Record<AdminTone, "amber" | "gray" | "green" | "indigo" | "red"> = {
  amber: "amber",
  gray: "gray",
  green: "green",
  indigo: "indigo",
  red: "red",
};

function badgeClassName(mono?: boolean, className?: string) {
  const parts = [mono ? "mono-badge" : "", className ?? ""].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : undefined;
}

export function AdminBadge({
  children,
  className,
  mono,
  tone = "gray",
  variant = "soft",
}: {
  children: ReactNode;
  className?: string;
  mono?: boolean;
  tone?: AdminTone;
  variant?: "outline" | "soft" | "solid" | "surface";
}) {
  return (
    <Badge
      className={badgeClassName(mono, className)}
      color={COLOR_BY_TONE[tone]}
      radius="full"
      size="2"
      variant={variant}
    >
      {children}
    </Badge>
  );
}

export function PageChip({
  children,
  tone = "indigo",
}: {
  children: ReactNode;
  tone?: AdminTone;
}) {
  return (
    <AdminBadge className="page-chip-badge" tone={tone} variant="surface">
      {children}
    </AdminBadge>
  );
}

export function RequestStatusBadge({ statusCode }: { statusCode: number }) {
  return <AdminBadge tone={getRequestStatusTone(statusCode)}>{statusCode}</AdminBadge>;
}

export function RunStatusBadge({ status }: { status: string }) {
  return <AdminBadge tone={getRunStatusTone(status)}>{status}</AdminBadge>;
}

export function CatalogReleaseBadge({
  isActive,
  status,
}: {
  isActive: boolean;
  status: string;
}) {
  return (
    <AdminBadge tone={getCatalogReleaseTone(status, isActive)}>
      {isActive ? "live" : status}
    </AdminBadge>
  );
}

export function ErrorStatusBadge({ status }: { status: string }) {
  return <AdminBadge tone={getErrorStatusTone(status)}>{status}</AdminBadge>;
}

export function ErrorSeverityBadge({ severity }: { severity: string }) {
  return <AdminBadge tone={getErrorSeverityTone(severity)}>{severity}</AdminBadge>;
}

export function AlertStatusBadge({ status }: { status: string }) {
  return <AdminBadge tone={getAlertStatusTone(status)}>{status}</AdminBadge>;
}

export function ProviderSyncBadge({ status }: { status: string | null | undefined }) {
  return <AdminBadge tone={getProviderSyncTone(status)}>{status ?? "not_synced"}</AdminBadge>;
}

export function SystemHealthBadge({ status }: { status: string }) {
  return <AdminBadge tone={getSystemHealthTone(status)}>{status}</AdminBadge>;
}
