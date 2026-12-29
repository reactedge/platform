import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { Widget, unmount } from "../dist/npm/index.js";
import { WidgetComponent } from "../dist/npm/ssr.js";
import contract from "../public/default.json" with { type: "json" };

const id = checkNpmPackage({ css: true });
assert.equal(typeof Widget, "function");
assert.equal(typeof unmount, "function");

const translations = { "Débutant": "Beginner" };
const html = renderToStaticMarkup(createElement(WidgetComponent, { contract: { ...contract, translations } }));
assert.ok(html.includes(`class="reactedge-${id}"`));
assert.ok(html.includes(contract.data.title));
assert.ok(html.includes("Beginner"));
assert.ok(html.includes("Intermédiaire"));
assert.ok(html.includes("Le planning de Camille"));
