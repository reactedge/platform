import {type FormEvent, useEffect, useRef, useState} from "react";
import {type Evaluation, evaluate, type Level} from "../services/evaluate.ts";
import {stories} from "../stories.ts";

type Result = {status: "idle" | "pending" | "error"} | {status: "done"; evaluation: Evaluation};

export function useExercise(baseUrl?: string) {
    const [index, setIndex] = useState(0);
    const [level, setLevel] = useState<Level>("beginner");
    const [answer, setAnswer] = useState("");
    const [result, setResult] = useState<Result>({status: "idle"});
    const request = useRef<AbortController | null>(null);
    const story = stories[index]!;

    useEffect(() => () => request.current?.abort(), []);

    function edit(value: string) {
        request.current?.abort();
        request.current = null;
        setAnswer(value);
        setResult({status: "idle"});
    }

    function changeLevel(value: Level) {
        edit("");
        setLevel(value);
    }

    function nextStory() {
        edit("");
        setIndex(previous => (previous + 1) % stories.length);
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!baseUrl || request.current || !answer.trim()) return;
        const controller = new AbortController();
        request.current = controller;
        setResult({status: "pending"});
        try {
            const submission = {story: story.lines.join("\n"), level, answer: answer.trim()};
            const evaluation = await evaluate(baseUrl, submission, controller.signal);
            if (!controller.signal.aborted) setResult({status: "done", evaluation});
        } catch {
            if (!controller.signal.aborted) setResult({status: "error"});
        } finally {
            if (request.current === controller) request.current = null;
        }
    }

    return {index, story, level, changeLevel, nextStory, answer, edit, submit, result};
}
