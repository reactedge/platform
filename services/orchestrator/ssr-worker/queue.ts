import { Queue, QueueEvents } from "bullmq";
import { redisConnectionOptions } from "./connection";
import {
    GENERATE_SSR_JOB,
    SSR_GENERATION_QUEUE,
    type SsrGenerationRequest,
    type SsrGenerationResult,
} from "./job-types";

function createQueue() {
    const options = { connection: redisConnectionOptions() };
    return {
        queue: new Queue<SsrGenerationRequest>(SSR_GENERATION_QUEUE, options),
        queueEvents: new QueueEvents(SSR_GENERATION_QUEUE, options),
    };
}

let resources: ReturnType<typeof createQueue> | undefined;

export async function closeSsrQueue(): Promise<void> {
    if (!resources) return;
    const { queue, queueEvents } = resources;
    resources = undefined;
    await Promise.all([queue.close(), queueEvents.close()]);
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