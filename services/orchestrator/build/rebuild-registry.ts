/**
 * Entry point. Orchestrates the rebuild process. Knows the overall workflow but performs no business logic itself.
 */

import { saveSelection } from "../deployment/build-registry.ts";
import type { Report } from "../deployment/report.ts";
import { RegistryResolver } from "../deployment/RegistryResolver.ts";
import { WidgetProcessor } from "./widget-processor.ts";
import type { BuildWidgetRegistry } from "@reactedge/framework/contracts/buiild/BuildWidgetRegistry.ts";

export class RegistryRebuilder {
    private readonly registryResolver = new RegistryResolver();
    private readonly widgetProcessor: WidgetProcessor;

    constructor(
        private readonly registry: BuildWidgetRegistry,
        private readonly report: Report
    ) {
        this.widgetProcessor = new WidgetProcessor(
            registry,
            report
        );
    }

    async rebuild(selectedWidgets: string[]): Promise<void> {
        if (!selectedWidgets.length) throw new Error('Select at least one widget');
        const widgets =
            this.registryResolver.resolveWidgets(
                selectedWidgets,
                this.registry
            );

        this.report.info(
            'Widget selection resolved',
            {
                widgets: widgets.length
            }
        );

        const processedWidgets =
            await Promise.all(
                widgets.map(widget =>
                    this.widgetProcessor.process(widget)
                )
            );

        const failed = processedWidgets.filter(widget => !widget.manifestFile);
        if (failed.length) {
            this.report.renderConsole();
            throw new Error(`Deployment failed for ${failed.map(widget => widget.name).join(', ')}`);
        }

        this.report.success(
            'Widget processing completed',
            {
                widgets: processedWidgets.length
            }
        );

        await saveSelection(this.registry, widgets);
        this.report.success(
            'Registry rebuild completed'
        );

        this.report.renderConsole();
    }
}
