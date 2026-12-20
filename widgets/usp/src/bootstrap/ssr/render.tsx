import { renderToString } from 'react-dom/server';
import { WidgetComponent } from "./WidgetComponent.tsx";

export const renderHtml = (config: unknown): string => {
    return renderToString(<WidgetComponent contract={config} />);
};
