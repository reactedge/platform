import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { Widget } from "../dist/npm/index.js";
import { WidgetComponent } from "../dist/npm/ssr.js";
import contract from "../public/default.json" with { type: "json" };

const id = checkNpmPackage({ css: false });
assert.equal(typeof Widget, "function");

const productData = { sku: "sample", name: "Sample product" };
const runtime = {
    integrations: { magentoGraphql: { api: "https://example.test/graphql" } },
    context: { storeCode: "default", sku: productData.sku },
};
const props = { contract, runtime, bootstrap: { productData } };
const html = renderToStaticMarkup(createElement(WidgetComponent, props));
assert.ok(html.includes(`class="reactedge-${id}"`));
assert.ok(html.includes(contract.data.title));
