import {readWidgetConfig} from "../config/Config.ts";
import {WidgetWebsitequote} from "../../components/WidgetWebsitequote.tsx";

type Props = {
    contract?: unknown;
};

export const WidgetView = ({ contract }: Props) => {
    const config = readWidgetConfig(contract);


    return <WidgetWebsitequote config={config} />
};
