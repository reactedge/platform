import assert from "node:assert/strict";
import test from "node:test";
import {createAnalytics} from "./runtime/src/activity/Model/Analytics.ts";
import {createObservability} from "./runtime/src/activity/Model/Observability.ts";

const base = "https://example.test";

test("a catalogue search can correlate requests without operation IDs", t => {
    const events: string[] = [];
    t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
        events.push(JSON.parse(String(init.body)).event);
        return new Response();
    });
    const search = createObservability("/events");
    assert.equal(search.prepareRequest("/search", base), "/search");
    search.visit();
    search.complete();
    const url = new URL(search.prepareRequest("/search?q=books", base));
    assert.deepEqual([...url.searchParams.keys()], ["q", "correlationId"]);
    assert.ok(url.searchParams.get("correlationId"));
    search.complete();
    assert.deepEqual(events, ["feature-seen", "feature-complete"]);
});

test("retries keep the search ID until a new search starts", t => {
    t.mock.method(globalThis, "fetch", async () => new Response());
    const search = createObservability("/events", "searchId");
    search.visit();
    const request = () => new URL(search.prepareRequest("/search", base)).searchParams;
    const first = request();
    assert.ok(first.get("searchId"));
    search.failed();
    assert.equal(request().toString(), first.toString());
    search.complete();
    search.resetOperation();
    const next = request();
    assert.notEqual(next.get("searchId"), first.get("searchId"));
    assert.equal(next.get("correlationId"), first.get("correlationId"));
});

test("analytics gates each instance and deduplicates each event separately", t => {
    const dataLayer: unknown[] = [];
    Object.defineProperty(globalThis, "window", {value: {dataLayer}, configurable: true});
    t.after(() => { Reflect.deleteProperty(globalThis, "window"); });
    for (const widget of ["catalogue", "map"]) {
        const analytics = createAnalytics(true, {widget});
        analytics.publishOnce("open");
        analytics.publish("before-visit");
        analytics.visit();
        analytics.publishOnce("open");
        analytics.publishOnce("open");
        analytics.publishOnce("search");
    }
    const disabled = createAnalytics(false, {});
    disabled.visit();
    disabled.publish("open");
    assert.deepEqual(dataLayer, [
        {widget: "catalogue", event: "open"},
        {widget: "catalogue", event: "search"},
        {widget: "map", event: "open"},
        {widget: "map", event: "search"},
    ]);
});
