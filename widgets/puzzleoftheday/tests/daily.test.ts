import test from "node:test";
import assert from "node:assert/strict";
import contract from "../public/default.json" with {type: "json"};
import {readPreviewConfig, readWidgetConfig} from "../src/bootstrap/config/Config.ts";
import {renderHtml} from "../src/bootstrap/ssr/render.tsx";

test("Browser and preview use the same validated contract without a runtime", () => {
    for (const read of [readPreviewConfig, readWidgetConfig]) {
        const config = read(contract);
        assert.ok(Object.isFrozen(config));
        assert.deepEqual(config, {data: contract.data});
        assert.throws(() => read({data: {title: " "}}));
    }
});

test("SSR renders the localised idiom poster and all three choices", () => {
    const html = renderHtml({...contract, translations: {[contract.data.title]: "<Jeu du jour>"}});
    assert.match(html, /class="reactedge-puzzleoftheday"/);
    assert.match(html, /&lt;Jeu du jour&gt;/);
    assert.match(html, /Se mettre sur son/);
    assert.match(html, /trente-et-un/);
    assert.match(html, /What does it mean\?/);
    assert.equal(html.match(/<button /g)?.length, 3);
    assert.match(html, /Reply with A, B or C/);
    assert.doesNotMatch(html, /data-result/);
});
