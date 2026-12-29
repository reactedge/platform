import "../src/styles/widget.css";
import { WIDGET_ID } from "../src/bootstrap/config/Config.ts";

import type { WidgetApi } from "@reactedge/public-api/widget";
import type {ReactEdgeRuntimeConfig} from "@reactedge/public-api/runtime.ts";

import {ElementHostProvider} from "@reactedge/framework/host.ts";
import {Widget, unmount} from "../src/bootstrap/view/Widget.tsx";

const mount = (
    el: HTMLElement,
    contract: unknown,
    bootstrap: unknown,
    runtime: ReactEdgeRuntimeConfig
) => {
    const hostProvider = new ElementHostProvider(WIDGET_ID);
    Widget({container: hostProvider.getMountedHost(el), contract, bootstrap, runtime});
};

const api: WidgetApi & {unmount: typeof unmount} = {
    mount,
    unmount,
};

if (typeof window !== "undefined") {
    window[`ReactEdge_${WIDGET_ID}`] = api;
}

export { mount, unmount };
