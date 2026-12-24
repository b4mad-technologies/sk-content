import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Worlds already hold these files. The server refuses the exact same bytes a
// second time (MF-APPLY-012). Any edit, even a comment, lifts that protection,
// and applying the file again could reset stored values. Put changes in a new
// file. Never update a hash to make this test pass.
const applied = {
  "manifest": "cf99ec6228a08269ad10fb4ac706902dc8d9e2d750b8217676100a0bc3b1bd50",
  "visitor": "03c98778987ea27a34b9c2c7e6a2267a1387caae9393c902e3cfea3405694ef5",
  "shaded-shallow": "3697566b9c46df660938107b800ec82cb6812345ce9c09ab87221fa037f4aa3d",
  "currents": "3fad27f6ef54a976fe48f46749086f19619389388e6631d0cd88236317d67d57",
  "particles": "646b35a4df902474a3df283a380e4385f60f67ee4e842bd30c27857b23b24eda",
  "energy-description": "ccabc9e71c4f7f05ccf418e1a725217c3a4b535fc682fc980908345c7bdb6d62",
  "sensing": "8e43bf2d20671e24b49f45f8ad543d5da29e1e7a5b69822db4b53d054cc5c26b",
  "violet-fleck": "87bea2581c25a246e78768778e438fa531f8e0f92f014537d7a10c99d3c402d0",
  "shelter": "7ae9dbede1064db640ba8fcb41e5aa174ebeed842a74721fe5d2f1124258c692",
};

it.each(Object.entries(applied))("keeps the bytes of %s.toml", (name, sha256) => {
  const bytes = readFileSync(new URL(`../../fixtures/${name}.toml`, import.meta.url));
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(sha256);
});
