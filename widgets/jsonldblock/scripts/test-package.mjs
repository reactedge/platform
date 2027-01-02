import process from "node:process";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/testNpmPackage.mjs";
import { Widget } from "../dist/npm/index.js";
import { WidgetComponent, WebsiteJsonLd } from "../dist/npm/ssr.js";
import contract from "../public/default.json" with { type: "json" };
import organization from "../public/organization.json" with { type: "json" };
import homepage from "../public/page-home.json" with { type: "json" };
import contact from "../public/page-contact.json" with { type: "json" };
import privacy from "../public/page-privacy.json" with { type: "json" };
import website from "../examples/website.json" with { type: "json" };

checkNpmPackage({ css: true });
assert.equal(typeof Widget, "function");

const render = (component, props) => renderToStaticMarkup(createElement(component, props));
const html = render(WidgetComponent, { contract });
const source = execFileSync(process.execPath, ["--import", "tsx", "tests/render.ts"], {
    encoding: "utf8", env: { ...process.env, TSX_TSCONFIG_PATH: "tsconfig.app.json" },
});
assert.equal(html, source);
assert.equal(html, render(WebsiteJsonLd, { contract: website, siteUrl: contract.data.siteUrl }));
assert.equal(html, render(WidgetComponent, { contract, bootstrap: { published: { html: "<b>ignored</b>" } } }));
const renderWebsite = (contract, siteUrl = "https://florist.reactedge.net") =>
    renderToStaticMarkup(createElement(WebsiteJsonLd, { contract, siteUrl }));
const readWebsite = contract => {
    const markup = renderWebsite(contract);
    const match = markup.match(/^<script type="application\/ld\+json">([^<]+)<\/script>$/);
    assert.ok(match, "Expected exactly one JSON-LD script without a visible wrapper");
    return JSON.parse(match[1]);
};
const block = website.data.structured;
assert.deepEqual(readWebsite(website), {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://florist.reactedge.net/#website",
    url: "https://florist.reactedge.net/",
    ...block.initialContent,
});
for (const url of ["javascript:alert(1)", "https://user@example.com", "https://example.com/contact"]) {
    assert.throws(() => renderWebsite(website, url));
}
block.initialContent.name = "</script><script>alert(1)</script>";
assert.equal(readWebsite(website).name, block.initialContent.name);
block.initialContent.name = " ";
assert.throws(() => renderWebsite(website));
block.initialContent.name = "Example";
block.templateId = "story";
assert.throws(() => renderWebsite(website));
block.templateId = "website";
block.fields.push({ key: "url", label: "Override", type: "text" });
block.initialContent.url = "https://other.example";
assert.throws(() => renderWebsite(website));

for (const fixture of [organization, homepage, contact, privacy]) {
    const { blockId } = fixture.data.structured;
    const markup = render(WidgetComponent, { contract: fixture });
    assert.equal(markup, execFileSync(process.execPath, ["--import", "tsx", "tests/render.ts", blockId], {
        encoding: "utf8", env: { ...process.env, TSX_TSCONFIG_PATH: "tsconfig.app.json" },
    }));
    assert.throws(() => renderWebsite(fixture));
}
