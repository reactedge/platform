import 'dotenv/config';
import dotenv from 'dotenv';
import type { Config } from "../build/types.ts";

export class DeploymentEnvironment {
    private config?: Config;

    load(envFile: string): void {
        const { parsed, error } = dotenv.config({
            path: envFile,
            override: true
        });

        if (error) throw error;
        if (!parsed?.STORE_CODE) throw new Error(`Missing STORE_CODE in ${envFile}`);

        this.config = {
            target: envFile,
            storeCode: parsed.STORE_CODE,
            targetSiteUrl: process.env.SITEURL!,
            allowedHosts: (process.env.ALLOWED_HOSTS ?? '')
                .split(',')
                .map(host => host.trim())
                .filter(Boolean),
            updateIntegrity: process.env.UPDATE_INTEGRITY
                ? process.env.UPDATE_INTEGRITY === '1'
                : false,
            ssrEnabled: process.env.SSR_ENABLED
                ? process.env.SSR_ENABLED === '1'
                : false,
            phpEnv: process.env.PHP_ENV
                ? process.env.PHP_ENV === '1'
                : false,
        };
    }

    get(): Config {
        if (!this.config) {
            throw new Error(
                'Configuration has not been initialised'
            );
        }

        return this.config;
    }
}
