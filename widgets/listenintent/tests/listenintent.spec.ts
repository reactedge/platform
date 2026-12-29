import {expect, test, type Locator, type Page} from "@playwright/test";
import contract from "../public/default.json" with {type: "json"};

const service = "https://example.test/practice";
const endpoint = service + "/v1/listenintent/evaluate";
const evaluation = {
    accepted: true,
    painPoints: ["Des horaires imprévisibles"],
    feedback: "Vous avez repéré le manque de visibilité."
};
const description = "Camille ne peut pas organiser ses journées.";
const question = "Comment ces changements vous affectent-ils ?";

test.beforeEach(async ({page}) => {
    await page.route("**/reactedge-runtime.json*", route => route.fulfill({
        json: {integrations: {listenintentApi: {baseUrl: service + "/"}}}
    }));
    await page.route(endpoint, route => route.fulfill({json: evaluation}));
});

async function open(page: Page) {
    await page.goto("/?reactedge_debug=eager");
    const root = page.locator("listenintent-widget");
    return {
        root,
        story: root.locator("blockquote"),
        beginner: root.getByRole("radio", {name: "Débutant"}),
        intermediate: root.getByRole("radio", {name: "Intermédiaire"}),
        advanced: root.getByRole("radio", {name: "Avancé"}),
        choices: root.getByRole("group", {name: /principale difficulté/}).getByRole("radio"),
        input: root.getByRole("textbox"),
        submit: root.getByRole("button", {name: "Analyser ma réponse"}),
        next: root.getByRole("button", {name: "Autre histoire"})
    };
}

test("Read a short first-person story in French.", async ({page}) => {
    const {root, story} = await open(page);
    await expect(root.getByRole("heading", {name: "Écoute active"})).toBeVisible();
    await expect(story).toContainText(/je |j’/i);
    const lines = (await story.innerText()).split(/\n+/).filter(Boolean);
    expect(lines.length).toBeGreaterThanOrEqual(3);
    expect(lines.length).toBeLessThanOrEqual(5);
});

test("At beginner level, choose the main difficulty from three options.", async ({page}) => {
    const {beginner, choices, submit, story} = await open(page);
    await expect(beginner).toBeChecked();
    await expect(choices).toHaveCount(3);
    await expect(submit).toBeDisabled();
    const selected = choices.nth(1);
    await selected.check();
    const request = page.waitForRequest(endpoint);
    await submit.click();
    const payload = (await request).postDataJSON();
    expect(payload.level).toBe("beginner");
    expect(await selected.evaluate(el => el.closest("label")?.textContent)).toContain(payload.answer);
    expect(payload.story.split("\n")).toEqual((await story.innerText()).split(/\n+/));
});

test("At intermediate level, describe the main difficulties in your own words.", async ({page}) => {
    const {intermediate, choices, input, submit} = await open(page);
    await intermediate.check();
    await expect(choices).toHaveCount(0);
    await input.fill("   ");
    await expect(submit).toBeDisabled();
    await input.fill(description);
    const request = page.waitForRequest(endpoint);
    await submit.click();
    expect((await request).postDataJSON()).toMatchObject({level: "intermediate", answer: description});
});

test("At advanced level, explore a difficulty with an open question without suggesting a solution.", async ({page}) => {
    const {advanced, root, input, submit} = await open(page);
    await advanced.check();
    await expect(root).toContainText(/question ouverte/i);
    await expect(root).toContainText(/solution/i);
    await input.fill(question);
    const request = page.waitForRequest(endpoint);
    await submit.click();
    expect((await request).postDataJSON()).toMatchObject({level: "advanced", answer: question});
    await expect(root).toContainText("Bien vu");
});

