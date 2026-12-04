import { renderToString } from 'react-dom/server';

export function renderHtml(): string {
    return renderToString(<p>Vocabulary trainer loading</p>);
}
