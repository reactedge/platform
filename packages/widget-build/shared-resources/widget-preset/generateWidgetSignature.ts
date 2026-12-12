import { execFileSync } from 'node:child_process';
import path from 'node:path';

type Options = {
    widgetName: string;
    version: string;
    widgetRoot: string;
};

function publicRepository(remote: string | null): string | null {
    if (!remote) return null;
    return remote.replace(/^(https?:\/\/)[^/]*@/i, '$1').split(/[?#]/)[0];
}

export function generateWidgetSignature({
    widgetName,
    version,
    widgetRoot
}: Options): string {

    const git = (...args: string[]): string | null => {
        try {
            return execFileSync('git', args, {
                cwd: widgetRoot,
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'pipe']
            }).trim();
        } catch {
            return null;
        }
    };

    const gitRoot = git('rev-parse', '--show-toplevel');

    const isWidgetRepository =
        gitRoot !== null &&
        path.resolve(gitRoot) === path.resolve(widgetRoot);

    const repository = isWidgetRepository
        ? publicRepository(git('remote', 'get-url', 'origin'))
        : null;

    const commit = isWidgetRepository
        ? git('rev-parse', 'HEAD')
        : null;

    const tags = isWidgetRepository
        ? git('tag', '--points-at', 'HEAD')
        : null;

    const expectedTag = `v${version}`;

    const tag = tags?.split('\n').includes(expectedTag)
        ? expectedTag
        : null;

    const status = isWidgetRepository
        ? git('status', '--porcelain')
        : null;

    const dirty = status === null
        ? 'unknown'
        : String(status.length > 0);

    const safe = (value: string | null): string =>
        (value ?? 'unknown')
            .replace(/\*\//g, '* /')
            .replace(/[\r\n]/g, ' ');

    return [
        '/*!',
        ' * @reactedge-signature',
        ` * widget: ${safe(widgetName)}`,
        ` * version: ${safe(version)}`,
        ` * repository: ${safe(repository)}`,
        ` * tag: ${safe(tag)}`,
        ` * commit: ${safe(commit)}`,
        ` * dirty: ${dirty}`,
        ' */'
    ].join('\n');
}
