import type { WidgetActivity } from '@reactedge/framework/activity';
import { parseConfig, type SchemaWidgetConfig } from './ConfigSchema.ts';
import { parseRuntimeConfig, type SchemaRuntimeConfig } from './ConfigSchemaRuntime.ts';

export interface WidgetConfig {
    readonly data: SchemaWidgetConfig['data'];
    readonly game: {
        cardsPerGame: number;
        revealAfterSeconds: number | null;
    };
    readonly integrations: {
        vocabularytrainerApi: { baseUrl: string };
    };
}

export const WIDGET_ID = 'vocabularytrainer';

export function readWidgetConfig(
    contract: unknown,
    runtime: unknown,
    activity?: WidgetActivity,
): WidgetConfig {
    try {
        const resolved = resolveConfig(
            parseConfig(contract),
            parseRuntimeConfig(runtime),
        );
        activity?.log('bootstrap', 'Config resolved', resolved);
        return Object.freeze(resolved);
    } catch (error) {
        activity?.log(
            'bootstrap',
            'Invalid widget contract',
            error instanceof Error ? error.message : error,
            'error',
        );
        throw error;
    }
}

export function resolveConfig(
    widget: SchemaWidgetConfig,
    runtime: SchemaRuntimeConfig,
): WidgetConfig {
    return {
        data: widget.data,
        game: widget.game,
        integrations: runtime.integrations,
    };
}
