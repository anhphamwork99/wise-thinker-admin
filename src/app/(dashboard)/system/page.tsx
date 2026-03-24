import Link from "next/link";
import { revalidatePath } from "next/cache";

import {
  AlertStatusBadge,
  ErrorSeverityBadge,
  PageChip,
  ProviderSyncBadge,
  SystemHealthBadge,
} from "@/components/admin/AdminBadges";
import { MetricStrip, TimelineList } from "@/components/admin/DetailPrimitives";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import {
  fetchAdminJson,
  sendAdminJson,
  type AdminSystemAlertItem,
  type AdminSystemResponse,
} from "@/lib/api/admin-server";
import { formatTimestamp } from "@/lib/admin-presenters";

function getFormString(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value === "" ? undefined : value;
}

function getMetadataString(metadata: Record<string, unknown>, key: string) {
  const value = metadata[key];
  return typeof value === "string" && value.trim() ? value : null;
}

function getAlertNoteCount(alert: AdminSystemAlertItem) {
  const notes = alert.metadata.notes;
  return Array.isArray(notes) ? notes.length : 0;
}

function getAlertHref(alert: AdminSystemAlertItem) {
  const fingerprintId = getMetadataString(alert.metadata, "fingerprint_id");
  if (fingerprintId) {
    return `/errors/${encodeURIComponent(fingerprintId)}`;
  }

  const provider = getMetadataString(alert.metadata, "provider");
  if (provider) {
    return "/catalog/providers";
  }

  return null;
}

async function updateSystemAlertAction(formData: FormData) {
  "use server";

  const alertId = String(formData.get("alertId") || "");
  const encodedAlertId = encodeURIComponent(alertId);

  await sendAdminJson(`/api/admin/system/alerts/${encodedAlertId}`, {
    method: "PATCH",
    body: {
      status: getFormString(formData, "status"),
      note: String(formData.get("note") || ""),
    },
  });

  revalidatePath("/system");
  revalidatePath("/audit");
}

