import { renderHtml } from "../src/bootstrap/ssr/render.tsx";
import contract from "../public/default.json" with { type: "json" };

globalThis.fetch = () => { throw new Error("Contract-only SSR must not fetch CMS data."); };
process.stdout.write(renderHtml(contract));
