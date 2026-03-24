import Link from "next/link";
import { revalidatePath } from "next/cache";

import { AdminBadge, PageChip } from "@/components/admin/AdminBadges";
import {
  FormPanel,
  MetricStrip,
  TimelineList,
} from "@/components/admin/DetailPrimitives";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import {
  buildAdminCatalogValidationApiPath,
  buildCatalogModelHref,
  buildCatalogReleaseHref,
} from "@/lib/admin-catalog-routes";
import {
  fetchAdminJson,
  sendAdminJson,
  type AdminCatalogModelsResponse,
  type AdminCatalogPublishResponse,
  type AdminCatalogValidationResponse,
} from "@/lib/api/admin-server";

async function publishCatalogAction(formData: FormData) {
  "use server";

  const draftVersion = Number(formData.get("draftVersion") || 0);
  const notes = String(formData.get("notes") || "");

  const publishResult = await sendAdminJson<AdminCatalogPublishResponse>("/api/admin/catalog/publish", {
    method: "POST",
    body: {
      draft_version: draftVersion,
      notes,
    },
  });

  revalidatePath("/catalog/models");
  revalidatePath("/catalog/providers");
  revalidatePath("/catalog/releases");
  revalidatePath(buildCatalogReleaseHref(publishResult.published_version));
}

