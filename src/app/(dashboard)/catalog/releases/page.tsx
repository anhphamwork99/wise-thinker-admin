import Link from "next/link";

import {
  MetricStrip,
  TimelineList,
} from "@/components/admin/DetailPrimitives";
import {
  AdminBadge,
  CatalogReleaseBadge,
  PageChip,
} from "@/components/admin/AdminBadges";
import {
  CellStack,
  DataTable,
  Panel,
} from "@/components/admin/SurfacePrimitives";
import {
  buildCatalogReleaseDiffHref,
  buildCatalogReleaseHref,
} from "@/lib/admin-catalog-routes";
import {
  fetchAdminJson,
  type AdminCatalogReleasesResponse,
} from "@/lib/api/admin-server";
import { formatTimestamp } from "@/lib/admin-presenters";

export default async function CatalogReleasesPage() {
  const releases = await fetchAdminJson<AdminCatalogReleasesResponse>(
    "/api/admin/catalog/releases"
  );
  const latestRelease = releases.items[0] ?? null;

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Catalog Governance</p>
          <h1 className="page-title">Catalog Releases</h1>
          <p className="page-subtitle">
            Publish history for the runtime model contract, including the snapshot that
            `/api/models` can serve live.
          </p>
        </div>
        <PageChip>
          live{" "}
          {releases.active_catalog_version
            ? `v${releases.active_catalog_version}`
            : "draft-only"}{" "}
          · draft v{releases.draft_version}
        </PageChip>
      </section>

      <MetricStrip
        items={[
          { key: "releases", label: "Releases", value: releases.total },
          {
            key: "active-version",
            label: "Active Version",
            value: releases.active_catalog_version
              ? `v${releases.active_catalog_version}`
              : "draft-only",
          },
          {
            key: "latest-publish",
            label: "Latest Publish",
            value: (
              <span className="metric-value-small">
                {formatTimestamp(latestRelease?.published_at, "No release yet")}
              </span>
            ),
          },
        ]}
      />

      <Panel
        actions={
          <Link className="table-link" href="/catalog/models">
            Open model catalog
          </Link>
        }
        description="Each version stores the full published snapshot and operator notes."
        title="Release History"
      >
        <DataTable minWidth="1220px">
          <DataTable.Header>
            <DataTable.Row>
              <DataTable.ColumnHeaderCell>Version</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Snapshot</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Actor</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Published</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Notes</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Compare</DataTable.ColumnHeaderCell>
            </DataTable.Row>
          </DataTable.Header>
          <DataTable.Body>
            {releases.items.length === 0 ? (
              <DataTable.Row>
                <DataTable.Cell colSpan={7}>
                  <p className="empty-note">
                    No catalog release has been published yet. Publish the current draft from the
                    model catalog to create the first live snapshot.
                  </p>
                </DataTable.Cell>
              </DataTable.Row>
            ) : (
              releases.items.map((release, index) => {
                const compareTarget = releases.items[index + 1] ?? null;

                return (
                <DataTable.Row key={release.version}>
                  <DataTable.RowHeaderCell>
                    <Link
                      className="table-link mono"
                      href={buildCatalogReleaseHref(release.version)}
                    >
                      v{release.version}
                    </Link>
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell>
                    <CatalogReleaseBadge isActive={release.is_active} status={release.status} />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={`${release.summary.runtime_model_count} runtime models`}
                      secondary={`${release.summary.model_count} total · ${release.summary.hidden_model_count} hidden`}
                      supporting={`${release.summary.field_count} fields · ${release.summary.hidden_field_count} hidden`}
                      secondaryMono
                      supportingMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={release.created_by_email ?? "Unknown operator"}
                      secondary={release.created_by ?? "-"}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">
                      {formatTimestamp(release.published_at, "Not published")}
                    </span>
                  </DataTable.Cell>
                  <DataTable.Cell>{release.notes || "No notes"}</DataTable.Cell>
                  <DataTable.Cell>
                    {compareTarget ? (
                      <Link
                        className="table-link mono"
                        href={buildCatalogReleaseDiffHref(release.version, compareTarget.version)}
                      >
                        vs v{compareTarget.version}
                      </Link>
                    ) : (
                      <span className="cell-supporting">Baseline</span>
                    )}
                  </DataTable.Cell>
                </DataTable.Row>
                );
              })
            )}
          </DataTable.Body>
        </DataTable>
      </Panel>

      <Panel
        description="Event log from `catalog_publish_events`, ordered most recent first."
        title="Recent Publish Events"
      >
        <TimelineList
          emptyCopy="No publish events have been recorded yet."
          items={releases.recent_events.map((event) => ({
            key: event.id,
            badges: (
              <>
                <Link className="table-link mono" href={buildCatalogReleaseHref(event.version)}>
                  v{event.version}
                </Link>
                <AdminBadge tone={event.action === "rollback" ? "amber" : "green"}>
                  {event.action}
                </AdminBadge>
              </>
            ),
            body: event.notes ? <p className="empty-note">{event.notes}</p> : undefined,
            meta: <p className="timeline-time mono">{formatTimestamp(event.created_at)}</p>,
            title: event.actor_email ?? event.actor_user_id ?? "Unknown operator",
          }))}
        />
      </Panel>
    </div>
  );
}
