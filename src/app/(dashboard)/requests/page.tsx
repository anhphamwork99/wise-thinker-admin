import Link from "next/link";

import { PageChip, RequestStatusBadge } from "@/components/admin/AdminBadges";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import { fetchAdminJson, type AdminRequestsResponse } from "@/lib/api/admin-server";
import { formatModelIdentifier, formatTimestamp } from "@/lib/admin-presenters";

export default async function RequestsPage() {
  const requests = await fetchAdminJson<AdminRequestsResponse>("/api/admin/requests");

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Observability</p>
          <h1 className="page-title">Requests</h1>
          <p className="page-subtitle">
            End-to-end request log with actor, workspace, route, and runtime linkage.
          </p>
        </div>
        <PageChip>{requests.total} recent rows</PageChip>
      </section>

        <Panel title="Request Log">
          <DataTable minWidth="1240px">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.ColumnHeaderCell>Request</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Route</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Actor</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Workspace</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Runtime</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Error Cluster</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Timing</DataTable.ColumnHeaderCell>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              {requests.items.map((request) => (
                <DataTable.Row key={request.request_id}>
                  <DataTable.RowHeaderCell>
                    <CellStack
                      primary={
                        <Link
                          className="table-link mono"
                          href={`/requests/${encodeURIComponent(request.request_id)}`}
                        >
                          {request.request_id}
                        </Link>
                      }
                      secondary={request.source_app}
                    />
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell>
                    <CellStack primary={request.method} secondary={request.route} secondaryMono />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <RequestStatusBadge statusCode={request.status_code} />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">{request.actor_user_id ?? "-"}</span>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">{request.workspace_id ?? "-"}</span>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={
                        request.run_id ? (
                          <Link
                            className="table-link mono"
                            href={`/runs/${encodeURIComponent(request.run_id)}`}
                          >
                            {request.run_id}
                          </Link>
                        ) : (
                          <span className="mono">-</span>
                        )
                      }
                      secondary={
                        formatModelIdentifier(request.provider, request.model_id) ??
                        request.provider ??
                        "no runtime model"
                      }
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    {request.error_fingerprint_id ? (
                      <Link
                        className="table-link mono"
                        href={`/errors/${encodeURIComponent(request.error_fingerprint_id)}`}
                      >
                        {request.error_fingerprint_id}
                      </Link>
                    ) : (
                      <span className="mono">-</span>
                    )}
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={formatTimestamp(request.created_at)}
                      secondary={`${request.duration_ms}ms`}
                      primaryMono
                    />
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable.Body>
          </DataTable>
        </Panel>
      </div>
  );
}