test("Changing level clears the answer and feedback while keeping the story.", async ({page}) => {
    const {story, intermediate, advanced, input, submit, root} = await open(page);
    await intermediate.check();
    const original = await story.innerText();
    await input.fill(description);
    await submit.click();
    await expect(root).toContainText(evaluation.feedback);
    await advanced.check();
    await expect(input).toHaveValue("");
    await expect(root).not.toContainText(evaluation.feedback);
    expect(await story.innerText()).toBe(original);
});

test("Switch stories to start a fresh exercise at the same level.", async ({page}) => {
    const {story, advanced, input, next} = await open(page);
    await advanced.check();
    const first = await story.innerText();
    await input.fill(question);
    await next.click();
    await expect(advanced).toBeChecked();
    await expect(input).toHaveValue("");
    expect(await story.innerText()).not.toBe(first);
});

test("See a pending state while the service evaluates the story and answer together.", async ({page}) => {
    let finish!: () => void;
    const pending = new Promise<void>(resolve => { finish = resolve; });
    await page.route(endpoint, async route => {
        await pending;
        await route.fulfill({json: evaluation});
    });
    const {choices, submit, root} = await open(page);
    await choices.first().check();
    await submit.click();
    try {
        await expect(root.getByRole("button", {name: /Analyse en cours/})).toBeDisabled();
    } finally {
        finish();
    }
    await expect(root).toContainText(evaluation.feedback);
});

test("Review the difficulties and feedback returned by the service and revise the answer.", async ({page}) => {
    await page.route(endpoint, route => route.fulfill({
        json: {...evaluation, accepted: false, feedback: "Explorez ce qui lui pèse."}
    }), {times: 1});
    const {advanced, input, submit, root} = await open(page);
    await advanced.check();
    await input.fill("Demandez un planning fixe.");
    await submit.click();
    await expect(root).toContainText("À approfondir");
    await expect(root).toContainText("Explorez ce qui lui pèse.");
    await expect(root).toContainText(evaluation.painPoints[0]!);
    await input.fill(question);
    await submit.click();
    await expect(root).toContainText(evaluation.feedback);
});

test("Retry a failed evaluation without losing the answer.", async ({page}) => {
    await page.route(endpoint, route => route.fulfill({status: 503}), {times: 1});
    const {intermediate, input, submit, root} = await open(page);
    await intermediate.check();
    await input.fill(description);
    await submit.click();
    await expect(root.getByRole("alert")).toBeVisible();
    await expect(input).toHaveValue(description);
    await root.getByRole("button", {name: "Réessayer"}).click();
    await expect(root).toContainText(evaluation.feedback);
});

test("See an error if required runtime configuration is missing.", async ({page}) => {
    await page.route("**/reactedge-runtime.json*", route => route.fulfill({json: {integrations: {}}}));
    const requests: string[] = [];
    page.on("request", req => { if (req.url().includes("/v1/listenintent")) requests.push(req.url()); });
    const {root, submit} = await open(page);
    await expect(root.getByRole("alert")).toBeVisible();
    await expect(submit).toHaveCount(0);
    expect(requests).toEqual([]);
});

