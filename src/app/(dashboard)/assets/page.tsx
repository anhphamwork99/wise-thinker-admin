import Link from "next/link";
import { revalidatePath } from "next/cache";

import { AdminBadge, PageChip } from "@/components/admin/AdminBadges";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import {
  fetchAdminJson,
  getBackendBaseUrl,
  sendAdminJson,
  type AdminAssetCleanupResponse,
  type AdminAssetsResponse,
} from "@/lib/api/admin-server";
import { formatFileSize, formatTimestamp } from "@/lib/admin-presenters";
import { FormPanel, MetricStrip } from "@/components/admin/DetailPrimitives";

function resolveAdminAssetUrl(path: string | null) {
  if (!path) {
    return null;
  }
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${getBackendBaseUrl()}${path}`;
}

function isImageAsset(contentType: string | null, previewUrl: string | null) {
  return Boolean(previewUrl && contentType?.startsWith("image/"));
}

async function cleanupMissingAssetsAction() {
  "use server";

  await sendAdminJson<AdminAssetCleanupResponse>("/api/admin/assets/cleanup-missing", {
    method: "POST",
    body: {},
  });

  revalidatePath("/assets");
  revalidatePath("/audit");
}

export default async function AssetsPage({
  searchParams,
}: {
  searchParams?: Promise<{ kind?: string; missing_on_disk?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const kind = params.kind ?? "all";
  const missingOnDisk = params.missing_on_disk === "true" ? "true" : null;
  const query = new URLSearchParams();
  if (kind !== "all") {
    query.set("kind", kind);
  }
  if (missingOnDisk) {
    query.set("missing_on_disk", missingOnDisk);
  }
  const queryString = query.toString();
  const assets = await fetchAdminJson<AdminAssetsResponse>(
    `/api/admin/assets${queryString ? `?${queryString}` : ""}`
  );

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Asset Governance</p>
          <h1 className="page-title">Assets</h1>
          <p className="page-subtitle">
            Workspace-level visibility into uploaded and generated files.
          </p>
        </div>
        <PageChip>{assets.total} total</PageChip>
      </section>

      <MetricStrip
        items={[
          {
            key: "uploaded",
            label: "Uploaded",
            value: <span className="mono">{assets.summary.uploaded_count}</span>,
          },
          {
            key: "generated",
            label: "Generated",
            value: <span className="mono">{assets.summary.generated_count}</span>,
          },
          {
            key: "missing",
            label: "Missing on Disk",
            value: <span className="mono">{assets.summary.missing_on_disk_count}</span>,
          },
          {
            key: "bytes",
            label: "Known Bytes",
            value: <span className="mono">{formatFileSize(assets.summary.total_known_bytes)}</span>,
          },
        ]}
      />

      <Panel
        title="Inventory Filters"
        description="Phase 2 visibility filters for uploaded, generated, and missing-file candidates."
      >
        <div className="pill-row">
          <Link className="table-link" href="/assets">
            All
          </Link>
          <Link className="table-link" href="/assets?kind=uploaded">
            Uploaded
          </Link>
          <Link className="table-link" href="/assets?kind=generated">
            Generated
          </Link>
          <Link className="table-link" href="/assets?missing_on_disk=true">
            Missing on disk
          </Link>
        </div>
      </Panel>

      <FormPanel
        action={cleanupMissingAssetsAction}
        title="Cleanup Missing Records"
        description="Safe cleanup only: remove DB rows whose backing files are already missing on disk."
      >
        <div className="form-actions">
          <div className="button-row">
            <button className="button compact-button" type="submit">
              Clean missing records
            </button>
            <Link className="table-link" href="/assets?missing_on_disk=true">
              Review missing candidates
            </Link>
          </div>
          <p className="empty-note">
            This does not delete any file that still exists on disk. It only removes orphaned DB
            records for missing uploaded assets and missing generated image results.
          </p>
        </div>
      </FormPanel>

      <Panel
        title="Asset Inventory"
        description="Phase 1 inventory of uploaded project assets and generated output files."
      >
        <DataTable minWidth="1380px">
          <DataTable.Header>
            <DataTable.Row>
              <DataTable.ColumnHeaderCell>Asset</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Kind</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Workspace</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Project</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Type</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell justify="end">Size</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Created</DataTable.ColumnHeaderCell>
            </DataTable.Row>
          </DataTable.Header>
          <DataTable.Body>
            {assets.items.map((asset) => {
              const downloadUrl = resolveAdminAssetUrl(asset.download_url);
              const previewUrl = resolveAdminAssetUrl(asset.preview_url);
              const showPreview = asset.exists_on_disk && isImageAsset(asset.content_type, previewUrl);

              return (
                <DataTable.Row key={asset.asset_key}>
                  <DataTable.RowHeaderCell>
                    <div className="asset-cell">
                      {showPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt={asset.filename}
                          className="asset-thumb"
                          src={previewUrl!}
                          width={72}
                          height={72}
                        />
                      ) : (
                        <div className="asset-thumb asset-thumb-placeholder">
                          <span className="mono">no preview</span>
                        </div>
                      )}
                      <CellStack
                        primary={
                          downloadUrl ? (
                            <Link className="table-link" href={downloadUrl} target="_blank">
                              {asset.filename}
                            </Link>
                          ) : (
                            asset.filename
                          )
                        }
                        secondary={asset.asset_key}
                        supporting={
                          <div className="pill-row">
                            {previewUrl ? (
                              <Link className="table-link" href={previewUrl} target="_blank">
                                Preview
                              </Link>
                            ) : null}
                            {downloadUrl ? (
                              <Link className="table-link" href={downloadUrl} target="_blank">
                                Open file
                              </Link>
                            ) : null}
                          </div>
                        }
                        secondaryMono
                      />
                    </div>
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell>
                    <div className="pill-row">
                      <AdminBadge>{asset.kind}</AdminBadge>
                      {asset.category ? <AdminBadge>{asset.category}</AdminBadge> : null}
                      {asset.reference_signal ? <AdminBadge>{asset.reference_signal}</AdminBadge> : null}
                      {asset.exists_on_disk ? (
                        <AdminBadge>on-disk</AdminBadge>
                      ) : (
                        <AdminBadge>missing</AdminBadge>
                      )}
                      {asset.cleanup_candidate_reason ? (
                        <AdminBadge>{asset.cleanup_candidate_reason}</AdminBadge>
                      ) : null}
                    </div>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">{asset.workspace_id}</span>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={asset.project_name ?? asset.project_id}
                      secondary={asset.project_id}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={asset.content_type ?? "unknown"}
                      secondary={asset.source_run_id ?? asset.source_node_id ?? "no linked runtime"}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell justify="end">{formatFileSize(asset.file_size)}</DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">{formatTimestamp(asset.created_at)}</span>
                  </DataTable.Cell>
                </DataTable.Row>
              );
            })}
          </DataTable.Body>
        </DataTable>
      </Panel>
    </div>
  );
}
