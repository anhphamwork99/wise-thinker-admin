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
import { fetchAdminJson, type AdminWorkspaceDetailResponse } from "@/lib/api/admin-server";
import {
  formatNodeIdentifier,
  formatTimestamp,
  formatWorkspaceReference,
} from "@/lib/admin-presenters";

export default async function WorkspaceDetailPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const workspace = await fetchAdminJson<AdminWorkspaceDetailResponse>(
    `/api/admin/workspaces/${encodeURIComponent(workspaceId)}`,
    { notFoundOn404: true }
  );
  const workspaceReference = formatWorkspaceReference(
    workspace.profile.name,
    workspace.profile.slug
  );

  return (
    <div className="page-stack">
      <DetailHeader
        actions={<PageChip>{workspace.profile.slug}</PageChip>}
        backHref="/workspaces"
        backLabel="Back to workspaces"
        eyebrow="Tenant Intelligence"
        subtitle="Workspace-level tenant detail with members, projects, and recent operational trace."
        title={workspace.profile.name}
      />

      <MetricStrip
        items={[
          {
            key: "members",
            label: "Members",
            value: workspace.profile.member_count,
          },
          {
            key: "projects",
            label: "Projects",
            value: workspace.profile.project_count,
          },
          {
            key: "requests-30d",
            label: "Requests · 30d",
            value: workspace.profile.request_count_30d,
          },
        ]}
      />

      <Panel description="Owner and activity envelope for this tenant." title="Workspace Profile">
        <DefinitionList
          items={[
            {
              label: "Workspace ID",
              value: <span className="mono">{workspace.profile.id}</span>,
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
              label: "Owner",
              value: workspace.profile.owner_user_id ? (
                <CellStack
                  primary={
                    <Link
                      className="table-link"
                      href={`/users/${encodeURIComponent(workspace.profile.owner_user_id)}`}
                    >
                      {workspace.profile.owner_email ?? "Unknown owner"}
                    </Link>
                  }
                  secondary={workspace.profile.owner_user_id}
                  secondaryMono
                />
              ) : (
                "Unknown owner"
              ),
            },
            {
              label: "Created",
              value: <span className="mono">{formatTimestamp(workspace.profile.created_at)}</span>,
            },
            {
              label: "Last Activity",
              value: (
                <span className="mono">
                  {formatTimestamp(workspace.profile.last_activity_at, "No activity yet")}
                </span>
              ),
            },
          ]}
        />
      </Panel>

      <section className="split-grid">
        <Panel
          description="Ordered by workspace role and latest observed activity."
          title="Members"
        >
          {workspace.members.length === 0 ? (
            <p className="empty-note">No members are recorded for this workspace.</p>
          ) : (
            <DataTable minWidth="880px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>User</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Role</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Platform Roles</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Last Active</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {workspace.members.map((member) => (
                  <DataTable.Row key={member.user_id}>
                    <DataTable.RowHeaderCell>
                      <CellStack
                        primary={
                          <Link
                            className="table-link"
                            href={`/users/${encodeURIComponent(member.user_id)}`}
                          >
                            {member.email ?? "No email"}
                          </Link>
                        }
                        secondary={member.user_id}
                        secondaryMono
                      />
                    </DataTable.RowHeaderCell>
                    <DataTable.Cell>
                      <AdminBadge>{member.role}</AdminBadge>
                    </DataTable.Cell>
                    <DataTable.Cell>
                      {member.platform_roles.length === 0 ? (
                        <AdminBadge>none</AdminBadge>
                      ) : (
                        <div className="pill-row">
                          {member.platform_roles.map((role) => (
                            <AdminBadge key={`${member.user_id}-${role}`}>{role}</AdminBadge>
                          ))}
                        </div>
                      )}
                    </DataTable.Cell>
                    <DataTable.Cell>
                      <span className="mono">
                        {formatTimestamp(member.last_active_at, "No activity yet")}
                      </span>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>

        <Panel
          description="Latest workspace projects from the runtime database."
          title="Projects"
        >
          {workspace.projects.length === 0 ? (
            <p className="empty-note">No projects are attached to this workspace.</p>
          ) : (
            <DataTable minWidth="920px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Project</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Goal</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Type</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Creator</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {workspace.projects.map((project) => (
                  <DataTable.Row key={project.id}>
                    <DataTable.RowHeaderCell>
                      <CellStack primary={project.name} secondary={project.id} secondaryMono />
                    </DataTable.RowHeaderCell>
                    <DataTable.Cell>{project.goal ?? "No goal"}</DataTable.Cell>
                    <DataTable.Cell>{project.task_type ?? "Not set"}</DataTable.Cell>
                    <DataTable.Cell>
                      {project.created_by ? (
                        <CellStack
                          primary={
                            <Link
                              className="table-link"
                              href={`/users/${encodeURIComponent(project.created_by)}`}
                            >
                              {project.created_by_email ?? "Unknown creator"}
                            </Link>
                          }
                          secondary={project.created_by}
                          secondaryMono
                        />
                      ) : (
                        "Unknown creator"
                      )}
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>
      </section>

      <section className="split-grid">
        <Panel
          description="Latest request log rows scoped to this workspace."
          title="Recent Requests"
        >
          {workspace.recent_requests.length === 0 ? (
            <p className="empty-note">No workspace requests have been recorded yet.</p>
          ) : (
            <DataTable minWidth="820px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Request</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Route</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>When</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {workspace.recent_requests.map((request) => (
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
                      <CellStack
                        primary={formatTimestamp(request.created_at)}
                        primaryMono
                        secondary={request.actor_user_id ?? "-"}
                        secondaryMono
                      />
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
              </DataTable.Body>
            </DataTable>
          )}
        </Panel>

        <Panel
          description="Latest execution attempts within this workspace."
          title="Recent Runs"
        >
          {workspace.recent_runs.length === 0 ? (
            <p className="empty-note">No run executions have been recorded yet.</p>
          ) : (
            <DataTable minWidth="820px">
              <DataTable.Header>
                <DataTable.Row>
                  <DataTable.ColumnHeaderCell>Run</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Node</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
                  <DataTable.ColumnHeaderCell>Latency</DataTable.ColumnHeaderCell>
                </DataTable.Row>
              </DataTable.Header>
              <DataTable.Body>
                {workspace.recent_runs.map((run) => (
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
                        secondary={run.project_id}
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
                      <span className="mono">{run.latency_ms}ms</span>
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
