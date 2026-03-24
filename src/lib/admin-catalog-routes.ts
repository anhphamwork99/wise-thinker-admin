function encodeCatalogModelId(modelId: string) {
  return modelId
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function buildCatalogModelHref(modelId: string) {
  return `/catalog/models/${encodeCatalogModelId(modelId)}`;
}

export function buildAdminCatalogModelApiPath(modelId: string) {
  return `/api/admin/catalog/models/${encodeCatalogModelId(modelId)}`;
}

export function buildCatalogReleaseHref(version: number | string) {
  return `/catalog/releases/${encodeURIComponent(String(version))}`;
}

export function buildCatalogReleaseDiffHref(
  version: number | string,
  compareTo: number | string
) {
  return `${buildCatalogReleaseHref(version)}?compareTo=${encodeURIComponent(String(compareTo))}`;
}

export function buildAdminCatalogReleaseApiPath(version: number | string) {
  return `/api/admin/catalog/releases/${encodeURIComponent(String(version))}`;
}

export function buildAdminCatalogReleaseRollbackApiPath(version: number | string) {
  return `${buildAdminCatalogReleaseApiPath(version)}/rollback`;
}

export function buildAdminCatalogValidationApiPath() {
  return "/api/admin/catalog/validate";
}

export function joinCatalogModelParam(modelId: string | string[]) {
  return Array.isArray(modelId) ? modelId.join("/") : modelId;
}
