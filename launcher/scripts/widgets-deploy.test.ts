import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test, { type TestContext } from 'node:test';

function fixture(t: TestContext) {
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
    write('.env.trader', `STORE_CODE=trader\nTARGET_ROOT='${root}/host/site'\n`);
    write('workspace/trader/registry.json', JSON.stringify({
        usp: {}, menu: {}, promo: { widget: 'usp' }, contactus: { active: true },
    }));
    const manifest = (id: string, widget = id) => write(
        `workspace/trader/manifests/${id}.json`, JSON.stringify({ id, widget, src: 'index.js' }),
    );
    const deploy = () => execFileSync('bash', [join(scripts, 'widgets-deploy.sh'), 'trader'], {
        encoding: 'utf8', stdio: 'pipe',
    });
    const target = join(root, 'host/reactedge');
    return { write, manifest, deploy, target };
}

test('syncs all manifested widgets once and preserves unrelated target sources', t => {
    const { write, manifest, deploy, target } = fixture(t);
    manifest('menu');
    manifest('usp');
    manifest('promo', 'usp');
    for (const widget of ['menu', 'usp', 'contactus', 'other']) {
        write(`workspace/release/source/${widget}/index.js`, widget);
    }
    write('workspace/release/source/react-shared@19.iife.js', 'runtime');
    write('host/reactedge/release/source/other/index.js', 'untouched');
    write('host/reactedge/release/source/usp/old.js', 'obsolete');
    deploy();
    const source = join(target, 'release/source');
    assert.deepEqual(readdirSync(source).sort(), ['menu', 'other', 'react-shared@19.iife.js', 'usp']);
    assert.equal(readFileSync(join(source, 'other/index.js'), 'utf8'), 'untouched');
    assert.deepEqual(readdirSync(join(source, 'usp')), ['index.js']);
    assert.deepEqual(readdirSync(join(target, 'trader/manifests')).sort(), ['menu.json', 'promo.json', 'usp.json']);

    write('workspace/release/source/usp/index.js', 'updated usp');
    manifest('usp');
    deploy();
    assert.equal(readFileSync(join(source, 'usp/index.js'), 'utf8'), 'updated usp');
    assert.equal(readFileSync(join(source, 'menu/index.js'), 'utf8'), 'menu');
});

test('rejects empty, missing and mismatched sources before changing the target', t => {
    const { write, manifest, deploy, target } = fixture(t);
    write('workspace/trader/manifests/.gitkeep', '');
    assert.throws(deploy, /No deployment manifests/);
    manifest('usp');
    assert.throws(deploy, /ENOENT/);
    manifest('usp', 'menu');
    assert.throws(deploy, /Unexpected widget/);
    assert.equal(existsSync(target), false);
});
