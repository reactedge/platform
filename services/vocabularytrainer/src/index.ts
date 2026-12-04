import {startServer} from './lib/server';

startServer().catch(error => {
    process.stderr.write(`Vocabulary Trainer service failed to start: ${String(error)}\n`);
    process.exitCode = 1;
});
