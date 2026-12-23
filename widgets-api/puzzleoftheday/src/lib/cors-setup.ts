import cors from 'cors';
import {config} from '../config';

export function corsOptions() {
    return cors({
        origin: config.frontendUrl.split(',').map(value => value.trim()).filter(Boolean),
        methods: 'GET,HEAD,OPTIONS',
    });
}
