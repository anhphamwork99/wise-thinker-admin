import Link from "next/link";
import { revalidatePath } from "next/cache";

import { AdminBadge, PageChip } from "@/components/admin/AdminBadges";
import {
  DefinitionList,
  DetailHeader,
  FormPanel,
  JsonBlock,
  MetricStrip,
} from "@/components/admin/DetailPrimitives";
import { CellStack, Panel } from "@/components/admin/SurfacePrimitives";
import {
  buildAdminCatalogModelApiPath,
  buildCatalogModelHref,
  buildCatalogReleaseHref,
  joinCatalogModelParam,
} from "@/lib/admin-catalog-routes";
import {
  fetchAdminJson,
  sendAdminJson,
  type AdminCatalogFieldItem,
  type AdminCatalogModelDetailResponse,
} from "@/lib/api/admin-server";
import { formatJsonBlock, formatTimestamp } from "@/lib/admin-presenters";

function getFormString(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value === "" ? undefined : value;
}

async function updateCatalogModelAction(formData: FormData) {
  "use server";

  const modelId = String(formData.get("modelId") || "");
  await sendAdminJson<AdminCatalogModelDetailResponse>(buildAdminCatalogModelApiPath(modelId), {
    method: "PATCH",
    body: {
      display_name: getFormString(formData, "displayName"),
      display_group: getFormString(formData, "displayGroup"),
      visibility_state: getFormString(formData, "visibilityState"),
      is_enabled: String(formData.get("isEnabled") || "true") === "true",
    },
  });

  revalidatePath(buildCatalogModelHref(modelId));
  revalidatePath("/catalog/models");
}

async function updateCatalogFieldAction(formData: FormData) {
  "use server";

  const modelId = String(formData.get("modelId") || "");
  const fieldId = String(formData.get("fieldId") || "");
  await sendAdminJson<AdminCatalogFieldItem>(`/api/admin/catalog/fields/${fieldId}`, {
    method: "PATCH",
    body: {
      visibility: getFormString(formData, "visibility"),
      is_required_in_ui: String(formData.get("isRequiredInUi") || "false") === "true",
      label_override: getFormString(formData, "labelOverride"),
      help_text: getFormString(formData, "helpText"),
      default_override_json: String(formData.get("defaultOverrideJson") || ""),
      order_index: Number(formData.get("orderIndex") || 0),
    },
  });

  revalidatePath(buildCatalogModelHref(modelId));
  revalidatePath("/catalog/models");
}

