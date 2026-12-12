/**
 * Centralizes filesystem path construction and directory conventions. Prevents path-building logic from spreading everywhere.
 */

import { releaseSource } from "@reactedge/filesystem/releaseSource.ts";
import path from 'path';
import { getConfig } from "../deployment/config.ts";
import { ReactEdgeRoot } from "@reactedge/filesystem/reactedgeRoot.ts";

export class BuildPaths {
    constructor(
        private readonly repositoryRoot: string = ReactEdgeRoot.get(),
        private readonly storeCodeProvider: () => string = () => getConfig().storeCode
    ) {}

    getWidgetPath(widgetName: string): string {
        return path.join(
            this.repositoryRoot,
            'widgets',
            widgetName
        );
    }

    getReleaseSource(): string {
        return releaseSource(this.repositoryRoot, this.storeCodeProvider());
    }

    getWidgetAssetsPath(widgetName: string): string {
        if (!/^[a-zA-Z0-9_-]+$/.test(widgetName)) throw new Error('Invalid widget name');
        return path.join(this.getReleaseSource(), widgetName);
    }

    getWidgetManifestsPath(widgetName: string): string {
        return path.join(
            this.repositoryRoot,
            'workspace',
            this.storeCodeProvider(),
            'manifests',
            widgetName
        );
    }

    getContractPath(
        widgetName: string,
        contractFile: string
    ): string {
        return path.join(
            this.repositoryRoot,
            'workspace',
            this.storeCodeProvider(),
            'contracts',
            widgetName,
            contractFile
        );
    }

    getSsrArtifactPath(artifactPath: string): string {
        return path.join(
            this.repositoryRoot,
            'workspace',
            this.storeCodeProvider(),
            'ssr',
            artifactPath
        );
    }

    getRegistryPath(): string {
        const store = this.storeCodeProvider();
        if (!store || !/^[a-zA-Z0-9_-]+$/.test(store)) {
            throw new Error('Invalid registry store code');
        }
        return path.join(
            this.repositoryRoot,
            'workspace',
            store,
            'registry.json'
        );
    }
}

const buildPaths = new BuildPaths();

export function getWidgetPath(widgetName: string): string {
    return buildPaths.getWidgetPath(widgetName);
}

export function getWidgetAssetsPath(widgetName: string): string {
    return buildPaths.getWidgetAssetsPath(widgetName);
}

export function getWidgetManifestsPath(widgetName: string): string {
    return buildPaths.getWidgetManifestsPath(widgetName);
}

export function getContractPath(
    widgetName: string,
    contractFile: string
): string {
    return buildPaths.getContractPath(widgetName, contractFile);
}

export function getSsrArtifactPath(artifactPath: string): string {
    return buildPaths.getSsrArtifactPath(artifactPath);
}

export function getRegistryPath(): string {
    return buildPaths.getRegistryPath();
}
