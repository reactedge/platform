import { renderToStaticMarkup } from "react-dom/server";
import { WidgetComponent } from "./WidgetComponent.tsx";

export function renderHtml(config: unknown): string {
    return renderToStaticMarkup(<WidgetComponent contract={config} />);
}

export { buildBootstrap, loadRuntime } from "./bootstrap.ts";
