import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "smol-toml";
import { checkExtentKindReferences } from "./extent-kind-references.mjs";

const manifest = () => ({
  bundles: [
    { bundle_id: "srd", depends_on: [] },
    { bundle_id: "dm", depends_on: ["srd"] },
    { bundle_id: "adventure", depends_on: ["dm"] },
  ],
  extent_kind_definitions: [{ kind_id: "place_graph", resolution_shape: "PlaceGraph", bundle_id: "srd" }],
  role_bindings: [{ bundle_id: "adventure", extent_kind_ref: "place_graph" }],
});

describe("authored extent-kind reference closure", () => {
  it("ships the place-graph resolver in the shared srd vocabulary", () => {
    const data = parse(readFileSync(new URL("../../packages/spellkave-srd-cc/fixtures/base/playing-the-game/vocabulary.toml", import.meta.url), "utf8"));
    expect(data.extent_kind_definitions.filter((row) => row.kind_id === "place_graph")).toEqual([
      expect.objectContaining({ bundle_id: "srd", resolution_shape: "PlaceGraph" }),
    ]);
  });
  it("resolves kinds through transitive bundle dependencies", () => {
    expect(() => checkExtentKindReferences(manifest(), "fixture")).not.toThrow();
  });
  it("rejects recognized names without authored definitions", () => {
    const data = manifest();
    data.extent_kind_definitions = [];
    expect(() => checkExtentKindReferences(data, "fixture")).toThrow(/role_bindings.0.extent_kind_ref has no definition: place_graph/);
  });
  it("rejects definitions in unrelated bundles", () => {
    const data = manifest();
    data.bundles[2].depends_on = [];
    expect(() => checkExtentKindReferences(data, "fixture")).toThrow(/outside bundle dependencies/);
  });
  it("checks nested grants and permits empty unscoped references", () => {
    const data = manifest();
    data.entities = [{ bundle_id: "adventure", initial_capabilities: [{ extent_kind_ref: "" }] }];
    expect(() => checkExtentKindReferences(data, "fixture")).not.toThrow();
    data.entities[0].initial_capabilities[0].extent_kind_ref = "missing";
    expect(() => checkExtentKindReferences(data, "fixture")).toThrow(/initial_capabilities.0.extent_kind_ref has no definition: missing/);
  });
});
