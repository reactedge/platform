import type {WidgetImageOptimisationConfig} from "@reactedge/framework/contracts/buiild/BuildWidgetRegistry";

export interface WidgetRegistryEntry {
    widget?: string;
    contract: string;
    css?: string;
    imageOptimisation?: WidgetImageOptimisationConfig;
}
