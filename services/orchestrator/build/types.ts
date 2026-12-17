export interface ProcessedWidget {
    name: string;
    manifestFile: string;
}

export type ContractData = Record<string, unknown>;

export interface ContractWrapper {
    _meta?: {
        site: string;
    };
    data?: ContractData;
}

export interface AssetRegistryResult {
    src: string;
    contract?: string;
    cssFilename?: string;
    integrity?: string;
}

export interface ContractResult {
    contract: unknown | null;
    contractFile: string | null;
    localPath: string | null;
}

export interface Config {
    target: string,
    storeCode: string;
    targetSiteUrl: string,
    allowedHosts: string[],
    updateIntegrity: boolean,
    ssrEnabled: boolean;
    phpEnv: boolean;
}

export interface ValidationIssue {
    code: string;
    path: string;
    message: string;
}
