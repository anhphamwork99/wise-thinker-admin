import Link from "next/link";
import { revalidatePath } from "next/cache";

import { AdminBadge, PageChip, ProviderSyncBadge } from "@/components/admin/AdminBadges";
import { FormPanel, MetricStrip, TimelineList } from "@/components/admin/DetailPrimitives";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import {
  fetchAdminJson,
  sendAdminJson,
  type AdminCatalogProviderSyncResponse,
  type AdminCatalogProviderSyncRunsResponse,
  type AdminCatalogProvidersResponse,
} from "@/lib/api/admin-server";
import { formatTimestamp } from "@/lib/admin-presenters";

function getSummaryNumber(summary: Record<string, unknown>, key: string) {
  const value = summary[key];
  return typeof value === "number" ? value : null;
}

function getSummaryString(summary: Record<string, unknown>, key: string) {
  const value = summary[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

async function syncCatalogProvidersAction(formData: FormData) {
  "use server";

  const provider = String(formData.get("provider") || "").trim();

  await sendAdminJson<AdminCatalogProviderSyncResponse>("/api/admin/catalog/providers/sync", {
    method: "POST",
    body: provider ? { provider } : {},
  });

  revalidatePath("/catalog/providers");
  revalidatePath("/catalog/models");
  revalidatePath("/system");
}

export default async function CatalogProvidersPage() {
  const [providers, syncRuns] = await Promise.all([
    fetchAdminJson<AdminCatalogProvidersResponse>("/api/admin/catalog/providers"),
    fetchAdminJson<AdminCatalogProviderSyncRunsResponse>(
      "/api/admin/catalog/providers/sync-runs?limit=12"
    ),
  ]);

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Catalog Governance</p>
          <h1 className="page-title">Catalog Providers</h1>
          <p className="page-subtitle">
            Base provider registry, manual sync operations, and draft release context for the
            runtime catalog.
          </p>
        </div>
        <PageChip>
          live {providers.active_catalog_version ? `v${providers.active_catalog_version}` : "draft-only"}{" "}
          · draft v{providers.draft_version}
        </PageChip>
      </section>

      <MetricStrip
        items={[
          { key: "providers", label: "Providers", value: providers.items.length },
          {
            key: "enabled-providers",
            label: "Enabled",
            value: providers.items.filter((provider) => provider.is_enabled).length,
          },
          {
            key: "needs-sync",
            label: "Needs Sync",
            value: providers.items.filter(
              (provider) =>
                !provider.last_sync_status || provider.last_sync_status === "not_synced"
            ).length,
            meta: `${syncRuns.total} recent runs`,
          },
        ]}
      />

      <FormPanel
        action={syncCatalogProvidersAction}
        description="Refresh the seeded provider and model registry from the server-side catalog source. Each manual run writes to provider_sync_runs so the operations trail stays visible in admin."
        title="Manual Provider Sync"
      >
        <div className="form-actions">
          <div className="button-row">
            <button className="button compact-button" type="submit">
              Sync all providers
            </button>
            <Link className="table-link" href="/catalog/models">
              Open model catalog
            </Link>
            <Link className="table-link" href="/system">
              Open system health
            </Link>
          </div>
          <p className="empty-note">
            Use the row-level action when only one provider needs a fresh registry pass.
          </p>
        </div>
      </FormPanel>

      <Panel
        description="Recent manual and background provider sync runs recorded in provider_sync_runs."
        title="Sync Operations"
      >
        <TimelineList
          emptyCopy="No provider sync operations have been recorded yet."
          items={syncRuns.items.map((run) => {
            const scope = getSummaryString(run.summary, "scope");
            const source = getSummaryString(run.summary, "source");
            const syncedModelCount = getSummaryNumber(run.summary, "synced_model_count");

            return {
              key: run.id,
              badges: (
                <>
                  <PageChip tone="gray">{run.provider}</PageChip>
                  <ProviderSyncBadge status={run.status} />
                </>
              ),
              body: (
                <>
                  <div className="pill-row">
                    {scope ? (
                      <PageChip tone="gray">
                        {scope === "single_provider" ? "single provider" : "all providers"}
                      </PageChip>
                    ) : null}
                    {source ? <PageChip tone="gray">{source}</PageChip> : null}
                    {syncedModelCount !== null ? (
                      <PageChip tone="gray">{syncedModelCount} models</PageChip>
                    ) : null}
                  </div>
                  <p className="cell-supporting mono">{run.id}</p>
                </>
              ),
              meta: (
                <p className="timeline-time mono">
                  started {formatTimestamp(run.started_at)}
                  {run.completed_at ? ` · completed ${formatTimestamp(run.completed_at)}` : ""}
                </p>
              ),
              title: `${run.provider} registry sync`,
            };
          })}
        />
      </Panel>

      <Panel
        actions={
          <Link className="table-link" href="/catalog/models">
            Open model catalog
          </Link>
        }
        description="Model counts are derived from the seeded draft catalog tables. Manual sync refreshes the provider registry and records a new operation for the selected provider."
        title="Provider Registry"
      >
        <DataTable minWidth="980px">
          <DataTable.Header>
            <DataTable.Row>
              <DataTable.ColumnHeaderCell>Provider</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell justify="end">Models</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Last Sync</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Sync State</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell justify="end">Action</DataTable.ColumnHeaderCell>
            </DataTable.Row>
          </DataTable.Header>
          <DataTable.Body>
            {providers.items.map((provider) => (
              <DataTable.Row key={provider.provider}>
                <DataTable.RowHeaderCell>
                  <CellStack
                    primary={provider.display_name}
                    secondary={provider.provider}
                    secondaryMono
                  />
                </DataTable.RowHeaderCell>
                <DataTable.Cell>
                  <AdminBadge tone={provider.is_enabled ? "green" : "gray"}>
                    {provider.status}
                  </AdminBadge>
                </DataTable.Cell>
                <DataTable.Cell justify="end">{provider.model_count}</DataTable.Cell>
                <DataTable.Cell>
                  <span className="mono">
                    {formatTimestamp(provider.last_sync_at, "No sync recorded")}
                  </span>
                </DataTable.Cell>
                <DataTable.Cell>
                  <ProviderSyncBadge status={provider.last_sync_status} />
                </DataTable.Cell>
                <DataTable.Cell justify="end">
                  <form action={syncCatalogProvidersAction}>
                    <input name="provider" type="hidden" value={provider.provider} />
                    <button className="button secondary compact-button" type="submit">
                      Sync now
                    </button>
                  </form>
                </DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable.Body>
        </DataTable>
      </Panel>
    </div>
  );
}
