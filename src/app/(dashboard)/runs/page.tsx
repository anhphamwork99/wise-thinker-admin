import Link from "next/link";

import { PageChip, RunStatusBadge } from "@/components/admin/AdminBadges";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import { fetchAdminJson, type AdminRunsResponse } from "@/lib/api/admin-server";
import {
  formatModelIdentifier,
  formatNodeIdentifier,
  formatTimestamp,
} from "@/lib/admin-presenters";

export default async function RunsPage() {
  const runs = await fetchAdminJson<AdminRunsResponse>("/api/admin/runs");

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Execution Trace</p>
          <h1 className="page-title">Runs</h1>
          <p className="page-subtitle">
            Append-only execution attempts across single-node and branch workflows.
          </p>
        </div>
        <PageChip>{runs.total} recorded</PageChip>
      </section>

        <Panel title="Execution Log">
          <DataTable minWidth="1240px">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.ColumnHeaderCell>Run</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Node</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Workspace</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Project</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Model</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Error Cluster</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Timing</DataTable.ColumnHeaderCell>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              {runs.items.map((run) => (
                <DataTable.Row key={run.run_id}>
                  <DataTable.RowHeaderCell>
                    <CellStack
                      primary={
                        <Link
                          className="table-link mono"
                          href={`/runs/${encodeURIComponent(run.run_id)}`}
                        >
                          {run.run_id}
                        </Link>
                      }
                      secondary={
                        run.request_id ? `Request trace: ${run.request_id}` : "No linked request"
                      }
                      secondaryMono
                    />
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell>
                    <CellStack
                      primary={run.node_type}
                      secondary={formatNodeIdentifier(run.node_type, run.node_id)}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <RunStatusBadge status={run.status} />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">{run.workspace_id}</span>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">{run.project_id}</span>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={run.provider ?? "local"}
                      secondary={formatModelIdentifier(run.provider, run.model_id) ?? "-"}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    {run.error_fingerprint_id ? (
                      <Link
                        className="table-link mono"
                        href={`/errors/${encodeURIComponent(run.error_fingerprint_id)}`}
                      >
                        {run.error_fingerprint_id}
                      </Link>
                    ) : (
                      <span className="mono">-</span>
                    )}
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={formatTimestamp(run.started_at)}
                      secondary={`${run.latency_ms}ms`}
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
