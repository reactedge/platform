import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test, { type TestContext } from 'node:test';

function fixture(t: TestContext, phpEnv = 1) {
    const root = mkdtempSync(join(tmpdir(), 'reactedge deploy-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const write = (file: string, value: string) => {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), value);
    };
    const scripts = join(root, 'launcher/scripts');
    mkdirSync(scripts, { recursive: true });
    for (const file of ['widgets-deploy.sh', 'manifest-sources.ts']) {
        copyFileSync(join(import.meta.dirname, file), join(scripts, file));
    }
    for (const store of ['trader', 'second']) {
        write(`.env.${store}`, `STORE_CODE=${store}\nPHP_ENV=${phpEnv}\nTARGET_ROOT='${root}/host/site'\n`);
    }
    write('workspace/trader/registry.json', JSON.stringify({
        usp: { contract: 'default.json' },
        menu: {},
        promo: { widget: 'usp', contract: 'offers/promo.json' },
        contactus: { contract: 'default.json' },
    }));
    const manifest = (id: string, widget = id) => write(
        `workspace/trader/manifests/${id}.json`, JSON.stringify({ id, widget, src: 'index.js' }),
    );
    const deploy = (store = 'trader') => execFileSync('bash', [join(scripts, 'widgets-deploy.sh'), store], {
        encoding: 'utf8', stdio: 'pipe',
    });
    const target = join(root, 'host/reactedge');
    return { write, manifest, deploy, target };
}

test('syncs all manifested widgets once and preserves unrelated target sources', t => {
    const { write, manifest, deploy, target } = fixture(t);
    write('workspace/second/registry.json', '{"usp":{}}');
    write('workspace/second/manifests/usp.json', '{"id":"usp","widget":"usp","src":"index.js"}');
    write('workspace/second/release/source/usp/index.js', 'second store');
    write('workspace/second/release/source/react-shared@19.iife.js', 'second runtime');
    write('workspace/second/registry.unselected.json', '{}');
    deploy('second');
    assert.equal(existsSync(join(target, 'second/registry.unselected.json')), false);
    assert.equal(readFileSync(join(target, 'second/registry.json'), 'utf8'), '{"usp":{}}');
    write('workspace/trader/ssr/menu.js', 'renderer');
    write('workspace/trader/manifests/unused.json', 'invalid');
    write('host/reactedge/trader/manifests/removed.json', '{}');
    manifest('menu');
    manifest('usp');
    manifest('promo', 'usp');
    for (const widget of ['menu', 'usp', 'contactus', 'other']) {
        write(`workspace/trader/release/source/${widget}/index.js`, widget);
    }
    write('workspace/trader/release/source/react-shared@19.iife.js', 'runtime');
    write('host/reactedge/trader/release/source/other/index.js', 'untouched');
    write('host/reactedge/trader/release/source/usp/old.js', 'obsolete');
    deploy();
    assert.equal(readFileSync(join(target, 'trader/ssr/menu.js'), 'utf8'), 'renderer');
    const source = join(target, 'trader/release/source');
    assert.deepEqual(readdirSync(source).sort(), ['menu', 'other', 'react-shared@19.iife.js', 'usp']);
    assert.equal(existsSync(join(target, 'trader/release/source/contactus')), false);
    assert.equal(readFileSync(join(source, 'usp/index.js'), 'utf8'), 'usp');
    assert.equal(readFileSync(join(source, 'other/index.js'), 'utf8'), 'untouched');
    assert.deepEqual(readdirSync(join(source, 'usp')), ['index.js']);
    assert.deepEqual(readdirSync(join(target, 'trader/manifests')).sort(), ['menu.json', 'promo.json', 'usp.json']);

    write('workspace/trader/release/source/usp/index.js', 'updated usp');
    manifest('usp');
    deploy();
    assert.equal(readFileSync(join(source, 'usp/index.js'), 'utf8'), 'updated usp');
    assert.equal(readFileSync(join(source, 'menu/index.js'), 'utf8'), 'menu');
    const second = join(target, 'second/release/source');
    assert.equal(readFileSync(join(second, 'usp/index.js'), 'utf8'), 'second store');
    assert.equal(readFileSync(join(second, 'react-shared@19.iife.js'), 'utf8'), 'second runtime');
    assert.equal(existsSync(join(target, 'release')), false);
});

test('rejects empty, missing and mismatched sources before changing the target', t => {
    const { write, manifest, deploy, target } = fixture(t);
    write('workspace/trader/manifests/.gitkeep', '');
    assert.throws(() => deploy(), /No deployment manifests/);
    manifest('usp');
    assert.throws(() => deploy(), /ENOENT/);
    manifest('usp', 'menu');
    assert.throws(() => deploy(), /Unexpected widget/);
    assert.equal(existsSync(target), false);
});

test('non-PHP deployment skips PHP artifacts and preserves existing target copies', t => {
    const { write, deploy, target } = fixture(t, 0);
    const store = join(target, 'trader');
    const artifacts = ['registry.json', 'manifests/usp.json', 'ssr/usp.js', 'release/source/usp/index.js'];
    for (const file of artifacts) {
        if (file !== 'registry.json') write(`workspace/trader/${file}`, 'invalid for PHP');
    }
    write('workspace/trader/contracts/usp/default.json', '{}');
    write('workspace/trader/assets/logo.svg', '<svg/>');
    deploy();
    assert.deepEqual(readdirSync(store).sort(), ['assets', 'contracts']);

    for (const file of artifacts) write(`host/reactedge/trader/${file}`, 'existing');
    write('host/reactedge/trader/assets/obsolete.svg', '');
    deploy();
    for (const file of artifacts) assert.equal(readFileSync(join(store, file), 'utf8'), 'existing');
    assert.deepEqual(readdirSync(join(store, 'assets')), ['logo.svg']);
});

for (const php of [0, 1]) {
    test(`syncs complete contract folders for registered widgets and aliases with PHP_ENV=${php}`, t => {
        const { write, manifest, deploy, target } = fixture(t, php);
        manifest('usp');
        write('workspace/trader/release/source/usp/index.js', 'widget');
        write('workspace/trader/registry.json', JSON.stringify({
            usp: { contract: 'default.json' },
            promo: { widget: 'offers', contract: 'summer/promo.json' },
        }));
        const files = [
            'usp/default.json', 'usp/related.json', 'usp/data/locales/en.json',
            'offers/summer/promo.json', 'offers/summer/other.json', 'offers/images/logo.svg',
        ];
        for (const file of [...files, 'promo/default.json', 'unused/default.json']) {
            write(`workspace/trader/contracts/${file}`, file);
        }
        write('host/reactedge/trader/contracts/old/default.json', '{}');
        write('host/reactedge/trader/contracts/usp/obsolete.json', '{}');
        deploy();
        const contracts = join(target, 'trader/contracts');
        assert.deepEqual(readdirSync(contracts).sort(), ['offers', 'usp']);
        for (const file of files) {
            assert.equal(readFileSync(join(contracts, file), 'utf8'), file);
        }
        assert.equal(existsSync(join(contracts, 'usp/obsolete.json')), false);
    });
}

test('rejects unsafe contract filters before changing the target', t => {
    const { write, deploy, target } = fixture(t, 0);
    write('workspace/trader/registry.json', '{"usp":{"contract":"*.json"}}');
    assert.throws(() => deploy(), /Invalid contract/);
    assert.equal(existsSync(target), false);
});
