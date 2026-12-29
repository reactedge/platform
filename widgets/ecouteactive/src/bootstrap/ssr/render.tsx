import {renderToString} from "react-dom/server";
import {WidgetComponent} from "./WidgetComponent.tsx";

export const renderHtml = (config: unknown): string =>
    renderToString(<WidgetComponent contract={config} />);
