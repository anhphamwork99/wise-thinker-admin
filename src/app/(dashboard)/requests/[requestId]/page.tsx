import Link from "next/link";

import {
  AdminBadge,
  RequestStatusBadge,
  RunStatusBadge,
} from "@/components/admin/AdminBadges";
import {
  DefinitionList,
  DetailHeader,
  InfoCallout,
  JsonBlock,
  MetricStrip,
  TimelineList,
} from "@/components/admin/DetailPrimitives";
import { CellStack, Panel } from "@/components/admin/SurfacePrimitives";
import {
  fetchAdminJson,
  getBackendBaseUrl,
  type AdminRequestDetailResponse,
} from "@/lib/api/admin-server";
import {
  formatJsonBlock,
  formatModelIdentifier,
  formatTimestamp,
  formatWorkspaceReference,
} from "@/lib/admin-presenters";

function getStringField(
  record: Record<string, unknown> | undefined,
  key: string
): string | null {
  const value = record?.[key];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function getImageRefs(record: Record<string, unknown> | undefined): Array<Record<string, unknown>> {
  const value = record?.image_refs;
  return Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    : [];
}

function resolveAssetHref(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/")) return `${getBackendBaseUrl()}${path}`;
  return `${getBackendBaseUrl()}/api/assets/serve/${encodeURIComponent(path)}`;
}

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  const detail = await fetchAdminJson<AdminRequestDetailResponse>(
    `/api/admin/requests/${encodeURIComponent(requestId)}`,
    { notFoundOn404: true }
  );
  const workspaceReference = detail.workspace
    ? formatWorkspaceReference(detail.workspace.name, detail.workspace.slug)
    : null;
  const requestErrorFingerprintId = detail.request.error_fingerprint_id;
  const linkedRunErrorFingerprintId = detail.linked_run?.error_fingerprint_id ?? null;
  const hasDistinctRunErrorFingerprint =
    linkedRunErrorFingerprintId !== null && linkedRunErrorFingerprintId !== requestErrorFingerprintId;
  const linkedRunPromptExcerpt = getStringField(
    detail.linked_run?.input_trace,
    "resolved_prompt_excerpt"
  );
  const linkedRunResponseExcerpt = getStringField(detail.linked_run?.output_trace, "text_excerpt");
  const linkedRunImageRefs = getImageRefs(detail.linked_run?.input_trace);

  return (
    <div className="page-stack">
      <DetailHeader
        actions={<RequestStatusBadge statusCode={detail.request.status_code} />}
        backHref="/requests"
        backLabel="Back to requests"
        eyebrow="Observability"
        subtitle="Full request-level trace with actor, tenant, and linked execution context."
        title="Request Trace"
      />

      <MetricStrip
        items={[
          {
            key: "duration",
            label: "Duration",
            value: <span className="mono">{detail.request.duration_ms}ms</span>,
          },
          {
            key: "source-app",
            label: "Source App",
            value: <span className="metric-value-small">{detail.request.source_app}</span>,
          },
          {
            key: "provider",
            label: "Provider",
            value: (
              <span className="metric-value-small">{detail.request.provider ?? "n/a"}</span>
            ),
          },
        ]}
      />

      <section className="split-grid">
        <Panel
          description="Core log fields emitted by the backend request logger."
          title="Request Metadata"
        >
          <DefinitionList
            items={[
              {
                label: "Request ID",
                value: <span className="mono">{detail.request.request_id}</span>,
              },
              {
                label: "Method",
                value: detail.request.method,
              },
              {
                label: "Route",
                value: <span className="mono">{detail.request.route}</span>,
              },
              {
                label: "Project",
                value: <span className="mono">{detail.request.project_id ?? "-"}</span>,
              },
              {
                label: "Source App",
                value: detail.request.source_app,
              },
              {
                label: "Created",
                value: <span className="mono">{formatTimestamp(detail.request.created_at)}</span>,
              },
            ]}
          />
        </Panel>

        <Panel
          description="Cross-links into actor, workspace, and execution trace."
          title="Relations"
        >
          <DefinitionList
            items={[
              {
                label: "Actor",
                value: detail.actor ? (
                  <Link className="table-link" href={`/users/${encodeURIComponent(detail.actor.id)}`}>
                    {detail.actor.email ?? "No email"}
                  </Link>
                ) : (
                  <span className="mono">-</span>
                ),
              },
              {
                label: "Actor ID",
                value: <span className="mono">{detail.actor?.id ?? "-"}</span>,
              },
              {
                label: "Workspace",
                value: detail.workspace ? (
                  <Link
                    className="table-link"
                    href={`/workspaces/${encodeURIComponent(detail.workspace.id)}`}
                  >
                    {detail.workspace.name}
                  </Link>
                ) : (
                  <span className="mono">-</span>
                ),
              },
              {
                label: "Workspace ID",
                value: <span className="mono">{detail.workspace?.id ?? "-"}</span>,
              },
              ...(workspaceReference
                ? [
                    {
                      label: "Workspace Slug",
                      value: <span className="mono">{workspaceReference}</span>,
                    },
                  ]
                : []),
              {
                label: "Linked Run",
                value: detail.linked_run ? (
                  <CellStack
                    primary={
                      <Link
                        className="table-link mono"
                        href={`/runs/${encodeURIComponent(detail.linked_run.run_id)}`}
                      >
                        {detail.linked_run.run_id}
                      </Link>
                    }
                    secondary={<RunStatusBadge status={detail.linked_run.status} />}
                  />
                ) : (
                  <span className="mono">No linked run</span>
                ),
              },
              {
                label: "Provider",
                value: detail.request.provider ?? "n/a",
              },
              {
                label: "Model",
                value: (
                  <span className="mono">
                    {formatModelIdentifier(detail.request.provider, detail.request.model_id) ??
                      "-"}
                  </span>
                ),
              },
              {
                label: "Request Error Cluster",
                value: requestErrorFingerprintId ? (
                  <Link
                    className="table-link mono"
                    href={`/errors/${encodeURIComponent(requestErrorFingerprintId)}`}
                  >
                    {requestErrorFingerprintId}
                  </Link>
                ) : (
                  <span className="mono">No linked cluster</span>
                ),
              },
              ...(hasDistinctRunErrorFingerprint
                ? [
                    {
                      label: "Run Error Cluster",
                      value: (
                        <Link
                          className="table-link mono"
                          href={`/errors/${encodeURIComponent(linkedRunErrorFingerprintId)}`}
                        >
                          {linkedRunErrorFingerprintId}
                        </Link>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        </Panel>
      </section>

      <Panel
        description="Timeline pulled from the linked run, when present."
        title="Run Event Timeline"
      >
        <TimelineList
          emptyCopy="No run events are linked to this request."
          items={detail.run_events.map((event) => ({
            key: event.id,
            badges: (
              <>
                <AdminBadge>{event.stage}</AdminBadge>
                <AdminBadge>{event.event_type}</AdminBadge>
              </>
            ),
            meta: <p className="timeline-time mono">{formatTimestamp(event.created_at)}</p>,
            title: event.message || "No message",
          }))}
        />
      </Panel>

      {detail.linked_run?.error_message ? (
        <InfoCallout>
          <strong>Run error:</strong> {detail.linked_run.error_message}
          {linkedRunErrorFingerprintId ? (
            <>
              {" "}
              <Link
                className="table-link"
                href={`/errors/${encodeURIComponent(linkedRunErrorFingerprintId)}`}
              >
                Open error cluster
              </Link>
              .
            </>
          ) : null}
        </InfoCallout>
      ) : null}

      <section className="split-grid">
        <JsonBlock
          title="Request Metadata JSON"
          value={formatJsonBlock(detail.request.metadata)}
          emptyCopy="The logger metadata payload is empty for this request."
        />
        <JsonBlock
          title="Linked Run Output"
          value={formatJsonBlock(detail.linked_run?.output_summary)}
          emptyCopy="No linked run output summary is available."
        />
      </section>

      {detail.linked_run ? (
        <section className="split-grid">
          <Panel
            title="Linked Run Resolved Input"
            description="Resolved prompt excerpt from the linked execution."
          >
            {linkedRunPromptExcerpt ? (
              <pre className="json-block">{linkedRunPromptExcerpt}</pre>
            ) : (
              <p className="empty-copy">No linked run prompt trace is available.</p>
            )}
          </Panel>
          <Panel
            title="Linked Run Response Excerpt"
            description="Persisted response excerpt from the linked execution."
          >
            {linkedRunResponseExcerpt ? (
              <pre className="json-block">{linkedRunResponseExcerpt}</pre>
            ) : (
              <p className="empty-copy">No linked run response trace is available.</p>
            )}
          </Panel>
        </section>
      ) : null}

      {detail.linked_run ? (
        <Panel
          title="Linked Run Input Images"
          description="Image sources attached to the linked execution."
        >
          {linkedRunImageRefs.length > 0 ? (
            <div className="timeline">
              {linkedRunImageRefs.map((imageRef, index) => {
                const imageUrl =
                  resolveAssetHref(
                    typeof imageRef.image_url === "string" ? imageRef.image_url : null
                  ) ??
                  resolveAssetHref(
                    typeof imageRef.image_path === "string" ? imageRef.image_path : null
                  );

                return (
                  <div className="timeline-row" key={`${detail.request.request_id}-image-${index}`}>
                    <div className="timeline-content">
                      <p className="timeline-message">
                        {typeof imageRef.label === "string" ? imageRef.label : "Image source"}
                      </p>
                      <div className="timeline-body">
                        <p className="cell-supporting mono">
                          {typeof imageRef.origin === "string" ? imageRef.origin : "unknown-origin"}
                        </p>
                        {imageUrl ? (
                          <Link className="table-link mono" href={imageUrl} target="_blank">
                            {imageUrl}
                          </Link>
                        ) : (
                          <p className="cell-supporting mono">
                            {typeof imageRef.file_path === "string"
                              ? imageRef.file_path
                              : "No direct image link stored"}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="empty-copy">No linked run image refs are available.</p>
          )}
        </Panel>
      ) : null}
    </div>
  );
}
