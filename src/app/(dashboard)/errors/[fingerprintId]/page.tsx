import Link from "next/link";
import { revalidatePath } from "next/cache";

import {
  ErrorSeverityBadge,
  ErrorStatusBadge,
  RequestStatusBadge,
  RunStatusBadge,
} from "@/components/admin/AdminBadges";
import {
  DefinitionList,
  DetailHeader,
  FormPanel,
  InfoCallout,
  MetricStrip,
  TimelineList,
} from "@/components/admin/DetailPrimitives";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import {
  fetchAdminJson,
  sendAdminJson,
  type AdminErrorDetailResponse,
} from "@/lib/api/admin-server";
import {
  formatModelIdentifier,
  formatNodeIdentifier,
  formatTimestamp,
} from "@/lib/admin-presenters";

function getFormString(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value === "" ? undefined : value;
}

async function updateErrorAction(formData: FormData) {
  "use server";

  const fingerprintId = String(formData.get("fingerprintId") || "");
  const encodedFingerprintId = encodeURIComponent(fingerprintId);

  await sendAdminJson<AdminErrorDetailResponse>(`/api/admin/errors/${encodedFingerprintId}`, {
    method: "PATCH",
    body: {
      status: getFormString(formData, "status"),
      severity: getFormString(formData, "severity"),
      resolution_notes: String(formData.get("resolutionNotes") || ""),
    },
  });

  revalidatePath(`/errors/${encodedFingerprintId}`);
  revalidatePath("/errors");
  revalidatePath("/overview");
  revalidatePath("/audit");
}

