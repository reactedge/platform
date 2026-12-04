import type {Application} from 'express';
import {WordHandler} from '../controller/word-handler';
import type {WordStore} from '../model/words/word-store';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';

export function setupWordRoutes(app: Application): void {
    const handler = new WordHandler(app.locals.wordStore as WordStore, app.locals.wordStoreV2 as WordStore);
    app.get(
        '/words/random',
        createRouteOperationMiddleware('vocabularytrainer.words.random'),
        handler.random,
    );
    app.get(
        '/v2/words/random',
        createRouteOperationMiddleware('vocabularytrainer.words.v2.random'),
        handler.randomV2,
    );
}
