import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv } from "node:process";

/**
 * Once widget-update.sh pushes main and v<version> together to the widget repo,
 * it copies the tagged lockfile to widgets/<widget>/ and calls this helper.
 * We set only the existing packages["widgets/<widget>"].version in the platform
 * root package-lock.json from the release argument. No dependencies are copied.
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
