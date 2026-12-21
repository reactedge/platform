import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const json = async path => JSON.parse(await readFile(path, "utf8"));

async function verifyClient(out, id, version, css) {
  const manifest = await json(resolve(out, `widget-${id}.manifest.json`));
  const js = await readFile(resolve(out, "index.js"));
  const hash = "sha256-" + createHash("sha256").update(js).digest("base64");
  if (manifest.widget !== id || manifest.version !== version ||
      manifest.filename !== "index.js" || manifest.hash !== hash || !js.length) {
    throw new Error(`Invalid ${id} client entry or release manifest`);
  }
  if (manifest.cssFilename !== css || (css && !(await readFile(resolve(out, css))).length)) {
    throw new Error(`Unexpected or empty stylesheet for ${id}`);
  }
}

async function buildPreview(build, out) {
  // A second library build keeps browser-only mounting code out of the preview.
  await build({
    configFile: false,
    resolve: { alias: { "@reactedge": resolve(import.meta.dirname, "..") } },
    publicDir: false,
    build: {
      outDir: out,
      emptyOutDir: false,
      lib: { entry: "api/ssr.tsx", formats: ["es"], fileName: () => "ssr.js" },
      rollupOptions: { external: ["react", "react/jsx-runtime"] },
    },
  });
}

function packageMetadata(pkg, id, css, preview) {
  const files = ["index.js", "index.d.ts"];
  const exports = { ".": { types: "./index.d.ts", default: "./index.js" } };
  if (preview) {
    files.push("ssr.js", "ssr.d.ts");
    exports["./ssr"] = { types: "./ssr.d.ts", default: "./ssr.js" };
  }
  if (css) {
    files.push(css);
    exports["./styles.css"] = "./" + css;
  }
  return {
    name: "@reactedge/" + id,
    version: pkg.version,
    description: pkg.description ?? "ReactEdge " + id + " widget",
    repository: { type: "git", url: `git+https://github.com/reactedge/${pkg.name}.git` },
    type: "module",
    files,
    exports,
    publishConfig: { access: "public" },
    peerDependencies: pkg.peerDependencies,
  };
}

// Run from the widget root with its own Vite installation.
export async function buildNpmPackage(build) {
  const pkg = await json("package.json");
  const id = /^widget-([a-z0-9][a-z0-9-]*)$/.exec(pkg.name)?.[1];
  if (!id) throw new Error("Expected a widget-<id> source package");
  const out = resolve("dist/npm");
  const preview = existsSync("api/ssr.tsx");
  if (preview !== existsSync("api/types/ssr.d.ts")) {
    throw new Error("Provide both api/ssr.tsx and api/types/ssr.d.ts for the preview");
  }
  const css = existsSync("src/styles/widget.css") ? pkg.name + ".css" : undefined;
  await build({
    configFile: "vite.npm.config.ts",
    publicDir: false,
    build: { outDir: out, emptyOutDir: true },
  });
  await verifyClient(out, id, pkg.version, css);
  if (preview) await buildPreview(build, out);
  const metadata = packageMetadata(pkg, id, css, preview);
  for (const name of metadata.files.filter(file => file.endsWith(".d.ts"))) {
    await copyFile(resolve("api", "types", name), resolve(out, name));
  }
  await copyFile("scripts/npm-readme.md", resolve(out, "README.md"));
  await writeFile(resolve(out, "package.json"), JSON.stringify(metadata, null, 2) + "\n");
}
