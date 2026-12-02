import { renderToString } from 'react-dom/server';
import { WIDGET_ID } from '../config/Config.ts';
import { WidgetView } from '../view/WidgetView.tsx';

export function renderHtml(config: unknown, runtime: unknown): string {
    return renderToString(
        <div className={`reactedge-${WIDGET_ID}`}>
            <WidgetView contract={config} runtime={runtime} />
        </div>,
    );
}
