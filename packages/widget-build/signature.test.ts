import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, type BuildOptions } from 'vite';
import { createNpmBuildDefaults } from './shared-resources/widget-preset/createReactEdgeConfig.ts';

test('npm builds require an explicit nonblank version', () => {
    const message = /requires a version for fixture/;
    // @ts-expect-error Missing versions must also fail TypeScript checks.
    assert.throws(() => createNpmBuildDefaults({ widgetName: 'fixture' }), message);
    assert.throws(() => createNpmBuildDefaults({ widgetName: 'fixture', version: ' ' }), message);
});

test('npm bundles use the supplied version even when package.json differs', async (t) => {
    const widgetRoot = mkdtempSync(join(tmpdir(), 'widget-signature-'));
    t.after(() => rmSync(widgetRoot, { recursive: true, force: true }));
    const git = (...args: string[]) => execFileSync('git', args, {
        cwd: widgetRoot, encoding: 'utf8'
    }).trim();

    const entry = join(widgetRoot, 'entry.js');
    writeFileSync(entry, 'export const value = 42;');
    writeFileSync(join(widgetRoot, 'package.json'), '{"version":"1.0.0"}');
    git('init', '-q');
    git('remote', 'add', 'origin', 'https://user:secret@example.com/widget.git?token=secret');
    git('add', '.');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', 'fixture');
    git('tag', 'v1.0.0');

    for (const version of ['1.0.0', '2.0.0']) {
        const defaults = createNpmBuildDefaults<BuildOptions>({
            widgetName: 'fixture', widgetRoot, entry, version
        });
        const result = await build({
            configFile: false, root: widgetRoot, logLevel: 'silent',
            build: { ...defaults, write: false }
        });
        const output = Array.isArray(result) ? result[0] : result;
        assert.ok('output' in output);
        const chunk = output.output[0];
        assert.equal(chunk.type, 'chunk');
        assert.equal(chunk.fileName, 'index.js');
        assert.match(chunk.code, /^\/\*!\s*\* @reactedge-signature/);
        assert.ok(chunk.code.includes(`version: ${version}`));
        assert.ok(chunk.code.includes(`tag: ${version === '1.0.0' ? 'v1.0.0' : 'unknown'}`));
        assert.ok(chunk.code.includes(`commit: ${git('rev-parse', 'HEAD')}`));
        assert.ok(chunk.code.includes('repository: https://example.com/widget.git'));
        assert.ok(!chunk.code.includes('secret'));
    }
});