export default async function ErrorDetailPage({
  params,
}: {
  params: Promise<{ fingerprintId: string }>;
}) {
  const { fingerprintId } = await params;
  const detail = await fetchAdminJson<AdminErrorDetailResponse>(
    `/api/admin/errors/${encodeURIComponent(fingerprintId)}`,
    { notFoundOn404: true }
  );

  const countsTowardOpen =
    detail.error.status === "open" ||
    detail.error.status === "acknowledged" ||
    detail.error.status === "mitigated";

  return (
    <div className="page-stack">
      <DetailHeader
        actions={
          <div className="pill-row">
            <ErrorStatusBadge status={detail.error.status} />
            <ErrorSeverityBadge severity={detail.error.severity} />
          </div>
        }
        backHref="/errors"
        backLabel="Back to errors"
        eyebrow="Errors and Incidents"
        subtitle="Cluster detail across requests and runs, including operator notes and status transitions."
        title={detail.error.title}
      />

      <MetricStrip
        items={[
          {
            key: "occurrences",
            label: "Occurrences",
            value: detail.error.occurrence_count,
          },
          {
            key: "affected-workspaces",
            label: "Affected Workspaces",
            value: detail.error.affected_workspaces,
          },
          {
            key: "last-seen",
            label: "Last Seen",
            value: <span className="metric-value-small">{formatTimestamp(detail.error.last_seen_at)}</span>,
          },
        ]}
      />

      {countsTowardOpen ? (
        <InfoCallout>
          This cluster still counts toward the overview open-error metric until it is marked as{" "}
          <strong>fixed</strong> or <strong>ignored</strong>.
        </InfoCallout>
      ) : null}

      <section className="split-grid">
        <Panel
          description="Fingerprint metadata and the latest normalized failure."
          title="Cluster Summary"
        >
          <DefinitionList
            items={[
              {
                label: "Fingerprint",
                value: <span className="mono">{detail.error.fingerprint_id}</span>,
              },
              {
                label: "Provider",
                value: detail.error.provider ?? "runtime",
              },
              {
                label: "Node Type",
                value: <span className="mono">{detail.error.node_type ?? "-"}</span>,
              },
              {
                label: "First Seen",
                value: <span className="mono">{formatTimestamp(detail.error.first_seen_at)}</span>,
              },
              {
                label: "Last Seen",
                value: <span className="mono">{formatTimestamp(detail.error.last_seen_at)}</span>,
              },
              {
                label: "Latest Message",
                value: detail.error.latest_message ?? "No message stored",
              },
            ]}
          />
        </Panel>

        <FormPanel
          action={updateErrorAction}
          description="Record mitigation state and attach an internal operator note."
          title="Update Status"
        >
          <input name="fingerprintId" type="hidden" value={detail.error.fingerprint_id} />
          <div className="control-row">
            <label className="field">
              <span>Status</span>
              <select className="input" defaultValue={detail.error.status} name="status">
                <option value="open">Open</option>
                <option value="acknowledged">Acknowledged</option>
                <option value="mitigated">Mitigated</option>
                <option value="fixed">Fixed</option>
                <option value="ignored">Ignored</option>
              </select>
            </label>
            <label className="field">
              <span>Severity</span>
              <select className="input" defaultValue={detail.error.severity} name="severity">
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
          </div>
          <label className="field">
            <span>Resolution Notes</span>
            <textarea
              autoComplete="off"
              className="input textarea-input"
              name="resolutionNotes"
              placeholder="Mitigation, owner, rollout status, or next investigation step…"
              rows={4}
            />
          </label>
          <button className="button compact-button" type="submit">
            Save error update
          </button>
        </FormPanel>
      </section>

      <Panel description="Internal notes appended when the cluster state changes." title="Operator Notes">
        <TimelineList
          emptyCopy="No internal notes have been added for this cluster."
          items={detail.notes.map((note) => ({
            key: note.id,
            body: note.body,
            meta: <p className="timeline-time mono">{formatTimestamp(note.created_at)}</p>,
            title: note.author_email ?? note.author_user_id ?? "Unknown operator",
          }))}
        />
      </Panel>

      <section className="split-grid">
        <Panel description="Newest request logs linked to this fingerprint." title="Recent Requests">
          {detail.recent_requests.length === 0 ? (
            <p className="empty-note">No request logs are linked to this fingerprint.</p>
          ) : (
            <DataTable minWidth="900px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Request</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Route</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Workspace</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>When</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {detail.recent_requests.map((request) => (
                  <DataTable.Row key={request.request_id}>
                    <DataTable.RowHeaderCell>
                      <Link
                        className="table-link mono"
                        href={`/requests/${encodeURIComponent(request.request_id)}`}
                      >
                        {request.request_id}
                      </Link>
                    </DataTable.RowHeaderCell>
                    <DataTable.Cell>
                      <CellStack primary={request.method} secondary={request.route} secondaryMono />
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <RequestStatusBadge statusCode={request.status_code} />
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <CellStack
                        primary={<span className="mono">{request.workspace_id ?? "-"}</span>}
                        secondary={request.provider ?? "runtime"}
                      />
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <span className="mono">{formatTimestamp(request.created_at)}</span>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>

        <Panel description="Newest execution attempts linked to this fingerprint." title="Recent Runs">
          {detail.recent_runs.length === 0 ? (
            <p className="empty-note">No run executions are linked to this fingerprint.</p>
          ) : (
            <DataTable minWidth="920px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Run</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Node</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Model</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Started</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {detail.recent_runs.map((run) => (
                  <DataTable.Row key={run.run_id}>
                    <DataTable.RowHeaderCell>
                      <Link
                        className="table-link mono"
                        href={`/runs/${encodeURIComponent(run.run_id)}`}
                      >
                        {run.run_id}
                      </Link>
                    </DataTable.RowHeaderCell>
                    <DataTable.Cell>
                      <RunStatusBadge status={run.status} />
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <CellStack
                        primary={run.node_type}
                        secondary={formatNodeIdentifier(run.node_type, run.node_id)}
                        secondaryMono
                      />
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <CellStack
                        primary={run.provider ?? "runtime"}
                        secondary={formatModelIdentifier(run.provider, run.model_id) ?? "-"}
                        secondaryMono
                      />
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <span className="mono">{formatTimestamp(run.started_at)}</span>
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
