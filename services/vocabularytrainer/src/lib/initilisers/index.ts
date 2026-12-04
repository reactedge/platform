import type {Application} from 'express';
import {config} from '../../config';
import {WordStore} from '../../model/words/word-store';
import setupAccess from '../../access';
import setupRoutes from '../../routes';
import {setupTelemetry} from '../../observability/tracing';
import {createRequestOperationMiddleware} from '../../observability/request-operation-middleware';

export async function initialiseApp(app: Application): Promise<void> {
    app.locals.wordStore = new WordStore(config.wordsFile);
    app.locals.wordStoreV2 = new WordStore(config.wordsV2File);
    setupTelemetry(app);
    app.use(createRequestOperationMiddleware('vocabularytrainer.request'));
    setupAccess(app);
    setupRoutes(app);
}
