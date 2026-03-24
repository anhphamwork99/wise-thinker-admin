import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { AdminBadge, CatalogReleaseBadge, PageChip } from "@/components/admin/AdminBadges";
import {
  DefinitionList,
  DetailHeader,
  FormPanel,
  InfoCallout,
  JsonBlock,
  MetricStrip,
  TimelineList,
} from "@/components/admin/DetailPrimitives";
import { Panel } from "@/components/admin/SurfacePrimitives";
import { buildCatalogSnapshotDiff, type CatalogSnapshotDiffItem } from "@/lib/admin-catalog-diff";
import {
  buildAdminCatalogReleaseApiPath,
  buildAdminCatalogReleaseRollbackApiPath,
  buildCatalogReleaseDiffHref,
  buildCatalogReleaseHref,
} from "@/lib/admin-catalog-routes";
import {
  fetchAdminJson,
  sendAdminJson,
  type AdminCatalogReleaseDetailResponse,
  type AdminCatalogReleasesResponse,
  type AdminCatalogRollbackResponse,
} from "@/lib/api/admin-server";
import { formatJsonBlock, formatTimestamp } from "@/lib/admin-presenters";

function getSearchParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string
) {
  const value = searchParams[key];
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

function formatCompareDelta(current: number, previous: number, previousVersion: number) {
  const delta = current - previous;
  if (delta === 0) {
    return `No change vs v${previousVersion}`;
  }
  return `${delta > 0 ? "+" : ""}${delta} vs v${previousVersion}`;
}

function summarizeNames(items: string[], label: string) {
  if (items.length === 0) {
    return null;
  }
  const visibleItems = items.slice(0, 4);
  const remainder = items.length - visibleItems.length;
  return `${label}: ${visibleItems.join(", ")}${remainder > 0 ? ` +${remainder} more` : ""}`;
}

function getChangeTone(changeType: CatalogSnapshotDiffItem["changeType"]) {
  if (changeType === "added") {
    return "green";
  }
  if (changeType === "removed") {
    return "amber";
  }
  return "indigo";
}

function buildDiffDetailLines(item: CatalogSnapshotDiffItem) {
  return [
    summarizeNames(item.addedFields, "Added fields"),
    summarizeNames(item.removedFields, "Removed fields"),
    summarizeNames(item.changedFields, "Updated fields"),
    summarizeNames(item.changedAttributes, "Changed attributes"),
  ].filter((value): value is string => Boolean(value));
}

async function rollbackCatalogReleaseAction(formData: FormData) {
  "use server";

  const version = String(formData.get("version") || "");
  const activeVersion = String(formData.get("activeVersion") || "");
  const notes = String(formData.get("notes") || "");

  const rollbackResult = await sendAdminJson<AdminCatalogRollbackResponse>(
    buildAdminCatalogReleaseRollbackApiPath(version),
    {
      method: "POST",
      body: { notes },
    }
  );

  revalidatePath("/catalog/models");
  revalidatePath("/catalog/providers");
  revalidatePath("/catalog/releases");
  revalidatePath(buildCatalogReleaseHref(version));
  if (activeVersion) {
    revalidatePath(buildCatalogReleaseHref(activeVersion));
  }
  revalidatePath(buildCatalogReleaseHref(rollbackResult.published_version));
  redirect(buildCatalogReleaseHref(rollbackResult.published_version));
}

export default async function CatalogReleaseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ version: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { version } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedCompareTo = getSearchParam(resolvedSearchParams, "compareTo").trim();

  const [detail, releases] = await Promise.all([
    fetchAdminJson<AdminCatalogReleaseDetailResponse>(buildAdminCatalogReleaseApiPath(version), {
      notFoundOn404: true,
    }),
    fetchAdminJson<AdminCatalogReleasesResponse>("/api/admin/catalog/releases"),
  ]);

  const compareCandidates = releases.items.filter(
    (release) => release.version !== detail.release.version
  );
  const defaultCompareRelease =
    compareCandidates.find((release) => release.version < detail.release.version) ??
    compareCandidates[0] ??
    null;
  const selectedCompareRelease =
    compareCandidates.find((release) => String(release.version) === requestedCompareTo) ??
    defaultCompareRelease;
  const compareDetail = selectedCompareRelease
    ? await fetchAdminJson<AdminCatalogReleaseDetailResponse>(
        buildAdminCatalogReleaseApiPath(selectedCompareRelease.version)
      )
    : null;
  const snapshotDiff = compareDetail
    ? buildCatalogSnapshotDiff(detail.snapshot, compareDetail.snapshot)
    : null;
  const diffItems = snapshotDiff
    ? [...snapshotDiff.addedModels, ...snapshotDiff.changedModels, ...snapshotDiff.removedModels]
    : [];
  const visibleDiffItems = diffItems.slice(0, 10);
  const hiddenDiffItemCount = Math.max(diffItems.length - visibleDiffItems.length, 0);

  return (
    <div className="page-stack">
      <DetailHeader
        actions={
          <CatalogReleaseBadge
            isActive={detail.release.is_active}
            status={detail.release.status}
          />
        }
        backHref="/catalog/releases"
        backLabel="Back to release history"
        eyebrow="Catalog Governance"
        subtitle="Inspect the exact snapshot, compare it against another published release, and review the event trail for this runtime catalog release."
        title={`Catalog Release v${detail.release.version}`}
      />

      <MetricStrip
        items={[
          {
            key: "providers",
            label: "Providers",
            value: detail.release.summary.provider_count,
            meta: compareDetail
              ? formatCompareDelta(
                  detail.release.summary.provider_count,
                  compareDetail.release.summary.provider_count,
                  compareDetail.release.version
                )
              : undefined,
          },
          {
            key: "runtime-models",
            label: "Runtime Models",
            value: detail.release.summary.runtime_model_count,
            meta: compareDetail
              ? formatCompareDelta(
                  detail.release.summary.runtime_model_count,
                  compareDetail.release.summary.runtime_model_count,
                  compareDetail.release.version
                )
              : undefined,
          },
          {
            key: "hidden-fields",
            label: "Hidden Fields",
            value: detail.release.summary.hidden_field_count,
            meta: compareDetail
              ? formatCompareDelta(
                  detail.release.summary.hidden_field_count,
                  compareDetail.release.summary.hidden_field_count,
                  compareDetail.release.version
                )
              : undefined,
          },
        ]}
      />

      {compareCandidates.length > 0 ? (
        <FormPanel
          action={buildCatalogReleaseHref(detail.release.version)}
          description="Compare this published snapshot against another release. The default target is the immediately previous release when one exists."
          formProps={{ method: "GET" }}
          title="Compare Snapshot"
        >
          <label className="field">
            <span>Base Release</span>
            <select
              className="input"
              defaultValue={selectedCompareRelease ? String(selectedCompareRelease.version) : ""}
              name="compareTo"
            >
              {compareCandidates.map((release) => (
                <option key={release.version} value={release.version}>
                  v{release.version} · {formatTimestamp(release.published_at, "Not published")}
                </option>
              ))}
            </select>
          </label>
          <div className="form-actions">
            <div className="button-row">
              <button className="button compact-button" type="submit">
                Compare release
              </button>
              {requestedCompareTo ? (
                <Link className="table-link" href={buildCatalogReleaseHref(detail.release.version)}>
                  Clear compare override
                </Link>
              ) : null}
              {defaultCompareRelease &&
              selectedCompareRelease &&
              defaultCompareRelease.version !== selectedCompareRelease.version ? (
                <Link
                  className="table-link mono"
                  href={buildCatalogReleaseDiffHref(
                    detail.release.version,
                    defaultCompareRelease.version
                  )}
                >
                  Use v{defaultCompareRelease.version}
                </Link>
              ) : null}
            </div>
            {detail.active_catalog_version &&
            detail.active_catalog_version !== detail.release.version &&
            detail.active_catalog_version !== selectedCompareRelease?.version ? (
              <p className="empty-note">
                Quick compare to live:{" "}
                <Link
                  className="table-link mono"
                  href={buildCatalogReleaseDiffHref(
                    detail.release.version,
                    detail.active_catalog_version
                  )}
                >
                  v{detail.active_catalog_version}
                </Link>
              </p>
            ) : null}
          </div>
        </FormPanel>
      ) : (
        <InfoCallout>
          Publish at least one more release to unlock snapshot diff on this surface.
        </InfoCallout>
      )}

      <section className="split-grid">
        <Panel description="Metadata persisted in `catalog_versions`." title="Release Summary">
          <DefinitionList
            items={[
              {
                label: "Published",
                value: (
                  <span className="mono">
                    {formatTimestamp(detail.release.published_at, "No publish timestamp")}
                  </span>
                ),
              },
              {
                label: "Actor",
                value: (
                  <div>
                    <div>{detail.release.created_by_email ?? "Unknown operator"}</div>
                    <div className="mono">{detail.release.created_by ?? "-"}</div>
                  </div>
                ),
              },
              {
                label: "Snapshot Scope",
                value: (
                  <div>
                    <div>{detail.release.summary.model_count} total models</div>
                    <div className="mono">
                      {detail.release.summary.field_count} fields across the published schema
                    </div>
                  </div>
                ),
              },
              {
                label: "Compared Against",
                value: compareDetail ? (
                  <Link
                    className="table-link mono"
                    href={buildCatalogReleaseHref(compareDetail.release.version)}
                  >
                    v{compareDetail.release.version}
                  </Link>
                ) : (
                  "No comparison target"
                ),
              },
              {
                label: "Live Pointer",
                value: detail.release.is_active ? (
                  <AdminBadge tone="green">Current live release</AdminBadge>
                ) : detail.active_catalog_version ? (
                  <Link
                    className="table-link mono"
                    href={buildCatalogReleaseHref(detail.active_catalog_version)}
                  >
                    v{detail.active_catalog_version}
                  </Link>
                ) : (
                  <span className="mono">No live release</span>
                ),
              },
              {
                label: "Draft Version",
                value: <span className="mono">{detail.draft_version}</span>,
              },
              {
                label: "Notes",
                value: detail.release.notes || "No notes",
              },
            ]}
          />
        </Panel>

        <Panel
          description="Events for this release from `catalog_publish_events`."
          title="Publish Timeline"
        >
          <TimelineList
            emptyCopy="No publish events were stored for this release."
            items={detail.events.map((event) => ({
              key: event.id,
              badges: (
                <AdminBadge tone={event.action === "rollback" ? "amber" : "green"}>
                  {event.action}
                </AdminBadge>
              ),
              body: event.notes,
              meta: <p className="timeline-time mono">{formatTimestamp(event.created_at)}</p>,
              title: event.actor_email ?? event.actor_user_id ?? "Unknown operator",
            }))}
          />
        </Panel>
      </section>

      {compareDetail ? (
        <Panel
          bodyClassName="control-stack"
          description={`Comparing v${detail.release.version} against published snapshot v${compareDetail.release.version}.`}
          title={`Snapshot Diff vs v${compareDetail.release.version}`}
        >
          <MetricStrip
            items={[
              {
                key: "added-models",
                label: "Models Added",
                value: snapshotDiff?.addedModels.length ?? 0,
              },
              {
                key: "removed-models",
                label: "Models Removed",
                value: snapshotDiff?.removedModels.length ?? 0,
              },
              {
                key: "changed-models",
                label: "Models Changed",
                value: snapshotDiff?.changedModels.length ?? 0,
                meta: snapshotDiff
                  ? `+${snapshotDiff.totalFieldAdditions} fields · -${snapshotDiff.totalFieldRemovals} fields · ~${snapshotDiff.totalFieldChanges} fields`
                  : undefined,
              },
            ]}
          />

          {snapshotDiff?.totalModelChanges === 0 ? (
            <InfoCallout>
              Snapshot content is identical to release{" "}
              <Link className="table-link" href={buildCatalogReleaseHref(compareDetail.release.version)}>
                v{compareDetail.release.version}
              </Link>
              .
            </InfoCallout>
          ) : (
            <>
              <TimelineList
                emptyCopy="No model-level changes were detected between these snapshots."
                items={visibleDiffItems.map((item) => {
                  const detailLines = buildDiffDetailLines(item);
                  const runtimeChanged = item.currentRuntime !== item.previousRuntime;

                  return {
                    key: `${item.changeType}:${item.modelId}`,
                    badges: (
                      <>
                        <PageChip tone="gray">{item.provider || "unknown provider"}</PageChip>
                        <AdminBadge tone={getChangeTone(item.changeType)}>{item.changeType}</AdminBadge>
                        {runtimeChanged ? (
                          <PageChip tone={item.currentRuntime ? "green" : "amber"}>
                            {item.currentRuntime
                              ? "now runtime-visible"
                              : "no longer runtime-visible"}
                          </PageChip>
                        ) : null}
                      </>
                    ),
                    body: (
                      <>
                        <div className="pill-row">
                          {item.addedFields.length > 0 ? (
                            <PageChip tone="green">+{item.addedFields.length} fields</PageChip>
                          ) : null}
                          {item.removedFields.length > 0 ? (
                            <PageChip tone="amber">-{item.removedFields.length} fields</PageChip>
                          ) : null}
                          {item.changedFields.length > 0 ? (
                            <PageChip tone="indigo">~{item.changedFields.length} fields</PageChip>
                          ) : null}
                          {item.changedAttributes.length > 0 ? (
                            <PageChip tone="gray">
                              {item.changedAttributes.length} attribute
                              {item.changedAttributes.length === 1 ? "" : "s"}
                            </PageChip>
                          ) : null}
                        </div>
                        {detailLines.map((line) => (
                          <p className="cell-supporting" key={line}>
                            {line}
                          </p>
                        ))}
                      </>
                    ),
                    meta: (
                      <p className="timeline-time mono">
                        {item.displayName || item.modelId}
                        {item.capability ? ` · ${item.capability}` : ""}
                        {item.changeType === "changed"
                          ? ` · ${item.previousFieldCount} → ${item.currentFieldCount} fields`
                          : item.changeType === "added"
                            ? ` · ${item.currentFieldCount} fields`
                            : ` · ${item.previousFieldCount} fields`}
                      </p>
                    ),
                    title: <span className="mono">{item.modelId}</span>,
                  };
                })}
              />
              {hiddenDiffItemCount > 0 ? (
                <p className="empty-note">
                  {hiddenDiffItemCount} more model changes are present in the snapshot JSON below.
                </p>
              ) : null}
            </>
          )}
        </Panel>
      ) : null}

      {!detail.release.is_active ? (
        <FormPanel
          action={rollbackCatalogReleaseAction}
          description="Restore this exact snapshot as a new live release without editing the draft tables."
          title="Rollback This Snapshot"
        >
          <input name="version" type="hidden" value={detail.release.version} />
          <input name="activeVersion" type="hidden" value={detail.active_catalog_version ?? ""} />
          <label className="field">
            <span>Rollback Notes</span>
            <textarea
              autoComplete="off"
              className="input textarea-input"
              name="notes"
              placeholder={`Optional operator note for rolling back to v${detail.release.version}…`}
              rows={3}
            />
          </label>
          <button className="button compact-button" type="submit">
            Restore as new live release
          </button>
        </FormPanel>
      ) : null}

      {!detail.release.is_active && detail.active_catalog_version ? (
        <InfoCallout>
          Runtime traffic currently reads release{" "}
          <Link className="table-link" href={buildCatalogReleaseHref(detail.active_catalog_version)}>
            v{detail.active_catalog_version}
          </Link>
          .
        </InfoCallout>
      ) : null}

      <JsonBlock
        title="Published Snapshot JSON"
        value={formatJsonBlock(detail.snapshot)}
        emptyCopy="No snapshot JSON is available for this release."
      />
    </div>
  );
}
