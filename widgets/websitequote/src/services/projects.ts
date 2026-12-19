import type {Brief, ProjectRecord} from "../domain/quote";

const endpoint = "/websitequote/quotes";
export const storageKey = "reactedge.websitequote.active";

async function request(path: string, token: string, body?: object) {
    const response = await fetch(endpoint + path, {
        method: body ? "POST" : "GET",
        headers: {"Content-Type": "application/json", Authorization: "Bearer " + token},
        body: body ? JSON.stringify(body) : null,
        cache: "no-store",
    });
    if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw new Error(problem.error || "Could not reach the quote service.");
    }
    return response;
}

export async function submit(brief: Brief, total: number): Promise<{project: ProjectRecord; token: string}> {
    return (await request("", "", {brief, total})).json();
}

export async function refresh(token: string): Promise<ProjectRecord> {
    return (await request("", token)).json();
}

export async function pay(token: string) {
    const {url} = await (await request("/checkout", token, {})).json();
    if (new URL(url).origin !== "https://checkout.stripe.com") throw new Error("Invalid checkout address.");
    window.location.assign(url);
}

export async function download(token: string, id: string) {
    const response = await request("/pdf", token);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await response.blob());
    link.download = "website-" + id + ".pdf";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
