import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { after } from 'node:test';
import { StoreWorkspaceValidator } from '../../../packages/widget-validation/src/StoreWorkspaceValidator.ts';
import { getConfig, loadConfig } from './config.ts';
import { Report } from './report.ts';

const root = mkdtempSync(join(tmpdir(), 'reactedge-artifacts-'));
const previous = { ...process.env };
process.env.REACTEDGE_ROOT = root;
after(() => {
    process.env = previous;
    rmSync(root, { recursive: true, force: true });
});

function prepareStore(root: string, store: string, widget: string) {
    const dir = join(root, 'workspace', store);
    mkdirSync(join(dir, 'manifests'), { recursive: true });
    mkdirSync(join(dir, 'contracts', widget), { recursive: true });
    writeFileSync(join(dir, 'contracts', widget, 'default.json'), JSON.stringify({ data: { store } }));
    const entry = { contract: 'default.json' };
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

test('build selection preserves definitions for later builds and publishes only selected instances', async t => {
    const { WidgetBuilder } = await import('../build/widget-processor/build-widget.ts');
    const { RegistryRebuilder } = await import('../build/rebuild-registry.ts');
    const { loadBuildRegistry } = await import('./build-registry.ts');
    const { SsrGenerationCoordinator } = await import('../build/widget-processor/ssr-generation-coordinator.ts');
    t.mock.method(WidgetBuilder.prototype, 'build', (widget: string) => prepareRelease(root, widget));
    t.mock.method(Report.prototype, 'renderConsole', () => {});
    const dir = prepareStore(root, 'demo', 'banner');
    const path = join(dir, 'registry.json');
    const entry = { contract: 'default.json' };
    const featured = { widget: 'banner', contract: 'special.json', css: 'featured.css' };
    writeFileSync(join(dir, 'contracts/banner/special.json'), '{"data":{"special":true}}');
    writeFileSync(path, JSON.stringify({
        banner: { ...entry, active: false, ssr: { strategy: 'dynamic' } },
        featured,
        slider: entry,
    }));
    const build = (widgets: string[]) => new RegistryRebuilder(loadBuildRegistry(), new Report()).rebuild(widgets);
    const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
    const before = read(path);
    await assert.rejects(build([]), /at least one/);
    await assert.rejects(build(['slider']), /Deployment failed/);
    assert.deepEqual(read(path), before);

    const target = join(root, '.env.demo');
    writeFileSync(target, 'STORE_CODE=demo\nSSR_ENABLED=1');
    loadConfig(target);
    const generate = t.mock.method(SsrGenerationCoordinator.prototype, 'generate', async () => {});
    await build(['banner']);
    assert.deepEqual(read(path), { banner: entry, featured });
    assert.equal(generate.mock.calls.length, 2);
    assert.equal(read(join(dir, 'manifests/featured.json')).ssr.strategy, 'static');
    assert.equal(read(join(dir, 'manifests/featured.json')).contract.data.special, true);
    mkdirSync(join(dir, 'ssr/featured'), { recursive: true });
    mkdirSync(join(dir, 'contracts/slider'), { recursive: true });
    writeFileSync(join(dir, 'contracts/slider/default.json'), '{"data":{}}');
    writeFileSync(target, 'STORE_CODE=demo\nSSR_ENABLED=0');
    loadConfig(target);
    await build(['slider']);
    assert.deepEqual(read(path), { slider: entry });
    assert.deepEqual(readdirSync(join(dir, 'manifests')), ['slider.json']);
    assert.deepEqual(readdirSync(join(dir, 'ssr')), []);
    assert.deepEqual(loadBuildRegistry(), { banner: entry, featured, slider: entry });
    assert.equal(new StoreWorkspaceValidator(root).validate('demo', 'https://example.org').valid, true);
    await build(['banner', 'slider']);
    assert.deepEqual(read(path), { banner: entry, featured, slider: entry });
    assert.deepEqual(read(join(dir, 'registry.unselected.json')), {});
});
