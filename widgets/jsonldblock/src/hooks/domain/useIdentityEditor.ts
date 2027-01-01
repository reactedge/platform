import { useEffect, useState } from "react";
import type { ResolvedWidgetConfig } from "../../bootstrap/config/Config.ts";
import { parseContent } from "../../bootstrap/config/ConfigSchema.ts";
import { requestSource } from "../../services/identitySource.ts";

type Structured = ResolvedWidgetConfig["data"]["structured"];
type Content = Structured["initialContent"];
type Editor = {
    content: Content;
    signal: AbortSignal;
    status: "ready" | "saving" | "saved" | "saveError";
};

function validate(structured: Structured, content: Content) {
    try {
        return parseContent(structured, content);
    } catch {
        return null;
    }
}

export function useIdentityEditor(config: ResolvedWidgetConfig) {
    const [editor, setEditor] = useState<Editor | "loading" | "loadError">("loading");

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        setEditor("loading");
        requestSource(config, signal).then(content => {
            if (!signal.aborted) setEditor({ content, signal, status: "ready" });
        }).catch(() => {
            if (!signal.aborted) setEditor("loadError");
        });
        return () => controller.abort();
    }, [config]);

    const current = typeof editor === "object" ? editor : null;
    const valid = current && validate(config.data.structured, current.content);

    function change(key: Structured["fields"][number]["key"], value: string) {
        if (!current) return;
        setEditor({ ...current, status: "ready", content: { ...current.content, [key]: value } });
    }

    async function save() {
        if (!current || !valid || current.status === "saving") return;
        const { signal } = current;
        setEditor({ ...current, status: "saving" });
        try {
            const content = await requestSource(config, signal, valid);
            if (!signal.aborted) setEditor({ content, signal, status: "saved" });
        } catch {
            if (!signal.aborted) setEditor({ ...current, status: "saveError" });
        }
    }

    return {
        status: typeof editor === "object" ? editor.status : editor,
        content: current?.content,
        valid,
        change,
        save,
    };
}
