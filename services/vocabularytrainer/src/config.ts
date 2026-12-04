import dotenv from 'dotenv';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

dotenv.config({quiet: true});

const serviceDirectory = fileURLToPath(new URL('../', import.meta.url));
const configuredWordsFile = process.env.VOCABULARYTRAINER_WORDS_FILE ??
    'cdn/vocabularytrainer/words.v1.json';

export const config = {
    port: Number(process.env.PORT ?? '8000'),
    frontendUrl: process.env.FRONTEND_URL ??
        'http://localhost:5173,http://127.0.0.1:5173',
    wordsFile: path.isAbsolute(configuredWordsFile)
        ? configuredWordsFile
        : path.resolve(serviceDirectory, configuredWordsFile),
    wordsV2File: path.resolve(serviceDirectory, 'cdn/vocabularytrainer/words.v2.json'),
    route: {servicePrefix: ''},
    observability: {
        otelHost: process.env.OTEL_HOST ?? 'http://localhost:4318',
        serviceName: process.env.OTEL_SERVICE_NAME ?? 'reactedge-vocabularytrainer',
    },
};
