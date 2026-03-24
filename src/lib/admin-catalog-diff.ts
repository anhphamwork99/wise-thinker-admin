type SnapshotField = {
  fieldKey: string;
  fieldType: string;
  visibility: string;
  isRequiredInUi: boolean;
  labelOverride: string | null;
  helpText: string | null;
  defaultOverride: string;
  orderIndex: number;
};

type SnapshotModel = {
  modelId: string;
  provider: string;
  displayName: string;
  displayGroup: string;
  toolType: string;
  capability: string;
  isEnabled: boolean;
  visibilityState: string;
  supportsImageEdit: boolean;
  supportsMaskEdit: boolean;
  supportsGlobalEdit: boolean;
  supportsCreativeUpscale: boolean;
  fields: SnapshotField[];
};

export type CatalogSnapshotDiffItem = {
  modelId: string;
  provider: string;
  displayName: string;
  capability: string;
  changeType: "added" | "changed" | "removed";
  addedFields: string[];
  removedFields: string[];
  changedFields: string[];
  changedAttributes: string[];
  currentFieldCount: number;
  previousFieldCount: number;
  currentRuntime: boolean;
  previousRuntime: boolean;
};

export type CatalogSnapshotDiff = {
  addedModels: CatalogSnapshotDiffItem[];
  removedModels: CatalogSnapshotDiffItem[];
  changedModels: CatalogSnapshotDiffItem[];
  totalFieldAdditions: number;
  totalFieldRemovals: number;
  totalFieldChanges: number;
  totalModelChanges: number;
};

const MODEL_ATTRIBUTE_LABELS: Array<{
  key: keyof Omit<SnapshotModel, "fields" | "modelId" | "provider">;
  label: string;
}> = [
  { key: "displayName", label: "display name" },
  { key: "displayGroup", label: "display group" },
  { key: "toolType", label: "tool type" },
  { key: "capability", label: "capability" },
  { key: "isEnabled", label: "enabled state" },
  { key: "visibilityState", label: "visibility state" },
  { key: "supportsImageEdit", label: "image edit support" },
  { key: "supportsMaskEdit", label: "mask edit support" },
  { key: "supportsGlobalEdit", label: "global edit support" },
  { key: "supportsCreativeUpscale", label: "creative upscale support" },
];

