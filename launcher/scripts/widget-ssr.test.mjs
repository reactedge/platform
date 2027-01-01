import assert from "node:assert/strict";
import {test} from "node:test";
import {compareSSR} from "./widget-ssr.mjs";

const form = () => "<form><button>Send</button></form>";

test("accepts matching markup from async and synchronous renderers", async () => {
    assert.equal(await compareSSR(async () => form(), form), form());
});

test("rejects empty wrappers, comments and scripts", async () => {
    const empty = () => "<div><!-- placeholder --><script>start()</script></div>";
    await assert.rejects(compareSSR(empty, form), /renderHtml: no visible content/);
    await assert.rejects(compareSSR(form, empty), /WidgetComponent: no visible content/);
});

test("identifies which renderer requires runtime data", async () => {
    const fail = () => { throw new Error("missing runtime"); };
    await assert.rejects(compareSSR(fail, form), /renderHtml: missing runtime/);
    await assert.rejects(compareSSR(form, fail), /WidgetComponent: missing runtime/);
});

test("fails if the two entries show different contract values", async () => {
    const translated = () => form().replace("Send", "Envoyer");
    await assert.rejects(compareSSR(form, translated), /different HTML/);
});

test("accepts a single Schema.org JSON-LD document and compares both renderers", async () => {
    const script = () => '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite"}</script>';
    assert.equal(await compareSSR(script, script), script());
    await assert.rejects(compareSSR(script, form), /different HTML/);
});

test("rejects malformed, empty or mixed script output", async () => {
    for (const body of ["invalid", "{}", "null", '{"@type":"WebSite"}', '</script><script>alert(1)']) {
        const script = () => `<script type="application/ld+json">${body}</script>`;
        await assert.rejects(compareSSR(script, script), /no visible content/);
    }
});
