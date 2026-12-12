import { Queue, QueueEvents } from "bullmq";
import { createRedisConnection } from "./connection";
import {
    GENERATE_SSR_JOB,
    SSR_GENERATION_QUEUE,
    type SsrGenerationRequest,
    type SsrGenerationResult,
} from "./job-types";

function createQueue() {
    const connection = createRedisConnection();
    const eventsConnection = createRedisConnection();
    const queue = new Queue<SsrGenerationRequest>(SSR_GENERATION_QUEUE, { connection });
    const queueEvents = new QueueEvents(SSR_GENERATION_QUEUE, { connection: eventsConnection });
    return { queue, queueEvents, connection, eventsConnection };
}

let resources: ReturnType<typeof createQueue> | undefined;

export async function closeSsrQueue(): Promise<void> {
    if (!resources) return;
    const { queue, queueEvents, connection, eventsConnection } = resources;
    resources = undefined;
    try {
        await Promise.all([queue.close(), queueEvents.close()]);
    } finally {
        connection.disconnect();
        eventsConnection.disconnect();
    }
}

export async function enqueueSsrGeneration(
    input: SsrGenerationRequest,
): Promise<SsrGenerationResult> {
    resources ??= createQueue();
    const { queue, queueEvents } = resources;
    const job = await queue.add(
        GENERATE_SSR_JOB,
        input,
        {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 1_000,
            },
        },
    );

    return job.waitUntilFinished(queueEvents);
}