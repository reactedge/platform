export function redisConnectionOptions() {
    return {
        url: process.env.REDIS_URL ?? "redis://localhost:6379",
        maxRetriesPerRequest: null,
    };
}
