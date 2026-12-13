import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv } from "node:process";

/**
 * `mise run widget-update -- sellerfinder 0.0.2` builds the widget lock outside
 * the npm workspace. Copying it to widgets/sellerfinder/package-lock.json leaves
 * the platform root package-lock.json recording the old version (e.g. 0.0.1).
 * After pushing main and the tag, launcher/scripts/widget-update.sh calls this
 * helper to set only the root lock's existing packages["widgets/<widget>"].version
 * to the release version. Each lock keeps its own dependency tree.
 *
 * Run offline from the platform root using the test's temporary Git remote
 *   node --import tsx --test launcher/scripts/widget-update.test.ts
 * Checks local files against the tag, rejected pushes and missing or current entries.
 */
const [, , root, widget, version] = argv;
const path = join(root, "package-lock.json");
if (existsSync(path)) {
  const lock = JSON.parse(readFileSync(path, "utf8"));
  const entry = lock.packages?.[`widgets/${widget}`];
  if (entry && entry.version !== version) {
    entry.version = version;
    writeFileSync(path, `${JSON.stringify(lock, null, 2)}\n`);
  }
}
