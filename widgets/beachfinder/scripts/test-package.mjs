import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { WidgetComponent } from "../dist/npm/ssr.js";

const id = checkNpmPackage({ css: false });
const contract = JSON.parse(readFileSync("public/default.json", "utf8"));
const html = renderToStaticMarkup(createElement(WidgetComponent, { contract }));
assert.ok(html.includes(`reactedge-${id}`));
assert.ok(html.includes("Find a beach near you"));
assert.ok(html.includes(contract.data.description));
assert.match(html, /disabled=""/);
assert.match(html, /Find beaches/);
const custom = { data: { title: "Coast & sea" } };
const preview = renderToStaticMarkup(createElement(WidgetComponent, { contract: custom }));
assert.match(preview, /Coast &amp; sea/);
assert.ok(!preview.includes(contract.data.description));
