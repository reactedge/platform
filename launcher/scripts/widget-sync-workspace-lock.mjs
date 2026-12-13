import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv } from "node:process";

/**
 * After a successful widget push, update only packages["widgets/<widget>"].version
 * in the platform's package-lock.json. Leave missing files, missing entries and
 * matching versions untouched. widget-update.sh handles the standalone lock.
 *
 * Run from the platform root with a temporary local Git remote and no GitHub writes
 *   node --import tsx --test launcher/scripts/widget-update.test.ts
 * Check that a release matches its tag and preserves other workspace versions,
 * a rejected push preserves local files, and missing or current entries cause no write.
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
