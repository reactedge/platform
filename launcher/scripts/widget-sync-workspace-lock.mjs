import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv } from "node:process";

/**
 * `mise run widget-update -- sellerfinder 0.0.2` builds the widget lock outside
 * the npm workspace. Copying it to widgets/sellerfinder/package-lock.json leaves
 * the platform root package-lock.json recording the old version (e.g. 0.0.1).
 * After pushing main and the tag, launcher/scripts/widget-update.sh calls this
 * helper on the local platform and a clean clone of origin/main. Only the existing
 * packages["widgets/<widget>"].version changes. The script pushes the clone's
 * change to chore/widget-lock/<widget>/v<version> for review.
 *
 * Run offline from the platform root using the test's temporary Git remotes
 *   node --import tsx --test launcher/scripts/widget-update.test.ts
 * Checks local files against the tag, rejected pushes and missing or current entries.
 */
const [, , root, widget, version] = argv;
const key = `widgets/${widget}`;
const path = join(root, "package-lock.json");

if (root === "--check" || root === "--check-widget") {
  const file = JSON.parse(readFileSync(0, "utf8"));
  const actual = root === "--check" ? file.packages?.[key]?.version : file.version;
  if (actual !== version) {
    throw new Error(`Expected ${key} at ${version}, found ${actual}. Refusing to overwrite an existing version.`);
  }
} else if (existsSync(path)) {
  const lock = JSON.parse(readFileSync(path, "utf8"));
  const entry = lock.packages?.[key];
  if (entry && entry.version !== version) {
    entry.version = version;
    writeFileSync(path, `${JSON.stringify(lock, null, 2)}\n`);
  }
}
