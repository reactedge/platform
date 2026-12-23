import {readPreviewConfig} from "../config/Config.ts";
import {WidgetPuzzleoftheday} from "../../components/WidgetPuzzleoftheday.tsx";

export function WidgetView({contract}: {contract: unknown}) {
    return <WidgetPuzzleoftheday config={readPreviewConfig(contract)} />;
}
