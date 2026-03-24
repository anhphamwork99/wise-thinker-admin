import { fetchAdminJson, type AdminAuditResponse } from "@/lib/api/admin-server";
import { PageChip } from "@/components/admin/AdminBadges";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import { formatTimestamp } from "@/lib/admin-presenters";

export default async function AuditPage() {
  const audit = await fetchAdminJson<AdminAuditResponse>("/api/admin/audit");

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Control Plane</p>
          <h1 className="page-title">Audit</h1>
          <p className="page-subtitle">
            Admin writes and publish actions land here. The backend is ready even if the
            table is still sparse.
          </p>
        </div>
        <PageChip>{audit.total} entries</PageChip>
      </section>

        <Panel title="Event Stream">
          <DataTable minWidth="760px">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.ColumnHeaderCell>Action</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Actor</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Resource</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>When</DataTable.ColumnHeaderCell>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              {audit.items.length === 0 ? (
                <DataTable.Row>
                  <DataTable.Cell colSpan={4}>
                    <p className="empty-note">
                      No audit events have been written yet. Catalog publish and role management
                      will populate this surface.
                    </p>
                  </DataTable.Cell>
                </DataTable.Row>
              ) : (
                audit.items.map((entry) => (
                  <DataTable.Row key={entry.id}>
                    <DataTable.RowHeaderCell>{entry.action}</DataTable.RowHeaderCell>
                    <DataTable.Cell>
                      <span className="mono">{entry.actor_user_id ?? "-"}</span>
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <CellStack
                        primary={entry.resource_type}
                        secondary={entry.resource_id ?? "-"}
                        secondaryMono
                      />
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <span className="mono">{formatTimestamp(entry.created_at)}</span>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))
              )}
            </DataTable.Body>
          </DataTable>
        </Panel>
      </div>
  );
}
