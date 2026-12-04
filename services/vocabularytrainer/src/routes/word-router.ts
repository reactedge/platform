import type {Application} from 'express';
import {WordHandler} from '../controller/word-handler';
import type {WordStore} from '../model/words/word-store';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';

export function setupWordRoutes(app: Application): void {
    const handler = new WordHandler(app.locals.wordStore as WordStore, app.locals.wordStoreV2 as WordStore);
    const legacyOperation = createRouteOperationMiddleware('vocabularytrainer.words.random');
    const v2Operation = createRouteOperationMiddleware('vocabularytrainer.words.v2.random');

    app.get(
        ['/words/random', '/v2/words/random'],
        (req, res, next) => {
            const operation = isV2Path(req.path) ? v2Operation : legacyOperation;
            operation(req, res, next);
        },
        (req, res) => isV2Path(req.path) ? handler.randomV2(req, res) : handler.random(req, res),
    );
}

function isV2Path(path: string): boolean {
    return path.toLowerCase().startsWith('/v2/');
}
