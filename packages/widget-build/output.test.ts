import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, type BuildOptions } from 'vite';
import { createNpmBuildDefaults, createWidgetBuildDefaults } from './shared-resources/widget-preset/createReactEdgeConfig.ts';
import { manifestPlugin } from './shared-resources/widget-preset/manifestPlugin.ts';

test('switching widget formats keeps only the current bundle and its manifest hash', async (t) => {
    const root = mkdtempSync(join(tmpdir(), 'widget-output-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const outDir = join(root, 'release');
    const entry = join(root, 'main.js');
    const options = { widgetName: 'fixture', version: '1.0.0', entry };
    writeFileSync(entry, 'export const value = 42;');

    for (const php of [false, true, false]) {
        const defaults = php
            ? createWidgetBuildDefaults<BuildOptions>({ ...options, outDir })
            : createNpmBuildDefaults<BuildOptions>({ ...options, widgetRoot: root });
        await build({
            configFile: false, root, logLevel: 'silent',
            plugins: php ? [manifestPlugin(options)] : [],
            build: { ...defaults, outDir }
        });

        const filename = php ? 'widget-fixture@1.0.0.iife.js' : 'index.js';
        const manifest = JSON.parse(readFileSync(join(outDir, 'widget-fixture.manifest.json'), 'utf8'));
        const bytes = readFileSync(join(outDir, filename));
        assert.deepEqual(readdirSync(outDir).filter(file => file.endsWith('.js')), [filename]);
        assert.equal(manifest.filename, filename);
        assert.equal(manifest.hash, 'sha256-' + createHash('sha256').update(bytes).digest('base64'));
        assert.match(bytes.toString(), /@reactedge-signature/);
    }
});
