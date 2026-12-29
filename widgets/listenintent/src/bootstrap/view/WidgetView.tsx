import {readPreviewConfig} from "../config/Config.ts";
import {WidgetListenintent} from "../../components/WidgetListenintent.tsx";

export function WidgetView({contract}: {contract: unknown}) {
    return <WidgetListenintent config={readPreviewConfig(contract)} />;
}
