import type { ResolvedWidgetConfig } from "../bootstrap/config/Config.ts";
import { identityJson } from "../bootstrap/ssr/identityJson.ts";
import { useIdentityEditor } from "../hooks/domain/useIdentityEditor.ts";
import { IdentityFields } from "./WidgetJsonldblock/IdentityFields.tsx";

export function WidgetJsonldblock({ config }: { config: ResolvedWidgetConfig }) {
    const { status, content, valid, change, save } = useIdentityEditor(config);

    return (
        <section className="identity-editor" aria-label={config.data.title}>
            <h2 style={{ color: config.settings?.colour }}>{config.data.title}</h2>
            {status === "loading" && <p role="status">Loading source…</p>}
            {status === "loadError" && <p role="alert">Unable to load identity source. Check the block and reload.</p>}
            {content && (
                <form onSubmit={event => { event.preventDefault(); void save(); }}>
                    <fieldset disabled={status === "saving"}>
                        <legend>Identity details</legend>
                        <IdentityFields fields={config.data.structured.fields} content={content} change={change} />
                        <button type="submit" disabled={!valid}>Save source</button>
                    </fieldset>
                    {!valid && <p role="alert">Check the identity fields for missing or invalid values.</p>}
                    {status === "saving" && <p role="status">Saving source…</p>}
                    {status === "saved" && <p role="status">Source saved.</p>}
                    {status === "saveError" && <p role="alert">Unable to save identity source. Please try again.</p>}
                </form>
            )}
            {valid && (
                <section aria-label="JSON-LD preview">
                    <h3>JSON-LD preview</h3>
                    <pre>{identityJson(config.data, valid)}</pre>
                </section>
            )}
        </section>
    );
}
