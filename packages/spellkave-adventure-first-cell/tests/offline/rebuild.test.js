import { expect, it, vi } from "vitest";
import { compare, rebuild } from "../../author/rebuild.mjs";

const profile = "world-first-cell-test";
const config = { profile, url: "http://127.0.0.1:3030", db: "first-cell-test-world" };
const empty = { ok: true, tick: "0", match_count: 0 };
const publisher = (details) => ({ ok: true, reads_as_publisher: true, details });

it("stops before any write on remote, mismatched, occupied or unreadable targets", () => {
  for (const [view, entities, bundles] of [
    [{ ...config, url: "https://example.org" }],
    [{ ...config, db: "another-world" }],
    [config, { ...empty, tick: "1" }],
    [config, { ...empty, match_count: 1 }],
    [config, empty, publisher({ items: [{ id: "another" }] })],
    [config, empty, { ok: false }],
  ]) {
    const run = vi.fn().mockReturnValueOnce(view).mockReturnValueOnce(entities).mockReturnValueOnce(bundles);
    expect(() => rebuild(profile, run)).toThrow();
    expect(run.mock.calls.flat()).not.toContain("apply_manifest_delta");
  }
});

it("never sends the next chapter on a mismatched receipt", () => {
  const run = vi.fn().mockReturnValueOnce(config).mockReturnValueOnce(empty)
    .mockReturnValueOnce(publisher({ items: [] }))
    .mockReturnValueOnce(publisher({ ok: true, target: "live", digest: "wrong" }));
  expect(() => rebuild(profile, run)).toThrow(/manifest/);
  expect(run).toHaveBeenCalledTimes(4);
  expect(run.mock.lastCall).toEqual(["--live", "apply_manifest_delta", "--toml", expect.stringContaining('applyset = "first_cell"')]);
});

it("compares unordered rows once each and checks values even when the keys match", () => {
  const pool = { node_id: "pool", pos_x: 0 };
  const vent = { node_id: "vent", pos_x: -1 };
  const expected = [pool, vent];
  compare("place_nodes", expected, [vent, { ...pool, server_default: false }]);
  for (const stored of [[pool], [pool, pool], [pool, { ...vent, pos_x: 1 }], [...expected, vent]]) {
    expect(() => compare("place_nodes", expected, stored)).toThrow(/place_nodes/);
  }
  expect(() => compare("object_state", [{ value_int: 0 }], [{ value_int: 1 }])).toThrow(/object_state/);
});
