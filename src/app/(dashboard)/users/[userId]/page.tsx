import Link from "next/link";

import {
  AdminBadge,
  PageChip,
  RequestStatusBadge,
  RunStatusBadge,
} from "@/components/admin/AdminBadges";
import {
  DefinitionList,
  DetailHeader,
  MetricStrip,
} from "@/components/admin/DetailPrimitives";
import { CellStack, DataTable, Panel } from "@/components/admin/SurfacePrimitives";
import { fetchAdminJson, type AdminUserDetailResponse } from "@/lib/api/admin-server";
import {
  formatModelIdentifier,
  formatNodeIdentifier,
  formatTimestamp,
  formatWorkspaceReference,
} from "@/lib/admin-presenters";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const user = await fetchAdminJson<AdminUserDetailResponse>(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    { notFoundOn404: true }
  );

  return (
    <div className="page-stack">
      <DetailHeader
        actions={<PageChip>{user.profile.workspace_count} workspaces</PageChip>}
        backHref="/users"
        backLabel="Back to users"
        eyebrow="Support + Growth"
        subtitle="Single-user support view across memberships, recent requests, and run activity."
        title={user.profile.email ?? "No email on file"}
      />

      <MetricStrip
        items={[
          {
            key: "projects",
            label: "Projects",
            value: user.profile.project_count,
          },
          {
            key: "requests-30d",
            label: "Requests · 30d",
            value: user.profile.request_count_30d,
          },
          {
            key: "runs-30d",
            label: "Runs · 30d",
            value: user.profile.run_count_30d,
          },
        ]}
      />

      <Panel description="Primary identity and platform access context." title="Profile">
        <DefinitionList
          items={[
            { label: "User ID", value: <span className="mono">{user.profile.id}</span> },
            {
              label: "Created",
              value: <span className="mono">{formatTimestamp(user.profile.created_at)}</span>,
            },
            {
              label: "Last Active",
              value: (
                <span className="mono">
                  {formatTimestamp(user.profile.last_active_at, "No activity yet")}
                </span>
              ),
            },
            {
              label: "Platform Roles",
              value:
                user.profile.platform_roles.length === 0 ? (
                  <AdminBadge>none</AdminBadge>
                ) : (
                  <div className="pill-row">
                    {user.profile.platform_roles.map((role) => (
                      <AdminBadge key={role}>{role}</AdminBadge>
                    ))}
                  </div>
                ),
            },
          ]}
        />
      </Panel>

      <section className="split-grid">
        <Panel description="Workspace reach for support and tenant tracing." title="Memberships">
          {user.memberships.length === 0 ? (
            <p className="empty-note">This user has no workspace memberships.</p>
          ) : (
            <DataTable minWidth="720px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Workspace</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Role</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Joined</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Last Active</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {user.memberships.map((membership) => (
                  <DataTable.Row key={membership.workspace_id}>
                    <DataTable.RowHeaderCell>
                      <CellStack
                        primary={
                          <Link
                            className="table-link"
                            href={`/workspaces/${encodeURIComponent(membership.workspace_id)}`}
                          >
                            {membership.workspace_name}
                          </Link>
                        }
                        secondary={
                          formatWorkspaceReference(
                            membership.workspace_name,
                            membership.workspace_slug
                          ) ?? membership.workspace_id
                        }
                        secondaryMono
                      />
                    </DataTable.RowHeaderCell>
                    <DataTable.Cell>
                      <AdminBadge>{membership.role}</AdminBadge>
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <span className="mono">{formatTimestamp(membership.joined_at)}</span>
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <span className="mono">
                        {formatTimestamp(membership.last_active_at, "No activity yet")}
                      </span>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>

        <Panel description="Latest request trail attributed to this user." title="Recent Requests">
          {user.recent_requests.length === 0 ? (
            <p className="empty-note">No request activity has been recorded yet.</p>
          ) : (
            <DataTable minWidth="720px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Request</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Route</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>When</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {user.recent_requests.map((request) => (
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
                      <span className="mono">{formatTimestamp(request.created_at)}</span>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>
      </section>

      <Panel description="Execution attempts attributed directly to this user." title="Recent Runs">
        {user.recent_runs.length === 0 ? (
          <p className="empty-note">No run executions have been attributed to this user yet.</p>
        ) : (
          <DataTable minWidth="920px">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.ColumnHeaderCell>Run</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Node</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Model</DataTable.ColumnHeaderCell>
                <DataTable.ColumnHeaderCell>Started</DataTable.ColumnHeaderCell>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              {user.recent_runs.map((run) => (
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
                      secondary={run.workspace_id}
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
                    <CellStack
                      primary={run.provider ?? "local"}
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
    </div>
  );
}