export default async function SystemPage() {
  const system = await fetchAdminJson<AdminSystemResponse>("/api/admin/system");

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">System Health</p>
          <h1 className="page-title">System</h1>
          <p className="page-subtitle">
            Operational health across provider sync posture, alerting state, and current
            runtime incidents.
          </p>
        </div>
        <div className="pill-row">
          <SystemHealthBadge status={system.metrics.health_status} />
          <PageChip tone={system.metrics.open_alerts > 0 ? "red" : "green"}>
            {system.metrics.open_alerts} open alerts
          </PageChip>
        </div>
      </section>

      <MetricStrip
        items={[
          {
            key: "critical-alerts",
            label: "Critical Alerts",
            value: system.metrics.critical_alerts,
          },
          {
            key: "provider-sync-failures",
            label: "Provider Sync Failures",
            value: system.metrics.provider_sync_failures,
          },
          {
            key: "providers-needing-attention",
            label: "Providers Needing Attention",
            value: system.metrics.providers_needing_attention,
          },
          {
            key: "enabled-providers",
            label: "Enabled Providers",
            value: system.metrics.enabled_providers,
          },
          {
            key: "open-error-clusters",
            label: "Open Error Clusters",
            value: system.metrics.open_error_clusters,
          },
          {
            key: "failed-runs-24h",
            label: "Failed Runs · 24h",
            value: system.metrics.failed_runs_24h,
          },
        ]}
      />

      <Panel
        actions={
          <Link className="table-link" href="/errors">
            Open error clusters
          </Link>
        }
        description="Aggregated provider-sync and runtime alerts. Update status inline when an incident is acknowledged or resolved."
        title="Alert Feed"
      >
        <TimelineList
          emptyCopy="No system alerts are active or recorded yet."
          items={system.alerts.map((alert) => {
            const href = getAlertHref(alert);
            const provider = getMetadataString(alert.metadata, "provider");
            const noteCount = getAlertNoteCount(alert);

            return {
              key: alert.id,
              badges: (
                <>
                  <AlertStatusBadge status={alert.status} />
                  <ErrorSeverityBadge severity={alert.severity} />
                  <PageChip tone="gray">{alert.alert_type}</PageChip>
                </>
              ),
              body: (
                <>
                  <p className="empty-note">{alert.description}</p>
                  <div className="pill-row">
                    {provider ? <PageChip tone="gray">{provider}</PageChip> : null}
                    {noteCount > 0 ? <PageChip tone="gray">{noteCount} notes</PageChip> : null}
                    {href ? (
                      <Link className="table-link" href={href}>
                        Open related surface
                      </Link>
                    ) : null}
                  </div>
                  <form action={updateSystemAlertAction} className="control-stack">
                    <input name="alertId" type="hidden" value={alert.id} />
                    <div className="control-row">
                      <label className="field">
                        <span>Status</span>
                        <select className="input" defaultValue={alert.status} name="status">
                          <option value="open">Open</option>
                          <option value="acknowledged">Acknowledged</option>
                          <option value="resolved">Resolved</option>
                          <option value="ignored">Ignored</option>
                        </select>
                      </label>
                      <label className="field">
                        <span>Operator Note</span>
                        <input
                          autoComplete="off"
                          className="input"
                          name="note"
                          placeholder="Owner, mitigation, or next step…"
                          type="text"
                        />
                      </label>
                    </div>
                    <button className="button compact-button" type="submit">
                      Save alert state
                    </button>
                  </form>
                </>
              ),
              meta: (
                <p className="timeline-time mono">
                  created {formatTimestamp(alert.created_at)}
                  {alert.resolved_at ? ` · resolved ${formatTimestamp(alert.resolved_at)}` : ""}
                </p>
              ),
              title: alert.title,
            };
          })}
        />
      </Panel>

      <section className="split-grid">
        <Panel
          actions={
            <Link className="table-link" href="/catalog/providers">
              Open providers
            </Link>
          }
          description="Catalog registry providers with latest sync posture and alert count."
          title="Provider Health"
        >
          <DataTable minWidth="760px">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.ColumnHeaderCell>Provider</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Health</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell justify="end">Models</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Latest Sync</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Latest Run</DataTable.ColumnHeaderCell>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              {system.providers.map((provider) => (
                <DataTable.Row key={provider.provider}>
                  <DataTable.RowHeaderCell>
                    <CellStack
                      primary={provider.display_name}
                      secondary={provider.provider}
                      secondaryMono
                    />
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell>
                    <div className="pill-row">
                      <ProviderSyncBadge status={provider.last_sync_status} />
                      {provider.open_alert_count > 0 ? (
                        <PageChip tone="red">{provider.open_alert_count} alerts</PageChip>
                      ) : null}
                    </div>
                  </DataTable.Cell>
                  <DataTable.Cell justify="end">{provider.model_count}</DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">
                      {formatTimestamp(provider.last_sync_at, "No sync recorded")}
                    </span>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={<ProviderSyncBadge status={provider.latest_run_status} />}
                      secondary={formatTimestamp(
                        provider.latest_run_started_at,
                        "No sync runs recorded"
                      )}
                      secondaryMono
                    />
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable.Body>
          </DataTable>
        </Panel>

        <Panel
          description="Recent sync runs from `provider_sync_runs`, ordered newest first."
          title="Provider Sync Timeline"
        >
          <TimelineList
            emptyCopy="No provider sync runs have been recorded yet."
            items={system.recent_sync_runs.map((run) => ({
              key: run.id,
              badges: (
                <>
                  <PageChip tone="gray">{run.provider}</PageChip>
                  <ProviderSyncBadge status={run.status} />
                </>
              ),
              body: (
                <p className="empty-note">
                  {Object.keys(run.summary).length > 0
                    ? JSON.stringify(run.summary)
                    : "No sync summary stored."}
                </p>
              ),
              meta: (
                <p className="timeline-time mono">
                  started {formatTimestamp(run.started_at)}
                  {run.completed_at ? ` · completed ${formatTimestamp(run.completed_at)}` : ""}
                </p>
              ),
              title: run.id,
            }))}
          />
        </Panel>
      </section>
    </div>
  );
}
