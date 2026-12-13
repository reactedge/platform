import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argv } from "node:process";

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
