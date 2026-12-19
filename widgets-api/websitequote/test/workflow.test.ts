import Stripe from "stripe";
import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {once} from "node:events";
import express from "express";
import {Projects} from "../src/store";
import {setupQuotes} from "../src/routes/quotes";
import {initial, validate, registration, Problem} from "../src/model";
import {checkout, confirm, stripeCheckout, type Payment} from "../src/payment";
import {build, prompt} from "../src/build";

const brief = {...initial, designPrompt: "Elegant serif type with narrow text columns", email: "client@example.com", purpose: "Gardening", problem: "Booking a gardener"};
const database = () => new Projects(mkdtempSync(join(tmpdir(), "quote-test-")));

test("hosting requires customer confirmation and registration, and rejects URLs and subdomains", async () => {
    const hosted = {...brief, hosting: true, domain: "example.com"};
    await assert.rejects(validate(hosted, async () => true));
    await assert.rejects(validate({...hosted, confirmed: true}, async () => false));
    assert.equal((await validate({...hosted, confirmed: true}, async () => true)).domain, "example.com");
    assert.equal(await registration("https://example.com"), false);
    assert.equal(await registration("shop.example.com"), false);
    await assert.rejects(validate({...brief, extras: ["usp","usp"]}));
    await assert.rejects(validate({...brief, status: "approved"}));
});

function gateway(id: string) {
    const session = {
        id: "cs_test", client_reference_id: id, amount_total: 3000, currency: "gbp",
        url: "https://checkout.stripe.com/example", status: "open", payment_status: "paid",
    } as const;
    const provider: Payment = {
        async create(project) {assert.equal(project.due, 3000); return session;},
        async retrieve() {return session;},
        verify() {throw new Problem("Bad signature");},
    };
    return {session, provider};
}

test("only a matching paid session can start an approved build once", async () => {
    const store = database();
    assert.throws(() => store.submit(brief, 1));
    const {project, token} = store.submit(brief, 3000);
    const {session, provider} = gateway(project.id);
    assert.throws(() => store.read(project.id, true));
    await assert.rejects(checkout(store, project, () => provider));
    store.transition(project.id, "pending", "approved", "reviewer");
    assert.equal(await checkout(store, project, () => provider), session.url);
    assert.equal(await checkout(store, project, () => provider), session.url);
    assert.throws(() => confirm(store, {...session, amount_total: 1}));
    assert.throws(() => confirm(store, {...session, currency: "usd"}));
    assert.throws(() => confirm(store, {...session, id: "wrong"}));
    assert.equal(confirm(store, {...session, payment_status: "unpaid"}), undefined);
    assert.equal(confirm(store, session), project.id);
    assert.equal(confirm(store, session), undefined);
    store.db.close();
    const restarted = new Projects(store.folder);
    assert.equal(restarted.read(token, true).status, "building");
    await build(restarted, project.id, async () => {throw new Error("offline");});
    assert.equal(restarted.read(token, true).status, "blocked");
    restarted.db.close();
});

test("builder escapes generated copy and stages selected ReactEdge widgets for human deployment", async () => {
    const store = database();
    const {project} = store.submit({...brief, extras: ["usp"]}, 3500);
    store.transition(project.id, "pending", "approved");
    store.transition(project.id, "approved", "building");
    await build(store, project.id, async input => {
        assert.equal(JSON.stringify(input).includes(brief.email), false);
        assert.equal(input.brief.designPrompt, brief.designPrompt);
        assert.match(input.brief.integrationPrompt, /Unique selling points/);
        assert.match(input.brief.integrationPrompt, /ReactEdge contract/);
        return {
            style: "editorial", headline: "<script>", introduction: "Welcome", action: "Contact us",
            sections: [
                {heading: "Our story", body: "A local business", widgetAfter: "usp"},
                {heading: "Services", body: "Gardening", widgetAfter: "usp"},
                {heading: "Visit", body: "By appointment", widgetAfter: "regionmap"},
            ],
        };
    });
    const read = (file: string) => readFileSync(join(store.folder, project.id, file), "utf8");
    assert.equal(store.read(project.id).status, "ready");
    assert.match(read("index.html"), /font-family:Georgia,serif/);
    assert.match(read("index.html"), /&lt;script&gt;/);
    assert.match(read("index.html"), /Our story.*<usp-widget data-load="eager">.*Services/s);
    assert.equal(read("index.html").match(/<usp-widget/g)?.length, 1);
    assert.doesNotMatch(read("index.html"), /regionmap-widget/);
    assert.deepEqual(Object.keys(JSON.parse(read("registry.json"))), ["usp"]);
    assert.ok(JSON.parse(read("contracts/usp/default.json")));
    store.db.close();
});

test("HTTP quote cannot self-approve, download without the secret or submit an unsigned webhook", async t => {
    const app = express();
    const store = database();
    setupQuotes(app, store, () => gateway("").provider);
    const server = app.listen(0, "127.0.0.1");
    t.after(() => {server.close(); store.db.close();});
    await once(server, "listening");
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const base = "http://127.0.0.1:" + address.port + "/websitequote/quotes";
    const post = {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({brief, total: 3000})};
    const response = await fetch(base, post);
    assert.equal(response.status, 201);
    const {token, project} = await response.json();
    assert.equal(project.status, "pending");
    assert.equal((await fetch(base + "/approve", post)).status, 404);
    assert.equal((await fetch(base + "/payment", post)).status, 400);
    assert.equal((await fetch(base + "/pdf")).status, 404);
    const pdf = await fetch(base + "/pdf", {headers: {Authorization: "Bearer " + token}});
    assert.equal(pdf.headers.get("content-type"), "application/pdf");
    assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");
});

test("Stripe SDK accepts a signed completion and rejects modified payment data", () => {
    const secret = "whsec_fixture";
    Object.assign(process.env, {
        STRIPE_SECRET_KEY: "sk_test_fixture", STRIPE_WEBHOOK_SECRET: secret,
        QUOTE_RETURN_URL: "https://example.org", BUILDER_URL: "https://example.org",
        BUILDER_TOKEN: "fixture", BUILDER_MODEL: "fixture",
    });
    const payment = stripeCheckout();
    const payload = JSON.stringify({type: "checkout.session.completed", data: {object: gateway("id").session}});
    const signature = new Stripe("sk_test_fixture").webhooks.generateTestHeaderString({payload, secret});
    assert.equal(payment.verify(Buffer.from(payload), signature)?.amount_total, 3000);
    assert.throws(() => payment.verify(Buffer.from(payload.replace("3000", "1000")), signature));
});

test("design prompts are trimmed and bounded", async () => {
    const saved = await validate({...brief, designPrompt: "  Fine lines and big headlines  "});
    assert.equal(saved.designPrompt, "Fine lines and big headlines");
    await assert.rejects(validate({...brief, designPrompt: "    "}));
    await assert.rejects(validate({...brief, designPrompt: "x".repeat(3001)}));
});

test("integration instructions come only from the selected widgets", async () => {
    const legacy = {...brief, integrationPrompt: "Include a contact form"};
    await assert.rejects(validate(legacy));
    assert.match(prompt(legacy).brief.integrationPrompt, /Keep the site static/);
    const instructions = prompt({...legacy, extras: ["banner", "regionmap"]}).brief.integrationPrompt;
    assert.match(instructions, /Promotional banner, Region map/);
    assert.doesNotMatch(instructions, /contact form/i);
});
