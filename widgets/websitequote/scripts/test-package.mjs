import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {checkNpmPackage} from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import {WidgetComponent} from "../dist/npm/ssr.js";
import contract from "../public/default.json" with {type: "json"};

const id = checkNpmPackage({css: true});
const html = renderToString(createElement(WidgetComponent, {contract}));
assert.ok(html.includes("reactedge-" + id));
assert.ok(html.includes(contract.data.title));
assert.ok(html.includes("£30"));
