export type SsrStrategy = 'static' | 'dynamic' | 'disabled';

export interface WidgetSsrConfig {
    strategy: SsrStrategy;
    variants?: SsrVariant[];
}

export type SsrVariant =
    | 'desktop'
    | 'mobile'
    | 'tablet';

export type SsrViewMap =
    Partial<Record<SsrVariant, string>>;