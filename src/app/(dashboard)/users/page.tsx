import Link from "next/link";

import { AdminBadge, PageChip } from "@/components/admin/AdminBadges";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import { fetchAdminJson, type AdminUsersResponse } from "@/lib/api/admin-server";
import { formatTimestamp } from "@/lib/admin-presenters";

export default async function UsersPage() {
  const users = await fetchAdminJson<AdminUsersResponse>("/api/admin/users");

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Support + Growth</p>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">
            Directory of authenticated users with workspace reach and platform
            access context.
          </p>
        </div>
        <PageChip>{users.total} total</PageChip>
      </section>

        <Panel
          description="Phase 1 uses runtime data already present in the app database."
          title="Directory"
        >
          <DataTable minWidth="760px">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.ColumnHeaderCell>User</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell justify="end">Workspaces</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell justify="end">Projects</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Last Active</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Platform Roles</DataTable.ColumnHeaderCell>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              {users.items.map((user) => (
                <DataTable.Row key={user.id}>
                  <DataTable.RowHeaderCell>
                    <CellStack
                      primary={
                        <Link className="table-link" href={`/users/${encodeURIComponent(user.id)}`}>
                          {user.email ?? "No email"}
                        </Link>
                      }
                      secondary={user.id}
                      secondaryMono
                    />
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell justify="end">{user.workspace_count}</DataTable.Cell>
                  <DataTable.Cell justify="end">{user.project_count}</DataTable.Cell>
                  <DataTable.Cell>
                    <span className="mono">
                      {formatTimestamp(user.last_active_at, "No activity yet")}
                    </span>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <div className="pill-row">
                      {user.platform_roles.length === 0 ? (
                        <AdminBadge>none</AdminBadge>
                      ) : (
                        user.platform_roles.map((role) => (
                          <AdminBadge key={`${user.id}-${role}`}>{role}</AdminBadge>
                        ))
                      )}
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
