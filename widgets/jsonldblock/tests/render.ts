import { renderHtml } from "../src/bootstrap/ssr/render.tsx";
import contract from "../public/default.json" with { type: "json" };
import organization from "../public/organization.json" with { type: "json" };
import homepage from "../public/page-home.json" with { type: "json" };
import contact from "../public/page-contact.json" with { type: "json" };
import privacy from "../public/page-privacy.json" with { type: "json" };

globalThis.fetch = () => { throw new Error("Contract-only SSR must not fetch CMS data."); };
const contracts = new Map<string, unknown>([
    ["default", contract], ["organization", organization], ["page-home", homepage], ["page-contact", contact],
    ["page-privacy", privacy],
]);
process.stdout.write(renderHtml(contracts.get(process.argv[2] ?? "default")));
