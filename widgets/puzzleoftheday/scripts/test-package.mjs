import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { Widget } from "../dist/npm/index.js";
import { WidgetComponent } from "../dist/npm/ssr.js";
import contract from "../public/default.json" with { type: "json" };

const id = checkNpmPackage({ css: true });
assert.equal(typeof Widget, "function");

const html = renderToStaticMarkup(createElement(WidgetComponent, { contract }));
assert.ok(html.includes(`class="reactedge-${id}"`));
assert.ok(html.includes(contract.data.title));

const translations = { [contract.data.title]: "Jeu du jour" };
const preview = renderToStaticMarkup(createElement(WidgetComponent, { contract: { ...contract, translations } }));
assert.match(preview, /Jeu du jour/);
assert.match(preview, /What does it mean\?/);
assert.match(preview, /To get all dressed up/);
assert.match(preview, /To arrive late/);
assert.match(preview, /To make a toast/);
const css = readFileSync("dist/npm/widget-puzzleoftheday.css", "utf8");
assert.ok(css.includes("data:image/png;base64,"));
assert.ok(css.includes("data:image/svg+xml"));
