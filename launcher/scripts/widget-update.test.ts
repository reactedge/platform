/**
 * Manual check after `mise run widget-update -- sellerfinder 0.0.2` creates v0.0.2
 * 1. In widgets/sellerfinder/package-lock.json, both the top-level version and
 *    packages[""].version should be "0.0.2".
 * 2. In the platform root package-lock.json, check the existing entry
 *    packages["widgets/sellerfinder"].version is "0.0.2". The top-level version
 *    belongs to the platform. The helper skips missing workspace entries.
 * 3. On GitHub, open reactedge/widget-sellerfinder at tag v0.0.2 and compare its
 *    package-lock.json with the local widget lockfile. They should be identical.
 * An existing tag skips the update, so rerunning it won't repair stale files.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';

function fixture(t: TestContext) {
    const root = mkdtempSync(join(tmpdir(), 'widget release '));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const remote = join(root, 'remote.git');
    const scripts = join(root, 'launcher/scripts');
    const widget = join(root, 'widgets/demo');
    mkdirSync(scripts, { recursive: true });
    mkdirSync(widget, { recursive: true });
    for (const file of ['widget-update.sh', 'widget-set-version.mjs', 'widget-sync-workspace-lock.mjs']) {
        copyFileSync(join(import.meta.dirname, file), join(scripts, file));
    }
    const env = {
        ...process.env, HOME: root, XDG_CONFIG_HOME: root, GIT_CONFIG_NOSYSTEM: '1',
        GIT_ALLOW_PROTOCOL: 'file', npm_config_offline: 'true',
    };
    const run = (command: string, ...args: string[]) =>
        execFileSync(command, args, { cwd: root, env, encoding: 'utf8', stdio: 'pipe' });
    run('git', 'init');
    run('git', 'init', '--bare', remote);
    writeFileSync(join(root, '.gitconfig'), `[user]
    name = Test
    email = test@example.org
[url "${remote}"]
    insteadOf = git@github.com:reactedge/widget-demo.git
`);
    const pkg = { name: 'widget-demo', version: '1.0.0' };
    writeFileSync(join(widget, 'package.json'), JSON.stringify(pkg));
    writeFileSync(join(widget, '.gitignore'), 'package-lock.json\n');
    writeFileSync(join(widget, 'package-lock.json'), JSON.stringify({
        ...pkg, lockfileVersion: 3, packages: { '': { ...pkg, dependencies: { obsolete: '1' } } },
    }));
    const workspace = join(root, 'package-lock.json');
    writeFileSync(workspace, JSON.stringify({ packages: { 'widgets/demo': pkg, other: pkg } }));
    const release = () => run('bash', join(scripts, 'widget-update.sh'), 'demo', '1.0.1');
    const tagged = (file: string) => run('git', '-C', remote, 'show', 'v1.0.1:' + file);
    const snapshot = () => [workspace, join(widget, 'package.json'), join(widget, 'package-lock.json')]
        .map(path => readFileSync(path, 'utf8'));
    const sync = () => run(process.execPath, join(scripts, 'widget-sync-workspace-lock.mjs'), root, 'demo', '1.0.1');
    return { release, tagged, snapshot, remote, workspace, sync };
}

test('publishes a reconciled lock and syncs only the released workspace version', t => {
    const { release, tagged, snapshot } = fixture(t);
    release();
    const [workspace, manifest, lock] = snapshot();
    assert.equal(manifest, tagged('package.json'));
    assert.equal(lock, tagged('package-lock.json'));
    assert.equal(JSON.parse(manifest).version, '1.0.1');
    assert.equal(JSON.parse(lock).version, '1.0.1');
    assert.equal(JSON.parse(lock).packages[''].version, '1.0.1');
    assert.equal(JSON.parse(lock).packages[''].dependencies, undefined);
    assert.equal(JSON.parse(workspace).packages['widgets/demo'].version, '1.0.1');
    assert.equal(JSON.parse(workspace).packages.other.version, '1.0.0');
    assert.match(release(), /already exists/);
});

test('a rejected push leaves local metadata untouched', t => {
    const { release, snapshot, remote } = fixture(t);
    writeFileSync(join(remote, 'hooks/pre-receive'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
    const before = snapshot();
    assert.throws(release, /pre-receive hook declined/);
    assert.deepEqual(snapshot(), before);
});

test('workspace sync skips absent locks, missing widgets and matching versions', t => {
    const { workspace, sync } = fixture(t);
    rmSync(workspace);
    sync();
    assert.throws(() => readFileSync(workspace), { code: 'ENOENT' });
    for (const packages of [{}, { 'widgets/demo': { version: '1.0.1' } }]) {
        const original = JSON.stringify({ packages });
        writeFileSync(workspace, original);
        sync();
        assert.equal(readFileSync(workspace, 'utf8'), original);
    }
});
