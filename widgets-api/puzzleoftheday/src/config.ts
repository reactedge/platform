import dotenv from 'dotenv';
dotenv.config({quiet: true});

export type Config = {
    port: number;
    frontendUrl: string;
    observability: {
        otelHost: string;
        serviceName: string;
    };
};

export const config: Config = {
    port: Number(process.env.PORT ?? '8101'),
    frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    observability: {
        otelHost: process.env.OTEL_HOST ?? 'http://localhost:4318',
        serviceName: process.env.OTEL_SERVICE_NAME ?? 'reactedge-puzzleoftheday'
    }
};
