import {readPreviewConfig} from "../config/Config.ts";
import {WidgetEcouteactive} from "../../components/WidgetEcouteactive.tsx";

export function WidgetView({contract}: {contract: unknown}) {
    return <WidgetEcouteactive config={readPreviewConfig(contract)} />;
}
