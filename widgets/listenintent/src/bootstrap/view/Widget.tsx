import {WidgetRoot} from "../widget-root.tsx";
import {createRoot, hydrateRoot, type Root} from "react-dom/client";
import type {RuntimeWidgetOptions} from "@reactedge/public-api/WidgetOptions.ts";

const roots = new WeakMap<HTMLElement, Root>();

export function Widget(options: RuntimeWidgetOptions) {
    const {container, contract, bootstrap, runtime, hydrate = false} = options;
    const element = (
        <WidgetRoot hostElement={container} contract={contract} bootstrap={bootstrap} runtime={runtime} />
    );

    const existing = roots.get(container);
    if (existing) {
        existing.render(element);
        return;
    }

    const root = hydrate ? hydrateRoot(container, element) : createRoot(container);
    roots.set(container, root);
    if (!hydrate) root.render(element);
}

export function unmount(container: HTMLElement) {
    const root = roots.get(container);
    roots.delete(container);
    root?.unmount();
}