test("Use the exercise with a keyboard and on narrow screens.", async ({page}) => {
    await page.setViewportSize({width: 320, height: 720});
    const {beginner, intermediate, input, submit, root} = await open(page);
    await beginner.press("ArrowRight");
    await expect(intermediate).toBeChecked();
    await input.pressSequentially(description);
    await submit.press("Enter");
    await expect(root).toContainText(evaluation.feedback);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("Read translated interface labels with French fallback.", async ({page}) => {
    const translations = {"Analyser ma réponse": "Review my answer", "Bien vu !": "Well spotted!"};
    await page.route("**/default.json*", route => route.fulfill({json: {...contract, translations}}));
    const {root, intermediate, input} = await open(page);
    await intermediate.check();
    await input.fill(description);
    const request = page.waitForRequest(endpoint);
    await root.getByRole("button", {name: "Review my answer"}).click();
    await expect(root).toContainText("Well spotted!");
    expect((await request).postDataJSON()).toMatchObject({level: "intermediate", answer: description});
});

type VisibilitySignal = "game-seen" | "game-hidden";
type Entry = "runtime" | "package";

interface RuntimeApi {
    mount(host: HTMLElement, config: unknown, bootstrap: undefined, runtime: unknown): void;
    unmount(host: HTMLElement): void;
}

async function renderHost(host: Locator, entry: Entry, title: string | null) {
    await host.evaluate(async (container, options) => {
        if (!(container instanceof HTMLElement)) throw new Error("Missing host");
        const {entry, title, contract, service} = options;
        const config = {...contract, data: {title}};
        const runtime = {integrations: {listenintentApi: {baseUrl: service}}};
        if (entry === "package") {
            const path = "/api/package.ts";
            const api = await import(path);
            if (title === null) api.unmount(container);
            else api.Widget({container, contract: config, bootstrap: undefined, runtime});
        } else {
            const api = (window as typeof window & {ReactEdge_listenintent: RuntimeApi}).ReactEdge_listenintent;
            if (title === null) api.unmount(container);
            else api.mount(container, config, undefined, runtime);
        }
    }, {entry, title, contract, service});
    if (title === null) await expect(host).toBeEmpty();
    else await expect(host.getByRole("heading", {name: title, exact: true})).toBeVisible();
}

async function checkActivity(root: Locator, signal: VisibilitySignal, instance: string | null) {
    const activities = await root.evaluate((host, type) => {
        const records: unknown[] = [];
        const record = (event: Event) => records.push((event as CustomEvent<unknown>).detail);
        window.addEventListener("reactedge:activity", record);
        host.querySelector("blockquote")?.dispatchEvent(new CustomEvent(type, {bubbles: true}));
        const descendantCount = records.length;
        host.dispatchEvent(new CustomEvent(type));
        window.removeEventListener("reactedge:activity", record);
        return {descendantCount, records};
    }, signal);
    expect(activities.descendantCount).toBe(0);
    expect(activities.records).toEqual(instance === null ? [] : [expect.objectContaining({
        widget: "listenintent", instance, phase: "visibility", message: signal
    })]);
}

async function expectVisibilityActivity(page: Page, signal: VisibilitySignal) {
    const {root, story} = await open(page);
    await expect(story).toBeVisible();
    const primaryInstance = await root.getAttribute("data-instance") ?? "listenintent";
    await checkActivity(root, signal, primaryInstance);
    const {project, config} = test.info();
    if (project.name !== "local" && !config.configFile?.endsWith("playwright.dev.config.ts")) return;

    for (const entry of ["runtime", "package"] as const) {
        await test.step(`Verify ${entry} mount, update, unmount and remount`, async () => {
            await page.evaluate(instance => {
                const host = document.createElement("section");
                host.dataset.instance = instance;
                document.body.append(host);
            }, entry);
            const other = page.locator(`[data-instance="${entry}"]`);
            await renderHost(other, entry, "Première écoute");
            await checkActivity(other, signal, entry);
            await renderHost(other, entry, "Deuxième écoute");
            await checkActivity(other, signal, entry);
            await checkActivity(root, signal, primaryInstance);
            await renderHost(other, entry, null);
            await renderHost(other, entry, null);
            await checkActivity(other, signal, null);
            await checkActivity(root, signal, primaryInstance);
            await renderHost(other, entry, "Nouvelle écoute");
            await checkActivity(other, signal, entry);
            await renderHost(other, entry, null);
        });
    }
}

test("Record an activity when the host notifies the widget that the game has been revealed.", async ({page}) => {
    await test.step("records activity when game-seen is received", () => expectVisibilityActivity(page, "game-seen"));
});

test("Record an activity when the host notifies the widget that the game has been hidden.", async ({page}) => {
    await test.step("records activity when game-hidden is received", () => expectVisibilityActivity(page, "game-hidden"));
});
