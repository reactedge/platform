import {readWidgetConfig} from "../config/Config.ts";
import {WidgetSellerlisting} from "../../components/WidgetSellerlisting.tsx";

type Props = {
    contract?: unknown;
};

export const WidgetView = ({ contract }: Props) => {
    const config = readWidgetConfig(contract);

    return <WidgetSellerlisting config={config} />
};
