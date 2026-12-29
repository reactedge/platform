export interface WidgetOptions {
    container: HTMLElement;
    contract: unknown;
    bootstrap: unknown;
    runtime: unknown;
    hydrate?: boolean;
}

export declare function Widget(options: WidgetOptions): void;
export declare function unmount(container: HTMLElement): void;
