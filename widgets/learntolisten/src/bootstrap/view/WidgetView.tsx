import {readPreviewConfig} from "../config/Config.ts";
import {WidgetLearntolisten} from "../../components/WidgetLearntolisten.tsx";

export function WidgetView({contract}: {contract: unknown}) {
    return <WidgetLearntolisten config={readPreviewConfig(contract)} />;
}
