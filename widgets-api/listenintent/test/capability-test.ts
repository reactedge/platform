import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

type Capability = {behavior: string; tests: string[]};
type Endpoint = {operation: string; method: string; path: string; capabilities: Capability[]};

const {operations}: {operations: Endpoint[]} = JSON.parse(
    readFileSync(new URL('../capability.json', import.meta.url), 'utf8')
);
const registered = new Map<string, string>();

export function capabilityTest(operation: string, method: string, path: string) {
    const endpoint = operations.find(item => item.operation === operation);
    assert(endpoint, 'Missing operation: ' + operation);
    assert.equal(endpoint.method, method);
    assert.equal(endpoint.path, path);

    return (name: string, body: () => Promise<void>) => {
        assert(!registered.has(name), 'Duplicate API test: ' + name);
        registered.set(name, operation);
        test(name, body);
    };
}

export function assertCapabilityMappings() {
    const mapped = new Set<string>();
    for (const {operation, capabilities} of operations) {
        assert(capabilities.length, 'No capabilities for ' + operation);
        for (const {behavior, tests} of capabilities) {
            assert(tests.length, 'Missing test for ' + behavior);
            for (const name of tests) {
                assert.equal(registered.get(name), operation, 'Check test mapping: ' + name);
                mapped.add(name);
            }
        }
    }
    assert.deepEqual(new Set(registered.keys()), mapped, 'Every API test must be referenced in capability.json');
}
