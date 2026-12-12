import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { StoreWorkspaceValidator } from '../../../packages/widget-validation/src/StoreWorkspaceValidator.ts';
import { getConfig, loadConfig } from './config.ts';
import { Report } from './report.ts';

function prepareStore(root: string, store: string, widget: string) {
    const dir = join(root, 'workspace', store);
    mkdirSync(join(dir, 'manifests'), { recursive: true });
    mkdirSync(join(dir, 'contracts', widget), { recursive: true });
    writeFileSync(join(dir, 'contracts', widget, 'default.json'), JSON.stringify({ data: { store } }));
    const entry = { active: true, contract: 'default.json' };
    writeFileSync(join(dir, 'registry.json'), JSON.stringify({
        [widget]: entry, featured: { ...entry, widget },
    }));
    const target = join(root, '.env.' + store);
    writeFileSync(target, `STORE_CODE=${store}\nSSR_ENABLED=0\nSITEURL=https://example.org`);
    loadConfig(target);
    return dir;
}

function prepareRelease(root: string, widget: string) {
    const release = join(root, 'workspace', getConfig().storeCode, 'release/source', widget);
    mkdirSync(release, { recursive: true });
    const filename = widget + '.js';
    writeFileSync(join(release, filename), '/* fixture */');
    writeFileSync(join(release, 'widget-' + widget + '.manifest.json'), JSON.stringify({ filename }));
}

test('two deployments isolate manifests and report foreign artifacts and failures', async t => {
    const root = mkdtempSync(join(tmpdir(), 'reactedge-artifacts-'));
    const previous = { ...process.env };
    t.after(() => {
        process.env = previous;
        rmSync(root, { recursive: true, force: true });
    });
    process.env.REACTEDGE_ROOT = root;
    const { WidgetBuilder } = await import('../build/widget-processor/build-widget.ts');
    const { RegistryRebuilder } = await import('../build/rebuild-registry.ts');
    const { loadRegistry } = await import('./registry-loader.ts');
    t.mock.method(WidgetBuilder.prototype, 'build', (widget: string) => prepareRelease(root, widget));
    t.mock.method(Report.prototype, 'renderConsole', () => {});
    const validator = new StoreWorkspaceValidator(root);
    const validate = (store: string) => validator.validate(store, 'https://example.org');
    const stores = [['north', 'banner'], ['south', 'slider']];
    for (const [store, widget] of stores) {
        prepareStore(root, store, widget);
        await new RegistryRebuilder(loadRegistry(), new Report()).rebuild([widget]);
    }
    for (const [store, widget] of stores) {
        const manifests = join(root, 'workspace', store, 'manifests');
        assert.deepEqual(readdirSync(manifests).sort(), ['featured.json', widget + '.json'].sort());
        const featured = JSON.parse(readFileSync(join(manifests, 'featured.json'), 'utf8'));
        assert.equal(featured.widget, widget);
        assert.equal(featured.contract.data.store, store);
        assert.equal(validate(store).valid, true);
    }

    const south = join(root, 'workspace/south');
    mkdirSync(join(south, 'ssr/banner'), { recursive: true });
    writeFileSync(join(south, 'manifests/banner.json'), '{}');
    writeFileSync(join(south, 'manifests/featured.json'), readFileSync(join(root, 'workspace/north/manifests/featured.json')));
    const errors = validate('south').deploymentErrors.join('\n');
    assert.match(errors, /Unexpected SSR artifact: ssr\/banner/);
    assert.match(errors, /"banner" has no store registry entry/);
    assert.match(errors, /"featured" references "banner" instead of "slider"/);
    assert.equal(validate('north').valid, true);

    rmSync(join(south, 'contracts/slider/default.json'));
    await assert.rejects(new RegistryRebuilder(loadRegistry(), new Report()).rebuild(['slider']), /Deployment failed/);
});
