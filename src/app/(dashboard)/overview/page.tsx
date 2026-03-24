import { PageChip } from "@/components/admin/AdminBadges";
import { MetricStrip } from "@/components/admin/DetailPrimitives";
import {
  CellStack,
  DataTable,
  Panel,
} from "@/components/admin/SurfacePrimitives";
import { fetchAdminJson, type AdminOverviewResponse } from "@/lib/api/admin-server";
import { formatTimestamp } from "@/lib/admin-presenters";

export default async function OverviewPage() {
  const overview = await fetchAdminJson<AdminOverviewResponse>("/api/admin/overview");

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Control Plane</p>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">
            Live operational snapshot across users, workspaces, requests, and AI
            executions.
          </p>
        </div>
        <PageChip>Admin Runtime Connected</PageChip>
      </section>

      <MetricStrip
        items={[
          { key: "users", label: "Users", value: overview.metrics.users_total },
          {
            key: "workspaces",
            label: "Workspaces",
            value: overview.metrics.workspaces_total,
          },
          {
            key: "active-users",
            label: "Active Users · 7d",
            value: overview.metrics.active_users_7d,
          },
          {
            key: "requests-24h",
            label: "Requests · 24h",
            value: overview.metrics.request_count_24h,
          },
          { key: "runs-24h", label: "Runs · 24h", value: overview.metrics.runs_24h },
          {
            key: "failed-runs-24h",
            label: "Failed Runs · 24h",
            value: overview.metrics.failed_runs_24h,
          },
          {
            key: "open-error-clusters",
            label: "Open Error Clusters",
            value: overview.metrics.open_error_clusters,
          },
        ]}
      />

      <section className="split-grid">
        <Panel description="Run volume across the last 30 days." title="Top Providers">
          {overview.top_providers.length === 0 ? (
            <p className="empty-note">No provider traffic has been recorded yet.</p>
          ) : (
            <DataTable>
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Provider</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell justify="end">Runs</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {overview.top_providers.map((provider) => (
                  <DataTable.Row key={provider.provider}>
                    <DataTable.RowHeaderCell>
                      <CellStack primary={provider.provider} />
                    </DataTable.RowHeaderCell>
                    <DataTable.Cell justify="end">{provider.run_count}</DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>

        <Panel description="Control-plane writes will appear here." title="Recent Audit">
          {overview.recent_audit.length === 0 ? (
            <p className="empty-note">No audit events have been recorded yet.</p>
          ) : (
            <DataTable>
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Action</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Resource</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>When</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {overview.recent_audit.map((event) => (
                  <DataTable.Row key={event.id}>
                    <DataTable.RowHeaderCell>{event.action}</DataTable.RowHeaderCell>
                    <DataTable.Cell>{event.resource_type}</DataTable.Cell>
                    <DataTable.Cell>
                      <span className="mono">{formatTimestamp(event.created_at)}</span>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>
      </section>
    </div>
  );
}
