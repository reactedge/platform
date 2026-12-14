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
    const repo = mkdtempSync(join(tmpdir(), 'widget-output-'));
    const root = join(repo, 'widgets', 'fixture');
    const previous = process.env.STORE_CODE;
    process.env.STORE_CODE = 'north';
    t.after(() => {
        if (previous === undefined) delete process.env.STORE_CODE;
        else process.env.STORE_CODE = previous;
        rmSync(repo, { recursive: true, force: true });
    });
    mkdirSync(root, { recursive: true });
    const source = join(repo, 'workspace/north/release/source');
    const outDir = join(source, 'fixture');
    const sibling = join(source, 'other');
    const otherStore = join(repo, 'workspace/south/release/source/fixture');
    mkdirSync(otherStore, { recursive: true });
    writeFileSync(join(otherStore, 'widget-fixture@0.9.0.iife.js'), 'previous version');
    mkdirSync(sibling, { recursive: true });
    writeFileSync(join(sibling, 'index.js'), 'other');
    writeFileSync(join(source, 'react-shared.iife.js'), 'shared');
    const entry = join(root, 'main.js');
    const options = { widgetName: 'fixture', version: '1.0.0', entry };
    writeFileSync(join(root, 'widget.css'), '.fixture { display: flex; }');

    for (const php of [false, true, false]) {
        mkdirSync(join(outDir, 'old'), { recursive: true });
        writeFileSync(join(outDir, 'old', 'data.json'), '{}');
        writeFileSync(join(outDir, 'stale.css'), 'stale');
        writeFileSync(entry, (php ? 'import "./widget.css";' : '') + 'export const value = 42;');
        const defaults = php
            ? createWidgetBuildDefaults<BuildOptions>({ ...options, widgetRoot: root, emitCss: true })
            : createNpmBuildDefaults<BuildOptions>({ ...options, widgetRoot: root });
        assert.equal(defaults.outDir, outDir);
        await build({
            configFile: false, root, logLevel: 'silent',
            plugins: php ? [manifestPlugin(options)] : [],
            build: defaults
        });

        const filename = php ? 'widget-fixture@1.0.0.iife.js' : 'index.js';
        const manifest = JSON.parse(readFileSync(join(outDir, 'widget-fixture.manifest.json'), 'utf8'));
        const bytes = readFileSync(join(outDir, filename));
        const expected = [filename, 'widget-fixture.manifest.json'];
        if (php) expected.push('widget-fixture.css');
        assert.deepEqual(readdirSync(outDir).sort(), expected.sort());
        assert.equal(manifest.cssFilename, php ? 'widget-fixture.css' : undefined);
        assert.equal(readFileSync(join(sibling, 'index.js'), 'utf8'), 'other');
        assert.equal(readFileSync(join(source, 'react-shared.iife.js'), 'utf8'), 'shared');
        assert.equal(readFileSync(join(otherStore, 'widget-fixture@0.9.0.iife.js'), 'utf8'), 'previous version');
        assert.equal(manifest.filename, filename);
        assert.equal(manifest.hash, 'sha256-' + createHash('sha256').update(bytes).digest('base64'));
        assert.match(bytes.toString(), /@reactedge-signature/);
    }
});

test('SSR packages include the browser stylesheet and component styles in one manifest asset', async (t) => {
    const repo = mkdtempSync(join(tmpdir(), 'widget-ssr-css-'));
    t.after(() => rmSync(repo, { recursive: true, force: true }));
    const root = join(repo, 'widgets', 'fixture');
    const styles = join(root, 'src', 'styles');
    mkdirSync(styles, { recursive: true });
    mkdirSync(join(root, 'api'));
    writeFileSync(join(root, 'api/package.ts'), 'import "../src/styles/component.css"; export const value = 42;');
    writeFileSync(join(styles, 'component.css'), '.component { display: grid; }');
    writeFileSync(join(styles, 'widget.css'), '@import "./panel.css";');
    writeFileSync(join(styles, 'panel.css'), '.panel { display: flex; }');

    const defaults = createNpmBuildDefaults<BuildOptions>({
        widgetName: 'fixture', version: '1.0.0', widgetRoot: root
    });
    await build({ configFile: false, root, logLevel: 'silent', build: defaults });

    const outDir = defaults.outDir!;
    const manifest = JSON.parse(readFileSync(join(outDir, 'widget-fixture.manifest.json'), 'utf8'));
    assert.equal(manifest.cssFilename, 'widget-fixture.css');
    const css = readFileSync(join(outDir, manifest.cssFilename), 'utf8');
    assert.match(css, /\.panel\b/);
    assert.match(css, /\.component\b/);
    assert.doesNotMatch(readFileSync(join(outDir, 'index.js'), 'utf8'), /\.css["']/);
});
