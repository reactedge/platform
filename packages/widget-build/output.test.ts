import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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

test('a clean npm build emits the widget stylesheet and registers it in the manifest', async (t) => {
    const root = mkdtempSync(join(tmpdir(), 'widget-css-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const entry = join(root, 'package.ts');
    const outDir = join(root, 'release');
    mkdirSync(join(root, 'src/styles'), { recursive: true });
    writeFileSync(join(root, 'src/styles/widget.css'), '@import "./view.css";');
    writeFileSync(join(root, 'src/styles/view.css'), '.fixture { display: flex; }');
    writeFileSync(entry, 'export const value = 42;');

    const defaults = createNpmBuildDefaults<BuildOptions>({
        widgetName: 'fixture', version: '1.0.0', widgetRoot: root, entry
    });
    await build({
        configFile: false, root, logLevel: 'silent',
        build: { ...defaults, outDir }
    });

    const manifest = JSON.parse(readFileSync(join(outDir, 'widget-fixture.manifest.json'), 'utf8'));
    assert.equal(manifest.cssFilename, 'widget-fixture.css');
    assert.match(readFileSync(join(outDir, manifest.cssFilename), 'utf8'), /\.fixture\s*\{\s*display:\s*flex/);
    assert.deepEqual(readdirSync(outDir).filter(file => file.endsWith('.js')), ['index.js']);
});