export default async function CatalogModelDetailPage({
  params,
}: {
  params: Promise<{ modelId: string[] }>;
}) {
  const { modelId: modelIdParam } = await params;
  const modelId = joinCatalogModelParam(modelIdParam);
  const detail = await fetchAdminJson<AdminCatalogModelDetailResponse>(
    buildAdminCatalogModelApiPath(modelId),
    { notFoundOn404: true }
  );

  return (
    <div className="page-stack">
      <DetailHeader
        actions={<PageChip>{detail.model.visibility_state}</PageChip>}
        backHref="/catalog/models"
        backLabel="Back to model catalog"
        eyebrow="Catalog Governance"
        subtitle="Draft model controls and global field overlays that feed the published runtime catalog."
        title={detail.model.display_name}
      />

      <MetricStrip
        items={[
          {
            key: "fields",
            label: "Fields",
            value: detail.fields.length,
          },
          {
            key: "active-version",
            label: "Active Version",
            value: detail.active_catalog_version ?? 0,
          },
          {
            key: "draft-version",
            label: "Draft Version",
            value: detail.draft_version,
          },
        ]}
      />

      <section className="split-grid">
        <FormPanel
          action={updateCatalogModelAction}
          description="Draft state for availability and presentation metadata."
          title="Model Controls"
        >
          <input name="modelId" type="hidden" value={detail.model.model_id} />
          <label className="field">
            <span>Display Name</span>
            <input
              autoComplete="off"
              className="input"
              defaultValue={detail.model.display_name}
              name="displayName"
              type="text"
            />
          </label>
          <label className="field">
            <span>Display Group</span>
            <input
              autoComplete="off"
              className="input"
              defaultValue={detail.model.display_group}
              name="displayGroup"
              type="text"
            />
          </label>
          <div className="control-row">
            <label className="field">
              <span>Enabled</span>
              <select
                className="input"
                defaultValue={detail.model.is_enabled ? "true" : "false"}
                name="isEnabled"
              >
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </label>
            <label className="field">
              <span>Visibility</span>
              <select
                className="input"
                defaultValue={detail.model.visibility_state}
                name="visibilityState"
              >
                <option value="visible">Visible</option>
                <option value="readonly">Readonly</option>
                <option value="hidden">Hidden</option>
              </select>
            </label>
          </div>
          <button className="button compact-button" type="submit">
            Save model draft
          </button>
        </FormPanel>

        <Panel description="Current draft state plus capability flags." title="Model Summary">
          <DefinitionList
            items={[
              {
                label: "Model ID",
                value: <span className="mono">{detail.model.model_id}</span>,
              },
              { label: "Provider", value: detail.model.provider },
              { label: "Tool Type", value: detail.model.tool_type },
              { label: "Capability", value: detail.model.capability },
              {
                label: "Publish Status",
                value: detail.active_catalog_version ? (
                  <CellStack
                    primary={
                      <Link
                        className="table-link mono"
                        href={buildCatalogReleaseHref(detail.active_catalog_version)}
                      >
                        v{detail.active_catalog_version}
                      </Link>
                    }
                    secondary={formatTimestamp(detail.last_published_at, "No published version yet")}
                    secondaryMono
                  />
                ) : (
                  <span className="mono">No published version yet</span>
                ),
              },
              {
                label: "Edit Support",
                value: (
                  <div className="pill-row">
                    {detail.model.supports_image_edit ? <AdminBadge>edit</AdminBadge> : null}
                    {detail.model.supports_mask_edit ? <AdminBadge>mask</AdminBadge> : null}
                    {detail.model.supports_global_edit ? <AdminBadge>global</AdminBadge> : null}
                    {detail.model.supports_creative_upscale ? (
                      <AdminBadge>upscale</AdminBadge>
                    ) : null}
                    {!detail.model.supports_image_edit &&
                    !detail.model.supports_mask_edit &&
                    !detail.model.supports_global_edit &&
                    !detail.model.supports_creative_upscale ? (
                      <AdminBadge>none</AdminBadge>
                    ) : null}
                  </div>
                ),
              },
            ]}
          />
        </Panel>
      </section>

      <Panel
        description="Global visibility and default overrides applied to the published runtime schema."
        title="Field Overlays"
      >
        <div className="catalog-field-grid">
          {detail.fields.map((field) => (
            <article className="detail-card" key={field.id}>
              <div className="catalog-field-head">
                <div>
                  <p className="detail-term">{field.effective_label}</p>
                  <p className="detail-value mono">{field.field_key}</p>
                </div>
                <div className="pill-row">
                  <AdminBadge>{field.field_type}</AdminBadge>
                  <AdminBadge>{field.visibility}</AdminBadge>
                </div>
              </div>

              <p className="catalog-field-copy mono">
                Base default:{" "}
                {field.default_value === null ? "null" : JSON.stringify(field.default_value)}
              </p>

              <form action={updateCatalogFieldAction} className="control-stack">
                <input name="modelId" type="hidden" value={detail.model.model_id} />
                <input name="fieldId" type="hidden" value={field.id} />
                <div className="control-row">
                  <label className="field">
                    <span>Visibility</span>
                    <select className="input" defaultValue={field.visibility} name="visibility">
                      <option value="visible">Visible</option>
                      <option value="readonly">Readonly</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Required</span>
                    <select
                      className="input"
                      defaultValue={field.is_required_in_ui ? "true" : "false"}
                      name="isRequiredInUi"
                    >
                      <option value="false">Optional</option>
                      <option value="true">Required</option>
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span>Label Override</span>
                  <input
                    autoComplete="off"
                    className="input"
                    defaultValue={field.label_override ?? ""}
                    name="labelOverride"
                    type="text"
                  />
                </label>
                <label className="field">
                  <span>Help Text</span>
                  <textarea
                    autoComplete="off"
                    className="input textarea-input"
                    defaultValue={field.help_text ?? ""}
                    name="helpText"
                    rows={2}
                  />
                </label>
                <div className="control-row">
                  <label className="field">
                    <span>Default Override JSON</span>
                    <textarea
                      autoComplete="off"
                      className="input textarea-input"
                      defaultValue={
                        field.default_override === null || field.default_override === undefined
                          ? ""
                          : JSON.stringify(field.default_override)
                      }
                      name="defaultOverrideJson"
                      rows={2}
                    />
                  </label>
                  <label className="field">
                    <span>Order</span>
                    <input
                      className="input"
                      defaultValue={field.order_index}
                      name="orderIndex"
                      type="number"
                    />
                  </label>
                </div>
                <button className="button compact-button" type="submit">
                  Save field draft
                </button>
              </form>
            </article>
          ))}
        </div>
      </Panel>

      <section className="split-grid">
        <JsonBlock
          title="Provider Schema"
          value={formatJsonBlock(detail.model.provider_schema)}
          emptyCopy="No provider schema JSON is stored for this model."
        />
        <JsonBlock
          title="Canonical Schema"
          value={formatJsonBlock(detail.model.canonical_schema)}
          emptyCopy="No canonical schema JSON is stored for this model."
        />
      </section>
    </div>
  );
}
