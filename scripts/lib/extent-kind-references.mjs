import assert from "node:assert/strict";

// Named kinds need authored rows, even when the SDK validator recognizes the
// name. Call with only the bundle and its dependencies, never all repo rows.
export function checkExtentKindReferences(manifest, label) {
  const definitions = new Map((manifest.extent_kind_definitions ?? []).map((row) => [row.kind_id, row]));
  const dependencies = new Map((manifest.bundles ?? []).map((row) => [row.bundle_id, row.depends_on ?? []]));
  function visible(owner, target, seen = new Set()) {
    if (owner === target) return true;
    if (seen.has(owner)) return false;
    seen.add(owner);
    return (dependencies.get(owner) ?? []).some((dep) => visible(dep, target, seen));
  }
  function walk(value, path, owner) {
    if (!value || typeof value !== "object") return;
    owner = value.bundle_id ?? owner;
    if (value.extent_kind_ref) {
      const definition = definitions.get(value.extent_kind_ref);
      assert(definition, `${label}: ${path}.extent_kind_ref has no definition: ${value.extent_kind_ref}`);
      assert(visible(owner, definition.bundle_id), `${label}: ${path}.extent_kind_ref is outside bundle dependencies: ${value.extent_kind_ref}`);
    }
    for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`, owner);
  }
  walk(manifest, "manifest");
}
