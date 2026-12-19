import {useEffect, useRef, useState} from "react";
import type {Brief, ProjectRecord} from "../domain/quote";
import {download, pay, refresh, storageKey, submit} from "../services/projects";

export function useProject() {
    const [project, setProject] = useState<ProjectRecord>();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const token = useRef("");

    async function run(action: () => Promise<void>) {
        setBusy(true);
        setError("");
        try {
            await action();
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Please try again.");
        } finally {
            setBusy(false);
        }
    }

    useEffect(() => {
        let active = true;
        let saved: string | null;
        try {
            saved = localStorage.getItem(storageKey);
        } catch {
            return;
        }
        if (!saved) return;
        token.current = saved;
        refresh(saved).then(record => {
            if (active) setProject(record);
        }).catch(() => {
            if (active) setError("Could not load your saved quote. Please refresh the page.");
        });
        return () => {active = false;};
    }, []);

    function send(brief: Brief, total: number) {
        return run(async () => {
            const result = await submit(brief, total);
            token.current = result.token;
            setProject(result.project);
            try {
                localStorage.setItem(storageKey, token.current);
            } catch {
                setError("Storage disabled. Download the PDF now to keep your reference.");
            }
        });
    }

    function check() {
        return run(async () => setProject(await refresh(token.current)));
    }

    function save() {
        if (project) void run(() => download(token.current, project.id));
    }

    return {project, error, busy, send, actions: {check, save, start: () => run(() => pay(token.current))}};
}
