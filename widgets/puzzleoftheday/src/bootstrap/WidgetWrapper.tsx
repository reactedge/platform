import {WidgetPuzzleoftheday} from "../components/WidgetPuzzleoftheday.tsx";
import {readWidgetConfig} from "./config/Config.ts";
import {useActivityContext} from "../activity/Context/useActivityContext.ts";

type Props = {
    contract: unknown;
    bootstrap: unknown;
    runtime: unknown;
};

export function WidgetWrapper({contract, runtime}: Props) {
    const activity = useActivityContext();
    const config = readWidgetConfig(contract, runtime, activity);
    return <WidgetPuzzleoftheday config={config} />;
}
