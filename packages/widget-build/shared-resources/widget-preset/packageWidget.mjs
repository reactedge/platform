import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { buildNpmPackage } from "./buildNpmPackage.mjs";

// Resolve Vite from the invoking widget, including non-hoisted installations.
const requireFromWidget = createRequire(resolve("package.json"));
const { build } = await import(pathToFileURL(requireFromWidget.resolve("vite")).href);
await buildNpmPackage(build);
