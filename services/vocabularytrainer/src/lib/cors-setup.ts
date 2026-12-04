import cors from 'cors';
import {config} from '../config';

export function corsOptions() {
    const allowedOrigins = config.frontendUrl.split(',').map(value => value.trim()).filter(Boolean);
    return cors({
        origin: allowedOrigins,
        methods: 'GET,HEAD,OPTIONS',
        allowedHeaders: ['Content-Type'],
    });
}
