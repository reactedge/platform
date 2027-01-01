import { useMemo } from "react";
import { useActivityContext } from "../activity/Context/useActivityContext.ts";
import { readWidgetConfig } from "./config/Config.ts";
import { WidgetJsonldblock } from "../components/WidgetJsonldblock.tsx";

type Props = { contract: unknown; runtime: unknown; bootstrap?: unknown };

export default function WidgetWrapper({ contract, runtime }: Props) {
    const activity = useActivityContext();
    const config = useMemo(() => readWidgetConfig(contract, runtime, activity), [contract, runtime, activity]);
    return <WidgetJsonldblock config={config} />;
}