function asRecord(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([left], [right]) =>
      left.localeCompare(right)
    );
    return `{${entries
      .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

function normalizeField(field: unknown): SnapshotField | null {
  const record = asRecord(field);
  if (!record) {
    return null;
  }

  const fieldKey = asString(record.field_key || record.id);
  if (!fieldKey) {
    return null;
  }

  return {
    fieldKey,
    fieldType: asString(record.field_type, "text"),
    visibility: asString(record.visibility, "visible"),
    isRequiredInUi: asBoolean(record.is_required_in_ui),
    labelOverride: typeof record.label_override === "string" ? record.label_override : null,
    helpText: typeof record.help_text === "string" ? record.help_text : null,
    defaultOverride: stableStringify(record.default_override ?? null),
    orderIndex: typeof record.order_index === "number" ? record.order_index : 0,
  };
}

function normalizeModel(model: unknown): SnapshotModel | null {
  const record = asRecord(model);
  if (!record) {
    return null;
  }

  const modelId = asString(record.model_id);
  if (!modelId) {
    return null;
  }

  const fields = Array.isArray(record.fields)
    ? record.fields
        .map((field) => normalizeField(field))
        .filter((field): field is SnapshotField => field !== null)
        .sort(
          (left, right) =>
            left.orderIndex - right.orderIndex || left.fieldKey.localeCompare(right.fieldKey)
        )
    : [];

  return {
    modelId,
    provider: asString(record.provider),
    displayName: asString(record.display_name),
    displayGroup: asString(record.display_group),
    toolType: asString(record.tool_type),
    capability: asString(record.capability),
    isEnabled: asBoolean(record.is_enabled, true),
    visibilityState: asString(record.visibility_state, "visible"),
    supportsImageEdit: asBoolean(record.supports_image_edit),
    supportsMaskEdit: asBoolean(record.supports_mask_edit),
    supportsGlobalEdit: asBoolean(record.supports_global_edit),
    supportsCreativeUpscale: asBoolean(record.supports_creative_upscale),
    fields,
  };
}

function buildModelMap(snapshot: Record<string, unknown>) {
  const models = Array.isArray(snapshot.models) ? snapshot.models : [];
  return new Map(
    models
      .map((model) => normalizeModel(model))
      .filter((model): model is SnapshotModel => model !== null)
      .map((model) => [model.modelId, model])
  );
}

function serializeField(field: SnapshotField) {
  return stableStringify(field);
}

function isRuntimeModel(model: SnapshotModel) {
  return model.isEnabled && model.visibilityState !== "hidden";
}

function compareModels(current: SnapshotModel, previous: SnapshotModel): CatalogSnapshotDiffItem {
  const currentFieldMap = new Map(current.fields.map((field) => [field.fieldKey, field]));
  const previousFieldMap = new Map(previous.fields.map((field) => [field.fieldKey, field]));
  const allFieldKeys = [...new Set([...currentFieldMap.keys(), ...previousFieldMap.keys()])].sort();

  const addedFields: string[] = [];
  const removedFields: string[] = [];
  const changedFields: string[] = [];

  for (const fieldKey of allFieldKeys) {
    const currentField = currentFieldMap.get(fieldKey);
    const previousField = previousFieldMap.get(fieldKey);

    if (currentField && !previousField) {
      addedFields.push(fieldKey);
      continue;
    }
    if (!currentField && previousField) {
      removedFields.push(fieldKey);
      continue;
    }
    if (currentField && previousField && serializeField(currentField) !== serializeField(previousField)) {
      changedFields.push(fieldKey);
    }
  }

  const changedAttributes = MODEL_ATTRIBUTE_LABELS.filter(
    ({ key }) => current[key] !== previous[key]
  ).map(({ label }) => label);

  return {
    modelId: current.modelId,
    provider: current.provider || previous.provider,
    displayName: current.displayName || previous.displayName,
    capability: current.capability || previous.capability,
    changeType: "changed",
    addedFields,
    removedFields,
    changedFields,
    changedAttributes,
    currentFieldCount: current.fields.length,
    previousFieldCount: previous.fields.length,
    currentRuntime: isRuntimeModel(current),
    previousRuntime: isRuntimeModel(previous),
  };
}

function buildAddedOrRemovedModel(
  model: SnapshotModel,
  changeType: "added" | "removed"
): CatalogSnapshotDiffItem {
  return {
    modelId: model.modelId,
    provider: model.provider,
    displayName: model.displayName,
    capability: model.capability,
    changeType,
    addedFields: changeType === "added" ? model.fields.map((field) => field.fieldKey) : [],
    removedFields: changeType === "removed" ? model.fields.map((field) => field.fieldKey) : [],
    changedFields: [],
    changedAttributes: [],
    currentFieldCount: changeType === "added" ? model.fields.length : 0,
    previousFieldCount: changeType === "removed" ? model.fields.length : 0,
    currentRuntime: changeType === "added" ? isRuntimeModel(model) : false,
    previousRuntime: changeType === "removed" ? isRuntimeModel(model) : false,
  };
}

function sortDiffItems(items: CatalogSnapshotDiffItem[]) {
  return items.sort(
    (left, right) =>
      left.provider.localeCompare(right.provider) || left.modelId.localeCompare(right.modelId)
  );
}

export function buildCatalogSnapshotDiff(
  currentSnapshot: Record<string, unknown>,
  previousSnapshot: Record<string, unknown>
): CatalogSnapshotDiff {
  const currentModels = buildModelMap(currentSnapshot);
  const previousModels = buildModelMap(previousSnapshot);
  const allModelIds = [...new Set([...currentModels.keys(), ...previousModels.keys()])].sort();

  const addedModels: CatalogSnapshotDiffItem[] = [];
  const removedModels: CatalogSnapshotDiffItem[] = [];
  const changedModels: CatalogSnapshotDiffItem[] = [];

  for (const modelId of allModelIds) {
    const currentModel = currentModels.get(modelId);
    const previousModel = previousModels.get(modelId);

    if (currentModel && !previousModel) {
      addedModels.push(buildAddedOrRemovedModel(currentModel, "added"));
      continue;
    }
    if (!currentModel && previousModel) {
      removedModels.push(buildAddedOrRemovedModel(previousModel, "removed"));
      continue;
    }
    if (!currentModel || !previousModel) {
      continue;
    }

    const modelDiff = compareModels(currentModel, previousModel);
    if (
      modelDiff.addedFields.length > 0 ||
      modelDiff.removedFields.length > 0 ||
      modelDiff.changedFields.length > 0 ||
      modelDiff.changedAttributes.length > 0
    ) {
      changedModels.push(modelDiff);
    }
  }

  const sortedAddedModels = sortDiffItems(addedModels);
  const sortedRemovedModels = sortDiffItems(removedModels);
  const sortedChangedModels = sortDiffItems(changedModels);

  const totalFieldAdditions =
    sortedAddedModels.reduce((sum, item) => sum + item.addedFields.length, 0) +
    sortedChangedModels.reduce((sum, item) => sum + item.addedFields.length, 0);
  const totalFieldRemovals =
    sortedRemovedModels.reduce((sum, item) => sum + item.removedFields.length, 0) +
    sortedChangedModels.reduce((sum, item) => sum + item.removedFields.length, 0);
  const totalFieldChanges = sortedChangedModels.reduce(
    (sum, item) => sum + item.changedFields.length,
    0
  );

  return {
    addedModels: sortedAddedModels,
    removedModels: sortedRemovedModels,
    changedModels: sortedChangedModels,
    totalFieldAdditions,
    totalFieldRemovals,
    totalFieldChanges,
    totalModelChanges:
      sortedAddedModels.length + sortedRemovedModels.length + sortedChangedModels.length,
  };
}
