import type { ResolvedWidgetConfig } from "../bootstrap/config/Config.ts";
import { websiteJson } from "../bootstrap/ssr/websiteJson.ts";
import { useWebsiteEditor } from "../hooks/domain/useWebsiteEditor.ts";
import { WebsiteFields } from "./WidgetJsonldblock/WebsiteFields.tsx";

export function WidgetJsonldblock({ config }: { config: ResolvedWidgetConfig }) {
    const { status, content, valid, change, save } = useWebsiteEditor(config);

    return (
        <section className="website-editor" aria-label="Website identity">
            <h2>Website identity</h2>
            {status === "loading" && <p role="status">Loading source…</p>}
            {status === "loadError" && <p role="alert">Unable to load website source. Check the block and reload.</p>}
            {content && (
                <form onSubmit={event => { event.preventDefault(); void save(); }}>
                    <fieldset disabled={status === "saving"}>
                        <legend>Website details</legend>
                        <WebsiteFields fields={config.data.structured.fields} content={content} change={change} />
                        <button type="submit" disabled={!valid}>Save source</button>
                    </fieldset>
                    {!valid && <p role="alert">Enter a value for each website field.</p>}
                    {status === "saving" && <p role="status">Saving source…</p>}
                    {status === "saved" && <p role="status">Source saved.</p>}
                    {status === "saveError" && <p role="alert">Unable to save website source. Please try again.</p>}
                </form>
            )}
            {valid && (
                <section aria-label="JSON-LD preview">
                    <h3>JSON-LD preview</h3>
                    <pre>{websiteJson(valid, config.data.siteUrl)}</pre>
                </section>
            )}
        </section>
    );
}