export default async function CatalogModelsPage() {
  const [models, validation] = await Promise.all([
    fetchAdminJson<AdminCatalogModelsResponse>("/api/admin/catalog/models"),
    fetchAdminJson<AdminCatalogValidationResponse>(buildAdminCatalogValidationApiPath()),
  ]);
  const topIssues = validation.issues.slice(0, 6);
  const remainingIssueCount = Math.max(validation.issues.length - topIssues.length, 0);
  const activeReleaseHref = models.active_catalog_version
    ? buildCatalogReleaseHref(models.active_catalog_version)
    : null;

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Catalog Governance</p>
          <h1 className="page-title">Catalog Models</h1>
          <p className="page-subtitle">
            Draft model availability, field overlays, and release publication for the runtime
            model contract.
          </p>
        </div>
        <PageChip tone={validation.can_publish ? "green" : "red"}>
          live {models.active_catalog_version ? `v${models.active_catalog_version}` : "draft-only"}{" "}
          · draft v{models.draft_version}
        </PageChip>
      </section>

      <MetricStrip
        items={[
          {
            key: "live-release",
            label: "Live Release",
            value: (
              <span className="mono">
                {models.active_catalog_version
                  ? `v${models.active_catalog_version}`
                  : "draft-only"}
              </span>
            ),
            meta: activeReleaseHref ? (
              <Link className="table-link" href={activeReleaseHref}>
                Open live release
              </Link>
            ) : (
              "No published release yet"
            ),
          },
          {
            key: "draft-version",
            label: "Draft Version",
            value: <span className="mono">v{models.draft_version}</span>,
            meta: `${models.total} models currently in draft`,
          },
          {
            key: "publish-readiness",
            label: "Publish Readiness",
            value: (
              <AdminBadge tone={validation.can_publish ? "green" : "red"}>
                {validation.can_publish ? "ready" : "blocked"}
              </AdminBadge>
            ),
            meta: validation.can_publish
              ? "Validation gate is clear for publish"
              : "Resolve blocking validation errors first",
          },
          {
            key: "validation-errors",
            label: "Validation Errors",
            value: validation.summary.error_count,
            meta: `${validation.issues.length} total issues recorded`,
          },
          {
            key: "validation-warnings",
            label: "Validation Warnings",
            value: validation.summary.warning_count,
            meta: `${validation.summary.hidden_model_count} hidden models in draft`,
          },
          {
            key: "changed-models",
            label: "Changed Models",
            value: validation.summary.changed_model_count,
            meta: `${validation.summary.field_count} fields across ${validation.summary.runtime_model_count} runtime models`,
          },
        ]}
      />

      <section className="split-grid">
        <Panel
          actions={
            <Link className="table-link" href="/catalog/releases">
              Release history
            </Link>
          }
          description={
            remainingIssueCount > 0
              ? `Top validation findings for the current draft. Showing ${topIssues.length} of ${validation.issues.length} issues.`
              : "Top validation findings for the current draft."
          }
          title="Validation Feed"
        >
          <TimelineList
            emptyCopy="No validation issues were found for the current draft."
            items={topIssues.map((issue) => {
              const hasContext =
                Boolean(issue.model_id) || Boolean(issue.field_id) || Boolean(issue.scope_id);

              return {
                key: issue.id,
                badges: (
                  <>
                    <AdminBadge tone={issue.severity === "error" ? "red" : "amber"}>
                      {issue.severity}
                    </AdminBadge>
                    <AdminBadge tone="gray">{issue.scope_type}</AdminBadge>
                    <AdminBadge mono tone="gray">
                      {issue.code}
                    </AdminBadge>
                  </>
                ),
                body: hasContext ? (
                  <div className="pill-row">
                    {issue.model_id ? (
                      <Link className="table-link mono" href={buildCatalogModelHref(issue.model_id)}>
                        {issue.model_id}
                      </Link>
                    ) : null}
                    {issue.field_id ? <PageChip tone="gray">{issue.field_id}</PageChip> : null}
                    {issue.scope_id &&
                    issue.scope_id !== issue.model_id &&
                    issue.scope_id !== issue.field_id ? (
                      <PageChip tone="gray">{issue.scope_id}</PageChip>
                    ) : null}
                  </div>
                ) : undefined,
                meta: (
                  <p className="timeline-time mono">
                    {issue.scope_id ? `scope ${issue.scope_id}` : `issue ${issue.id}`}
                  </p>
                ),
                title: issue.message,
              };
            })}
          />
        </Panel>

        <FormPanel
          action={publishCatalogAction}
          description="Publishing freezes the current draft snapshot consumed by `/api/models`. Promotion stays blocked until validation clears."
          title="Publish Draft"
        >
          <input name="draftVersion" type="hidden" value={models.draft_version} />
          <div className="pill-row">
            <PageChip tone="gray">draft v{models.draft_version}</PageChip>
            {activeReleaseHref ? (
              <Link className="table-link" href={activeReleaseHref}>
                Open live release
              </Link>
            ) : null}
            <Link className="table-link" href="/catalog/releases">
              View release history
            </Link>
          </div>
          <label className="field">
            <span>Release Notes</span>
            <textarea
              className="input textarea-input"
              name="notes"
              rows={3}
              placeholder="Optional operator note for this publish snapshot"
            />
          </label>
          <div className="form-actions">
            <button
              className="button compact-button"
              disabled={!validation.can_publish}
              type="submit"
            >
              Publish draft v{models.draft_version}
            </button>
            <p className="empty-note">
              {validation.can_publish
                ? "Validation is clear. Publishing will create a new live catalog snapshot."
                : "Publishing is disabled until all blocking validation errors are resolved."}
            </p>
          </div>
        </FormPanel>
      </section>

      <Panel
        actions={
          <Link className="table-link" href="/catalog/providers">
            View providers
          </Link>
        }
        description="Edit availability and field overlays from the model detail screen."
        title="Draft Models"
      >
        <DataTable minWidth="1120px">
          <DataTable.Header>
            <DataTable.Row>
              <DataTable.ColumnHeaderCell>Model</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Provider</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Tool</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>State</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell justify="end">Fields</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Edit Support</DataTable.ColumnHeaderCell>
            </DataTable.Row>
          </DataTable.Header>
          <DataTable.Body>
            {models.items.map((model) => (
              <DataTable.Row key={model.model_id}>
                <DataTable.RowHeaderCell>
                  <CellStack
                    primary={
                      <Link className="table-link" href={buildCatalogModelHref(model.model_id)}>
                        {model.display_name}
                      </Link>
                    }
                    secondary={model.model_id}
                    secondaryMono
                  />
                </DataTable.RowHeaderCell>
                <DataTable.Cell>
                  <CellStack
                    primary={model.provider}
                    secondary={model.display_group}
                    secondaryMono
                  />
                </DataTable.Cell>
                <DataTable.Cell>
                  <CellStack primary={model.tool_type} secondary={model.capability} secondaryMono />
                </DataTable.Cell>
                <DataTable.Cell>
                  <div className="pill-row">
                    <AdminBadge tone={model.is_enabled ? "green" : "gray"}>
                      {model.is_enabled ? "enabled" : "disabled"}
                    </AdminBadge>
                    <AdminBadge>{model.visibility_state}</AdminBadge>
                  </div>
                </DataTable.Cell>
                <DataTable.Cell justify="end">{model.field_count}</DataTable.Cell>
                <DataTable.Cell>
                  <div className="pill-row">
                    {model.supports_image_edit ? <AdminBadge>edit</AdminBadge> : null}
                    {model.supports_mask_edit ? <AdminBadge>mask</AdminBadge> : null}
                    {model.supports_global_edit ? <AdminBadge>global</AdminBadge> : null}
                    {model.supports_creative_upscale ? <AdminBadge>upscale</AdminBadge> : null}
                    {!model.supports_image_edit &&
                    !model.supports_mask_edit &&
                    !model.supports_global_edit &&
                    !model.supports_creative_upscale ? (
                      <AdminBadge>none</AdminBadge>
                    ) : null}
                  </div>
                </DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable.Body>
        </DataTable>
      </Panel>
    </div>
  );
}
