import { notFound, redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";

const DEFAULT_BACKEND_URL = "http://localhost:8000";

export interface AdminUserReference {
  id: string;
  email: string | null;
}

export interface AdminWorkspaceReference {
  id: string;
  name: string;
  slug: string;
}

export interface AdminProjectReference {
  id: string;
  name: string;
}

export interface AdminUsersListItem {
  id: string;
  email: string | null;
  created_at: string;
  last_active_at: string | null;
  workspace_count: number;
  project_count: number;
  platform_roles: string[];
}

export interface AdminOverviewResponse {
  metrics: {
    users_total: number;
    workspaces_total: number;
    active_users_7d: number;
    runs_24h: number;
    failed_runs_24h: number;
    request_count_24h: number;
    open_error_clusters: number;
  };
  top_providers: Array<{ provider: string; run_count: number }>;
  recent_audit: Array<{
    id: string;
    actor_user_id: string | null;
    action: string;
    resource_type: string;
    resource_id: string | null;
    metadata: Record<string, unknown>;
    created_at: string;
  }>;
}

export interface AdminUsersResponse {
  items: AdminUsersListItem[];
  total: number;
}

export interface AdminUserMembershipItem {
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  role: string;
  joined_at: string;
  last_active_at: string | null;
}

export interface AdminUserDetailResponse {
  profile: {
    id: string;
    email: string | null;
    created_at: string;
    last_active_at: string | null;
    workspace_count: number;
    project_count: number;
    request_count_30d: number;
    run_count_30d: number;
    platform_roles: string[];
  };
  memberships: AdminUserMembershipItem[];
  recent_requests: AdminRequestListItem[];
  recent_runs: AdminRunListItem[];
}

export interface AdminWorkspacesListItem {
  id: string;
  name: string;
  slug: string;
  owner_user_id: string | null;
  owner_email: string | null;
  member_count: number;
  project_count: number;
  last_activity_at: string | null;
  created_at: string;
}

export interface AdminWorkspacesResponse {
  items: AdminWorkspacesListItem[];
  total: number;
}

export interface AdminWorkspaceMemberItem {
  user_id: string;
  email: string | null;
  role: string;
  joined_at: string;
  last_active_at: string | null;
  platform_roles: string[];
}

export interface AdminWorkspaceProjectItem {
  id: string;
  name: string;
  goal: string | null;
  task_type: string | null;
  created_by: string | null;
  created_by_email: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminWorkspaceDetailResponse {
  profile: {
    id: string;
    name: string;
    slug: string;
    owner_user_id: string | null;
    owner_email: string | null;
    member_count: number;
    project_count: number;
    request_count_30d: number;
    run_count_30d: number;
    last_activity_at: string | null;
    created_at: string;
  };
  members: AdminWorkspaceMemberItem[];
  projects: AdminWorkspaceProjectItem[];
  recent_requests: AdminRequestListItem[];
  recent_runs: AdminRunListItem[];
}

export interface AdminCatalogProviderItem {
  provider: string;
  display_name: string;
  status: string;
  is_enabled: boolean;
  model_count: number;
  last_sync_at: string | null;
  last_sync_status: string | null;
}

export interface AdminCatalogProvidersResponse {
  items: AdminCatalogProviderItem[];
  active_catalog_version: number | null;
  draft_version: number;
}

export interface AdminCatalogProviderSyncRunItem {
  id: string;
  provider: string;
  status: string;
  summary: Record<string, unknown>;
  started_at: string;
  completed_at: string | null;
}

export interface AdminCatalogProviderSyncRunsResponse {
  items: AdminCatalogProviderSyncRunItem[];
  total: number;
}

export interface AdminCatalogProviderSyncResponse {
  triggered_at: string;
  provider_count: number;
  synced_model_count: number;
  items: AdminCatalogProviderSyncRunItem[];
}

export interface AdminCatalogModelListItem {
  model_id: string;
  provider: string;
  display_name: string;
  display_group: string;
  tool_type: string;
  capability: string;
  is_enabled: boolean;
  visibility_state: string;
  active_catalog_version: number | null;
  supports_image_edit: boolean;
  supports_mask_edit: boolean;
  supports_global_edit: boolean;
  supports_creative_upscale: boolean;
  field_count: number;
}

export interface AdminCatalogModelsResponse {
  items: AdminCatalogModelListItem[];
  total: number;
  active_catalog_version: number | null;
  draft_version: number;
}

export interface AdminCatalogFieldItem {
  id: string;
  field_key: string;
  field_type: string;
  provider_path: string | null;
  validation: Record<string, unknown>;
  ui_schema: Record<string, unknown>;
  default_value: unknown;
  visibility: string;
  is_required_in_ui: boolean;
  label_override: string | null;
  help_text: string | null;
  default_override: unknown;
  order_index: number;
  effective_label: string;
}

export interface AdminCatalogModelDetailResponse {
  model: AdminCatalogModelListItem & {
    provider_schema: Record<string, unknown>;
    canonical_schema: Record<string, unknown>;
  };
  fields: AdminCatalogFieldItem[];
  active_catalog_version: number | null;
  draft_version: number;
  last_published_at: string | null;
}

export interface AdminCatalogPublishResponse {
  published_version: number;
  published_at: string;
  status: string;
}

export interface AdminCatalogRollbackResponse {
  published_version: number;
  published_at: string;
  status: string;
  restored_from_version: number;
}

export interface AdminCatalogSnapshotSummary {
  provider_count: number;
  model_count: number;
  runtime_model_count: number;
  hidden_model_count: number;
  field_count: number;
  hidden_field_count: number;
}

export interface AdminCatalogReleaseItem {
  version: number;
  status: string;
  is_active: boolean;
  notes: string;
  created_by: string | null;
  created_by_email: string | null;
  created_at: string;
  published_at: string | null;
  summary: AdminCatalogSnapshotSummary;
}

export interface AdminCatalogPublishEventItem {
  id: string;
  version: number;
  actor_user_id: string | null;
  actor_email: string | null;
  action: string;
  notes: string;
  created_at: string;
}

export interface AdminCatalogReleasesResponse {
  items: AdminCatalogReleaseItem[];
  recent_events: AdminCatalogPublishEventItem[];
  total: number;
  active_catalog_version: number | null;
  draft_version: number;
}

export interface AdminCatalogReleaseDetailResponse {
  release: AdminCatalogReleaseItem;
  snapshot: Record<string, unknown>;
  events: AdminCatalogPublishEventItem[];
  active_catalog_version: number | null;
  draft_version: number;
}

export interface AdminCatalogValidationIssue {
  id: string;
  severity: string;
  code: string;
  scope_type: string;
  scope_id: string | null;
  model_id: string | null;
  field_id: string | null;
  message: string;
}

export interface AdminCatalogValidationSummary extends AdminCatalogSnapshotSummary {
  error_count: number;
  warning_count: number;
  changed_model_count: number;
}

export interface AdminCatalogValidationResponse {
  can_publish: boolean;
  active_catalog_version: number | null;
  draft_version: number;
  summary: AdminCatalogValidationSummary;
  issues: AdminCatalogValidationIssue[];
}

export interface AdminRequestListItem {
  request_id: string;
  source_app: string;
  method: string;
  route: string;
  status_code: number;
  duration_ms: number;
  actor_user_id: string | null;
  workspace_id: string | null;
  project_id: string | null;
  run_id: string | null;
  provider: string | null;
  model_id: string | null;
  error_fingerprint_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminRequestsResponse {
  items: AdminRequestListItem[];
  total: number;
}

export interface AdminRunListItem {
  run_id: string;
  request_id: string | null;
  workspace_id: string;
  project_id: string;
  branch_id: string | null;
  node_id: string;
  node_type: string;
  actor_user_id: string | null;
  provider: string | null;
  model_id: string | null;
  error_fingerprint_id: string | null;
  status: string;
  input_summary: Record<string, unknown>;
  input_trace: Record<string, unknown>;
  output_summary: Record<string, unknown>;
  output_trace: Record<string, unknown>;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
  latency_ms: number;
}

export interface AdminRunsResponse {
  items: AdminRunListItem[];
  total: number;
}

export interface AdminRunEventItem {
  id: string;
  stage: string;
  event_type: string;
  message: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export interface AdminAssetListItem {
  asset_key: string;
  kind: string;
  workspace_id: string;
  project_id: string;
  project_name: string | null;
  category: string | null;
  filename: string;
  content_type: string | null;
  file_size: number | null;
  storage_path: string | null;
  download_url: string;
  preview_url: string | null;
  created_at: string;
  source_node_id: string | null;
  source_run_id: string | null;
  exists_on_disk: boolean;
  reference_signal: string;
  cleanup_candidate_reason: string | null;
}

export interface AdminAssetsSummary {
  uploaded_count: number;
  generated_count: number;
  missing_on_disk_count: number;
  total_known_bytes: number;
}

export interface AdminAssetsResponse {
  items: AdminAssetListItem[];
  total: number;
  summary: AdminAssetsSummary;
}

export interface AdminAssetCleanupResponse {
  deleted_uploaded_rows: number;
  deleted_generated_rows: number;
  deleted_total: number;
}

export interface AdminRequestDetailResponse {
  request: AdminRequestListItem;
  actor: AdminUserReference | null;
  workspace: AdminWorkspaceReference | null;
  linked_run: AdminRunListItem | null;
  run_events: AdminRunEventItem[];
}

export interface AdminRunDetailResponse {
  run: AdminRunListItem;
  actor: AdminUserReference | null;
  workspace: AdminWorkspaceReference | null;
  project: AdminProjectReference | null;
  request: AdminRequestListItem | null;
  events: AdminRunEventItem[];
}

export interface AdminAuditListItem {
  id: string;
  actor_user_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminAuditResponse {
  items: AdminAuditListItem[];
  total: number;
}

export interface AdminNoteItem {
  id: string;
  target_type: string;
  target_id: string;
  body: string;
  author_user_id: string | null;
  author_email: string | null;
  created_at: string;
}

export interface AdminErrorListItem {
  fingerprint_id: string;
  status: string;
  severity: string;
  title: string;
  provider: string | null;
  node_type: string | null;
  latest_message: string | null;
  first_seen_at: string;
  last_seen_at: string;
  occurrence_count: number;
  affected_workspaces: number;
}

export interface AdminErrorsResponse {
  items: AdminErrorListItem[];
  total: number;
}

export interface AdminErrorDetailResponse {
  error: AdminErrorListItem;
  recent_requests: AdminRequestListItem[];
  recent_runs: AdminRunListItem[];
  notes: AdminNoteItem[];
}

export interface AdminSystemMetrics {
  health_status: string;
  open_alerts: number;
  critical_alerts: number;
  provider_sync_failures: number;
  providers_needing_attention: number;
  enabled_providers: number;
  open_error_clusters: number;
  failed_runs_24h: number;
}

export interface AdminSystemProviderItem {
  provider: string;
  display_name: string;
  status: string;
  is_enabled: boolean;
  model_count: number;
  last_sync_at: string | null;
  last_sync_status: string | null;
  latest_run_status: string | null;
  latest_run_started_at: string | null;
  latest_run_completed_at: string | null;
  latest_run_summary: Record<string, unknown>;
  open_alert_count: number;
}

export interface AdminSystemSyncRunItem {
  id: string;
  provider: string;
  status: string;
  summary: Record<string, unknown>;
  started_at: string;
  completed_at: string | null;
}

export interface AdminSystemAlertItem {
  id: string;
  alert_type: string;
  severity: string;
  status: string;
  title: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
  resolved_at: string | null;
}

export interface AdminSystemResponse {
  metrics: AdminSystemMetrics;
  providers: AdminSystemProviderItem[];
  recent_sync_runs: AdminSystemSyncRunItem[];
  alerts: AdminSystemAlertItem[];
}

interface FetchAdminJsonOptions {
  notFoundOn404?: boolean;
}

interface SendAdminJsonOptions {
  method: "DELETE" | "PATCH" | "POST" | "PUT";
  body?: unknown;
}

export function getBackendBaseUrl() {
  return (process.env.WISE_THINKER_API_BASE_URL ?? DEFAULT_BACKEND_URL).replace(/\/$/, "");
}

async function buildAdminHeaders() {
  const headers = new Headers();
  headers.set("X-Source-App", "admin-app");

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.access_token) {
      headers.set("Authorization", `Bearer ${session.access_token}`);
    }
  }

  return headers;
}

export async function fetchAdminJson<T>(
  path: string,
  options?: FetchAdminJsonOptions
): Promise<T> {
  const headers = await buildAdminHeaders();
  const response = await fetch(`${getBackendBaseUrl()}${path}`, {
    headers,
    cache: "no-store",
  });

  if (response.status === 401) {
    redirect("/sign-in");
  }

  if (response.status === 403) {
    redirect("/unauthorized");
  }

  if (response.status === 404 && options?.notFoundOn404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error(`Admin request failed: ${response.status} ${path}`);
  }

  return (await response.json()) as T;
}

export async function sendAdminJson<T>(
  path: string,
  options: SendAdminJsonOptions
): Promise<T> {
  const headers = await buildAdminHeaders();
  headers.set("Content-Type", "application/json");

  const response = await fetch(`${getBackendBaseUrl()}${path}`, {
    method: options.method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  if (response.status === 401) {
    redirect("/sign-in");
  }

  if (response.status === 403) {
    redirect("/unauthorized");
  }

  if (!response.ok) {
    throw new Error(`Admin mutation failed: ${response.status} ${path}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
