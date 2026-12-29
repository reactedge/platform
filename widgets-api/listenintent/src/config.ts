import dotenv from 'dotenv';
dotenv.config({quiet: true});

export type Config = {
    port: number;
    openai: {apiKey: string; model: string};
    frontendUrl: string;
    route: {
        servicePrefix: string;
    };
    observability: {
        otelHost: string;
        serviceName: string;
    };
};

export const config: Config = {
    port: Number(process.env.PORT ?? '8035'),
    openai: {
        apiKey: process.env.OPENAI_API_KEY?.trim() ?? '',
        model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini'
    },
    frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    route: {
        servicePrefix: '/listenintent'
    },
    observability: {
        otelHost: process.env.OTEL_HOST ?? 'http://localhost:4318',
        serviceName: process.env.OTEL_SERVICE_NAME ?? 'reactedge-listenintent'
    }
};
