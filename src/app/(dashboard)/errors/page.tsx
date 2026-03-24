import Link from "next/link";

import { FormPanel, MetricStrip } from "@/components/admin/DetailPrimitives";
import {
  ErrorSeverityBadge,
  ErrorStatusBadge,
  PageChip,
} from "@/components/admin/AdminBadges";
import {
  CellStack,
  DataTable,
  Panel,
} from "@/components/admin/SurfacePrimitives";
import {
  fetchAdminJson,
  type AdminErrorsResponse,
} from "@/lib/api/admin-server";
import { formatTimestamp } from "@/lib/admin-presenters";

function getSearchParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string
) {
  const value = searchParams[key];
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default async function ErrorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = await searchParams;
  const status = getSearchParam(resolvedSearchParams, "status").trim();
  const severity = getSearchParam(resolvedSearchParams, "severity").trim();
  const provider = getSearchParam(resolvedSearchParams, "provider").trim();
  const nodeType = getSearchParam(resolvedSearchParams, "node_type").trim();
  const fromDate = getSearchParam(resolvedSearchParams, "from").trim();
  const toDate = getSearchParam(resolvedSearchParams, "to").trim();

  const query = new URLSearchParams();
  if (status) {
    query.set("status", status);
  }
  if (severity) {
    query.set("severity", severity);
  }
  if (provider) {
    query.set("provider", provider);
  }
  if (nodeType) {
    query.set("node_type", nodeType);
  }
  if (fromDate) {
    query.set("from", fromDate);
  }
  if (toDate) {
    query.set("to", toDate);
  }

  const errors = await fetchAdminJson<AdminErrorsResponse>(
    `/api/admin/errors${query.size > 0 ? `?${query.toString()}` : ""}`
  );

  const visibleOccurrences = errors.items.reduce(
    (total, item) => total + item.occurrence_count,
    0
  );
  const latestSeenAt = errors.items[0]?.last_seen_at ?? null;
  const activeFilters = [
    status ? `Status: ${status}` : null,
    severity ? `Severity: ${severity}` : null,
    provider ? `Provider: ${provider}` : null,
    nodeType ? `Node type: ${nodeType}` : null,
    fromDate ? `Seen from: ${fromDate}` : null,
    toDate ? `Seen to: ${toDate}` : null,
  ].filter(Boolean) as string[];

  return (
    <div className="page-stack">
      <section className="page-head">
        <div>
          <p className="eyebrow">Errors and Incidents</p>
          <h1 className="page-title">Error Clusters</h1>
          <p className="page-subtitle">
            Fingerprinted runtime failures grouped across requests and run executions so
            support can inspect blast radius and coordinate mitigation.
          </p>
        </div>
        <PageChip tone={errors.total > 0 ? "red" : "green"}>
          {errors.total} clusters
        </PageChip>
      </section>

      <MetricStrip
        items={[
          { key: "cluster-count", label: "Cluster Count", value: errors.total },
          {
            key: "visible-occurrences",
            label: "Visible Occurrences",
            value: visibleOccurrences,
          },
          {
            key: "latest-seen",
            label: "Latest Seen",
            value: (
              <span className="metric-value-small">
                {formatTimestamp(latestSeenAt, "No recent failures")}
              </span>
            ),
          },
        ]}
      />

      <FormPanel
        action="/errors"
        description="Narrow the cluster inventory by state, severity, runtime surface, or seen window."
        formProps={{
          "aria-label": "Filter error clusters",
          method: "get",
        }}
        title="Filter Clusters"
      >
        <fieldset className="field-group">
          <legend className="field-legend">Incident State</legend>
          <div className="control-row">
            <div className="field">
              <label htmlFor="error-status-filter">Status</label>
              <select
                className="input"
                defaultValue={status}
                id="error-status-filter"
                name="status"
              >
                <option value="">All statuses</option>
                <option value="open">Open</option>
                <option value="acknowledged">Acknowledged</option>
                <option value="mitigated">Mitigated</option>
                <option value="fixed">Fixed</option>
                <option value="ignored">Ignored</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="error-severity-filter">Severity</label>
              <select
                className="input"
                defaultValue={severity}
                id="error-severity-filter"
                name="severity"
              >
                <option value="">All severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="field-group">
          <legend className="field-legend">Runtime Surface</legend>
          <div className="control-row">
            <div className="field">
              <label htmlFor="error-provider-filter">Provider Slug</label>
              <input
                autoCapitalize="none"
                autoComplete="off"
                className="input"
                defaultValue={provider}
                id="error-provider-filter"
                name="provider"
                placeholder="Provider slug, for example openai"
                spellCheck={false}
                type="search"
              />
            </div>
            <div className="field">
              <label htmlFor="error-node-type-filter">Node Type</label>
              <input
                autoCapitalize="none"
                autoComplete="off"
                className="input"
                defaultValue={nodeType}
                id="error-node-type-filter"
                name="node_type"
                placeholder="Node type, for example text-tool"
                spellCheck={false}
                type="search"
              />
            </div>
          </div>
          <p className="cell-supporting">
            Use the exact provider slug or runtime node type shown in the cluster inventory.
          </p>
        </fieldset>

        <fieldset className="field-group">
          <legend className="field-legend">Seen Window</legend>
          <div className="control-row">
            <div className="field">
              <label htmlFor="error-from-date-filter">Seen on or after</label>
              <input
                className="input"
                defaultValue={fromDate}
                id="error-from-date-filter"
                name="from"
                type="date"
              />
            </div>
            <div className="field">
              <label htmlFor="error-to-date-filter">Seen on or before</label>
              <input
                className="input"
                defaultValue={toDate}
                id="error-to-date-filter"
                name="to"
                type="date"
              />
            </div>
          </div>
          <p className="cell-supporting">
            Dates are inclusive and map to the UTC timestamps shown in the cluster inventory.
          </p>
        </fieldset>

        <div className="form-actions">
          <div className="button-row">
            <button className="button compact-button" type="submit">
              Apply filters
            </button>
            <Link className="table-link" href="/errors">
              Reset filters
            </Link>
          </div>
          {activeFilters.length > 0 ? (
            <div aria-label="Active filters" className="pill-row">
              {activeFilters.map((filter) => (
                <PageChip key={filter} tone="gray">
                  {filter}
                </PageChip>
              ))}
            </div>
          ) : null}
        </div>
      </FormPanel>

      <Panel
        description="Grouped runtime failures with the latest message, provider context, and blast radius."
        title="Cluster Inventory"
      >
        <DataTable minWidth="1080px">
          <DataTable.Header>
            <DataTable.Row>
              <DataTable.ColumnHeaderCell>Cluster</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Status</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Surface</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Impact</DataTable.ColumnHeaderCell>
              <DataTable.ColumnHeaderCell>Timeline</DataTable.ColumnHeaderCell>
            </DataTable.Row>
          </DataTable.Header>
          <DataTable.Body>
            {errors.items.length === 0 ? (
              <DataTable.Row>
                <DataTable.Cell colSpan={5}>
                  <p className="empty-note">No error clusters match the current filters.</p>
                </DataTable.Cell>
              </DataTable.Row>
            ) : (
              errors.items.map((item) => (
                <DataTable.Row key={item.fingerprint_id}>
                  <DataTable.RowHeaderCell>
                    <CellStack
                      primary={
                        <Link
                          className="table-link"
                          href={`/errors/${encodeURIComponent(item.fingerprint_id)}`}
                        >
                          {item.title}
                        </Link>
                      }
                      secondary={item.fingerprint_id}
                      secondaryMono
                      supporting={item.latest_message}
                    />
                  </DataTable.RowHeaderCell>
                  <DataTable.Cell>
                    <div className="pill-row">
                      <ErrorStatusBadge status={item.status} />
                      <ErrorSeverityBadge severity={item.severity} />
                    </div>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={item.provider ?? "runtime"}
                      secondary={item.node_type ?? "-"}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={`${item.occurrence_count} occurrences`}
                      secondary={`${item.affected_workspaces} affected workspaces`}
                      secondaryMono
                    />
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <CellStack
                      primary={`last ${formatTimestamp(item.last_seen_at)}`}
                      secondary={`first ${formatTimestamp(item.first_seen_at)}`}
                      primaryMono
                      secondaryMono
                    />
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
