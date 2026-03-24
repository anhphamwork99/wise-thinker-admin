import Link from "next/link";

import { PageChip } from "@/components/admin/AdminBadges";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import { fetchAdminJson, type AdminWorkspacesResponse } from "@/lib/api/admin-server";
import { formatTimestamp } from "@/lib/admin-presenters";

export default async function WorkspacesPage() {
  const workspaces = await fetchAdminJson<AdminWorkspacesResponse>(
    "/api/admin/workspaces"
  );

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Tenant Intelligence</p>
          <h1 className="page-title">Workspaces</h1>
          <p className="page-subtitle">
            Tenant-level visibility for support and adoption monitoring.
          </p>
        </div>
        <PageChip>{workspaces.total} total</PageChip>
      </section>

        <Panel title="Tenant Directory">
          <DataTable minWidth="820px">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.ColumnHeaderCell>Workspace</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Owner</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell justify="end">Members</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell justify="end">Projects</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Last Activity</DataTable.ColumnHeaderCell>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              {workspaces.items.map((workspace) => (
                <DataTable.Row key={workspace.id}>
                  <DataTable.RowHeaderCell>
                    <CellStack
                      primary={
                        <Link
                          className="table-link"
                          href={`/workspaces/${encodeURIComponent(workspace.id)}`}
                        >
                          {workspace.name}
                        </Link>
                      }
                      secondary={workspace.id}
                      secondaryMono
                    />
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell>
                    <CellStack
                      primary={workspace.owner_email ?? "Unknown owner"}
                      secondary={workspace.owner_user_id ?? "-"}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell justify="end">{workspace.member_count}</DataTable.Cell>
                  <DataTable.Cell justify="end">{workspace.project_count}</DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">
                      {formatTimestamp(workspace.last_activity_at ?? workspace.created_at)}
                    </span>
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable.Body>
          </DataTable>
        </Panel>
      </div>
  );
}
