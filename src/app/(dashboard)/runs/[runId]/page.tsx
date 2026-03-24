import Link from "next/link";

import { AdminBadge, RunStatusBadge } from "@/components/admin/AdminBadges";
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
  type AdminRunDetailResponse,
} from "@/lib/api/admin-server";
import {
  formatJsonBlock,
  formatModelIdentifier,
  formatNodeIdentifier,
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

export default async function RunDetailPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;
  const detail = await fetchAdminJson<AdminRunDetailResponse>(
    `/api/admin/runs/${encodeURIComponent(runId)}`,
    { notFoundOn404: true }
  );
  const workspaceReference = detail.workspace
    ? formatWorkspaceReference(detail.workspace.name, detail.workspace.slug)
    : null;
  const runErrorFingerprintId = detail.run.error_fingerprint_id;
  const requestErrorFingerprintId = detail.request?.error_fingerprint_id ?? null;
  const hasDistinctRequestErrorFingerprint =
    requestErrorFingerprintId !== null && requestErrorFingerprintId !== runErrorFingerprintId;
  const resolvedPromptText = getStringField(detail.run.input_trace, "resolved_prompt_text");
  const resolvedPromptExcerpt =
    getStringField(detail.run.input_trace, "resolved_prompt_excerpt") ?? resolvedPromptText;
  const responseExcerpt = getStringField(detail.run.output_trace, "text_excerpt");
  const imageRefs = getImageRefs(detail.run.input_trace);

  return (
    <div className="page-stack">
      <DetailHeader
        actions={<RunStatusBadge status={detail.run.status} />}
        backHref="/runs"
        backLabel="Back to runs"
        eyebrow="Execution Trace"
        subtitle="Full execution record with linked request context and event stream."
        title="Run Timeline"
      />

      <MetricStrip
        items={[
          {
            key: "latency",
            label: "Latency",
            value: <span className="mono">{detail.run.latency_ms}ms</span>,
          },
          {
            key: "provider",
            label: "Provider",
            value: <span className="metric-value-small">{detail.run.provider ?? "local"}</span>,
          },
          {
            key: "model",
            label: "Model",
            value: (
              <span className="metric-value-small">
                {formatModelIdentifier(detail.run.provider, detail.run.model_id) ?? "n/a"}
              </span>
            ),
          },
        ]}
      />

      <section className="split-grid">
        <Panel
          description="Immutable execution envelope stored in `run_executions`."
          title="Execution Summary"
        >
          <DefinitionList
            items={[
              { label: "Run ID", value: <span className="mono">{detail.run.run_id}</span> },
              {
                label: "Node Type",
                value: detail.run.node_type,
              },
              {
                label: "Node ID",
                value: (
                  <span className="mono">
                    {formatNodeIdentifier(detail.run.node_type, detail.run.node_id)}
                  </span>
                ),
              },
              {
                label: "Started",
                value: <span className="mono">{formatTimestamp(detail.run.started_at)}</span>,
              },
              {
                label: "Completed",
                value: (
                  <span className="mono">
                    {formatTimestamp(detail.run.completed_at, "Still in progress")}
                  </span>
                ),
              },
            ]}
          />
        </Panel>

        <Panel description="Request, actor, workspace, and project linkage." title="Relations">
          <DefinitionList
            items={[
              {
                label: "Request",
                value: detail.request ? (
                  <CellStack
                    primary={
                      <Link
                        className="table-link mono"
                        href={`/requests/${encodeURIComponent(detail.request.request_id)}`}
                      >
                        {detail.request.request_id}
                      </Link>
                    }
                    secondary={detail.request.route}
                  />
                ) : (
                  <span className="mono">No linked request</span>
                ),
              },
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
                  <span className="mono">{detail.run.workspace_id}</span>
                ),
              },
              {
                label: "Workspace ID",
                value: <span className="mono">{detail.run.workspace_id}</span>,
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
                label: "Project",
                value: detail.project ? (
                  <CellStack primary={detail.project.name} secondary={detail.project.id} secondaryMono />
                ) : (
                  <span className="mono">{detail.run.project_id}</span>
                ),
              },
              {
                label: "Run Error Cluster",
                value: runErrorFingerprintId ? (
                  <Link
                    className="table-link mono"
                    href={`/errors/${encodeURIComponent(runErrorFingerprintId)}`}
                  >
                    {runErrorFingerprintId}
                  </Link>
                ) : (
                  <span className="mono">No linked cluster</span>
                ),
              },
              ...(hasDistinctRequestErrorFingerprint
                ? [
                    {
                      label: "Request Error Cluster",
                      value: (
                        <Link
                          className="table-link mono"
                          href={`/errors/${encodeURIComponent(requestErrorFingerprintId)}`}
                        >
                          {requestErrorFingerprintId}
                        </Link>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        </Panel>
      </section>

      <Panel description="Append-only run events ordered chronologically." title="Event Timeline">
        <TimelineList
          emptyCopy="No run events have been recorded for this execution."
          items={detail.events.map((event) => ({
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

      {detail.run.error_message ? (
        <InfoCallout>
          <strong>Run error:</strong> {detail.run.error_message}
          {runErrorFingerprintId ? (
            <>
              {" "}
              <Link
                className="table-link"
                href={`/errors/${encodeURIComponent(runErrorFingerprintId)}`}
              >
                Open error cluster
              </Link>
              .
            </>
          ) : null}
        </InfoCallout>
      ) : null}

      <section className="split-grid">
        <Panel
          title="Resolved Input"
          description="What the backend actually resolved before sending the request upstream."
        >
          {resolvedPromptExcerpt ? (
            <CellStack
              primary={<pre className="json-block">{resolvedPromptExcerpt}</pre>}
              secondary={
                resolvedPromptText && resolvedPromptText.length > resolvedPromptExcerpt.length
                  ? "Showing excerpt. Full prompt is stored in input_trace.resolved_prompt_text."
                  : null
              }
            />
          ) : (
            <p className="empty-copy">No resolved prompt trace is stored for this run.</p>
          )}
        </Panel>
        <Panel
          title="Response Excerpt"
          description="Excerpt of the provider response that was persisted for this run."
        >
          {responseExcerpt ? (
            <pre className="json-block">{responseExcerpt}</pre>
          ) : (
            <p className="empty-copy">No response excerpt is stored for this run.</p>
          )}
        </Panel>
      </section>

      <Panel
        title="Input Images"
        description="Image sources that were actually attached to this run."
      >
        {imageRefs.length > 0 ? (
          <div className="timeline">
            {imageRefs.map((imageRef, index) => {
              const imageUrl =
                resolveAssetHref(
                  typeof imageRef.image_url === "string" ? imageRef.image_url : null
                ) ??
                resolveAssetHref(
                  typeof imageRef.image_path === "string" ? imageRef.image_path : null
                );

              return (
                <div className="timeline-row" key={`${detail.run.run_id}-image-${index}`}>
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
          <p className="empty-copy">No input image refs are stored for this run.</p>
        )}
      </Panel>

      <section className="split-grid">
        <JsonBlock
          title="Input Summary"
          value={formatJsonBlock(detail.run.input_summary)}
          emptyCopy="No input summary JSON is stored for this run."
        />
        <JsonBlock
          title="Input Trace"
          value={formatJsonBlock(detail.run.input_trace)}
          emptyCopy="No input trace JSON is stored for this run."
        />
      </section>

      <section className="split-grid">
        <JsonBlock
          title="Output Summary"
          value={formatJsonBlock(detail.run.output_summary)}
          emptyCopy="No output summary JSON is stored for this run."
        />
        <JsonBlock
          title="Output Trace"
          value={formatJsonBlock(detail.run.output_trace)}
          emptyCopy="No output trace JSON is stored for this run."
        />
      </section>
    </div>
  );
}
