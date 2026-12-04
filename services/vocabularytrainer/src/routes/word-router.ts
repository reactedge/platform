import type {Application} from 'express';
import express from 'express';
import {WordHandler} from '../controller/word-handler';
import type {WordStore} from '../model/words/word-store';
import {corsOptions} from '../lib/cors-setup';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';

export function setupWordRoutes(app: Application): void {
    const router = express.Router();
    router.use(corsOptions());
    const handler = new WordHandler(app.locals.wordStore as WordStore, app.locals.wordStoreV2 as WordStore);
    router.get(
        '/words/random',
        createRouteOperationMiddleware('vocabularytrainer.words.random'),
        handler.random,
    );
    router.get(
        '/v2/words/random',
        createRouteOperationMiddleware('vocabularytrainer.words.v2.random'),
        handler.randomV2,
    );
    app.use(router);
}
