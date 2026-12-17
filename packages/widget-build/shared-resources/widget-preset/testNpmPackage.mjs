import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

export function checkNpmPackage({ css }) {
  const pkg = JSON.parse(readFileSync("dist/npm/package.json", "utf8"));
  const source = JSON.parse(readFileSync("package.json", "utf8"));
  const id = source.name.replace(/^widget-/, "");
  assert.equal(pkg.name, "@reactedge/" + id);
  assert.equal(pkg.version, source.version);
  assert.deepEqual(pkg.peerDependencies, source.peerDependencies);
  assert.equal(pkg.publishConfig.access, "public");
  assert.deepEqual(pkg.exports["."], { types: "./index.d.ts", default: "./index.js" });
  assert.deepEqual(pkg.exports["./ssr"], { types: "./ssr.d.ts", default: "./ssr.js" });
  const expected = ["README.md", "index.d.ts", "index.js", "package.json", "ssr.d.ts", "ssr.js"];
  if (css) expected.push(source.name + ".css");
  assert.equal(pkg.exports["./styles.css"], css ? "./" + source.name + ".css" : undefined);
  const [pack] = JSON.parse(execFileSync(process.execPath, [
    process.env.npm_execpath, "pack", "./dist/npm", "--dry-run", "--json", "--ignore-scripts",
  ], { encoding: "utf8" }));
  assert.deepEqual(pack.files.map(file => file.path).sort(), expected.sort());
  return id;
}
