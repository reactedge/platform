import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { ActiveWidgetVerifier } from '../../../packages/widget-validation/src/ActiveWidgetVerifier.ts';
import { StoreWorkspaceValidator } from '../../../packages/widget-validation/src/StoreWorkspaceValidator.ts';
import { loadConfig } from './config.ts';

test('deployment and verification resolve the same instance independently per store', async t => {
    const root = mkdtempSync(join(tmpdir(), 'reactedge-registry-'));
    const previous = { ...process.env };
    t.after(() => {
        process.env = previous;
        rmSync(root, { recursive: true, force: true });
    });
    process.env.REACTEDGE_ROOT = root;
    const { loadRegistry } = await import('./registry-loader.ts');
    const verifier = new ActiveWidgetVerifier(root);
    for (const store of ['fr', 'de']) {
        const dir = join(root, 'workspace', store);
        mkdirSync(join(dir, 'manifests'), { recursive: true });
        writeFileSync(join(dir, 'manifests/example.json'), '{}');
        writeFileSync(join(dir, 'registry.json'), JSON.stringify({
            example: { widget: store, active: true, contract: store + '.json' },
        }));
        const target = join(root, '.env.' + store);
        writeFileSync(target, 'STORE_CODE=' + store);
        loadConfig(target);
        assert.equal(loadRegistry().example.contract, store + '.json');
        assert.equal((await verifier.verify(store, 'example', 'test')).widget, store);
    }
    writeFileSync(join(root, 'workspace/registry.json'), '{}');
    rmSync(join(root, 'workspace/de/registry.json'));
    assert.throws(loadRegistry, /ENOENT/);
    await assert.rejects(verifier.verify('de', 'example', 'test'), /registry does not exist/);
    const validation = new StoreWorkspaceValidator(root).validate('de', 'https://example.org');
    assert.ok(validation.deploymentErrors.includes('Store registry.json is missing.'));
    const invalid = join(root, '.env.invalid');
    writeFileSync(invalid, 'SITEURL=https://example.org');
    assert.throws(() => loadConfig(invalid), /Missing STORE_CODE/);
});
